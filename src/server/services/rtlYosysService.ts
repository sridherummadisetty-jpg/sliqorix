import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import type {
  HdlStructuredDiagnostic,
  RtlCellInfo,
  RtlCellKind,
  RtlCellPortConn,
  RtlEdgeInfo,
  RtlGenerationResponse,
  RtlHierarchyNode,
  RtlModuleData,
  RtlNetInfo,
  RtlPortInfo,
  RtlSourceLocation,
} from '../../types/platform.ts';
import {
  assertConfinedPath,
  sanitizeCompilerText,
  type ValidatedHdlJobInput,
} from './hdlSandbox.ts';

const execFileAsync = promisify(execFile);

const YOSYS_TIMEOUT_MS = 12_000;
const YOSYS_MAX_BUFFER = 4 * 1024 * 1024;
const RTL_CACHE_MAX_ENTRIES = 50;
const VALID_MODULE_NAME = /^[A-Za-z_][A-Za-z0-9_$]{0,63}$/;

interface YosysJsonPort {
  direction?: 'input' | 'output' | 'inout';
  bits?: (number | string)[];
}

interface YosysJsonCell {
  hide_name?: number;
  type?: string;
  parameters?: Record<string, string>;
  attributes?: Record<string, string>;
  port_directions?: Record<string, 'input' | 'output' | 'inout'>;
  connections?: Record<string, (number | string)[]>;
}

interface YosysJsonNetname {
  hide_name?: number;
  bits?: (number | string)[];
  attributes?: Record<string, string>;
}

interface YosysJsonModule {
  attributes?: Record<string, string>;
  ports?: Record<string, YosysJsonPort>;
  cells?: Record<string, YosysJsonCell>;
  netnames?: Record<string, YosysJsonNetname>;
}

interface YosysJsonDocument {
  creator?: string;
  modules?: Record<string, YosysJsonModule>;
}

const rtlCache = new Map<string, RtlGenerationResponse>();

function setCachedRtl(key: string, value: RtlGenerationResponse): void {
  if (rtlCache.has(key)) {
    rtlCache.delete(key);
  }
  rtlCache.set(key, value);
  if (rtlCache.size > RTL_CACHE_MAX_ENTRIES) {
    const oldest = rtlCache.keys().next().value;
    if (oldest) rtlCache.delete(oldest);
  }
}

export function clearRtlCache(): void {
  rtlCache.clear();
}

export function computeHdlRevisionHash(
  files: { name: string; kind: string; content: string }[],
  topModule: string | null,
  flatten: boolean,
): string {
  const hash = crypto.createHash('sha256');
  const sorted = [...files].sort((a, b) => a.name.localeCompare(b.name));
  hash.update(`top:${topModule ?? ''}|flatten:${flatten ? '1' : '0'}\n`);
  for (const f of sorted) {
    hash.update(`file:${f.name}|kind:${f.kind}\n${f.content}\n---\n`);
  }
  return hash.digest('hex').slice(0, 12);
}

export function parseYosysSrcAttribute(rawSrc?: string): RtlSourceLocation | null {
  if (!rawSrc || typeof rawSrc !== 'string') return null;
  const parts = rawSrc.split('|');
  for (const part of parts) {
    const m = part.trim().match(/^([A-Za-z0-9_.-]+\.v):(\d+)(?:\.\d+)?(?:-(\d+)(?:\.\d+)?)?$/);
    if (m) {
      const line = Number.parseInt(m[2], 10);
      const endLine = m[3] ? Number.parseInt(m[3], 10) : null;
      if (!Number.isNaN(line) && line > 0) {
        return {
          fileName: m[1],
          line,
          endLine: endLine && !Number.isNaN(endLine) ? endLine : null,
        };
      }
    }
  }
  return null;
}

