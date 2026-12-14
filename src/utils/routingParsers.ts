import type {
  AntennaViolationItem,
  CongestionLayerSummary,
  CongestionReportData,
  DefBox,
  DefComponent,
  DefLayerUsage,
  DefNetConnection,
  DefPin,
  DefRoutedNet,
  DefViaInstance,
  DefWireSegment,
  DrcViolationItem,
  ParsedDefLayout,
  ParsedSpefReport,
  SpefNetParasitics,
  StageTimingSummary,
  TechRoutingLayerSpec,
  TimingPathSummary,
} from '../types/routing.ts';

/**
 * Parses real LEF technology routing & cut layer definitions.
 * Never fabricates dimensions if omitted from the LEF input.
 */
export function parseTechLefLayers(lefContent: string): TechRoutingLayerSpec[] {
  if (!lefContent || typeof lefContent !== 'string') return [];

  const layers: TechRoutingLayerSpec[] = [];
  const layerBlockRegex = /^\s*LAYER\s+([A-Za-z0-9_.-]+)\s*([\s\S]*?)^\s*END\s+\1\b/gm;

  let match: RegExpExecArray | null;
  while ((match = layerBlockRegex.exec(lefContent)) !== null) {
    const name = match[1];
    const body = match[2];
    const typeMatch = body.match(/\bTYPE\s+(ROUTING|CUT)\b/i);
    if (!typeMatch) continue;

    const type = typeMatch[1].toUpperCase() as 'ROUTING' | 'CUT';
    const dirMatch = body.match(/\bDIRECTION\s+(HORIZONTAL|VERTICAL)\b/i);
    const widthMatch = body.match(/\bWIDTH\s+([0-9]+(?:\.[0-9]+)?)\s*;/i);
    const spacingMatch = body.match(/\bSPACING\s+([0-9]+(?:\.[0-9]+)?)\b/i);
    const pitchMatch = body.match(/\bPITCH\s+([0-9]+(?:\.[0-9]+)?)\b/i);
    const areaMatch = body.match(/\bAREA\s+([0-9]+(?:\.[0-9]+)?)\s*;/i);

    layers.push({
      name,
      type,
      direction: dirMatch
        ? (dirMatch[1].toUpperCase() as 'HORIZONTAL' | 'VERTICAL')
        : 'UNKNOWN',
      widthUm: widthMatch ? Number.parseFloat(widthMatch[1]) : null,
      spacingUm: spacingMatch ? Number.parseFloat(spacingMatch[1]) : null,
      pitchUm: pitchMatch ? Number.parseFloat(pitchMatch[1]) : null,
      minAreaUm2: areaMatch ? Number.parseFloat(areaMatch[1]) : null,
    });
  }

  return layers;
}

function inferViaLayers(viaName: string, knownViaDefs: Map<string, { lower: string; upper: string }>): {
  lowerLayer: string;
  upperLayer: string;
} {
  const fromDef = knownViaDefs.get(viaName);
  if (fromDef) {
    return { lowerLayer: fromDef.lower, upperLayer: fromDef.upper };
  }
  const lower = viaName.toLowerCase();
  const mPair = lower.match(/m(?:et)?(\d+)[_-]?m(?:et)?(\d+)/);
  if (mPair) {
    return { lowerLayer: `met${mPair[1]}`, upperLayer: `met${mPair[2]}` };
  }
  const viaNum = lower.match(/via(\d+)/);
  if (viaNum) {
    const n = Number.parseInt(viaNum[1], 10);
    if (n === 1) return { lowerLayer: 'met1', upperLayer: 'met2' };
    if (n >= 2) return { lowerLayer: `met${n}`, upperLayer: `met${n + 1}` };
  }
  if (lower.includes('mcon') || lower.includes('licon')) {
    return { lowerLayer: 'li1', upperLayer: 'met1' };
  }
  return { lowerLayer: 'unknown', upperLayer: 'unknown' };
}

function classifyNetUse(rawUse: string | null, isSpecial: boolean): 'SIGNAL' | 'CLOCK' | 'POWER' | 'GROUND' {
  if (rawUse) {
    const upper = rawUse.toUpperCase();
    if (upper === 'CLOCK') return 'CLOCK';
    if (upper === 'POWER') return 'POWER';
    if (upper === 'GROUND') return 'GROUND';
    if (upper === 'SIGNAL') return 'SIGNAL';
  }
  return isSpecial ? 'POWER' : 'SIGNAL';
}

const OUTPUT_PIN_HINTS = new Set(['Y', 'Q', 'QN', 'X', 'Z', 'ZN', 'OUT', 'O', 'COUT', 'SUM', 'SO', 'LO', 'HI']);

function splitStatementBlocks(sectionBody: string): string[] {
  const statements: string[] = [];
  let current = '';
  for (const rawLine of sectionBody.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim();
    if (!line) continue;
    current = current ? `${current} ${line}` : line;
    if (current.endsWith(';')) {
      statements.push(current.slice(0, -1).trim());
      current = '';
    }
  }
  if (current.trim()) {
    statements.push(current.trim());
  }
  return statements;
}

