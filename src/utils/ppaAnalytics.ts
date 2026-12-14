import type {
  ParetoAnalysisResult,
  ParetoCandidatePoint,
  ParetoObjectiveKey,
  PowerAnalysisMethod,
  PpaAreaMetrics,
  PpaCellPowerEntry,
  PpaCellTypeEntry,
  PpaComparisonResult,
  PpaCompatibilityResult,
  PpaDesignRunRecord,
  PpaExperimentRecord,
  PpaMetricDelta,
  PpaMetricProvenance,
  PpaPowerAssumptions,
  PpaPowerMetrics,
  PpaReportPayload,
  PpaStage,
  PpaTimingMetrics,
  PpaTimingPathDetail,
  PpaTimingPathSegment,
} from '../types/ppa.ts';
import type { RoutingExecutionResponse } from '../types/routing.ts';
import { PPA_ENGINEERING_AUTHORITY_NOTICE } from '../data/ppaReferenceDatasets.ts';

/**
 * Known SKY130 HD Liberty cell areas (µm²) used ONLY when a genuine Liberty-backed
 * report already confirms SKY130 HD standard-cell mapping.
 */
const SKY130_HD_UNIT_AREA_UM2: Record<string, number> = {
  sky130_fd_sc_hd__dfxtp_1: 18.768,
  sky130_fd_sc_hd__dfxtp_2: 20.019,
  sky130_fd_sc_hd__dfrtp_1: 21.270,
  sky130_fd_sc_hd__dfstp_1: 21.270,
  sky130_fd_sc_hd__dlclkp_1: 12.512,
  sky130_fd_sc_hd__and2_1: 5.005,
  sky130_fd_sc_hd__and2_2: 6.256,
  sky130_fd_sc_hd__nand2_1: 3.754,
  sky130_fd_sc_hd__nor2_1: 3.754,
  sky130_fd_sc_hd__or2_1: 5.005,
  sky130_fd_sc_hd__xor2_1: 8.758,
  sky130_fd_sc_hd__xnor2_1: 8.758,
  sky130_fd_sc_hd__mux2_1: 6.256,
  sky130_fd_sc_hd__a21oi_1: 6.256,
  sky130_fd_sc_hd__o21ai_1: 6.256,
  sky130_fd_sc_hd__buf_1: 3.754,
  sky130_fd_sc_hd__buf_2: 3.754,
  sky130_fd_sc_hd__buf_4: 5.005,
  sky130_fd_sc_hd__inv_1: 2.502,
  sky130_fd_sc_hd__inv_2: 3.754,
  sky130_fd_sc_hd__clkbuf_2: 5.005,
  sky130_fd_sc_hd__clkbuf_4: 6.256,
  sky130_fd_sc_hd__clkinv_2: 3.754,
};

export function classifyCellCategory(
  cellType: string,
): 'combinational' | 'sequential' | 'buffer_inverter' | 'macro' | 'other' {
  const lower = cellType.toLowerCase();
  if (/(sram|rom|macro|pll|adc|dac|ram\d)/.test(lower)) {
    return 'macro';
  }
  if (
    /(dff|sdff|dffe|dfxtp|dfrtp|dfstp|dfbbp|dlxtp|dlrtp|latch|dlclkp|flop|reg_)/.test(lower)
  ) {
    return 'sequential';
  }
  if (/(clkbuf|clkinv|__buf_|__inv_|dlygate|dlymetal|\$_buf_|\$_not_|^buf|^inv)/.test(lower)) {
    return 'buffer_inverter';
  }
  if (
    /(and|or|nand|nor|xor|xnor|mux|aoi|oai|fa_|ha_|maj|add|sub|cmp|lut|\$)/.test(lower) ||
    lower.includes('sky130_fd_sc_')
  ) {
    return 'combinational';
  }
  return 'other';
}

function roundTo(n: number, decimals = 3): number {
  const factor = Math.pow(10, decimals);
  return Math.round(n * factor) / factor;
}

export interface ParseAreaOptions {
  provenance?: PpaMetricProvenance;
  dieAreaUm2?: number | null;
  coreAreaUm2?: number | null;
}

/**
 * Parses genuine Yosys `stat` / `stat -liberty` and OpenROAD `report_design_area` outputs.
 * ENGINEERING INTEGRITY RULE:
 * Never computes or guesses physical silicon area (µm²) from RTL line counts or unmapped gate counts.
 * `totalCellAreaUm2` is populated ONLY when the tool report explicitly reports Liberty/DEF area.
 */