export function classifyYosysCell(
  cellType: string,
  allModuleNames: Set<string>,
): { kind: RtlCellKind; label: string } {
  if (allModuleNames.has(cellType)) {
    return { kind: 'instance', label: cellType };
  }
  const t = cellType.toLowerCase();
  if (
    t === '$and' ||
    t === '$or' ||
    t === '$not' ||
    t === '$xor' ||
    t === '$xnor' ||
    t === '$nand' ||
    t === '$nor' ||
    t === '$logic_and' ||
    t === '$logic_or' ||
    t === '$logic_not' ||
    t === '$reduce_and' ||
    t === '$reduce_or' ||
    t === '$reduce_xor' ||
    t === '$reduce_xnor' ||
    t === '$reduce_bool'
  ) {
    return {
      kind: 'gate',
      label: cellType.replace(/^\$/, '').toUpperCase(),
    };
  }
  if (t === '$mux' || t === '$pmux' || t === '$tribuf') {
    return {
      kind: 'mux',
      label: t === '$pmux' ? 'PMUX' : t === '$tribuf' ? 'TRIBUF' : 'MUX',
    };
  }
  if (
    t === '$add' ||
    t === '$sub' ||
    t === '$mul' ||
    t === '$div' ||
    t === '$mod' ||
    t === '$neg' ||
    t === '$pos'
  ) {
    return {
      kind: 'adder',
      label: cellType.replace(/^\$/, '').toUpperCase(),
    };
  }
  if (
    t === '$eq' ||
    t === '$ne' ||
    t === '$eqx' ||
    t === '$nex' ||
    t === '$lt' ||
    t === '$le' ||
    t === '$gt' ||
    t === '$ge'
  ) {
    const opMap: Record<string, string> = {
      $eq: 'EQ (==)',
      $ne: 'NE (!=)',
      $eqx: 'EQX (===)',
      $nex: 'NEX (!==)',
      $lt: 'LT (<)',
      $le: 'LE (<=)',
      $gt: 'GT (>)',
      $ge: 'GE (>=)',
    };
    return {
      kind: 'comparator',
      label: opMap[t] ?? cellType.replace(/^\$/, '').toUpperCase(),
    };
  }
  if (t.includes('dff') || t.includes('latch') || t.includes('sr')) {
    return {
      kind: 'register',
      label: cellType.replace(/^\$/, '').toUpperCase(),
    };
  }
  if (t.includes('mem')) {
    return {
      kind: 'memory',
      label: cellType.replace(/^\$/, '').toUpperCase(),
    };
  }
  return {
    kind: 'operator',
    label: cellType.replace(/^\$/, '').toUpperCase(),
  };
}

function formatConstantBits(bits: (number | string)[]): string | null {
  if (bits.length === 0) return null;
  if (!bits.every((b) => typeof b === 'string')) return null;
  // Yosys stores bits LSB-first -> reverse for MSB-first Verilog literal
  const msbFirst = [...bits].reverse().join('').toLowerCase();
  if (bits.length <= 8) {
    return `${bits.length}'b${msbFirst}`;
  }
  if (/^[01]+$/.test(msbFirst)) {
    const val = BigInt(`0b${msbFirst}`).toString(16).toUpperCase();
    return `${bits.length}'h${val}`;
  }
  return `${bits.length}'b${msbFirst}`;
}