function extractDefSection(defContent: string, sectionName: string): string | null {
  const re = new RegExp(
    `^\\s*${sectionName}\\s+\\d+\\s*;([\\s\\S]*?)^\\s*END\\s+${sectionName}\\b`,
    'm',
  );
  const m = defContent.match(re);
  return m ? m[1] : null;
}

function parseRoutedGeometryFromStatement(
  statement: string,
  netName: string,
  netUse: 'SIGNAL' | 'CLOCK' | 'POWER' | 'GROUND',
  dbuPerMicron: number,
  knownViaDefs: Map<string, { lower: string; upper: string }>,
  viaIdStart: number,
): { segments: DefWireSegment[]; vias: DefViaInstance[]; hasRoutedSection: boolean } {
  const routedMatch = statement.match(/\+\s*(?:ROUTED|FIXED|COVER)\s+([\s\S]*?)(?=\+\s*(?:USE|SOURCE|WEIGHT|PROPERTY|ORIGINAL|PATTERN|ESTCAP)\b|$)/i);
  if (!routedMatch) {
    return { segments: [], vias: [], hasRoutedSection: false };
  }

  const routedBody = routedMatch[1].trim();
  const paths = routedBody.split(/\bNEW\b/i).map((p) => p.trim()).filter(Boolean);
  const segments: DefWireSegment[] = [];
  const vias: DefViaInstance[] = [];
  let viaCounter = viaIdStart;

  for (const pathExpr of paths) {
    // Format: <layerName> [width] ( x1 y1 ) ( x2 y2 | * y2 | x2 * ) [viaName] ...
    const tokens = pathExpr.match(/\(\s*[-+*0-9]+\s+[-+*0-9]+(?:\s+[-+*0-9]+)?\s*\)|[^\s]+/g);
    if (!tokens || tokens.length < 2) continue;

    const layer = tokens[0];
    let idx = 1;
    let widthUm: number | null = null;

    // Optional width in DBU right after layer name (common in SPECIALNETS)
    if (tokens[idx] && /^\d+$/.test(tokens[idx])) {
      widthUm = Number.parseInt(tokens[idx], 10) / dbuPerMicron;
      idx++;
    }

    // Skip optional modifiers like + SHAPE STRIPE / TAPER / TAPERRULE <rule>
    let prevX: number | null = null;
    let prevY: number | null = null;

    while (idx < tokens.length) {
      const tok = tokens[idx];
      if (tok === '+' || tok === 'SHAPE' || tok === 'TAPER' || tok === 'STYLE' || tok === 'MASK') {
        idx++;
        if ((tok === 'SHAPE' || tok === 'STYLE' || tok === 'MASK') && idx < tokens.length) {
          idx++;
        }
        continue;
      }
      if (tok === 'TAPERRULE') {
        idx += 2;
        continue;
      }

      if (tok.startsWith('(') && tok.endsWith(')')) {
        const inner = tok.slice(1, -1).trim().split(/\s+/);
        if (inner.length >= 2) {
          const rawX = inner[0];
          const rawY = inner[1];
          const curX: number | null =
            rawX === '*' ? prevX : Number.parseInt(rawX, 10) / dbuPerMicron;
          const curY: number | null =
            rawY === '*' ? prevY : Number.parseInt(rawY, 10) / dbuPerMicron;

          if (
            prevX !== null &&
            prevY !== null &&
            curX !== null &&
            curY !== null &&
            !Number.isNaN(curX) &&
            !Number.isNaN(curY)
          ) {
            const lengthUm = Math.abs(curX - prevX) + Math.abs(curY - prevY);
            if (lengthUm > 0) {
              segments.push({
                layer,
                x1: Number(prevX.toFixed(4)),
                y1: Number(prevY.toFixed(4)),
                x2: Number(curX.toFixed(4)),
                y2: Number(curY.toFixed(4)),
                widthUm,
                netName,
                netUse,
                lengthUm: Number(lengthUm.toFixed(4)),
              });
            }
          }
          if (curX !== null && !Number.isNaN(curX)) prevX = curX;
          if (curY !== null && !Number.isNaN(curY)) prevY = curY;
        }
        idx++;
        continue;
      }

      // Otherwise treat non-keyword token after a coordinate as a VIA name
      if (prevX !== null && prevY !== null && /^[A-Za-z_][A-Za-z0-9_.-]*$/.test(tok)) {
        const upperTok = tok.toUpperCase();
        if (upperTok !== 'RECT' && upperTok !== 'POLYGON' && upperTok !== 'VIRTUAL') {
          const layerInfo = inferViaLayers(tok, knownViaDefs);
          vias.push({
            id: `via-${viaCounter++}`,
            viaType: tok,
            netName,
            netUse,
            x: Number(prevX.toFixed(4)),
            y: Number(prevY.toFixed(4)),
            lowerLayer: layerInfo.lowerLayer,
            upperLayer: layerInfo.upperLayer,
          });
        }
      }
      idx++;
    }
  }

  return { segments, vias, hasRoutedSection: true };
}

/**
 * Parses a genuine IEEE/Cadence DEF 5.8 routed design file.
 * Extracts actual die/core area, standard cells, I/O pins, signal/clock/power nets,
 * routed metal segments, vias, and per-layer wirelength statistics.
 */
