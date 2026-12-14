import type {
  AtpgPatternVector,
  DftConsolidatedReport,
  FaultCoverageMetrics,
  FaultModelId,
  FaultRecordItem,
  ScanChainCellNode,
  ScanChainDescriptor,
} from '../types/dft.ts';

/**
 * Inspects a synthesized gate-level Verilog netlist and identifies genuine sequential flip-flop instances
 * (Yosys generic $_DFF_* / $_SDFF_* and SkyWater SKY130 dfxtp/dfrtp/dfstp/sdf* cells).
 */
export function detectSequentialCellsInNetlist(netlistContent: string): {
  regularSequential: { instanceName: string; cellType: string }[];
  scanCells: { instanceName: string; cellType: string }[];
  totalCellCount: number;
} {
  if (!netlistContent || typeof netlistContent !== 'string') {
    return { regularSequential: [], scanCells: [], totalCellCount: 0 };
  }

  const regularSequential: { instanceName: string; cellType: string }[] = [];
  const scanCells: { instanceName: string; cellType: string }[] = [];
  let totalCellCount = 0;

  // Match Verilog structural gate instantiations: cell_type inst_name ( .PIN(net), ... );
  const instRegex = /^\s*([A-Za-z_$][A-Za-z0-9_$]*)\s+([A-Za-z_\\][A-Za-z0-9_$./\\[\]]*)\s*\(/gm;
  const reserved = new Set([
    'module',
    'endmodule',
    'input',
    'output',
    'inout',
    'wire',
    'reg',
    'assign',
    'always',
    'initial',
    'if',
    'else',
    'case',
    'for',
    'while',
    'function',
    'task',
    'localparam',
    'parameter',
  ]);

  let m: RegExpExecArray | null;
  while ((m = instRegex.exec(netlistContent)) !== null) {
    const cellType = m[1];
    const instanceName = m[2];
    if (reserved.has(cellType.toLowerCase())) continue;

    totalCellCount++;
    const lower = cellType.toLowerCase();
    if (lower.includes('sdf') || lower.includes('scan_dff') || lower.includes('sff')) {
      scanCells.push({ instanceName, cellType });
    } else if (
      lower.includes('dff') ||
      lower.includes('dfxtp') ||
      lower.includes('dfrtp') ||
      lower.includes('dfstp') ||
      lower.includes('dfbbp') ||
      lower.includes('edfx')
    ) {
      regularSequential.push({ instanceName, cellType });
    }
  }

  return { regularSequential, scanCells, totalCellCount };
}

/**
 * Parses a genuine scan-inserted gate-level Verilog netlist (e.g. SKY130 sdf* cells or Fault/Yosys scan cells)
 * and traces actual SI -> Q -> next SI scan-chain connectivity.
 */
export function extractScanChainsFromNetlist(
  netlistContent: string,
  scanInPrefix = 'sin',
  scanOutPrefix = 'sout',
  scanEnablePort = 'shift',
): ScanChainDescriptor[] {
  if (!netlistContent || typeof netlistContent !== 'string') return [];

  // Match multi-line structural instantiations ending with );
  const fullInstRegex =
    /^\s*([A-Za-z_$][A-Za-z0-9_$]*)\s+([A-Za-z_\\][A-Za-z0-9_$./\\[\]]*)\s*\(([\s\S]*?)\)\s*;/gm;

  interface RawScanCell {
    instanceName: string;
    cellType: string;
    pins: Record<string, string>;
  }

  const rawCells: RawScanCell[] = [];
  let match: RegExpExecArray | null;

  while ((match = fullInstRegex.exec(netlistContent)) !== null) {
    const cellType = match[1];
    const instanceName = match[2];
    const body = match[3];
    const lower = cellType.toLowerCase();
    if (!lower.includes('sdf') && !lower.includes('scan_dff') && !lower.includes('sff')) {
      continue;
    }

    const pins: Record<string, string> = {};
    const pinRegex = /\.([A-Za-z0-9_]+)\s*\(\s*([^)]+?)\s*\)/g;
    let pm: RegExpExecArray | null;
    while ((pm = pinRegex.exec(body)) !== null) {
      pins[pm[1].toUpperCase()] = pm[2].trim();
    }
    rawCells.push({ instanceName, cellType, pins });
  }

  if (rawCells.length === 0) return [];

  const getPin = (pins: Record<string, string>, candidates: string[]): { pin: string; net: string } => {
    for (const c of candidates) {
      if (pins[c]) return { pin: c, net: pins[c] };
    }
    return { pin: candidates[0], net: '' };
  };

  // Map Q output net -> cell, and SI input net -> cell
  const byQNet = new Map<string, RawScanCell>();
  const bySiNet = new Map<string, RawScanCell>();
  for (const c of rawCells) {
    const q = getPin(c.pins, ['Q', 'SO', 'Y']);
    const si = getPin(c.pins, ['SCD', 'SI', 'SD', 'SCAN_IN']);
    if (q.net) byQNet.set(q.net, c);
    if (si.net) bySiNet.set(si.net, c);
  }

  // Head cells are scan cells whose SI net is NOT driven by another scan cell's Q net
  const heads = rawCells.filter((c) => {
    const si = getPin(c.pins, ['SCD', 'SI', 'SD', 'SCAN_IN']);
    return !si.net || !byQNet.has(si.net);
  });

  const visited = new Set<string>();
  const chains: ScanChainDescriptor[] = [];

  const buildChainFrom = (head: RawScanCell, chainIdx: number) => {
    const ordered: ScanChainCellNode[] = [];
    let current: RawScanCell | undefined = head;
    let firstSi = '';
    let lastSo = '';
    let clkNet = '';
    let seNet = scanEnablePort;

    while (current && !visited.has(current.instanceName)) {
      visited.add(current.instanceName);
      const si = getPin(current.pins, ['SCD', 'SI', 'SD', 'SCAN_IN']);
      const so = getPin(current.pins, ['Q', 'SO', 'Y']);
      const se = getPin(current.pins, ['SCE', 'SE', 'SHIFT', 'SCAN_EN']);
      const clk = getPin(current.pins, ['CLK', 'CK', 'CP']);
      const d = getPin(current.pins, ['D', 'DATA']);

      if (ordered.length === 0) {
        firstSi = si.net || `${scanInPrefix}_${chainIdx}`;
        clkNet = clk.net || 'clk';
        if (se.net) seNet = se.net;
      }
      lastSo = so.net || `${scanOutPrefix}_${chainIdx}`;

      const slashIdx = current.instanceName.lastIndexOf('/');
      const hierarchyPath = slashIdx > 0 ? current.instanceName.slice(0, slashIdx) : 'top';

      ordered.push({
        index: ordered.length,
        instanceName: current.instanceName,
        cellType: current.cellType,
        hierarchyPath,
        clockPin: clk.pin,
        clockNet: clk.net || 'clk',
        scanInPin: si.pin,
        scanOutPin: so.pin,
        scanEnablePin: se.pin,
        scanEnableNet: se.net || seNet,
        functionalDNet: d.net || null,
        qNet: so.net || null,
      });

      current = so.net ? bySiNet.get(so.net) : undefined;
    }

    if (ordered.length > 0) {
      chains.push({
        chainId: `chain_${chainIdx}`,
        chainIndex: chainIdx,
        scanInPort: firstSi,
        scanOutPort: lastSo,
        scanEnablePort: seNet,
        clockNet: clkNet,
        length: ordered.length,
        cells: ordered,
      });
    }
  };

  heads.forEach((h, idx) => buildChainFrom(h, idx));
  // Catch any cyclic/remaining scan cells
  for (const c of rawCells) {
    if (!visited.has(c.instanceName)) {
      buildChainFrom(c, chains.length);
    }
  }

  return chains;
}