export function parseYosysDiagnostics(rawOutput: string): {
  errors: HdlStructuredDiagnostic[];
  warnings: HdlStructuredDiagnostic[];
  phase: 'syntax' | 'elaboration' | 'rtl';
} {
  const errors: HdlStructuredDiagnostic[] = [];
  const warnings: HdlStructuredDiagnostic[] = [];
  let hasSyntax = false;
  let hasElaboration = false;

  const lines = rawOutput.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Example: ERROR: design.v:12: syntax error, unexpected ...
    const errWithLoc = line.match(
      /^(?:ERROR|Error):\s*([A-Za-z0-9_.-]+\.v):(\d+)(?:\.\d+-\d+\.\d+)?:\s*(.+)$/,
    );
    if (errWithLoc) {
      const msg = errWithLoc[3].trim();
      const isSyntax = /syntax error|unexpected/i.test(msg);
      if (isSyntax) hasSyntax = true;
      else hasElaboration = true;
      errors.push({
        phase: isSyntax ? 'compile' : 'elaboration',
        severity: 'error',
        fileName: errWithLoc[1],
        line: Number.parseInt(errWithLoc[2], 10) || null,
        message: msg,
        raw: line,
      });
      continue;
    }

    // Example: design.v:12: ERROR: ...
    const locFirstErr = line.match(
      /^([A-Za-z0-9_.-]+\.v):(\d+)(?:\.\d+)?:\s*(ERROR|Warning):\s*(.+)$/i,
    );
    if (locFirstErr) {
      const isWarn = locFirstErr[3].toLowerCase() === 'warning';
      const msg = locFirstErr[4].trim();
      if (isWarn) {
        warnings.push({
          phase: 'elaboration',
          severity: 'warning',
          fileName: locFirstErr[1],
          line: Number.parseInt(locFirstErr[2], 10) || null,
          message: msg,
          raw: line,
        });
      } else {
        const isSyntax = /syntax error|unexpected/i.test(msg);
        if (isSyntax) hasSyntax = true;
        else hasElaboration = true;
        errors.push({
          phase: isSyntax ? 'compile' : 'elaboration',
          severity: 'error',
          fileName: locFirstErr[1],
          line: Number.parseInt(locFirstErr[2], 10) || null,
          message: msg,
          raw: line,
        });
      }
      continue;
    }

    if (/^ERROR:/i.test(line)) {
      const msg = line.replace(/^ERROR:\s*/i, '').trim();
      if (/syntax error|unexpected/i.test(msg)) hasSyntax = true;
      else hasElaboration = true;
      errors.push({
        phase: 'elaboration',
        severity: 'error',
        fileName: 'yosys',
        line: null,
        message: msg,
        raw: line,
      });
      continue;
    }

    if (/^Warning:/i.test(line)) {
      warnings.push({
        phase: 'elaboration',
        severity: 'warning',
        fileName: 'yosys',
        line: null,
        message: line.replace(/^Warning:\s*/i, '').trim(),
        raw: line,
      });
    }
  }

  return {
    errors,
    warnings,
    phase: hasSyntax ? 'syntax' : hasElaboration ? 'elaboration' : 'rtl',
  };
}

function bitsSignature(bits: (number | string)[]): string {
  return bits.map((b) => String(b)).join(',');
}