export function parseYosysAreaReport(
  reportText: string,
  options: ParseAreaOptions = {},
): PpaAreaMetrics {
  const trimmed = reportText.trim();
  if (!trimmed) {
    return {
      available: false,
      provenance: 'unavailable',
      libraryBacked: false,
      totalCellAreaUm2: null,
      combinationalAreaUm2: null,
      sequentialAreaUm2: null,
      bufferInverterAreaUm2: null,
      macroAreaUm2: null,
      standardCellCount: null,
      combinationalCellCount: null,
      sequentialCellCount: null,
      bufferInverterCount: null,
      dieAreaUm2: options.dieAreaUm2 ?? null,
      coreAreaUm2: options.coreAreaUm2 ?? null,
      placementUtilizationPercent: null,
      cellDistribution: [],
      missingReason: 'No Yosys stat or OpenROAD area report text provided.',
    };
  }

  const lines = trimmed.split(/\r?\n/);
  const cellCounts = new Map<string, number>();
  let explicitCellCount: number | null = null;
  let totalCellAreaUm2: number | null = null;
  let dieAreaUm2: number | null = options.dieAreaUm2 ?? null;
  let coreAreaUm2: number | null = options.coreAreaUm2 ?? null;
  let placementUtilizationPercent: number | null = null;

  let insideCellList = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      insideCellList = false;
      continue;
    }

    const totalCellsMatch = /^Number of cells:\s*(\d+)/i.exec(line);
    if (totalCellsMatch) {
      explicitCellCount = Number(totalCellsMatch[1]);
      insideCellList = true;
      continue;
    }

    // Yosys: "Chip area for module '\up_counter_4bit': 146.390000" or "Chip area for top module '...': 146.39"
    const chipAreaMatch = /Chip area for (?:top )?module\s+[^:]+:\s*([0-9]+(?:\.[0-9]+)?)/i.exec(line);
    if (chipAreaMatch) {
      totalCellAreaUm2 = Number(chipAreaMatch[1]);
      insideCellList = false;
      continue;
    }

    // OpenROAD: "Design area 185 u^2 51% utilization." or "Design area 185.12 um^2 51.42% utilization."
    const openroadDesignAreaMatch =
      /Design area\s+([0-9]+(?:\.[0-9]+)?)\s*(?:u\^2|um\^2|µm²|um2)(?:\s+([0-9]+(?:\.[0-9]+)?)\s*%\s*utilization)?/i.exec(
        line,
      );
    if (openroadDesignAreaMatch) {
      totalCellAreaUm2 = Number(openroadDesignAreaMatch[1]);
      if (openroadDesignAreaMatch[2]) {
        placementUtilizationPercent = Number(openroadDesignAreaMatch[2]);
      }
      insideCellList = false;
      continue;
    }

    const dieMatch = /Die\s*area\s*[:=]\s*([0-9]+(?:\.[0-9]+)?)/i.exec(line);
    if (dieMatch) {
      dieAreaUm2 = Number(dieMatch[1]);
      continue;
    }

    const coreMatch = /Core\s*area\s*[:=]\s*([0-9]+(?:\.[0-9]+)?)/i.exec(line);
    if (coreMatch) {
      coreAreaUm2 = Number(coreMatch[1]);
      continue;
    }

    const utilMatch = /(?:Placement\s+)?Utilization\s*[:=]\s*([0-9]+(?:\.[0-9]+)?)\s*%/i.exec(line);
    if (utilMatch) {
      placementUtilizationPercent = Number(utilMatch[1]);
      continue;
    }

    if (
      /^(Number of|Wire|Public|Memory|Process|Chip area|Design area|Printing|===|---)/i.test(line)
    ) {
      if (!/^Number of cells:/i.test(line)) {
        insideCellList = false;
      }
      continue;
    }

    // Yosys cell breakdown lines:
    //   "sky130_fd_sc_hd__dfxtp_1        4" OR "4   sky130_fd_sc_hd__dfxtp_1"
    if (insideCellList || /sky130_fd_sc_|\$_[A-Z0-9_]+_/.test(line)) {
      const nameFirst = /^([A-Za-z0-9_$./:-]+)\s+(\d+)(?:\s+([0-9]+(?:\.[0-9]+)?))?$/.exec(line);
      if (nameFirst && !/^\d+$/.test(nameFirst[1])) {
        const cellName = nameFirst[1];
        const count = Number(nameFirst[2]);
        if (count > 0 && !['wires', 'bits', 'memories', 'processes'].includes(cellName.toLowerCase())) {
          cellCounts.set(cellName, (cellCounts.get(cellName) ?? 0) + count);
        }
        continue;
      }
      const countFirst = /^(\d+)\s+([A-Za-z0-9_$./:-]+)$/.exec(line);
      if (countFirst && !/^\d+$/.test(countFirst[2])) {
        const count = Number(countFirst[1]);
        const cellName = countFirst[2];
        if (count > 0) {
          cellCounts.set(cellName, (cellCounts.get(cellName) ?? 0) + count);
        }
      }
    }
  }

  const cellDistribution: PpaCellTypeEntry[] = [];
  let sumCells = 0;
  let combCount = 0;
  let seqCount = 0;
  let bufCount = 0;

  let combAreaSum = 0;
  let seqAreaSum = 0;
  let bufAreaSum = 0;
  let macroAreaSum = 0;
  let allCellsHaveKnownUnitArea = cellCounts.size > 0;

  const libraryBacked = totalCellAreaUm2 !== null;

  for (const [cellType, count] of cellCounts.entries()) {
    const category = classifyCellCategory(cellType);
    sumCells += count;
    if (category === 'combinational') combCount += count;
    else if (category === 'sequential') seqCount += count;
    else if (category === 'buffer_inverter') bufCount += count;

    const unitArea =
      libraryBacked && SKY130_HD_UNIT_AREA_UM2[cellType] !== undefined
        ? SKY130_HD_UNIT_AREA_UM2[cellType]
        : null;
    const totalArea = unitArea !== null ? roundTo(unitArea * count, 3) : null;
    if (unitArea === null) {
      allCellsHaveKnownUnitArea = false;
    } else if (totalArea !== null) {
      if (category === 'combinational') combAreaSum += totalArea;
      else if (category === 'sequential') seqAreaSum += totalArea;
      else if (category === 'buffer_inverter') bufAreaSum += totalArea;
      else if (category === 'macro') macroAreaSum += totalArea;
    }

    cellDistribution.push({
      cellType,
      category,
      count,
      unitAreaUm2: unitArea,
      totalAreaUm2: totalArea,
    });
  }

  cellDistribution.sort((a, b) => b.count - a.count);

  const standardCellCount = explicitCellCount ?? (sumCells > 0 ? sumCells : null);

  if (
    placementUtilizationPercent === null &&
    totalCellAreaUm2 !== null &&
    coreAreaUm2 !== null &&
    coreAreaUm2 > 0
  ) {
    placementUtilizationPercent = roundTo((totalCellAreaUm2 / coreAreaUm2) * 100, 2);
  }

  const hasAnyMetric =
    totalCellAreaUm2 !== null || standardCellCount !== null || dieAreaUm2 !== null;

  const missingParts: string[] = [];
  if (!libraryBacked) {
    missingParts.push(
      'Physical standard-cell area (µm²) is unavailable because no Liberty-mapped chip/design area was reported. Unmapped gate counts are never converted into guessed silicon area.',
    );
  }
  if (coreAreaUm2 === null || dieAreaUm2 === null) {
    missingParts.push('Die/core area requires floorplanning or placement DEF metrics.');
  }

  return {
    available: hasAnyMetric,
    provenance: hasAnyMetric ? (options.provenance ?? 'tool_reported') : 'unavailable',
    libraryBacked,
    totalCellAreaUm2: totalCellAreaUm2 !== null ? roundTo(totalCellAreaUm2, 3) : null,
    combinationalAreaUm2: allCellsHaveKnownUnitArea ? roundTo(combAreaSum, 3) : null,
    sequentialAreaUm2: allCellsHaveKnownUnitArea ? roundTo(seqAreaSum, 3) : null,
    bufferInverterAreaUm2: allCellsHaveKnownUnitArea ? roundTo(bufAreaSum, 3) : null,
    macroAreaUm2: allCellsHaveKnownUnitArea ? roundTo(macroAreaSum, 3) : null,
    standardCellCount,
    combinationalCellCount: cellDistribution.length > 0 ? combCount : null,
    sequentialCellCount: cellDistribution.length > 0 ? seqCount : null,
    bufferInverterCount: cellDistribution.length > 0 ? bufCount : null,
    dieAreaUm2: dieAreaUm2 !== null ? roundTo(dieAreaUm2, 3) : null,
    coreAreaUm2: coreAreaUm2 !== null ? roundTo(coreAreaUm2, 3) : null,
    placementUtilizationPercent:
      placementUtilizationPercent !== null ? roundTo(placementUtilizationPercent, 2) : null,
    cellDistribution,
    missingReason: missingParts.length > 0 ? missingParts.join(' ') : null,
    rawReportExcerpt: trimmed.slice(0, 2400),
  };
}

export interface ParseTimingOptions {
  stage?: 'pre_placement' | 'post_placement' | 'post_cts' | 'post_route';
  constraintsProvided?: boolean;
  sdcReference?: string | null;
  clockPeriodNs?: number | null;
  provenance?: PpaMetricProvenance;
}

function classifyPathEndpoint(
  startpoint: string,
  endpoint: string,
): 'reg2reg' | 'in2reg' | 'reg2out' | 'in2out' | 'other' {
  const startIsIn = /input port/i.test(startpoint);
  const endIsOut = /output port/i.test(endpoint);
  const startIsReg = /(flip-flop|register|clocked by|reg|dff)/i.test(startpoint);
  const endIsReg = /(flip-flop|register|clocked by|reg|dff)/i.test(endpoint);
  if (startIsReg && endIsReg) return 'reg2reg';
  if (startIsIn && endIsReg) return 'in2reg';
  if (startIsReg && endIsOut) return 'reg2out';
  if (startIsIn && endIsOut) return 'in2out';
  return 'other';
}

/**
 * Parses genuine OpenSTA `report_checks`, `report_wns`, `report_tns`, `report_clock_skew`,
 * and `report_check_types` output.
 * ENGINEERING INTEGRITY RULE:
 * Never treats missing SDC timing constraints as zero-delay or passing timing.
 */