export function parseRoutedDef(
  defContent: string,
  techLayers: TechRoutingLayerSpec[] = [],
): { ok: true; layout: ParsedDefLayout } | { ok: false; error: string } {
  if (!defContent || typeof defContent !== 'string' || defContent.trim().length === 0) {
    return { ok: false, error: 'DEF content is empty.' };
  }

  const designMatch = defContent.match(/^\s*DESIGN\s+([A-Za-z0-9_.$\\/-]+)\s*;/m);
  if (!designMatch) {
    return { ok: false, error: 'Invalid DEF file: missing DESIGN <name> ; header.' };
  }

  const versionMatch = defContent.match(/^\s*VERSION\s+([0-9.]+)\s*;/m);
  const unitsMatch = defContent.match(/^\s*UNITS\s+DISTANCE\s+MICRONS\s+(\d+)\s*;/m);
  const dbuPerMicron = unitsMatch ? Math.max(1, Number.parseInt(unitsMatch[1], 10)) : 1000;

  const dieMatch = defContent.match(
    /^\s*DIEAREA\s+\(\s*(-?\d+)\s+(-?\d+)\s*\)\s+\(\s*(-?\d+)\s+(-?\d+)\s*\)\s*;/m,
  );
  if (!dieMatch) {
    return { ok: false, error: 'Invalid DEF file: missing rectangular DIEAREA ( x1 y1 ) ( x2 y2 ) ; statement.' };
  }

  const dieArea: DefBox = {
    x1: Number.parseInt(dieMatch[1], 10) / dbuPerMicron,
    y1: Number.parseInt(dieMatch[2], 10) / dbuPerMicron,
    x2: Number.parseInt(dieMatch[3], 10) / dbuPerMicron,
    y2: Number.parseInt(dieMatch[4], 10) / dbuPerMicron,
  };

  // Parse ROW lines to derive actual core area bounding box
  const rowRegex = /^\s*ROW\s+\S+\s+\S+\s+(-?\d+)\s+(-?\d+)\s+\S+\s+DO\s+(\d+)\s+BY\s+(\d+)\s+STEP\s+(\d+)\s+(\d+)/gm;
  let rowMatch: RegExpExecArray | null;
  let rowCount = 0;
  let coreX1 = Infinity;
  let coreY1 = Infinity;
  let coreX2 = -Infinity;
  let coreY2 = -Infinity;
  let estimatedRowHeightUm = 2.72;

  const rowYCoords: number[] = [];
  while ((rowMatch = rowRegex.exec(defContent)) !== null) {
    rowCount++;
    const origX = Number.parseInt(rowMatch[1], 10) / dbuPerMicron;
    const origY = Number.parseInt(rowMatch[2], 10) / dbuPerMicron;
    const numX = Number.parseInt(rowMatch[3], 10);
    const stepX = Number.parseInt(rowMatch[5], 10) / dbuPerMicron;
    rowYCoords.push(origY);
    coreX1 = Math.min(coreX1, origX);
    coreY1 = Math.min(coreY1, origY);
    coreX2 = Math.max(coreX2, origX + numX * stepX);
    coreY2 = Math.max(coreY2, origY);
  }
  if (rowYCoords.length >= 2) {
    const sortedYs = [...new Set(rowYCoords)].sort((a, b) => a - b);
    if (sortedYs.length >= 2) {
      estimatedRowHeightUm = Math.max(0.5, sortedYs[1] - sortedYs[0]);
    }
  }
  const coreArea: DefBox | null =
    rowCount > 0 && Number.isFinite(coreX1)
      ? {
          x1: Number(coreX1.toFixed(4)),
          y1: Number(coreY1.toFixed(4)),
          x2: Number(coreX2.toFixed(4)),
          y2: Number((coreY2 + estimatedRowHeightUm).toFixed(4)),
        }
      : null;

  // Parse optional VIAS definitions in DEF so via layers are exact
  const knownViaDefs = new Map<string, { lower: string; upper: string }>();
  const viasSection = extractDefSection(defContent, 'VIAS');
  if (viasSection) {
    for (const stmt of splitStatementBlocks(viasSection)) {
      const m = stmt.match(/^-\s+([A-Za-z0-9_.-]+)\b/);
      if (!m) continue;
      const viaName = m[1];
      const rectLayers = Array.from(stmt.matchAll(/\+\s*RECT\s+([A-Za-z0-9_.-]+)/gi)).map((r) => r[1]);
      const metalLayers = rectLayers.filter((l) => !/via|cut|con/i.test(l));
      if (metalLayers.length >= 2) {
        knownViaDefs.set(viaName, { lower: metalLayers[0], upper: metalLayers[metalLayers.length - 1] });
      }
    }
  }

  // Parse COMPONENTS
  const components: DefComponent[] = [];
  const compSection = extractDefSection(defContent, 'COMPONENTS');
  if (compSection) {
    for (const stmt of splitStatementBlocks(compSection)) {
      const m = stmt.match(/^-\s+(\S+)\s+(\S+)/);
      if (!m) continue;
      const name = m[1];
      const macro = m[2];
      const locMatch = stmt.match(/\+\s*(PLACED|FIXED|COVER)\s+\(\s*(-?\d+)\s+(-?\d+)\s*\)\s+(\S+)/i);
      const status = locMatch ? (locMatch[1].toUpperCase() as 'PLACED' | 'FIXED' | 'COVER') : 'UNPLACED';
      const x = locMatch ? Number.parseInt(locMatch[2], 10) / dbuPerMicron : 0;
      const y = locMatch ? Number.parseInt(locMatch[3], 10) / dbuPerMicron : 0;
      const orientation = locMatch ? locMatch[4] : 'N';
      const isMacro = /sram|ram|rom|pll|macro|pad/i.test(macro);

      components.push({
        name,
        macro,
        status,
        x: Number(x.toFixed(4)),
        y: Number(y.toFixed(4)),
        orientation,
        widthUm: isMacro ? 14 : /dff|sdff|reg/i.test(macro) ? 4.6 : 2.3,
        heightUm: isMacro ? 14 : estimatedRowHeightUm,
        isMacro,
      });
    }
  }

  // Parse PINS
  const pins: DefPin[] = [];
  const pinSection = extractDefSection(defContent, 'PINS');
  if (pinSection) {
    for (const stmt of splitStatementBlocks(pinSection)) {
      const m = stmt.match(/^-\s+(\S+)\s+\+\s*NET\s+(\S+)/i);
      if (!m) continue;
      const name = m[1];
      const netName = m[2];
      const dirMatch = stmt.match(/\+\s*DIRECTION\s+(INPUT|OUTPUT|INOUT|FEEDTHRU)/i);
      const useMatch = stmt.match(/\+\s*USE\s+(SIGNAL|CLOCK|POWER|GROUND)/i);
      const layerMatch = stmt.match(/\+\s*LAYER\s+(\S+)/i);
      const locMatch = stmt.match(/\+\s*(PLACED|FIXED|COVER)\s+\(\s*(-?\d+)\s+(-?\d+)\s*\)/i);

      pins.push({
        name,
        netName,
        direction: dirMatch ? (dirMatch[1].toUpperCase() as DefPin['direction']) : 'UNKNOWN',
        use: useMatch ? (useMatch[1].toUpperCase() as DefPin['use']) : 'SIGNAL',
        layer: layerMatch ? layerMatch[1] : null,
        x: locMatch ? Number((Number.parseInt(locMatch[2], 10) / dbuPerMicron).toFixed(4)) : 0,
        y: locMatch ? Number((Number.parseInt(locMatch[3], 10) / dbuPerMicron).toFixed(4)) : 0,
        status: locMatch ? locMatch[1].toUpperCase() : 'UNPLACED',
      });
    }
  }
  const pinByName = new Map(pins.map((p) => [p.name, p]));

  const allSegments: DefWireSegment[] = [];
  const allVias: DefViaInstance[] = [];
  let nextViaId = 1;

  const parseNetsBlock = (sectionBody: string | null, isSpecial: boolean): DefRoutedNet[] => {
    if (!sectionBody) return [];
    const parsedNets: DefRoutedNet[] = [];

    for (const stmt of splitStatementBlocks(sectionBody)) {
      const nameMatch = stmt.match(/^-\s+(\S+)/);
      if (!nameMatch) continue;
      const netName = nameMatch[1];
      const useMatch = stmt.match(/\+\s*USE\s+(SIGNAL|CLOCK|POWER|GROUND)/i);
      const netUse = classifyNetUse(useMatch ? useMatch[1] : null, isSpecial);

      // Extract ( inst pin ) connectivity before the first '+' clause
      const beforePlus = stmt.split(/\+/)[0];
      const connections: DefNetConnection[] = [];
      const connRegex = /\(\s*(\S+)\s+(\S+)\s*\)/g;
      let connMatch: RegExpExecArray | null;
      while ((connMatch = connRegex.exec(beforePlus)) !== null) {
        const inst = connMatch[1];
        const pin = connMatch[2];
        connections.push({
          instance: inst,
          pin,
          isIoPin: inst === 'PIN',
        });
      }

      // Identify driver vs sinks from real pin directions and standard cell pin naming
      let driver: DefNetConnection | null = null;
      const sinks: DefNetConnection[] = [];
      for (const conn of connections) {
        if (conn.isIoPin) {
          const ioPin = pinByName.get(conn.pin);
          if (ioPin?.direction === 'INPUT' && !driver) {
            driver = conn;
          } else {
            sinks.push(conn);
          }
        } else if (OUTPUT_PIN_HINTS.has(conn.pin.toUpperCase()) && !driver) {
          driver = conn;
        } else {
          sinks.push(conn);
        }
      }
      if (!driver && connections.length > 0) {
        driver = connections[0];
        sinks.splice(0, sinks.length, ...connections.slice(1));
      }

      const geom = parseRoutedGeometryFromStatement(
        stmt,
        netName,
        netUse,
        dbuPerMicron,
        knownViaDefs,
        nextViaId,
      );
      nextViaId += geom.vias.length;

      allSegments.push(...geom.segments);
      allVias.push(...geom.vias);

      const wirelengthUm = Number(
        geom.segments.reduce((acc, s) => acc + s.lengthUm, 0).toFixed(4),
      );
      const layersUsed = Array.from(new Set(geom.segments.map((s) => s.layer)));

      parsedNets.push({
        name: netName,
        use: netUse,
        isSpecial,
        routed: geom.segments.length > 0 || geom.vias.length > 0,
        connections,
        driver,
        sinks,
        segments: geom.segments,
        vias: geom.vias,
        layersUsed,
        wirelengthUm,
      });
    }

    return parsedNets;
  };

  const nets = parseNetsBlock(extractDefSection(defContent, 'NETS'), false);
  const specialNets = parseNetsBlock(extractDefSection(defContent, 'SPECIALNETS'), true);

  // Build per-layer wire statistics merged with real LEF specs (never fabricating missing LEF widths/spacings)
  const techByName = new Map(techLayers.map((l) => [l.name, l]));
  const layerStatsMap = new Map<string, DefLayerUsage>();

  for (const spec of techLayers) {
    if (spec.type === 'ROUTING') {
      layerStatsMap.set(spec.name, {
        layer: spec.name,
        type: 'ROUTING',
        direction: spec.direction,
        widthUm: spec.widthUm,
        spacingUm: spec.spacingUm,
        wireCount: 0,
        wirelengthUm: 0,
      });
    }
  }

  for (const seg of allSegments) {
    let entry = layerStatsMap.get(seg.layer);
    if (!entry) {
      const spec = techByName.get(seg.layer);
      entry = {
        layer: seg.layer,
        type: spec?.type ?? 'ROUTING',
        direction: spec?.direction ?? 'UNKNOWN',
        widthUm: spec?.widthUm ?? seg.widthUm,
        spacingUm: spec?.spacingUm ?? null,
        wireCount: 0,
        wirelengthUm: 0,
      };
      layerStatsMap.set(seg.layer, entry);
    }
    entry.wireCount += 1;
    entry.wirelengthUm = Number((entry.wirelengthUm + seg.lengthUm).toFixed(4));
  }

  const viaCountByType: Record<string, number> = {};
  for (const v of allVias) {
    viaCountByType[v.viaType] = (viaCountByType[v.viaType] ?? 0) + 1;
  }

  const routedNetsCount = nets.filter((n) => n.routed).length;
  const unroutedNetsCount = nets.filter((n) => !n.routed).length;
  const routedSignalNets = nets.filter((n) => n.routed && n.use === 'SIGNAL').length;
  const clockNets = nets.filter((n) => n.use === 'CLOCK').length;
  const powerNets =
    specialNets.filter((n) => n.use === 'POWER' || n.use === 'GROUND').length +
    nets.filter((n) => n.use === 'POWER' || n.use === 'GROUND').length;
  const totalWirelengthUm = Number(
    allSegments.reduce((acc, s) => acc + s.lengthUm, 0).toFixed(4),
  );
  const completionPercent =
    nets.length > 0 ? Number(((routedNetsCount / nets.length) * 100).toFixed(2)) : null;

  return {
    ok: true,
    layout: {
      designName: designMatch[1],
      defVersion: versionMatch ? versionMatch[1] : '5.8',
      dbuPerMicron,
      dieArea,
      coreArea,
      rowCount,
      components,
      pins,
      nets,
      specialNets,
      segments: allSegments,
      vias: allVias,
      layerUsage: Array.from(layerStatsMap.values()),
      viaCountByType,
      stats: {
        totalNets: nets.length,
        routedNets: routedNetsCount,
        unroutedNets: unroutedNetsCount,
        routedSignalNets,
        clockNets,
        powerNets,
        totalWirelengthUm,
        totalViaCount: allVias.length,
        completionPercent,
        componentCount: components.length,
        fixedComponentCount: components.filter((c) => c.status === 'FIXED').length,
        macroCount: components.filter((c) => c.isMacro).length,
      },
    },
  };
}