export function convertYosysJsonToRtlPayload(
  doc: YosysJsonDocument,
  requestedTop: string | null,
): {
  modules: Record<string, RtlModuleData>;
  availableModules: string[];
  topModule: string | null;
  hierarchy: RtlHierarchyNode | null;
} {
  const rawModules = doc.modules ?? {};
  const availableModules = Object.keys(rawModules);
  const allModuleSet = new Set(availableModules);

  // Determine top module
  let topModule: string | null = null;
  if (requestedTop && rawModules[requestedTop]) {
    topModule = requestedTop;
  } else {
    const flaggedTop = availableModules.find(
      (name) => rawModules[name]?.attributes?.top?.endsWith('1'),
    );
    topModule = flaggedTop ?? availableModules[0] ?? null;
  }

  const modules: Record<string, RtlModuleData> = {};

  for (const modName of availableModules) {
    const rawMod = rawModules[modName];
    const portsMap = rawMod.ports ?? {};
    const rawCells = rawMod.cells ?? {};
    const rawNets = rawMod.netnames ?? {};

    // 1. Build Ports
    const ports: RtlPortInfo[] = Object.entries(portsMap).map(([portName, p]) => {
      const bits = Array.isArray(p.bits) ? p.bits : [];
      const netSrc = parseYosysSrcAttribute(rawNets[portName]?.attributes?.src);
      return {
        name: portName,
        direction: p.direction ?? 'input',
        width: Math.max(1, bits.length),
        bits,
        src: netSrc,
      };
    });

    const portByName = new Map(ports.map((p) => [p.name, p]));

    // 2. Build Nets (preferring named user nets over hidden compiler nets)
    const nets: RtlNetInfo[] = [];
    const sigToNet = new Map<string, RtlNetInfo>();
    const bitToNets = new Map<number, RtlNetInfo[]>();

    // Sort so non-hidden user nets come first
    const sortedNetEntries = Object.entries(rawNets).sort((a, b) => {
      const aHide = a[1].hide_name ? 1 : 0;
      const bHide = b[1].hide_name ? 1 : 0;
      if (aHide !== bHide) return aHide - bHide;
      return a[0].localeCompare(b[0]);
    });

    for (const [netName, rawNet] of sortedNetEntries) {
      const bits = Array.isArray(rawNet.bits) ? rawNet.bits : [];
      if (bits.length === 0) continue;
      const hideName = Boolean(rawNet.hide_name);
      const portMatch = portByName.get(netName);
      const sig = bitsSignature(bits);

      // Avoid duplicating identical bit vectors with an unnamed synthesized net
      if (sigToNet.has(sig) && hideName) {
        continue;
      }

      const cleanId = `net:${netName}`;
      const netInfo: RtlNetInfo = {
        id: cleanId,
        name: netName,
        width: Math.max(1, bits.length),
        bits,
        hideName,
        isInternalSynthesized: hideName && !portMatch,
        isPort: Boolean(portMatch),
        portDirection: portMatch?.direction,
        src: parseYosysSrcAttribute(rawNet.attributes?.src) ?? portMatch?.src ?? null,
      };

      nets.push(netInfo);
      if (!sigToNet.has(sig)) {
        sigToNet.set(sig, netInfo);
      }
      for (const b of bits) {
        if (typeof b === 'number') {
          const list = bitToNets.get(b) ?? [];
          list.push(netInfo);
          bitToNets.set(b, list);
        }
      }
    }

    // Ensure every port has a net entry even if netnames omitted it
    for (const port of ports) {
      const sig = bitsSignature(port.bits);
      if (!sigToNet.has(sig)) {
        const netInfo: RtlNetInfo = {
          id: `net:${port.name}`,
          name: port.name,
          width: port.width,
          bits: port.bits,
          hideName: false,
          isInternalSynthesized: false,
          isPort: true,
          portDirection: port.direction,
          src: port.src,
        };
        nets.push(netInfo);
        sigToNet.set(sig, netInfo);
        for (const b of port.bits) {
          if (typeof b === 'number') {
            const list = bitToNets.get(b) ?? [];
            list.push(netInfo);
            bitToNets.set(b, list);
          }
        }
      }
    }

    // Helper: resolve connection bits to net IDs
    const resolveNetsForBits = (bits: (number | string)[]): string[] => {
      if (bits.length === 0) return [];
      const exactSig = bitsSignature(bits);
      const exact = sigToNet.get(exactSig);
      if (exact) return [exact.id];

      const matched = new Set<string>();
      for (const b of bits) {
        if (typeof b === 'number') {
          const candidates = bitToNets.get(b);
          if (candidates && candidates.length > 0) {
            matched.add(candidates[0].id);
          } else {
            // Synthesize fallback anonymous wire node id
            const anonId = `net:bit_${b}`;
            if (!nets.some((n) => n.id === anonId)) {
              nets.push({
                id: anonId,
                name: `wire_${b}`,
                width: 1,
                bits: [b],
                hideName: true,
                isInternalSynthesized: true,
                isPort: false,
                src: null,
              });
            }
            matched.add(anonId);
          }
        }
      }
      return Array.from(matched);
    };

    // 3. Build Cells
    const cells: RtlCellInfo[] = [];
    for (const [cellId, rawCell] of Object.entries(rawCells)) {
      const cellType = rawCell.type ?? 'unknown';
      const classified = classifyYosysCell(cellType, allModuleSet);
      const portDirs = rawCell.port_directions ?? {};
      const conns = rawCell.connections ?? {};

      const connections: RtlCellPortConn[] = Object.entries(conns).map(([pinName, bits]) => {
        const bitList = Array.isArray(bits) ? bits : [];
        const constantValue = formatConstantBits(bitList);
        const netIds = constantValue ? [] : resolveNetsForBits(bitList);
        return {
          portName: pinName,
          direction: portDirs[pinName] ?? 'input',
          width: Math.max(1, bitList.length),
          netIds,
          constantValue,
        };
      });

      // Clean up display name for internal cells
      const hideName = Boolean(rawCell.hide_name);
      const cleanInstName = hideName
        ? `${classified.label.toLowerCase()}_${cells.length + 1}`
        : cellId;

      cells.push({
        id: `cell:${cellId}`,
        instanceName: cleanInstName,
        type: cellType,
        kind: classified.kind,
        label: classified.label,
        hideName,
        parameters: rawCell.parameters ?? {},
        src: parseYosysSrcAttribute(rawCell.attributes?.src),
        connections,
      });
    }

    // 4. Build Edges by linking drivers -> sinks via netIds
    const netById = new Map(nets.map((n) => [n.id, n]));
    const driversByNet = new Map<string, { nodeId: string; pin: string }[]>();
    const sinksByNet = new Map<string, { nodeId: string; pin: string }[]>();

    for (const port of ports) {
      const netIds = resolveNetsForBits(port.bits);
      for (const netId of netIds) {
        if (port.direction === 'input') {
          const list = driversByNet.get(netId) ?? [];
          list.push({ nodeId: `port:${port.name}`, pin: port.name });
          driversByNet.set(netId, list);
        } else if (port.direction === 'output') {
          const list = sinksByNet.get(netId) ?? [];
          list.push({ nodeId: `port:${port.name}`, pin: port.name });
          sinksByNet.set(netId, list);
        } else {
          // inout can act as both
          const d = driversByNet.get(netId) ?? [];
          d.push({ nodeId: `port:${port.name}`, pin: port.name });
          driversByNet.set(netId, d);
          const s = sinksByNet.get(netId) ?? [];
          s.push({ nodeId: `port:${port.name}`, pin: port.name });
          sinksByNet.set(netId, s);
        }
      }
    }

    for (const cell of cells) {
      for (const conn of cell.connections) {
        for (const netId of conn.netIds) {
          if (conn.direction === 'output') {
            const list = driversByNet.get(netId) ?? [];
            list.push({ nodeId: cell.id, pin: conn.portName });
            driversByNet.set(netId, list);
          } else if (conn.direction === 'input') {
            const list = sinksByNet.get(netId) ?? [];
            list.push({ nodeId: cell.id, pin: conn.portName });
            sinksByNet.set(netId, list);
          } else {
            const d = driversByNet.get(netId) ?? [];
            d.push({ nodeId: cell.id, pin: conn.portName });
            driversByNet.set(netId, d);
          }
        }
      }
    }

    const edges: RtlEdgeInfo[] = [];
    const seenEdges = new Set<string>();

    for (const [netId, drivers] of driversByNet.entries()) {
      const sinks = sinksByNet.get(netId) ?? [];
      const net = netById.get(netId);
      if (!net) continue;
      for (const drv of drivers) {
        for (const snk of sinks) {
          if (drv.nodeId === snk.nodeId && drv.pin === snk.pin) continue;
          const edgeKey = `${drv.nodeId}:${drv.pin}->${snk.nodeId}:${snk.pin}:${netId}`;
          if (seenEdges.has(edgeKey)) continue;
          seenEdges.add(edgeKey);
          edges.push({
            id: `edge:${edges.length + 1}:${net.name}`,
            netId,
            netName: net.name,
            width: net.width,
            sourceId: drv.nodeId,
            sourcePin: drv.pin,
            targetId: snk.nodeId,
            targetPin: snk.pin,
            isInternalSynthesized: net.isInternalSynthesized,
          });
        }
      }
    }

    const gateCount = cells.filter((c) => c.kind === 'gate').length;
    const registerCount = cells.filter((c) => c.kind === 'register').length;
    const muxCount = cells.filter((c) => c.kind === 'mux').length;
    const instanceCount = cells.filter((c) => c.kind === 'instance').length;

    modules[modName] = {
      name: modName,
      isTop: modName === topModule,
      src: parseYosysSrcAttribute(rawMod.attributes?.src),
      ports,
      cells,
      nets,
      edges,
      stats: {
        portCount: ports.length,
        cellCount: cells.length,
        gateCount,
        registerCount,
        muxCount,
        instanceCount,
        netCount: nets.length,
      },
    };
  }

  // Build recursive hierarchy tree rooted at topModule (cycle-guarded)
  const buildHierarchy = (
    modName: string,
    instanceName: string,
    instancePath: string,
    ancestors: Set<string>,
  ): RtlHierarchyNode => {
    const mod = modules[modName];
    if (!mod) {
      return {
        instancePath,
        instanceName,
        moduleName: modName,
        cellCount: 0,
        children: [],
      };
    }

    const nextAncestors = new Set(ancestors);
    nextAncestors.add(modName);

    const children: RtlHierarchyNode[] = [];
    for (const cell of mod.cells) {
      if (cell.kind === 'instance' && !nextAncestors.has(cell.type)) {
        children.push(
          buildHierarchy(
            cell.type,
            cell.instanceName,
            `${instancePath}.${cell.instanceName}`,
            nextAncestors,
          ),
        );
      }
    }

    return {
      instancePath,
      instanceName,
      moduleName: modName,
      cellCount: mod.cells.length,
      children,
    };
  };

  const hierarchy = topModule
    ? buildHierarchy(topModule, topModule, topModule, new Set())
    : null;

  return { modules, availableModules, topModule, hierarchy };
}