export function parseOpenStaTimingReport(
  reportText: string,
  options: ParseTimingOptions = {},
): PpaTimingMetrics {
  const stage = options.stage ?? 'post_route';
  const trimmed = reportText.trim();

  if (options.constraintsProvided === false) {
    return {
      available: false,
      provenance: 'unavailable',
      timingStage: stage,
      constraintsProvided: false,
      sdcReference: null,
      clockPeriodNs: null,
      clockFrequencyMhz: null,
      setupSlackNs: null,
      holdSlackNs: null,
      wnsNs: null,
      tnsNs: null,
      criticalPathDelayNs: null,
      dataArrivalTimeNs: null,
      requiredArrivalTimeNs: null,
      clockInsertionDelayNs: null,
      clockSkewNs: null,
      maxTransitionViolations: null,
      maxCapacitanceViolations: null,
      paths: [],
      missingReason:
        'Timing constraints (SDC) were not provided. Missing constraints are never treated as zero-delay or passing timing.',
    };
  }

  if (!trimmed || /No paths found|unconstrained/i.test(trimmed) && !/data arrival time/i.test(trimmed)) {
    return {
      available: false,
      provenance: 'unavailable',
      timingStage: stage,
      constraintsProvided: Boolean(options.constraintsProvided),
      sdcReference: options.sdcReference ?? null,
      clockPeriodNs: options.clockPeriodNs ?? null,
      clockFrequencyMhz:
        options.clockPeriodNs && options.clockPeriodNs > 0
          ? roundTo(1000 / options.clockPeriodNs, 2)
          : null,
      setupSlackNs: null,
      holdSlackNs: null,
      wnsNs: null,
      tnsNs: null,
      criticalPathDelayNs: null,
      dataArrivalTimeNs: null,
      requiredArrivalTimeNs: null,
      clockInsertionDelayNs: null,
      clockSkewNs: null,
      maxTransitionViolations: null,
      maxCapacitanceViolations: null,
      paths: [],
      missingReason:
        'No constrained STA timing paths found in report. Provide valid SDC clock constraints and an OpenSTA report_checks output.',
      rawReportExcerpt: trimmed ? trimmed.slice(0, 1200) : undefined,
    };
  }

  let wnsNs: number | null = null;
  let tnsNs: number | null = null;
  let clockSkewNs: number | null = null;
  let clockInsertionDelayNs: number | null = null;
  let clockPeriodNs: number | null = options.clockPeriodNs ?? null;
  let maxTransitionViolations: number | null = null;
  let maxCapacitanceViolations: number | null = null;

  const wnsMatch = /^\s*wns(?:\s+max)?\s+([+-]?[0-9]+(?:\.[0-9]+)?)/im.exec(trimmed);
  if (wnsMatch) wnsNs = Number(wnsMatch[1]);

  const tnsMatch = /^\s*tns(?:\s+max)?\s+([+-]?[0-9]+(?:\.[0-9]+)?)/im.exec(trimmed);
  if (tnsMatch) tnsNs = Number(tnsMatch[1]);

  const skewMatch = /clock\s+skew\s*[:=]?\s*([+-]?[0-9]+(?:\.[0-9]+)?)/i.exec(trimmed);
  if (skewMatch) clockSkewNs = Math.abs(Number(skewMatch[1]));

  const transViolMatch = /max_transition\s+violations?\s*[:=]\s*(\d+)/i.exec(trimmed);
  if (transViolMatch) maxTransitionViolations = Number(transViolMatch[1]);
  const capViolMatch = /max_capacitance\s+violations?\s*[:=]\s*(\d+)/i.exec(trimmed);
  if (capViolMatch) maxCapacitanceViolations = Number(capViolMatch[1]);

  // Split into individual Startpoint blocks
  const blocks = trimmed.split(/(?=^Startpoint:)/im).filter((b) => /Startpoint:/i.test(b));
  const paths: PpaTimingPathDetail[] = [];

  for (let idx = 0; idx < blocks.length; idx++) {
    const block = blocks[idx];
    const startMatch = /^Startpoint:\s*(.+)$/im.exec(block);
    const endMatch = /^Endpoint:\s*(.+)$/im.exec(block);
    const groupMatch = /^Path Group:\s*(.+)$/im.exec(block);
    const typeMatch = /^Path Type:\s*(max|min)/im.exec(block);

    const startpoint = startMatch ? startMatch[1].trim() : 'unknown';
    const endpoint = endMatch ? endMatch[1].trim() : 'unknown';
    const clockName = groupMatch ? groupMatch[1].trim() : null;
    const pathType: 'setup' | 'hold' =
      typeMatch && typeMatch[1].toLowerCase() === 'min' ? 'hold' : 'setup';

    const arrivalMatch = /([+-]?[0-9]+(?:\.[0-9]+)?)\s+data arrival time/i.exec(block);
    const requiredMatch = /([+-]?[0-9]+(?:\.[0-9]+)?)\s+data required time/i.exec(block);
    const slackMatch = /([+-]?[0-9]+(?:\.[0-9]+)?)\s+slack\s*\((MET|VIOLATED)\)/i.exec(block);

    const dataArrivalTimeNs = arrivalMatch ? Number(arrivalMatch[1]) : null;
    const requiredArrivalTimeNs = requiredMatch ? Number(requiredMatch[1]) : null;
    const slackNs = slackMatch ? Number(slackMatch[1]) : null;

    // Detect clock period from capture clock edge line: "10.00  10.00  clock clk (rise edge)"
    const captureClockMatch =
      /([0-9]+(?:\.[0-9]+)?)\s+([0-9]+(?:\.[0-9]+)?)\s+clock\s+\S+\s+\((?:rise|fall)\s+edge\)/gi;
    let m: RegExpExecArray | null;
    while ((m = captureClockMatch.exec(block)) !== null) {
      const val = Number(m[2]);
      if (val > 0 && clockPeriodNs === null) {
        clockPeriodNs = val;
      }
    }

    const clkNetDelayMatch = /([0-9]+(?:\.[0-9]+)?)\s+[0-9.]+\s+clock network delay/i.exec(block);
    if (clkNetDelayMatch && clockInsertionDelayNs === null) {
      clockInsertionDelayNs = Number(clkNetDelayMatch[1]);
    }

    // Parse path segments before "data arrival time"
    const arrivalSplit = block.split(/data arrival time/i)[0] ?? block;
    const segLines = arrivalSplit.split(/\r?\n/);
    const segments: PpaTimingPathSegment[] = [];
    let cellDelaySum = 0;
    let netDelaySum = 0;
    let logicDepth = 0;

    for (const segLine of segLines) {
      const segMatch =
        /^\s*([0-9]+(?:\.[0-9]+)?)\s+([0-9]+(?:\.[0-9]+)?)\s+[\^v]\s+(\S+)(?:\s+\(([^)]+)\))?/.exec(
          segLine,
        );
      if (!segMatch) continue;
      const inc = Number(segMatch[1]);
      const cum = Number(segMatch[2]);
      const instPin = segMatch[3];
      const cellDesc = segMatch[4] ?? 'net';
      const isNet = /\(net\)|^net$/i.test(cellDesc);
      const isPort = /^(in|out)$/i.test(cellDesc);
      const isClk = /clkbuf|clkinv|clock/i.test(cellDesc);
      const segmentKind: PpaTimingPathSegment['segmentKind'] = isClk
        ? 'clock'
        : isNet
          ? 'net'
          : isPort
            ? 'port'
            : 'cell';

      if (segmentKind === 'cell') {
        cellDelaySum += inc;
        if (!/dff|dfxtp|dfrtp|dfstp|reg/i.test(cellDesc)) {
          logicDepth += 1;
        }
      } else if (segmentKind === 'net') {
        netDelaySum += inc;
      }

      segments.push({
        instanceOrNet: instPin,
        cellType: cellDesc,
        segmentKind,
        incrementalDelayNs: roundTo(inc, 4),
        cumulativeArrivalNs: roundTo(cum, 4),
      });
    }

    paths.push({
      pathId: `sta-path-${idx + 1}`,
      stage,
      classification: classifyPathEndpoint(startpoint, endpoint),
      pathType,
      startpoint,
      endpoint,
      clockName,
      dataArrivalTimeNs,
      requiredArrivalTimeNs,
      slackNs,
      cellDelayNs: segments.length > 0 ? roundTo(cellDelaySum, 4) : null,
      netDelayNs: segments.length > 0 ? roundTo(netDelaySum, 4) : null,
      logicDepth: segments.length > 0 ? logicDepth : null,
      segments,
    });
  }

  const setupPaths = paths.filter((p) => p.pathType === 'setup');
  const holdPaths = paths.filter((p) => p.pathType === 'hold');

  const worstSetup = setupPaths.reduce<PpaTimingPathDetail | null>(
    (acc, cur) =>
      cur.slackNs !== null && (acc === null || (acc.slackNs ?? Infinity) > cur.slackNs) ? cur : acc,
    null,
  );
  const worstHold = holdPaths.reduce<PpaTimingPathDetail | null>(
    (acc, cur) =>
      cur.slackNs !== null && (acc === null || (acc.slackNs ?? Infinity) > cur.slackNs) ? cur : acc,
    null,
  );

  const setupSlackNs = worstSetup?.slackNs ?? null;
  const holdSlackNs = worstHold?.slackNs ?? null;
  if (wnsNs === null && setupSlackNs !== null) {
    wnsNs = setupSlackNs < 0 ? setupSlackNs : 0;
  }
  if (tnsNs === null && setupPaths.length > 0) {
    const negSum = setupPaths.reduce(
      (sum, p) => (p.slackNs !== null && p.slackNs < 0 ? sum + p.slackNs : sum),
      0,
    );
    tnsNs = roundTo(negSum, 4);
  }

  const dataArrivalTimeNs = worstSetup?.dataArrivalTimeNs ?? null;
  const requiredArrivalTimeNs = worstSetup?.requiredArrivalTimeNs ?? null;
  const criticalPathDelayNs =
    dataArrivalTimeNs !== null
      ? roundTo(Math.max(0, dataArrivalTimeNs - (clockInsertionDelayNs ?? 0)), 4)
      : null;

  const hasMetrics =
    paths.length > 0 || wnsNs !== null || tnsNs !== null || setupSlackNs !== null;

  return {
    available: hasMetrics,
    provenance: hasMetrics ? (options.provenance ?? 'tool_reported') : 'unavailable',
    timingStage: stage,
    constraintsProvided: hasMetrics || Boolean(options.constraintsProvided),
    sdcReference: options.sdcReference ?? (clockPeriodNs ? `clock_${clockPeriodNs}ns.sdc` : null),
    clockPeriodNs: clockPeriodNs !== null ? roundTo(clockPeriodNs, 3) : null,
    clockFrequencyMhz:
      clockPeriodNs !== null && clockPeriodNs > 0 ? roundTo(1000 / clockPeriodNs, 2) : null,
    setupSlackNs: setupSlackNs !== null ? roundTo(setupSlackNs, 4) : null,
    holdSlackNs: holdSlackNs !== null ? roundTo(holdSlackNs, 4) : null,
    wnsNs: wnsNs !== null ? roundTo(wnsNs, 4) : null,
    tnsNs: tnsNs !== null ? roundTo(tnsNs, 4) : null,
    criticalPathDelayNs,
    dataArrivalTimeNs: dataArrivalTimeNs !== null ? roundTo(dataArrivalTimeNs, 4) : null,
    requiredArrivalTimeNs:
      requiredArrivalTimeNs !== null ? roundTo(requiredArrivalTimeNs, 4) : null,
    clockInsertionDelayNs:
      clockInsertionDelayNs !== null ? roundTo(clockInsertionDelayNs, 4) : null,
    clockSkewNs: clockSkewNs !== null ? roundTo(clockSkewNs, 4) : null,
    maxTransitionViolations,
    maxCapacitanceViolations,
    paths,
    missingReason: hasMetrics
      ? null
      : 'Could not extract timing paths or WNS/TNS from the supplied text. Check that OpenSTA report_checks output is valid.',
    rawReportExcerpt: trimmed.slice(0, 2400),
  };
}