/**
 * Parses OpenROAD / TritonRoute DRC report files (.drc / .rpt).
 */
export function parseDrcReport(reportContent: string): DrcViolationItem[] {
  if (!reportContent || typeof reportContent !== 'string') return [];

  const violations: DrcViolationItem[] = [];
  const blocks = reportContent.split(/(?=violation\s+type:)/i);
  let counter = 1;

  for (const block of blocks) {
    const typeMatch = block.match(/violation\s+type:\s*(.+)/i);
    if (!typeMatch) continue;

    const violationType = typeMatch[1].trim();
    const srcsMatch = block.match(/srcs:\s*(.+)/i);
    const bboxMatch = block.match(
      /bbox\s*=\s*\(\s*(-?[0-9.]+)\s*,\s*(-?[0-9.]+)\s*\)\s*-\s*\(\s*(-?[0-9.]+)\s*,\s*(-?[0-9.]+)\s*\)\s*on\s+Layer\s+([A-Za-z0-9_.-]+)/i,
    );

    const affectedObjects = srcsMatch
      ? srcsMatch[1]
          .split(/\s+/)
          .map((s) => s.trim())
          .filter((s) => s.length > 0 && s !== 'type:net' && s !== 'type:inst')
      : [];

    const bbox: DefBox = bboxMatch
      ? {
          x1: Number.parseFloat(bboxMatch[1]),
          y1: Number.parseFloat(bboxMatch[2]),
          x2: Number.parseFloat(bboxMatch[3]),
          y2: Number.parseFloat(bboxMatch[4]),
        }
      : { x1: 0, y1: 0, x2: 0, y2: 0 };

    const layer = bboxMatch ? bboxMatch[5] : 'unknown';

    violations.push({
      id: `drc-${counter++}`,
      violationType,
      description: `${violationType} on layer ${layer}`,
      layer,
      bbox,
      affectedObjects,
      severity: /short|open|spacing|width|enclosure/i.test(violationType) ? 'error' : 'warning',
    });
  }

  return violations;
}