/**
 * Computes genuine Fault Coverage and Test Coverage metrics strictly from tool-reported counts.
 * Never equates Fault Coverage and Test Coverage; clearly documents both denominators.
 */
export function calculateCoverageMetrics(params: {
  toolName: string;
  faultModel: FaultModelId;
  totalModeledFaults: number;
  detectedFaults: number;
  undetectedFaults: number;
  abortedFaults: number;
  untestableFaults: number | null;
  faultRecords?: FaultRecordItem[];
}): FaultCoverageMetrics {
  const {
    toolName,
    faultModel,
    totalModeledFaults,
    detectedFaults,
    undetectedFaults,
    abortedFaults,
    untestableFaults,
    faultRecords = [],
  } = params;

  if (totalModeledFaults <= 0) {
    return {
      available: false,
      toolName,
      faultModel,
      totalModeledFaults: 0,
      detectedFaults: 0,
      undetectedFaults: 0,
      abortedFaults: 0,
      untestableFaults: null,
      faultCoveragePercent: null,
      faultCoverageFormula: 'Detected / Total Modeled Faults (denominator = 0)',
      testCoveragePercent: null,
      testCoverageFormula: null,
      faultSimulationStatus: 'not_run',
      faultRecords: [],
    };
  }

  const faultCoveragePercent = Number(((detectedFaults / totalModeledFaults) * 100).toFixed(2));
  const faultCoverageFormula = `${detectedFaults} detected / ${totalModeledFaults} total modeled faults`;

  let testCoveragePercent: number | null = null;
  let testCoverageFormula: string | null = null;
  if (untestableFaults !== null && untestableFaults >= 0) {
    const testableDenominator = totalModeledFaults - untestableFaults;
    if (testableDenominator > 0) {
      testCoveragePercent = Number(((detectedFaults / testableDenominator) * 100).toFixed(2));
      testCoverageFormula = `${detectedFaults} detected / (${totalModeledFaults} total - ${untestableFaults} untestable = ${testableDenominator} testable faults)`;
    }
  }

  return {
    available: true,
    toolName,
    faultModel,
    totalModeledFaults,
    detectedFaults,
    undetectedFaults,
    abortedFaults,
    untestableFaults,
    faultCoveragePercent,
    faultCoverageFormula,
    testCoveragePercent,
    testCoverageFormula,
    faultSimulationStatus: abortedFaults > 0 ? 'partial' : 'completed',
    faultRecords,
  };
}