export interface ParsePowerOptions {
  hasPowerModels?: boolean;
  method?: PowerAnalysisMethod;
  provenance?: PpaMetricProvenance;
  assumptions?: Partial<PpaPowerAssumptions>;
}

function toMicroWatts(val: number, unit: string): number {
  const u = unit.trim().toLowerCase();
  if (u === 'w' || u === 'watts') return val * 1e6;
  if (u === 'mw') return val * 1e3;
  if (u === 'uw' || u === 'µw') return val;
  if (u === 'nw') return val * 1e-3;
  if (u === 'pw') return val * 1e-6;
  // OpenSTA report_power defaults to Watts when no unit suffix is printed
  return val * 1e6;
}

/**
 * Parses genuine OpenSTA `report_power` output.
 * ENGINEERING INTEGRITY RULE:
 * Never fabricates power values if Liberty power models or power reports are absent.
 */
export function parseOpenStaPowerReport(
  reportText: string,
  options: ParsePowerOptions = {},
): PpaPowerMetrics {
  const defaultAssumptions: PpaPowerAssumptions = {
    supplyVoltageV: options.assumptions?.supplyVoltageV ?? null,
    operatingTempC: options.assumptions?.operatingTempC ?? null,
    clockFrequencyMhz: options.assumptions?.clockFrequencyMhz ?? null,
    switchingActivityDescription:
      options.assumptions?.switchingActivityDescription ??
      'Not specified (provide VCD/SAIF or OpenSTA vectorless default)',
    libraryName: options.assumptions?.libraryName ?? null,
    powerTool: options.assumptions?.powerTool ?? 'OpenSTA report_power',
    activitySource: options.assumptions?.activitySource ?? 'none',
    activityFileRef: options.assumptions?.activityFileRef ?? null,
  };

  const trimmed = reportText.trim();
  if (options.hasPowerModels === false || !trimmed) {
    return {
      available: false,
      provenance: 'unavailable',
      method: 'unavailable',
      totalPowerUw: null,
      dynamicPowerUw: null,
      internalPowerUw: null,
      switchingPowerUw: null,
      leakagePowerUw: null,
      clockNetworkPowerUw: null,
      cellPowerBreakdown: [],
      netPowerAvailable: false,
      assumptions: defaultAssumptions,
      missingReason:
        options.hasPowerModels === false
          ? 'Standard-cell Liberty power tables are unavailable. Power metrics are marked unavailable rather than estimated.'
          : 'No OpenSTA report_power output provided. Load a real power report with documented voltage, frequency, and switching activity.',
    };
  }

  // Detect default unit header if present (e.g., "Units: uW" or "(mW)" or OpenSTA default Watts)
  let defaultUnit = 'w';
  if (/units?\s*[:=]?\s*(uW|µW)/i.test(trimmed) || /\((uW|µW)\)/i.test(trimmed)) {
    defaultUnit = 'uw';
  } else if (/units?\s*[:=]?\s*mW/i.test(trimmed) || /\(mW\)/i.test(trimmed)) {
    defaultUnit = 'mw';
  } else if (/units?\s*[:=]?\s*nW/i.test(trimmed) || /\(nW\)/i.test(trimmed)) {
    defaultUnit = 'nw';
  }

  const lines = trimmed.split(/\r?\n/);
  const breakdown: PpaCellPowerEntry[] = [];
  let totalInternalUw: number | null = null;
  let totalSwitchingUw: number | null = null;
  let totalLeakageUw: number | null = null;
  let totalPowerUw: number | null = null;
  let clockNetworkPowerUw: number | null = null;

  const numToken = '([0-9]+(?:\\.[0-9]+)?(?:[eE][+-]?[0-9]+)?)\\s*(pW|nW|uW|µW|mW|W)?';
  const rowRegex = new RegExp(
    `^(Sequential|Combinational|Clock|Macro|Pad|Total)\\s+${numToken}\\s+${numToken}\\s+${numToken}\\s+${numToken}`,
    'i',
  );

  for (const rawLine of lines) {
    const line = rawLine.trim();
    const match = rowRegex.exec(line);
    if (!match) continue;

    const group = match[1];
    const internalUw = roundTo(toMicroWatts(Number(match[2]), match[3] ?? defaultUnit), 4);
    const switchingUw = roundTo(toMicroWatts(Number(match[4]), match[5] ?? defaultUnit), 4);
    const leakageUw = roundTo(toMicroWatts(Number(match[6]), match[7] ?? defaultUnit), 4);
    const rowTotalUw = roundTo(toMicroWatts(Number(match[8]), match[9] ?? defaultUnit), 4);

    if (group.toLowerCase() === 'total') {
      totalInternalUw = internalUw;
      totalSwitchingUw = switchingUw;
      totalLeakageUw = leakageUw;
      totalPowerUw = rowTotalUw;
    } else {
      breakdown.push({
        instanceOrGroup: group,
        internalPowerUw: internalUw,
        switchingPowerUw: switchingUw,
        leakagePowerUw: leakageUw,
        totalPowerUw: rowTotalUw,
      });
      if (group.toLowerCase() === 'clock') {
        clockNetworkPowerUw = rowTotalUw;
      }
    }
  }

  if (totalPowerUw === null && breakdown.length > 0) {
    totalInternalUw = roundTo(breakdown.reduce((s, r) => s + r.internalPowerUw, 0), 4);
    totalSwitchingUw = roundTo(breakdown.reduce((s, r) => s + r.switchingPowerUw, 0), 4);
    totalLeakageUw = roundTo(breakdown.reduce((s, r) => s + r.leakagePowerUw, 0), 4);
    totalPowerUw = roundTo(breakdown.reduce((s, r) => s + r.totalPowerUw, 0), 4);
  }

  if (totalPowerUw === null) {
    return {
      available: false,
      provenance: 'unavailable',
      method: 'unavailable',
      totalPowerUw: null,
      dynamicPowerUw: null,
      internalPowerUw: null,
      switchingPowerUw: null,
      leakagePowerUw: null,
      clockNetworkPowerUw: null,
      cellPowerBreakdown: [],
      netPowerAvailable: false,
      assumptions: defaultAssumptions,
      missingReason:
        'Could not parse Group/Total power rows from the report. Expected OpenSTA report_power format (Group Internal Switching Leakage Total).',
      rawReportExcerpt: trimmed.slice(0, 1200),
    };
  }

  const dynamicPowerUw =
    totalInternalUw !== null && totalSwitchingUw !== null
      ? roundTo(totalInternalUw + totalSwitchingUw, 4)
      : null;

  const inferredMethod: PowerAnalysisMethod =
    options.method ??
    (defaultAssumptions.activitySource === 'vcd' || defaultAssumptions.activitySource === 'saif'
      ? 'vector_based'
      : defaultAssumptions.activitySource === 'vectorless_default'
        ? 'vectorless'
        : 'tool_reported');

  return {
    available: true,
    provenance: options.provenance ?? 'tool_reported',
    method: inferredMethod,
    totalPowerUw,
    dynamicPowerUw,
    internalPowerUw: totalInternalUw,
    switchingPowerUw: totalSwitchingUw,
    leakagePowerUw: totalLeakageUw,
    clockNetworkPowerUw,
    cellPowerBreakdown: breakdown,
    netPowerAvailable: /net\s+power|switching/i.test(trimmed),
    assumptions: defaultAssumptions,
    missingReason: null,
    rawReportExcerpt: trimmed.slice(0, 2400),
  };
}