/**
 * Parses OpenROAD check_antennas log output.
 */
export function parseAntennaReport(logContent: string): AntennaViolationItem[] {
  if (!logContent || typeof logContent !== 'string') return [];

  const items: AntennaViolationItem[] = [];
  const lines = logContent.split(/\r?\n/);
  let currentNet = '';
  let currentPin = '';
  let counter = 1;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Single-line OpenROAD ANT warning format:
    // [WARNING ANT-0002] Net pipe_mid pin stage2_ff/D violates antenna ratio on layer met2 (ratio: 425.6, limit: 400.0)
    const inlineAntMatch = line.match(
      /Net\s+(\S+)\s+pin\s+(\S+)\s+violates\s+antenna\s+ratio\s+on\s+layer\s+(\S+)(?:.*?ratio:\s*([0-9.]+))?(?:.*?limit:\s*([0-9.]+))?/i,
    );
    if (inlineAntMatch) {
      items.push({
        id: `ant-${counter++}`,
        netName: inlineAntMatch[1],
        pinName: inlineAntMatch[2],
        layer: inlineAntMatch[3],
        partialRatio: inlineAntMatch[4] ? Number.parseFloat(inlineAntMatch[4]) : null,
        cumulativeRatio: null,
        maxAllowedRatio: inlineAntMatch[5] ? Number.parseFloat(inlineAntMatch[5]) : null,
        repaired: false,
        rawLine: line,
      });
      continue;
    }

    const netMatch = line.match(/^Net:\s*(\S+)/i);
    if (netMatch) {
      currentNet = netMatch[1];
      continue;
    }
    const pinMatch = line.match(/^Pin:\s*(\S+)/i);
    if (pinMatch) {
      currentPin = pinMatch[1];
      continue;
    }
    const layerMatch = line.match(/Layer:\s*(\S+)/i);
    const partialMatch = line.match(/Partial\s+area\s+ratio:\s*([0-9.]+).*?(?:Required|Max)\s+ratio:\s*([0-9.]+)/i);
    const cumMatch = line.match(/Cumulative\s+area\s+ratio:\s*([0-9.]+).*?(?:Required|Max)\s+ratio:\s*([0-9.]+)/i);

    if (/\b0\s+(?:pin\s+|net\s+)?violations?\b/i.test(line)) {
      continue;
    }

    if (/VIOLATION/i.test(line) || partialMatch || cumMatch) {
      const layer = layerMatch ? layerMatch[1] : 'unknown';
      const partialRatio = partialMatch ? Number.parseFloat(partialMatch[1]) : null;
      const cumulativeRatio = cumMatch ? Number.parseFloat(cumMatch[1]) : null;
      const maxAllowedRatio = partialMatch
        ? Number.parseFloat(partialMatch[2])
        : cumMatch
          ? Number.parseFloat(cumMatch[2])
          : null;

      if (currentNet || /VIOLATION/i.test(line)) {
        items.push({
          id: `ant-${counter++}`,
          netName: currentNet || 'unknown',
          pinName: currentPin || 'unknown',
          layer,
          partialRatio,
          cumulativeRatio,
          maxAllowedRatio,
          repaired: false,
          rawLine: line,
        });
      }
    }
  }

  return items;
}