/**
 * Parses genuine Fault (open-source DFT) or Atalanta ATPG / Fault Simulation logs & JSON pattern files.
 */
export function parseAtpgAndFaultReport(
  reportContent: string,
  faultModel: FaultModelId = 'stuck-at',
  toolNameHint = 'ATPG Tool',
): {
  patterns: AtpgPatternVector[];
  coverage: FaultCoverageMetrics;
} {
  if (!reportContent || !reportContent.trim()) {
    return {
      patterns: [],
      coverage: calculateCoverageMetrics({
        toolName: toolNameHint,
        faultModel,
        totalModeledFaults: 0,
        detectedFaults: 0,
        undetectedFaults: 0,
        abortedFaults: 0,
        untestableFaults: null,
      }),
    };
  }

  const patterns: AtpgPatternVector[] = [];
  const faultRecords: FaultRecordItem[] = [];

  // Try JSON format (e.g., Fault tool .tv.json or structured ATPG export)
  const trimmed = reportContent.trim();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed) as Record<string, unknown>;
      const rawVectors = Array.isArray(parsed.vectors)
        ? parsed.vectors
        : Array.isArray(parsed.patterns)
          ? parsed.patterns
          : [];
      rawVectors.forEach((v, i) => {
        if (v && typeof v === 'object') {
          const obj = v as Record<string, unknown>;
          patterns.push({
            patternIndex: i + 1,
            primaryInputs: String(obj.inputs ?? obj.pi ?? ''),
            scanLoadBits: String(obj.scanIn ?? obj.scan_in ?? obj.scanLoad ?? ''),
            expectedOutputs: String(obj.outputs ?? obj.po ?? ''),
            expectedScanUnload: String(obj.scanOut ?? obj.scan_out ?? obj.scanUnload ?? ''),
            faultsDetectedByPattern:
              typeof obj.detected === 'number'
                ? obj.detected
                : typeof obj.faults_detected === 'number'
                  ? obj.faults_detected
                  : null,
          });
        }
      });

      const rawFaults = Array.isArray(parsed.faults) ? parsed.faults : [];
      rawFaults.forEach((f, i) => {
        if (f && typeof f === 'object') {
          const obj = f as Record<string, unknown>;
          const rawStatus = String(obj.status ?? 'undetected').toLowerCase();
          const status: FaultRecordItem['status'] =
            rawStatus === 'detected'
              ? 'detected'
              : rawStatus === 'aborted'
                ? 'aborted'
                : rawStatus === 'untestable' || rawStatus === 'redundant'
                  ? 'untestable'
                  : 'undetected';
          const rawType = String(obj.type ?? 'sa0').toLowerCase();
          const faultType: FaultRecordItem['faultType'] =
            rawType === 'sa0' || rawType === 'sa1' || rawType === 'str' || rawType === 'stf'
              ? rawType
              : 'other';
          faultRecords.push({
            id: `flt-${i + 1}`,
            faultSite: String(obj.site ?? obj.node ?? `node_${i + 1}`),
            faultType,
            status,
            detectingPattern: typeof obj.pattern === 'number' ? obj.pattern : null,
            hierarchy: String(obj.hierarchy ?? 'top'),
          });
        }
      });

      const summary = (parsed.summary && typeof parsed.summary === 'object'
        ? parsed.summary
        : parsed) as Record<string, unknown>;
      const total = Number(
        summary.totalModeledFaults ??
          summary.totalFaults ??
          summary.total_faults ??
          faultRecords.length,
      );
      const detected = Number(
        summary.detectedFaults ??
          summary.detected_faults ??
          faultRecords.filter((f) => f.status === 'detected').length,
      );
      const aborted = Number(
        summary.abortedFaults ??
          summary.aborted_faults ??
          faultRecords.filter((f) => f.status === 'aborted').length,
      );
      const rawUntestableField = summary.untestableFaults ?? summary.untestable_faults;
      const untestableRaw =
        rawUntestableField !== undefined && rawUntestableField !== null
          ? Number(rawUntestableField)
          : faultRecords.some((f) => f.status === 'untestable')
            ? faultRecords.filter((f) => f.status === 'untestable').length
            : null;
      const undetected = Number(
        summary.undetectedFaults ??
          summary.undetected_faults ??
          Math.max(0, total - detected - aborted - (untestableRaw ?? 0)),
      );

      return {
        patterns,
        coverage: calculateCoverageMetrics({
          toolName: String(summary.tool ?? toolNameHint),
          faultModel,
          totalModeledFaults: Number.isFinite(total) ? total : 0,
          detectedFaults: Number.isFinite(detected) ? detected : 0,
          undetectedFaults: Number.isFinite(undetected) ? undetected : 0,
          abortedFaults: Number.isFinite(aborted) ? aborted : 0,
          untestableFaults:
            untestableRaw !== null && Number.isFinite(untestableRaw) ? untestableRaw : null,
          faultRecords,
        }),
      };
    } catch {
      // Fall through to text parser
    }
  }

  // Text log parser supporting Atalanta / Fault / generic ATPG summary formats
  const totalM = reportContent.match(/(?:Total\s+(?:number\s+of\s+)?(?:modeled\s+)?faults)\s*[:=]\s*(\d+)/i);
  const detM = reportContent.match(/(?:Number\s+of\s+detected\s+faults|Detected\s+faults)\s*[:=]\s*(\d+)/i);
  const undetM = reportContent.match(/(?:Number\s+of\s+undetected\s+faults|Undetected\s+faults)\s*[:=]\s*(\d+)/i);
  const abortM = reportContent.match(/(?:Number\s+of\s+aborted\s+faults|Aborted\s+faults)\s*[:=]\s*(\d+)/i);
  const untestM = reportContent.match(
    /(?:Number\s+of\s+(?:redundant|untestable)\s+faults|(?:Redundant|Untestable)\s+faults)\s*[:=]\s*(\d+)/i,
  );

  // Parse pattern lines like: "Pattern 1: PI=1011 SCAN=0101 -> PO=10 SCAN_OUT=1100" or Atalanta "1: 1011 10"
  let patIdx = 1;
  for (const rawLine of reportContent.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    const richPat = line.match(
      /^Pattern\s+(\d+)\s*:\s*PI=([01xXzZ]+)(?:\s+SCAN=([01xXzZ]+))?\s*->\s*PO=([01xXzZ]+)(?:\s+SCAN_OUT=([01xXzZ]+))?/i,
    );
    if (richPat) {
      patterns.push({
        patternIndex: Number.parseInt(richPat[1], 10),
        primaryInputs: richPat[2],
        scanLoadBits: richPat[3] ?? '',
        expectedOutputs: richPat[4],
        expectedScanUnload: richPat[5] ?? '',
        faultsDetectedByPattern: null,
      });
      continue;
    }

    const atalantaPat = line.match(/^(\d+)\s*:\s*([01xX]+)\s+([01xX]+)$/);
    if (atalantaPat) {
      patterns.push({
        patternIndex: Number.parseInt(atalantaPat[1], 10),
        primaryInputs: atalantaPat[2],
        scanLoadBits: '',
        expectedOutputs: atalantaPat[3],
        expectedScanUnload: '',
        faultsDetectedByPattern: null,
      });
      continue;
    }

    // Individual fault record lines: "FAULT u_and/A sa0 DETECTED pattern=1"
    const fltLine = line.match(
      /^FAULT\s+(\S+)\s+(sa0|sa1|str|stf)\s+(DETECTED|UNDETECTED|ABORTED|UNTESTABLE)(?:.*?pattern=(\d+))?/i,
    );
    if (fltLine) {
      faultRecords.push({
        id: `flt-${patIdx++}`,
        faultSite: fltLine[1],
        faultType: fltLine[2].toLowerCase() as FaultRecordItem['faultType'],
        status: fltLine[3].toLowerCase() as FaultRecordItem['status'],
        detectingPattern: fltLine[4] ? Number.parseInt(fltLine[4], 10) : null,
        hierarchy: fltLine[1].includes('/') ? fltLine[1].split('/')[0] : 'top',
      });
    }
  }

  const totalModeledFaults = totalM ? Number.parseInt(totalM[1], 10) : faultRecords.length;
  const detectedFaults = detM
    ? Number.parseInt(detM[1], 10)
    : faultRecords.filter((f) => f.status === 'detected').length;
  const abortedFaults = abortM
    ? Number.parseInt(abortM[1], 10)
    : faultRecords.filter((f) => f.status === 'aborted').length;
  const untestableFaults = untestM
    ? Number.parseInt(untestM[1], 10)
    : faultRecords.some((f) => f.status === 'untestable')
      ? faultRecords.filter((f) => f.status === 'untestable').length
      : null;
  const undetectedFaults = undetM
    ? Number.parseInt(undetM[1], 10)
    : Math.max(0, totalModeledFaults - detectedFaults - abortedFaults - (untestableFaults ?? 0));

  return {
    patterns,
    coverage: calculateCoverageMetrics({
      toolName: /atalanta/i.test(reportContent)
        ? 'Atalanta ATPG'
        : /fault/i.test(reportContent)
          ? 'Fault DFT'
          : toolNameHint,
      faultModel,
      totalModeledFaults,
      detectedFaults,
      undetectedFaults,
      abortedFaults,
      untestableFaults,
      faultRecords,
    }),
  };
}