async function isYosysAvailable(): Promise<boolean> {
  try {
    const { stdout } = await execFileAsync('which', ['yosys'], { timeout: 1500 });
    return stdout.trim().length > 0;
  } catch {
    return false;
  }
}

export const YOSYS_SETUP_INSTRUCTIONS = [
  'Install Yosys on the execution worker host: Debian/Ubuntu -> sudo apt-get install -y yosys | macOS -> brew install yosys',
  'VLSI Studio executes Yosys inside an ephemeral sandbox directory with strict timeouts and never fabricates RTL diagrams when Yosys is unavailable.',
];

export async function runSandboxedYosysRtl(
  input: ValidatedHdlJobInput,
  options: { flatten?: boolean } = {},
): Promise<RtlGenerationResponse> {
  const startedAt = Date.now();
  const flatten = Boolean(options.flatten);

  // Use RTL files for Yosys elaboration; testbenches contain non-synthesizable simulation directives
  const rtlFiles = input.files.filter((f) => f.kind === 'rtl');
  const sourceFiles = rtlFiles.length > 0 ? rtlFiles : input.files;

  const revisionHash = computeHdlRevisionHash(sourceFiles, input.topModule, flatten);
  const cached = rtlCache.get(revisionHash);
  if (cached) {
    return {
      ...cached,
      cached: true,
      durationMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
    };
  }

  const yosysReady = await isYosysAvailable();
  if (!yosysReady) {
    return {
      available: false,
      status: 'unavailable',
      phase: 'unavailable',
      revisionHash,
      topModule: input.topModule,
      availableModules: [],
      flattened: flatten,
      cached: false,
      durationMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
      engine: 'Yosys Open Synthesis Suite',
      missingTools: ['yosys'],
      setupInstructions: YOSYS_SETUP_INSTRUCTIONS,
      errors: [],
      warnings: [],
      rawOutput: '',
      systemMessage:
        'Backend RTL analyzer unavailable: "yosys" is not installed on this server environment. No synthetic or fabricated RTL schematic was generated.',
      modules: {},
      hierarchy: null,
    };
  }

  const sandboxDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vlsi-rtl-'));
  try {
    const fileNames: string[] = [];
    for (const file of sourceFiles) {
      const targetPath = assertConfinedPath(sandboxDir, file.name);
      fs.writeFileSync(targetPath, file.content, 'utf8');
      fileNames.push(file.name);
    }

    const safeTop =
      input.topModule && VALID_MODULE_NAME.test(input.topModule) ? input.topModule : null;

    // Validate filenames inside Yosys script strictly (already validated by validateHdlJobPayload)
    const readCommands = fileNames.map((name) => `read_verilog -sv ${name}`).join('; ');
    const hierarchyCmd = safeTop
      ? `hierarchy -check -top ${safeTop}`
      : 'hierarchy -check -auto-top';
    const pipeline = [
      readCommands,
      hierarchyCmd,
      'proc',
      ...(flatten ? ['flatten'] : []),
      'opt_expr',
      'opt_clean',
      'memory_dff',
      'write_json rtl.json',
    ].join('; ');

    let rawLog = '';
    try {
      const { stdout, stderr } = await execFileAsync('yosys', ['-q', '-p', pipeline], {
        cwd: sandboxDir,
        timeout: YOSYS_TIMEOUT_MS,
        maxBuffer: YOSYS_MAX_BUFFER,
        env: { PATH: '/usr/bin:/bin:/usr/local/bin', LC_ALL: 'C' },
      });
      rawLog = sanitizeCompilerText(`${stdout}\n${stderr}`, sandboxDir);
    } catch (err: unknown) {
      const execErr = err as { stdout?: string; stderr?: string; killed?: boolean };
      rawLog = sanitizeCompilerText(
        `${execErr.stdout ?? ''}\n${execErr.stderr ?? ''}`,
        sandboxDir,
      );
      const parsedDiag = parseYosysDiagnostics(rawLog);
      const errors =
        parsedDiag.errors.length > 0
          ? parsedDiag.errors
          : [
              {
                phase: 'elaboration' as const,
                severity: 'error' as const,
                fileName: 'yosys',
                line: null,
                message: execErr.killed
                  ? 'Yosys RTL analysis exceeded sandbox timeout.'
                  : 'Yosys RTL elaboration failed. Check module declarations and syntax.',
                raw: rawLog || 'Yosys exited with an error.',
              },
            ];

      return {
        available: true,
        status: 'error',
        phase: parsedDiag.phase === 'syntax' ? 'syntax' : 'elaboration',
        revisionHash,
        topModule: safeTop,
        availableModules: [],
        flattened: flatten,
        cached: false,
        durationMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
        engine: 'Yosys Open Synthesis Suite',
        missingTools: [],
        setupInstructions: [],
        errors,
        warnings: parsedDiag.warnings,
        rawOutput: rawLog,
        systemMessage: `RTL generation halted with ${errors.length} diagnostic error(s).`,
        modules: {},
        hierarchy: null,
      };
    }

    const jsonPath = assertConfinedPath(sandboxDir, 'rtl.json');
    if (!fs.existsSync(jsonPath)) {
      return {
        available: true,
        status: 'error',
        phase: 'elaboration',
        revisionHash,
        topModule: safeTop,
        availableModules: [],
        flattened: flatten,
        cached: false,
        durationMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
        engine: 'Yosys Open Synthesis Suite',
        missingTools: [],
        setupInstructions: [],
        errors: [
          {
            phase: 'elaboration',
            severity: 'error',
            fileName: 'yosys',
            line: null,
            message: 'Yosys completed without emitting an RTL JSON netlist.',
            raw: rawLog,
          },
        ],
        warnings: [],
        rawOutput: rawLog,
        systemMessage: 'Yosys did not emit rtl.json. Check top module selection.',
        modules: {},
        hierarchy: null,
      };
    }

    const jsonRaw = fs.readFileSync(jsonPath, 'utf8');
    const doc = JSON.parse(jsonRaw) as YosysJsonDocument;
    const converted = convertYosysJsonToRtlPayload(doc, safeTop);
    const parsedDiag = parseYosysDiagnostics(rawLog);

    const response: RtlGenerationResponse = {
      available: true,
      status: 'success',
      phase: 'rtl',
      revisionHash,
      topModule: converted.topModule,
      availableModules: converted.availableModules,
      flattened: flatten,
      cached: false,
      durationMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
      engine: doc.creator || 'Yosys Open Synthesis Suite',
      missingTools: [],
      setupInstructions: [],
      errors: parsedDiag.errors,
      warnings: parsedDiag.warnings,
      rawOutput: rawLog || `Elaborated ${converted.availableModules.length} module(s) cleanly via Yosys.`,
      systemMessage: converted.topModule
        ? `Generated genuine RTL netlist for ${converted.topModule} (${converted.availableModules.length} module(s)).`
        : 'Generated RTL netlist via Yosys.',
      modules: converted.modules,
      hierarchy: converted.hierarchy,
    };

    setCachedRtl(revisionHash, response);
    return response;
  } finally {
    fs.rmSync(sandboxDir, { recursive: true, force: true });
  }
}