/**
 * Parses OpenROAD global_route congestion table output.
 */
export function parseGlobalRouteCongestion(logContent: string): CongestionReportData {
  if (!logContent || typeof logContent !== 'string') {
    return {
      source: 'global_route',
      available: false,
      horizontalOverflow: null,
      verticalOverflow: null,
      totalOverflow: null,
      layers: [],
      warnings: [],
    };
  }

  const layers: CongestionLayerSummary[] = [];
  const warnings: string[] = [];
  let totalOverflow: number | null = null;
  let horizontalOverflow = 0;
  let verticalOverflow = 0;
  let hasDirectional = false;

  for (const rawLine of logContent.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    if (/\[WARNING\s+GRT-/i.test(line) || (/congestion/i.test(line) && /warning/i.test(line))) {
      warnings.push(line);
    }

    // Total summary row:
    // Total   45400   13840   30.48%   1 / 0 / 2
    const totalMatch = line.match(/^Total\s+(\d+)\s+(\d+)\s+([0-9.]+)%\s+(\d+)\s*\/\s*(\d+)\s*\/\s*(\d+)/i);
    if (totalMatch) {
      const maxH = Number.parseInt(totalMatch[4], 10);
      const maxV = Number.parseInt(totalMatch[5], 10);
      const tot = Number.parseInt(totalMatch[6], 10);
      if (!hasDirectional) {
        horizontalOverflow = maxH;
        verticalOverflow = maxV;
        hasDirectional = true;
      }
      totalOverflow = tot;
      continue;
    }

    // Legacy OpenROAD GRT congestion row with explicit Direction column:
    // met1     Horizontal    1200      420     35.00%     0 / 0 / 0
    const dirRowMatch = line.match(
      /^([A-Za-z0-9_.-]+)\s+(Horizontal|Vertical)\s+(\d+)\s+(\d+)\s+([0-9.]+)%\s+(\d+)\s*\/\s*(\d+)\s*\/\s*(\d+)/i,
    );
    if (dirRowMatch) {
      const dir = dirRowMatch[2].toUpperCase() as 'HORIZONTAL' | 'VERTICAL';
      const resource = Number.parseInt(dirRowMatch[3], 10);
      const demand = Number.parseInt(dirRowMatch[4], 10);
      const usagePercent = Number.parseFloat(dirRowMatch[5]);
      const overflow = Number.parseInt(dirRowMatch[7], 10);
      const maxOverflow = Number.parseInt(dirRowMatch[8], 10);

      layers.push({
        layer: dirRowMatch[1],
        direction: dir,
        resource,
        demand,
        usagePercent,
        totalOverflow: overflow,
        maxOverflow,
      });

      hasDirectional = true;
      if (dir === 'HORIZONTAL') horizontalOverflow += overflow;
      else verticalOverflow += overflow;
      continue;
    }

    // Modern OpenROAD 2.0 GRT-0096 congestion row:
    // met1     12400    3100    25.00%    0 / 0 / 0   (Max H / Max V / Total Overflow)
    const modernRowMatch = line.match(
      /^([A-Za-z][A-Za-z0-9_.-]*)\s+(\d+)\s+(\d+)\s+([0-9.]+)%\s+(\d+)\s*\/\s*(\d+)\s*\/\s*(\d+)/i,
    );
    if (modernRowMatch && modernRowMatch[1].toLowerCase() !== 'total') {
      const maxH = Number.parseInt(modernRowMatch[5], 10);
      const maxV = Number.parseInt(modernRowMatch[6], 10);
      const rowTotalOverflow = Number.parseInt(modernRowMatch[7], 10);

      layers.push({
        layer: modernRowMatch[1],
        direction: 'UNKNOWN',
        resource: Number.parseInt(modernRowMatch[2], 10),
        demand: Number.parseInt(modernRowMatch[3], 10),
        usagePercent: Number.parseFloat(modernRowMatch[4]),
        totalOverflow: rowTotalOverflow,
        maxOverflow: Math.max(maxH, maxV),
      });
    }
  }

  const available = layers.length > 0 || totalOverflow !== null;
  const computedSum = layers.reduce((acc, l) => acc + l.totalOverflow, 0);
  return {
    source: 'global_route',
    available,
    horizontalOverflow: hasDirectional ? horizontalOverflow : null,
    verticalOverflow: hasDirectional ? verticalOverflow : null,
    totalOverflow: totalOverflow ?? (layers.length > 0 ? computedSum : null),
    layers,
    warnings,
  };
}

/**
 * Parses IEEE 1481 SPEF parasitic files generated by OpenRCX / OpenROAD.
 */
export function parseSpefContent(spefContent: string): ParsedSpefReport {
  if (!spefContent || typeof spefContent !== 'string' || !spefContent.includes('*D_NET')) {
    return {
      available: false,
      designName: null,
      capacitanceUnit: 'PF',
      resistanceUnit: 'OHM',
      nets: [],
      totalNetCount: 0,
    };
  }

  const designMatch = spefContent.match(/\*DESIGN\s+"([^"]+)"/);
  const cUnitMatch = spefContent.match(/\*C_UNIT\s+([0-9.]+\s+\S+)/);
  const rUnitMatch = spefContent.match(/\*R_UNIT\s+([0-9.]+\s+\S+)/);

  const nameMap = new Map<string, string>();
  const nameMapSection = spefContent.match(/\*NAME_MAP([\s\S]*?)(?=\*PORTS|\*D_NET|$)/);
  if (nameMapSection) {
    for (const line of nameMapSection[1].split(/\r?\n/)) {
      const m = line.trim().match(/^(\*\d+)\s+(.+)$/);
      if (m) nameMap.set(m[1], m[2].trim());
    }
  }

  const resolveName = (token: string): string => nameMap.get(token) ?? token;

  const nets: SpefNetParasitics[] = [];
  const netRegex = /\*D_NET\s+(\S+)\s+([0-9.eE+-]+)([\s\S]*?)\*END\b/g;
  let netMatch: RegExpExecArray | null;

  while ((netMatch = netRegex.exec(spefContent)) !== null) {
    const netName = resolveName(netMatch[1]);
    const totalCapacitancePf = Number.parseFloat(netMatch[2]);
    const body = netMatch[3];

    let couplingCapacitancePf = 0;
    let totalResistanceOhm = 0;
    let capacitorCount = 0;
    let resistorCount = 0;

    const capSection = body.match(/\*CAP([\s\S]*?)(?=\*RES|\*END|$)/);
    if (capSection) {
      for (const rawLine of capSection[1].split(/\r?\n/)) {
        const parts = rawLine.trim().split(/\s+/);
        if (parts.length === 3 && /^\d+$/.test(parts[0])) {
          capacitorCount++;
        } else if (parts.length === 4 && /^\d+$/.test(parts[0])) {
          // Coupling capacitor between two nodes: id node1 node2 value
          capacitorCount++;
          const val = Number.parseFloat(parts[3]);
          if (Number.isFinite(val)) couplingCapacitancePf += val;
        }
      }
    }

    const resSection = body.match(/\*RES([\s\S]*?)(?=\*END|$)/);
    if (resSection) {
      for (const rawLine of resSection[1].split(/\r?\n/)) {
        const parts = rawLine.trim().split(/\s+/);
        if (parts.length === 4 && /^\d+$/.test(parts[0])) {
          resistorCount++;
          const val = Number.parseFloat(parts[3]);
          if (Number.isFinite(val)) totalResistanceOhm += val;
        }
      }
    }

    nets.push({
      netName,
      totalCapacitancePf: Number((Number.isFinite(totalCapacitancePf) ? totalCapacitancePf : 0).toFixed(6)),
      couplingCapacitancePf: Number(couplingCapacitancePf.toFixed(6)),
      totalResistanceOhm: Number(totalResistanceOhm.toFixed(4)),
      capacitorCount,
      resistorCount,
    });
  }

  return {
    available: nets.length > 0,
    designName: designMatch ? designMatch[1] : null,
    capacitanceUnit: cUnitMatch ? cUnitMatch[1] : '1 PF',
    resistanceUnit: rUnitMatch ? rUnitMatch[1] : '1 OHM',
    nets,
    totalNetCount: nets.length,
  };
}