/**
 * Checks whether two PPA runs were produced under compatible PDK, library, constraint,
 * operating corner, design, and data-source conditions.
 */
export function checkRunCompatibility(
  baseline: PpaDesignRunRecord,
  candidate: PpaDesignRunRecord,
): PpaCompatibilityResult {
  const warnings: string[] = [];
  const mismatchedFields: string[] = [];

  if (baseline.dataSource !== candidate.dataSource) {
    mismatchedFields.push('dataSource');
    warnings.push(
      `Data source mismatch: "${baseline.label}" (${baseline.dataSource}) vs "${candidate.label}" (${candidate.dataSource}). Never mix educational reference runs with genuine EDA runs as proof of optimization.`,
    );
  }
  if (baseline.lineage.designId !== candidate.lineage.designId) {
    mismatchedFields.push('designId');
    warnings.push(
      `Different designs compared: "${baseline.lineage.designName}" vs "${candidate.lineage.designName}".`,
    );
  }
  if (baseline.lineage.pdkId !== candidate.lineage.pdkId) {
    mismatchedFields.push('pdkId');
    warnings.push(
      `PDK mismatch: ${baseline.lineage.pdkId} vs ${candidate.lineage.pdkId}. Cross-PDK area, delay, and power numbers are not directly comparable.`,
    );
  }
  if (baseline.lineage.libraryId !== candidate.lineage.libraryId) {
    mismatchedFields.push('libraryId');
    warnings.push(
      `Standard-cell library mismatch: ${baseline.lineage.libraryId} vs ${candidate.lineage.libraryId}.`,
    );
  }
  if ((baseline.lineage.constraintRef ?? 'none') !== (candidate.lineage.constraintRef ?? 'none')) {
    mismatchedFields.push('constraintRef');
    warnings.push(
      `Timing constraints (SDC) differ: ${baseline.lineage.constraintRef ?? 'none'} vs ${candidate.lineage.constraintRef ?? 'none'}.`,
    );
  }
  if (baseline.lineage.operatingCorner !== candidate.lineage.operatingCorner) {
    mismatchedFields.push('operatingCorner');
    warnings.push(
      `Operating corner differs: ${baseline.lineage.operatingCorner} vs ${candidate.lineage.operatingCorner}.`,
    );
  }

  return {
    compatible: mismatchedFields.length === 0,
    warnings,
    mismatchedFields,
  };
}

function buildDeltaRow(
  metricKey: string,
  label: string,
  unit: string,
  baselineVal: number | null,
  candidateVal: number | null,
  baselineProv: PpaMetricProvenance,
  candidateProv: PpaMetricProvenance,
  baselineRunId: string,
  candidateRunId: string,
  preference: 'lower_better' | 'higher_better' | 'neutral',
): PpaMetricDelta {
  if (baselineVal === null || candidateVal === null) {
    return {
      metricKey,
      label,
      unit,
      baselineValue: baselineVal,
      candidateValue: candidateVal,
      delta: null,
      deltaPercent: null,
      direction: 'unavailable',
      baselineProvenance: baselineProv,
      candidateProvenance: candidateProv,
      baselineRunId,
      candidateRunId,
    };
  }
  const delta = roundTo(candidateVal - baselineVal, 4);
  const deltaPercent =
    Math.abs(baselineVal) > 1e-9 ? roundTo((delta / Math.abs(baselineVal)) * 100, 2) : null;

  let direction: PpaMetricDelta['direction'] = 'unchanged';
  if (Math.abs(delta) > 1e-6) {
    if (preference === 'lower_better') {
      direction = delta < 0 ? 'improved' : 'regressed';
    } else if (preference === 'higher_better') {
      direction = delta > 0 ? 'improved' : 'regressed';
    }
  }

  return {
    metricKey,
    label,
    unit,
    baselineValue: baselineVal,
    candidateValue: candidateVal,
    delta,
    deltaPercent,
    direction,
    baselineProvenance: baselineProv,
    candidateProvenance: candidateProv,
    baselineRunId,
    candidateRunId,
  };
}

export function comparePpaRuns(
  baseline: PpaDesignRunRecord,
  candidate: PpaDesignRunRecord,
): PpaComparisonResult {
  const compatibility = checkRunCompatibility(baseline, candidate);
  const deltas: PpaMetricDelta[] = [
    buildDeltaRow(
      'area_um2',
      'Total Cell Area',
      'µm²',
      baseline.area.totalCellAreaUm2,
      candidate.area.totalCellAreaUm2,
      baseline.area.provenance,
      candidate.area.provenance,
      baseline.runId,
      candidate.runId,
      'lower_better',
    ),
    buildDeltaRow(
      'standard_cell_count',
      'Standard-Cell Count',
      'cells',
      baseline.area.standardCellCount,
      candidate.area.standardCellCount,
      baseline.area.provenance,
      candidate.area.provenance,
      baseline.runId,
      candidate.runId,
      'lower_better',
    ),
    buildDeltaRow(
      'buffer_count',
      'Buffers & Inverters',
      'cells',
      baseline.area.bufferInverterCount,
      candidate.area.bufferInverterCount,
      baseline.area.provenance,
      candidate.area.provenance,
      baseline.runId,
      candidate.runId,
      'lower_better',
    ),
    buildDeltaRow(
      'utilization_pct',
      'Core Utilization',
      '%',
      baseline.area.placementUtilizationPercent,
      candidate.area.placementUtilizationPercent,
      baseline.area.provenance,
      candidate.area.provenance,
      baseline.runId,
      candidate.runId,
      'neutral',
    ),
    buildDeltaRow(
      'critical_path_ns',
      'Critical Path Delay',
      'ns',
      baseline.timing.criticalPathDelayNs,
      candidate.timing.criticalPathDelayNs,
      baseline.timing.provenance,
      candidate.timing.provenance,
      baseline.runId,
      candidate.runId,
      'lower_better',
    ),
    buildDeltaRow(
      'setup_slack_ns',
      'Worst Setup Slack',
      'ns',
      baseline.timing.setupSlackNs,
      candidate.timing.setupSlackNs,
      baseline.timing.provenance,
      candidate.timing.provenance,
      baseline.runId,
      candidate.runId,
      'higher_better',
    ),
    buildDeltaRow(
      'wns_ns',
      'WNS (Setup)',
      'ns',
      baseline.timing.wnsNs,
      candidate.timing.wnsNs,
      baseline.timing.provenance,
      candidate.timing.provenance,
      baseline.runId,
      candidate.runId,
      'higher_better',
    ),
    buildDeltaRow(
      'total_power_uw',
      'Total Power',
      'µW',
      baseline.power.totalPowerUw,
      candidate.power.totalPowerUw,
      baseline.power.provenance,
      candidate.power.provenance,
      baseline.runId,
      candidate.runId,
      'lower_better',
    ),
    buildDeltaRow(
      'clock_power_uw',
      'Clock Network Power',
      'µW',
      baseline.power.clockNetworkPowerUw,
      candidate.power.clockNetworkPowerUw,
      baseline.power.provenance,
      candidate.power.provenance,
      baseline.runId,
      candidate.runId,
      'lower_better',
    ),
    buildDeltaRow(
      'wirelength_um',
      'Total Wirelength',
      'µm',
      baseline.routing.totalWirelengthUm,
      candidate.routing.totalWirelengthUm,
      baseline.routing.available ? baseline.area.provenance : 'unavailable',
      candidate.routing.available ? candidate.area.provenance : 'unavailable',
      baseline.runId,
      candidate.runId,
      'lower_better',
    ),
    buildDeltaRow(
      'via_count',
      'Via Count',
      'vias',
      baseline.routing.viaCount,
      candidate.routing.viaCount,
      baseline.routing.available ? baseline.area.provenance : 'unavailable',
      candidate.routing.available ? candidate.area.provenance : 'unavailable',
      baseline.runId,
      candidate.runId,
      'lower_better',
    ),
  ];

  const configDifferences: { field: string; baseline: string; candidate: string }[] = [];
  const checkCfg = (field: string, b: string, c: string) => {
    if (b !== c) configDifferences.push({ field, baseline: b, candidate: c });
  };
  checkCfg('Stage', baseline.stage, candidate.stage);
  checkCfg('Design Version', baseline.lineage.designVersion, candidate.lineage.designVersion);
  checkCfg('Data Source', baseline.dataSource, candidate.dataSource);
  checkCfg('PDK', baseline.lineage.pdkId, candidate.lineage.pdkId);
  checkCfg('Library', baseline.lineage.libraryId, candidate.lineage.libraryId);
  checkCfg(
    'Constraints (SDC)',
    baseline.lineage.constraintRef ?? 'None',
    candidate.lineage.constraintRef ?? 'None',
  );
  checkCfg('Corner', baseline.lineage.operatingCorner, candidate.lineage.operatingCorner);
  checkCfg('Power Method', baseline.power.method, candidate.power.method);

  const missingDataNotes: string[] = [];
  if (!baseline.area.libraryBacked || !candidate.area.libraryBacked) {
    missingDataNotes.push('One or more runs lack Liberty-backed standard-cell area.');
  }
  if (!baseline.timing.available || !candidate.timing.available) {
    missingDataNotes.push('One or more runs lack constrained STA timing metrics.');
  }
  if (!baseline.power.available || !candidate.power.available) {
    missingDataNotes.push('One or more runs lack power analysis reports.');
  }
  if (!baseline.routing.available || !candidate.routing.available) {
    missingDataNotes.push('Routing wirelength/via metrics are only available for post-route runs.');
  }

  return {
    baselineRunId: baseline.runId,
    candidateRunId: candidate.runId,
    baselineLabel: baseline.label,
    candidateLabel: candidate.label,
    compatibility,
    deltas,
    configDifferences,
    missingDataNotes,
  };
}