/**
 * Generates a self-contained valid PDF 1.4 DFT Implementation Report strictly from real run records.
 */
export function buildDftPdfBytes(report: DftConsolidatedReport): Uint8Array {
  const escapePdf = (text: string): string =>
    text
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');

  const lines: string[] = [
    'VLSI STUDIO - DFT INTEGRATION & TESTABILITY REPORT',
    '====================================================================',
    `Report ID         : ${report.reportId}`,
    `Generated At      : ${report.generatedAt}`,
    `Design / Project  : ${report.lineage.projectTitle} (${report.lineage.topModule})`,
    `Synthesis Run ID  : ${report.lineage.synthesisRunId}`,
    `Scan Run ID       : ${report.lineage.scanInsertionRunId ?? 'Not Executed'}`,
    `ATPG Run ID       : ${report.lineage.atpgRunId ?? 'Not Executed'}`,
    `PDK / Library     : ${report.lineage.pdkId} (${report.lineage.libraryVersion})`,
    '',
    'TOOL VERSIONS:',
    ...(Object.keys(report.lineage.toolVersions).length > 0
      ? Object.entries(report.lineage.toolVersions).map(([k, v]) => `  - ${k}: ${v}`)
      : ['  - No local DFT binaries executed']),
    '',
    'SCAN INSERTION SUMMARY:',
    ...(report.scanInsertion
      ? [
          `  Status              : ${report.scanInsertion.status.toUpperCase()}`,
          `  Scan Architecture   : ${report.scanInsertion.config.scanArchitecture}`,
          `  Configured Chains   : ${report.scanInsertion.config.chainCount} (Extracted: ${report.scanInsertion.chains.length})`,
          `  Inserted Scan Cells : ${report.scanInsertion.insertedScanCellCount} (Original FFs: ${report.scanInsertion.originalSequentialCount})`,
          `  Target Scan Cell    : ${report.scanInsertion.config.targetScanCell}`,
        ]
      : ['  Not executed / unavailable']),
    '',
    'ATPG & FAULT COVERAGE SUMMARY:',
    ...(report.atpg
      ? [
          `  Status              : ${report.atpg.status.toUpperCase()}`,
          `  Fault Model         : ${report.atpg.config.faultModel}`,
          `  Generated Patterns  : ${report.atpg.patternCount}`,
          `  Total Modeled Faults: ${report.atpg.coverage.totalModeledFaults}`,
          `  Detected / Undetect : ${report.atpg.coverage.detectedFaults} / ${report.atpg.coverage.undetectedFaults}`,
          `  Aborted / Untestable: ${report.atpg.coverage.abortedFaults} / ${report.atpg.coverage.untestableFaults ?? 'N/A'}`,
          `  Fault Coverage      : ${report.atpg.coverage.faultCoveragePercent !== null ? `${report.atpg.coverage.faultCoveragePercent}% (${report.atpg.coverage.faultCoverageFormula})` : 'N/A'}`,
          `  Test Coverage       : ${report.atpg.coverage.testCoveragePercent !== null ? `${report.atpg.coverage.testCoveragePercent}% (${report.atpg.coverage.testCoverageFormula})` : 'N/A'}`,
        ]
      : ['  Not executed / unavailable']),
    '',
    'UNSUPPORTED CHECKS & KNOWN LIMITATIONS:',
    ...report.unsupportedChecks.map((u) => `  - ${u.capability}: ${u.reason}`),
    ...report.knownLimitations.map((l) => `  - ${l}`),
  ];

  const wrapped: string[] = [];
  for (const raw of lines) {
    if (raw.length <= 86) {
      wrapped.push(raw);
    } else {
      const words = raw.split(/\s+/);
      let cur = '';
      for (const w of words) {
        if (!cur) cur = w;
        else if (cur.length + 1 + w.length <= 86) cur += ` ${w}`;
        else {
          wrapped.push(cur);
          cur = `  ${w}`;
        }
      }
      if (cur) wrapped.push(cur);
    }
  }

  const linesPerPage = 58;
  const pages: string[][] = [];
  for (let i = 0; i < wrapped.length; i += linesPerPage) {
    pages.push(wrapped.slice(i, i + linesPerPage));
  }
  if (pages.length === 0) pages.push(['VLSI Studio DFT Report']);

  const objects: string[] = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  const pageIds = pages.map((_, idx) => 4 + idx * 2);
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>\nendobj\n`,
  );
  objects.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n');

  pages.forEach((pageLines, idx) => {
    const pageId = 4 + idx * 2;
    const streamId = pageId + 1;
    const cmds = ['BT', '/F1 9 Tf', '42 756 Td', '12 TL'];
    pageLines.forEach((ln, i) => {
      cmds.push(i === 0 ? `(${escapePdf(ln)}) Tj` : `T* (${escapePdf(ln)}) Tj`);
    });
    cmds.push('ET');
    const stream = cmds.join('\n');
    objects.push(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${streamId} 0 R >>\nendobj\n`,
    );
    objects.push(
      `${streamId} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
    );
  });

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

  return new TextEncoder().encode(pdf);
}