/**
 * Parses OpenSTA timing reports (report_checks / report_wns / report_tns).
 */
export function parseOpenStaReport(
  reportContent: string,
  stage: 'pre-cts' | 'post-cts' | 'post-route',
): StageTimingSummary {
  if (!reportContent || typeof reportContent !== 'string') {
    return {
      stage,
      available: false,
      wnsNs: null,
      tnsNs: null,
      worstHoldSlackNs: null,
      holdTnsNs: null,
      violationCount: 0,
      paths: [],
      notes: [],
    };
  }

  const paths: TimingPathSummary[] = [];
  const blocks = reportContent.split(/(?=Startpoint:)/);

  for (const block of blocks) {
    const startMatch = block.match(/Startpoint:\s*(\S+)/);
    const endMatch = block.match(/Endpoint:\s*(\S+)/);
    if (!startMatch || !endMatch) continue;

    const pathTypeMatch = block.match(/Path\s+Type:\s*(min|max)/i);
    const pathType: 'setup' | 'hold' = pathTypeMatch?.[1].toLowerCase() === 'min' ? 'hold' : 'setup';
    const clockMatch = block.match(/Path\s+Group:\s*(\S+)/);
    const dataArrivalMatch = block.match(/([0-9.-]+)\s+data\s+arrival\s+time/i);
    const clockArrivalMatch = block.match(/([0-9.-]+)\s+clock\s+\S+\s+\(rise|fall\s+edge\)/i);
    const slackMatch = block.match(/([0-9.-]+)\s+slack\s+\((MET|VIOLATED)\)/i);

    const slackNs = slackMatch ? Number.parseFloat(slackMatch[1]) : null;
    const violated = slackMatch ? slackMatch[2].toUpperCase() === 'VIOLATED' : false;

    paths.push({
      stage,
      pathType,
      startpoint: startMatch[1],
      endpoint: endMatch[1],
      clockName: clockMatch ? clockMatch[1] : null,
      dataPathDelayNs: dataArrivalMatch ? Number.parseFloat(dataArrivalMatch[1]) : null,
      clockPathDelayNs: clockArrivalMatch ? Number.parseFloat(clockArrivalMatch[1]) : null,
      slackNs,
      violated,
    });
  }

  const wnsMatch = reportContent.match(/wns\s+(?:max\s+)?([0-9.-]+)/i);
  const tnsMatch = reportContent.match(/tns\s+(?:max\s+)?([0-9.-]+)/i);

  const setupSlacks = paths.filter((p) => p.pathType === 'setup' && p.slackNs !== null).map((p) => p.slackNs as number);
  const holdSlacks = paths.filter((p) => p.pathType === 'hold' && p.slackNs !== null).map((p) => p.slackNs as number);

  const wnsNs = wnsMatch
    ? Number.parseFloat(wnsMatch[1])
    : setupSlacks.length > 0
      ? Math.min(...setupSlacks)
      : null;
  const tnsNs = tnsMatch ? Number.parseFloat(tnsMatch[1]) : null;
  const worstHoldSlackNs = holdSlacks.length > 0 ? Math.min(...holdSlacks) : null;
  const violationCount = paths.filter((p) => p.violated).length;

  return {
    stage,
    available: paths.length > 0 || wnsNs !== null,
    wnsNs,
    tnsNs,
    worstHoldSlackNs,
    holdTnsNs: null,
    violationCount,
    paths,
    notes: [],
  };
}