const PARETO_META: Record<
  ParetoObjectiveKey,
  { label: string; unit: string; extract: (r: PpaDesignRunRecord) => number | null }
> = {
  area_um2: {
    label: 'Total Cell Area',
    unit: 'µm²',
    extract: (r) => r.area.totalCellAreaUm2,
  },
  critical_path_ns: {
    label: 'Critical Path Delay',
    unit: 'ns',
    extract: (r) => r.timing.criticalPathDelayNs,
  },
  total_power_uw: {
    label: 'Total Power',
    unit: 'µW',
    extract: (r) => r.power.totalPowerUw,
  },
  cell_count: {
    label: 'Standard-Cell Count',
    unit: 'cells',
    extract: (r) => r.area.standardCellCount,
  },
  wirelength_um: {
    label: 'Total Wirelength',
    unit: 'µm',
    extract: (r) => r.routing.totalWirelengthUm,
  },
};

/**
 * Computes the strict 2D minimization Pareto frontier over design runs.
 * Candidates missing either selected metric are cleanly excluded (never fabricated).
 */
export function computeParetoFrontier(
  runs: PpaDesignRunRecord[],
  xMetric: ParetoObjectiveKey,
  yMetric: ParetoObjectiveKey,
): ParetoAnalysisResult {
  const xDef = PARETO_META[xMetric];
  const yDef = PARETO_META[yMetric];

  const includedRaw: { run: PpaDesignRunRecord; x: number; y: number; z: number | null }[] = [];
  const excludedCandidates: { runId: string; label: string; reason: string }[] = [];

  for (const run of runs) {
    const xv = xDef.extract(run);
    const yv = yDef.extract(run);
    if (xv === null || yv === null || !Number.isFinite(xv) || !Number.isFinite(yv)) {
      const missing: string[] = [];
      if (xv === null) missing.push(xDef.label);
      if (yv === null) missing.push(yDef.label);
      excludedCandidates.push({
        runId: run.runId,
        label: run.label,
        reason: `Excluded: missing ${missing.join(' & ')} metric(s).`,
      });
      continue;
    }
    const zMetricKey: ParetoObjectiveKey =
      xMetric !== 'total_power_uw' && yMetric !== 'total_power_uw'
        ? 'total_power_uw'
        : xMetric !== 'area_um2' && yMetric !== 'area_um2'
          ? 'area_um2'
          : 'critical_path_ns';
    includedRaw.push({
      run,
      x: xv,
      y: yv,
      z: PARETO_META[zMetricKey].extract(run),
    });
  }

  // Check group compatibility across included runs
  let compatibleGroupWarning: string | null = null;
  if (includedRaw.length > 1) {
    const first = includedRaw[0].run;
    const issues = new Set<string>();
    for (let i = 1; i < includedRaw.length; i++) {
      const compat = checkRunCompatibility(first, includedRaw[i].run);
      for (const field of compat.mismatchedFields) {
        issues.add(field);
      }
    }
    if (issues.size > 0) {
      compatibleGroupWarning = `Included Pareto candidates differ in: ${Array.from(issues).join(', ')}. Filter by matching PDK, library, design, and data source for valid engineering dominance.`;
    }
  }

  const includedCandidates: ParetoCandidatePoint[] = includedRaw.map((item) => {
    const dominatedByRunIds: string[] = [];
    for (const other of includedRaw) {
      if (other.run.runId === item.run.runId) continue;
      const dominates =
        other.x <= item.x &&
        other.y <= item.y &&
        (other.x < item.x || other.y < item.y);
      if (dominates) {
        dominatedByRunIds.push(other.run.runId);
      }
    }
    return {
      runId: item.run.runId,
      label: item.run.label,
      designName: item.run.lineage.designName,
      stage: item.run.stage,
      dataSource: item.run.dataSource,
      xValue: item.x,
      yValue: item.y,
      zValue: item.z,
      isParetoOptimal: dominatedByRunIds.length === 0,
      dominatedByRunIds,
      balancedScoreRank: null,
    };
  });

  // Sort frontier points by X ascending
  includedCandidates.sort((a, b) => a.xValue - b.xValue || a.yValue - b.yValue);

  const optimal = includedCandidates.filter((c) => c.isParetoOptimal);
  let balancedCandidateId: string | null = null;

  if (optimal.length > 0) {
    const minX = Math.min(...optimal.map((c) => c.xValue));
    const maxX = Math.max(...optimal.map((c) => c.xValue));
    const minY = Math.min(...optimal.map((c) => c.yValue));
    const maxY = Math.max(...optimal.map((c) => c.yValue));
    const spanX = maxX - minX || 1;
    const spanY = maxY - minY || 1;

    const ranked = optimal
      .map((c) => {
        const nx = (c.xValue - minX) / spanX;
        const ny = (c.yValue - minY) / spanY;
        const dist = Math.hypot(nx, ny);
        return { runId: c.runId, dist };
      })
      .sort((a, b) => a.dist - b.dist);

    ranked.forEach((entry, idx) => {
      const target = includedCandidates.find((c) => c.runId === entry.runId);
      if (target) target.balancedScoreRank = idx + 1;
    });
    balancedCandidateId = ranked[0]?.runId ?? null;
  }

  return {
    xMetric,
    yMetric,
    xLabel: xDef.label,
    yLabel: yDef.label,
    xUnit: xDef.unit,
    yUnit: yDef.unit,
    compatibleGroupWarning,
    includedCandidates,
    excludedCandidates,
    paretoOptimalIds: optimal.map((c) => c.runId),
    balancedCandidateId,
  };
}

/**
 * Converts a genuine Stage 6.11 RoutingExecutionResponse into a PpaDesignRunRecord
 * so real routed designs automatically surface in Stage 6.18.
 */
export function convertRoutingRunToPpaRun(
  routingRun: RoutingExecutionResponse,
): PpaDesignRunRecord {
  const stage: PpaStage = 'post_route';
  const provenance: PpaMetricProvenance = 'tool_reported';
  const layout = routingRun.detailedRouteSummary.layout;

  const dieAreaUm2 = layout
    ? roundTo(
        Math.max(0, layout.dieArea.x2 - layout.dieArea.x1) *
          Math.max(0, layout.dieArea.y2 - layout.dieArea.y1),
        2,
      )
    : null;

  const coreAreaUm2 =
    layout && layout.coreArea
      ? roundTo(
          Math.max(0, layout.coreArea.x2 - layout.coreArea.x1) *
            Math.max(0, layout.coreArea.y2 - layout.coreArea.y1),
          2,
        )
      : null;

  const totalWirelengthUm =
    layout?.stats.totalWirelengthUm ??
    routingRun.globalRouteSummary.estimatedWirelengthUm ??
    null;
  const viaCount =
    layout?.stats.totalViaCount ?? routingRun.globalRouteSummary.estimatedViaCount ?? null;
  const drcViolations = routingRun.detailedRouteSummary.drcViolations.length;
  const overflowCount = routingRun.globalRouteSummary.congestion.totalOverflow;
  const prt = routingRun.detailedRouteSummary.postRouteTiming;
  const designName = routingRun.lineage.topModule || 'Routed Design';

  const artifactRefs: { name: string; kind: string }[] = [];
  if (routingRun.artifacts.defContent) artifactRefs.push({ name: `${designName}_routed.def`, kind: 'def' });
  if (routingRun.artifacts.spefContent) artifactRefs.push({ name: `${designName}.spef`, kind: 'spef' });
  if (routingRun.artifacts.drcReportContent) artifactRefs.push({ name: `${designName}_drc.rpt`, kind: 'drc' });

  return {
    runId: `ppa-from-${routingRun.lineage.routingRunId}`,
    label: `${designName} — Post-Route (${routingRun.lineage.routingRunId})`,
    stage,
    dataSource: 'eda_tool_report',
    executionStatus:
      routingRun.status === 'error'
        ? 'failed'
        : routingRun.status === 'unavailable'
          ? 'unavailable'
          : 'partial',
    lineage: {
      projectId: routingRun.lineage.projectId ?? null,
      projectTitle: routingRun.lineage.projectTitle || designName,
      designId: designName.toLowerCase().replace(/[^a-z0-9_]+/g, '_'),
      designName,
      designVersion: routingRun.lineage.sourceRevision || routingRun.lineage.routingRunId,
      runId: `ppa-from-${routingRun.lineage.routingRunId}`,
      synthesisRunId: routingRun.lineage.synthesisRunId || null,
      placementRunId: routingRun.lineage.placementRunId || null,
      ctsRunId: routingRun.lineage.ctsRunId || null,
      routingRunId: routingRun.lineage.routingRunId,
      verificationRunId: null,
      pdkId: routingRun.lineage.pdkId || 'sky130A',
      libraryId: 'sky130_fd_sc_hd',
      constraintRef: null,
      toolName: 'OpenROAD Detailed Routing',
      toolVersion: routingRun.lineage.toolVersion || 'unknown',
      operatingCorner: 'TT / 1.80V / 25C',
    },
    area: {
      available: dieAreaUm2 !== null || coreAreaUm2 !== null || layout !== null,
      provenance,
      libraryBacked: false,
      totalCellAreaUm2: null,
      combinationalAreaUm2: null,
      sequentialAreaUm2: null,
      bufferInverterAreaUm2: null,
      macroAreaUm2: null,
      standardCellCount: layout?.stats.componentCount ?? null,
      combinationalCellCount: null,
      sequentialCellCount: null,
      bufferInverterCount: null,
      dieAreaUm2,
      coreAreaUm2,
      placementUtilizationPercent: null,
      cellDistribution: [],
      missingReason:
        'Import Yosys stat -liberty or OpenROAD report_design_area output to attach exact Liberty-backed cell area.',
    },
    timing: {
      available: prt.available,
      provenance: prt.available ? 'tool_reported' : 'unavailable',
      timingStage: 'post_route',
      constraintsProvided: prt.available,
      sdcReference: null,
      clockPeriodNs: null,
      clockFrequencyMhz: null,
      setupSlackNs: prt.wnsNs,
      holdSlackNs: prt.worstHoldSlackNs,
      wnsNs: prt.wnsNs,
      tnsNs: prt.tnsNs,
      criticalPathDelayNs: prt.paths[0]?.dataPathDelayNs ?? null,
      dataArrivalTimeNs: null,
      requiredArrivalTimeNs: null,
      clockInsertionDelayNs: prt.paths[0]?.clockPathDelayNs ?? null,
      clockSkewNs: null,
      maxTransitionViolations: null,
      maxCapacitanceViolations: null,
      paths: [],
      missingReason: prt.available
        ? null
        : 'Post-route STA timing report (OpenSTA report_checks with SDC constraints) not yet attached.',
    },
    power: {
      available: false,
      provenance: 'unavailable',
      method: 'unavailable',
      totalPowerUw: null,
      dynamicPowerUw: null,
      internalPowerUw: null,
      switchingPowerUw: null,
      leakagePowerUw: null,
      clockNetworkPowerUw: null,
      cellPowerBreakdown: [],
      netPowerAvailable: false,
      assumptions: {
        supplyVoltageV: 1.8,
        operatingTempC: 25,
        clockFrequencyMhz: null,
        switchingActivityDescription: 'No VCD/SAIF or OpenSTA power report attached.',
        libraryName: 'sky130_fd_sc_hd',
        powerTool: 'OpenSTA',
        activitySource: 'none',
        activityFileRef: null,
      },
      missingReason: 'Attach an OpenSTA report_power output to populate power metrics.',
    },
    routing: {
      available: totalWirelengthUm !== null || viaCount !== null,
      totalWirelengthUm,
      viaCount,
      drcViolations,
      overflowCount,
    },
    artifactRefs,
    notes: `Imported from Stage 6.11 routing run ${routingRun.lineage.routingRunId}.`,
    createdAt: routingRun.lineage.createdAt || new Date().toISOString(),
  };
}

export function buildPpaReportPayload(params: {
  primaryRun: PpaDesignRunRecord;
  comparisonRuns?: PpaDesignRunRecord[];
  comparisons?: PpaComparisonResult[];
  paretoSummary?: ParetoAnalysisResult | null;
  experiments?: PpaExperimentRecord[];
}): PpaReportPayload {
  const {
    primaryRun,
    comparisonRuns = [],
    comparisons = [],
    paretoSummary = null,
    experiments = [],
  } = params;

  const missingOrUnsupportedMetrics: string[] = [];
  if (!primaryRun.area.libraryBacked) {
    missingOrUnsupportedMetrics.push(
      `Area: ${primaryRun.area.missingReason ?? 'Liberty-backed standard-cell area unavailable.'}`,
    );
  }
  if (!primaryRun.timing.available) {
    missingOrUnsupportedMetrics.push(
      `Timing: ${primaryRun.timing.missingReason ?? 'Constrained OpenSTA timing unavailable.'}`,
    );
  }
  if (!primaryRun.power.available) {
    missingOrUnsupportedMetrics.push(
      `Power: ${primaryRun.power.missingReason ?? 'OpenSTA power analysis unavailable.'}`,
    );
  }
  if (!primaryRun.routing.available) {
    missingOrUnsupportedMetrics.push(
      'Routing: Post-route wirelength, via count, and DRC metrics require Stage 6.11 detailed routing.',
    );
  }

  const knownLimitations: string[] = [
    primaryRun.dataSource === 'educational_reference'
      ? 'Primary run is an Educational Reference dataset (NOT a host EDA tool signoff measurement).'
      : 'Primary run metrics reflect only the parsed EDA tool outputs attached to this run ID.',
    'Vectorless power analysis uses default toggle rates and differs from real workload VCD/SAIF activity.',
    'Pre-CTS and pre-route timing exclude full clock-tree insertion delay and extracted SPEF RC parasitics.',
  ];

  return {
    reportId: `ppa-rpt-${primaryRun.runId}-${Date.now().toString(36)}`,
    generatedAt: new Date().toISOString(),
    projectTitle: primaryRun.lineage.projectTitle,
    designName: primaryRun.lineage.designName,
    primaryRun,
    comparisonRuns,
    comparisons,
    paretoSummary,
    experiments,
    missingOrUnsupportedMetrics,
    knownLimitations,
    engineeringAuthorityNotice: PPA_ENGINEERING_AUTHORITY_NOTICE,
  };
}

function escapePdfText(raw: string): string {
  return raw
    .replace(/[^\x20-\x7E]/g, (ch) => {
      if (ch === 'µ') return 'u';
      if (ch === '²') return '^2';
      if (ch === '—' || ch === '–') return '-';
      if (ch === '·') return '|';
      return ' ';
    })
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLine(text: string, maxChars = 92): string[] {
  if (text.length <= maxChars) return [text];
  const words = text.split(/\s+/);
  const out: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ' ' + word;
    } else {
      out.push(current);
      current = word;
    }
  }
  if (current) out.push(current);
  return out;
}

/**
 * Generates a pure, standards-compliant PDF 1.4 binary containing full PPA lineage,
 * tool provenance, metrics, comparisons, Pareto summary, and limitations.
 */
export function buildPpaPdfReportBytes(report: PpaReportPayload): Uint8Array {
  const run = report.primaryRun;
  const lines: string[] = [];

  const push = (text: string) => {
    for (const wrapped of wrapLine(text, 90)) {
      lines.push(wrapped);
    }
  };

  push('VLSI STUDIO - STAGE 6.18 ADVANCED PPA ANALYSIS REPORT');
  push('==========================================================================================');
  push(`Report ID: ${report.reportId} | Generated: ${report.generatedAt}`);
  push(`Project: ${report.projectTitle} | Design: ${report.designName} (${run.lineage.designVersion})`);
  push(`Primary Run ID: ${run.runId} | Stage: ${run.stage} | Source: ${run.dataSource}`);
  push(`Tool: ${run.lineage.toolName} (${run.lineage.toolVersion})`);
  push(`PDK: ${run.lineage.pdkId} | Library: ${run.lineage.libraryId} | Corner: ${run.lineage.operatingCorner}`);
  push(`Timing Constraints (SDC): ${run.lineage.constraintRef ?? 'NONE PROVIDED'}`);
  push('');
  push('1. AREA METRICS (Provenance: ' + run.area.provenance + ' | Run: ' + run.runId + ')');
  push(
    `   Total Cell Area: ${run.area.totalCellAreaUm2 !== null ? `${run.area.totalCellAreaUm2} um^2` : 'Unavailable'} | Liberty-Backed: ${run.area.libraryBacked ? 'Yes' : 'No'}`,
  );
  push(
    `   Cells: Total=${run.area.standardCellCount ?? 'N/A'}, Comb=${run.area.combinationalCellCount ?? 'N/A'}, Seq=${run.area.sequentialCellCount ?? 'N/A'}, Buf/Inv=${run.area.bufferInverterCount ?? 'N/A'}`,
  );
  push(
    `   Die Area: ${run.area.dieAreaUm2 ?? 'N/A'} um^2 | Core Area: ${run.area.coreAreaUm2 ?? 'N/A'} um^2 | Utilization: ${run.area.placementUtilizationPercent !== null ? `${run.area.placementUtilizationPercent}%` : 'N/A'}`,
  );
  push('');
  push('2. TIMING & PERFORMANCE METRICS (Provenance: ' + run.timing.provenance + ' | Run: ' + run.runId + ')');
  push(
    `   Clock Period: ${run.timing.clockPeriodNs ?? 'N/A'} ns | Target Freq: ${run.timing.clockFrequencyMhz ?? 'N/A'} MHz | Stage: ${run.timing.timingStage}`,
  );
  push(
    `   Setup Slack: ${run.timing.setupSlackNs ?? 'N/A'} ns | Hold Slack: ${run.timing.holdSlackNs ?? 'N/A'} ns | WNS: ${run.timing.wnsNs ?? 'N/A'} ns | TNS: ${run.timing.tnsNs ?? 'N/A'} ns`,
  );
  push(
    `   Critical Path Delay: ${run.timing.criticalPathDelayNs ?? 'N/A'} ns | Clock Insertion: ${run.timing.clockInsertionDelayNs ?? 'N/A'} ns | Skew: ${run.timing.clockSkewNs ?? 'N/A'} ns`,
  );
  push('');
  push('3. POWER METRICS (Provenance: ' + run.power.provenance + ' | Method: ' + run.power.method + ')');
  push(
    `   Total Power: ${run.power.totalPowerUw ?? 'N/A'} uW | Dynamic: ${run.power.dynamicPowerUw ?? 'N/A'} uW | Leakage: ${run.power.leakagePowerUw ?? 'N/A'} uW`,
  );
  push(
    `   Internal: ${run.power.internalPowerUw ?? 'N/A'} uW | Switching: ${run.power.switchingPowerUw ?? 'N/A'} uW | Clock Net: ${run.power.clockNetworkPowerUw ?? 'N/A'} uW`,
  );
  push(
    `   Assumptions: VDD=${run.power.assumptions.supplyVoltageV ?? 'N/A'}V, Temp=${run.power.assumptions.operatingTempC ?? 'N/A'}C, Activity=${run.power.assumptions.activitySource} (${run.power.assumptions.switchingActivityDescription})`,
  );
  push('');
  push('4. ROUTING SUMMARY');
  push(
    `   Wirelength: ${run.routing.totalWirelengthUm ?? 'N/A'} um | Vias: ${run.routing.viaCount ?? 'N/A'} | DRC Violations: ${run.routing.drcViolations ?? 'N/A'} | Overflow: ${run.routing.overflowCount ?? 'N/A'}`,
  );

  if (report.comparisons.length > 0) {
    push('');
    push('5. DESIGN COMPARISONS');
    for (const cmp of report.comparisons.slice(0, 2)) {
      push(`   Compare: ${cmp.baselineRunId} -> ${cmp.candidateRunId} (Compatible: ${cmp.compatibility.compatible ? 'YES' : 'WARNINGS'})`);
      for (const d of cmp.deltas.filter((x) => x.delta !== null).slice(0, 6)) {
        push(
          `     - ${d.label}: ${d.baselineValue} -> ${d.candidateValue} ${d.unit} (Delta: ${d.delta! >= 0 ? '+' : ''}${d.delta} ${d.unit}, ${d.direction})`,
        );
      }
    }
  }

  if (report.paretoSummary) {
    push('');
    push(
      `6. PARETO SUMMARY (${report.paretoSummary.xLabel} vs ${report.paretoSummary.yLabel})`,
    );
    push(
      `   Optimal Runs (${report.paretoSummary.paretoOptimalIds.length}): ${report.paretoSummary.paretoOptimalIds.join(', ') || 'None'} | Balanced: ${report.paretoSummary.balancedCandidateId ?? 'None'}`,
    );
    push(
      `   Excluded Candidates: ${report.paretoSummary.excludedCandidates.length}`,
    );
  }

  if (report.missingOrUnsupportedMetrics.length > 0) {
    push('');
    push('7. MISSING OR UNSUPPORTED METRICS');
    for (const m of report.missingOrUnsupportedMetrics) {
      push(`   - ${m}`);
    }
  }

  push('');
  push('8. KNOWN LIMITATIONS & ENGINEERING INTEGRITY');
  for (const lim of report.knownLimitations) {
    push(`   - ${lim}`);
  }
  push(`   ${report.engineeringAuthorityNotice}`);

  // Paginate lines across PDF pages (max 54 lines per page)
  const linesPerPage = 54;
  const pageSlices: string[][] = [];
  for (let i = 0; i < lines.length; i += linesPerPage) {
    pageSlices.push(lines.slice(i, i + linesPerPage));
  }
  if (pageSlices.length === 0) {
    pageSlices.push(['VLSI Studio PPA Report']);
  }

  // Object layout:
  // 1: Catalog, 2: Pages, 3: Font (Courier)
  // For each page p (0..N-1): Page obj = 4 + p*2, Content stream obj = 5 + p*2
  const objects: string[] = [];
  const pageObjNums: number[] = [];

  for (let p = 0; p < pageSlices.length; p++) {
    pageObjNums.push(4 + p * 2);
  }

  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageSlices.length} >>\nendobj\n`,
  );
  objects.push(
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n',
  );

  for (let p = 0; p < pageSlices.length; p++) {
    const pageNum = 4 + p * 2;
    const streamNum = 5 + p * 2;
    const slice = pageSlices[p];

    const streamLines: string[] = [
      'BT',
      '/F1 9 Tf',
      '40 756 Td',
      '12.5 TL',
    ];
    for (let i = 0; i < slice.length; i++) {
      const escaped = escapePdfText(slice[i]);
      if (i === 0) {
        streamLines.push(`(${escaped}) Tj`);
      } else {
        streamLines.push(`T* (${escaped}) Tj`);
      }
    }
    streamLines.push('ET');
    const streamContent = streamLines.join('\n');

    objects.push(
      `${pageNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${streamNum} 0 R >>\nendobj\n`,
    );
    objects.push(
      `${streamNum} 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    );
  }

  const encoder = new TextEncoder();
  const header = '%PDF-1.4\n';
  let body = header;
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(encoder.encode(body).length);
    body += obj;
  }

  const xrefOffset = encoder.encode(body).length;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return encoder.encode(body + xref + trailer);
}
