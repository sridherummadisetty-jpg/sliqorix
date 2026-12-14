import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { WORKER_SANDBOX_POLICY } from './edaProbe.ts';
import type {
  PowerAnalysisMethod,
  PpaCapabilitiesResponse,
  PpaComparisonResult,
  PpaDesignRunRecord,
  PpaPowerAssumptions,
  PpaStage,
} from '../../types/ppa.ts';
import {
  parseOpenStaPowerReport,
  parseOpenStaTimingReport,
  parseYosysAreaReport,
} from '../../utils/ppaAnalytics.ts';
import { runAiAssistantRequest } from './aiAssistantService.ts';

const execFileAsync = promisify(execFile);

const MAX_REPORT_CHARS = 200_000;

const ALLOWED_TOOL_PROBES: {
  id: 'yosys' | 'openroad' | 'opensta' | 'iverilog';
  name: string;
  binary: string;
  versionArg: string;
  role: string;
}[] = [
  {
    id: 'yosys',
    name: 'Yosys Open SYnthesis Suite',
    binary: 'yosys',
    versionArg: '-V',
    role: 'RTL synthesis, ABC technology mapping, and Liberty-backed cell/area reporting (`stat -liberty`).',
  },
  {
    id: 'openroad',
    name: 'OpenROAD Physical Design',
    binary: 'openroad',
    versionArg: '-version',
    role: 'Floorplanning, placement, CTS, routing, and physical design area/utilization reporting.',
  },
  {
    id: 'opensta',
    name: 'OpenSTA Static Timing & Power',
    binary: 'sta',
    versionArg: '-version',
    role: 'Constrained static timing (`report_checks`, WNS/TNS, skew) and Liberty power analysis (`report_power`).',
  },
  {
    id: 'iverilog',
    name: 'Icarus Verilog',
    binary: 'iverilog',
    versionArg: '-V',
    role: 'Functional equivalence verification and VCD switching-activity generation for power analysis.',
  },
];

async function probeBinary(binary: string, versionArg: string): Promise<{ installed: boolean; version: string | null }> {
  try {
    const { stdout } = await execFileAsync('which', [binary], { timeout: 2000 });
    if (!stdout.trim()) {
      return { installed: false, version: null };
    }
    try {
      const ver = await execFileAsync(binary, [versionArg], { timeout: 2500 });
      const firstLine = (ver.stdout || ver.stderr || '').split(/\r?\n/).find((l) => l.trim())?.trim() ?? null;
      return { installed: true, version: firstLine ? firstLine.slice(0, 100) : 'installed' };
    } catch {
      return { installed: true, version: 'installed' };
    }
  } catch {
    return { installed: false, version: null };
  }
}

export async function inspectPpaCapabilities(): Promise<PpaCapabilitiesResponse> {
  const toolChecks = await Promise.all(
    ALLOWED_TOOL_PROBES.map(async (tool) => {
      const probe = await probeBinary(tool.binary, tool.versionArg);
      return {
        id: tool.id,
        name: tool.name,
        binary: tool.binary,
        installed: probe.installed,
        version: probe.version,
        role: tool.role,
      };
    }),
  );

  const pdkRoots = [
    process.env['PDK_ROOT'] ? path.join(process.env['PDK_ROOT'], 'sky130A') : '',
    '/usr/share/pdk/sky130A',
    '/opt/pdk/sky130A',
  ].filter(Boolean);

  const existingRoot = pdkRoots.find((p) => {
    try {
      return fs.existsSync(p);
    } catch {
      return false;
    }
  });

  const libertyRel = 'libs.ref/sky130_fd_sc_hd/lib/sky130_fd_sc_hd__tt_025C_1v80.lib';
  const lefRel = 'libs.ref/sky130_fd_sc_hd/lef/sky130_fd_sc_hd.lef';
  const libertyAvailable = Boolean(existingRoot && fs.existsSync(path.join(existingRoot, libertyRel)));
  const lefAvailable = Boolean(existingRoot && fs.existsSync(path.join(existingRoot, lefRel)));
  const missingPdkFiles: string[] = [];
  if (!libertyAvailable) missingPdkFiles.push(libertyRel);
  if (!lefAvailable) missingPdkFiles.push(lefRel);

  const yosysOk = toolChecks.some((t) => t.id === 'yosys' && t.installed);
  const staOk = toolChecks.some((t) => (t.id === 'opensta' || t.id === 'openroad') && t.installed);

  const missingDependencies: string[] = [];
  for (const t of toolChecks) {
    if (!t.installed) {
      missingDependencies.push(`${t.name} (\`${t.binary}\`) not found on host PATH`);
    }
  }
  if (!libertyAvailable) {
    missingDependencies.push('SKY130 Liberty timing/power library (`sky130_fd_sc_hd__tt_025C_1v80.lib`) not found');
  }
  if (!lefAvailable) {
    missingDependencies.push('SKY130 standard-cell LEF (`sky130_fd_sc_hd.lef`) not found');
  }

  return {
    checkedAt: new Date().toISOString(),
    tools: toolChecks,
    pdks: [
      {
        id: 'sky130A',
        name: 'SkyWater SKY130A (sky130_fd_sc_hd)',
        installed: Boolean(existingRoot && libertyAvailable && lefAvailable),
        libertyAvailable,
        lefAvailable,
        missingFiles: missingPdkFiles,
      },
    ],
    supportedCapabilities: {
      areaReportParsing: true,
      timingReportParsing: true,
      powerReportParsing: true,
      liveSynthesisOnHost: yosysOk && libertyAvailable,
      liveTimingOnHost: staOk && libertyAvailable,
      livePowerOnHost: staOk && libertyAvailable,
    },
    missingDependencies,
    setupInstructions: [
      'Genuine Yosys `stat -liberty`, OpenROAD `report_design_area`, OpenSTA `report_checks`, and `report_power` text outputs can be imported and analyzed directly in Stage 6.18.',
      'To execute live host synthesis/STA directly from this container, install Yosys, OpenROAD/OpenSTA, and set `PDK_ROOT` to a SKY130A installation containing `.lib` and `.lef` files.',
      'Educational Reference runs are provided separately and explicitly tagged `educational_reference` for learning PPA progression and Pareto trade-offs.',
    ],
    sandboxPolicy: WORKER_SANDBOX_POLICY,
  };
}

function sanitizeShortText(raw: unknown, fallback: string, maxLen = 120): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/[\r\n\t]+/g, ' ');
  return cleaned ? cleaned.slice(0, maxLen) : fallback;
}

function sanitizeId(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/[^A-Za-z0-9_.-]/g, '_').slice(0, 64);
  return cleaned || fallback;
}

export interface CreatePpaRunInput {
  projectId?: number | null;
  projectTitle?: string;
  designName?: string;
  designVersion?: string;
  label?: string;
  stage?: PpaStage;
  pdkId?: string;
  libraryId?: string;
  constraintRef?: string | null;
  operatingCorner?: string;
  toolName?: string;
  toolVersion?: string;
  areaReportText?: string;
  timingReportText?: string;
  powerReportText?: string;
  constraintsProvided?: boolean;
  clockPeriodNs?: number | null;
  hasPowerModels?: boolean;
  powerMethod?: PowerAnalysisMethod;
  powerAssumptions?: Partial<PpaPowerAssumptions>;
  dieAreaUm2?: number | null;
  coreAreaUm2?: number | null;
  totalWirelengthUm?: number | null;
  viaCount?: number | null;
  drcViolations?: number | null;
  overflowCount?: number | null;
  notes?: string;
}

const VALID_STAGES = new Set<PpaStage>([
  'rtl_estimate',
  'synthesis',
  'placement',
  'post_cts',
  'post_route',
]);

export function parseAndCreatePpaRun(input: CreatePpaRunInput): {
  ok: true;
  run: PpaDesignRunRecord;
} | {
  ok: false;
  error: string;
} {
  const areaText = typeof input.areaReportText === 'string' ? input.areaReportText : '';
  const timingText = typeof input.timingReportText === 'string' ? input.timingReportText : '';
  const powerText = typeof input.powerReportText === 'string' ? input.powerReportText : '';

  if (
    areaText.length > MAX_REPORT_CHARS ||
    timingText.length > MAX_REPORT_CHARS ||
    powerText.length > MAX_REPORT_CHARS
  ) {
    return {
      ok: false,
      error: `Report text exceeds the maximum allowed size (${MAX_REPORT_CHARS} characters).`,
    };
  }

  const stage: PpaStage =
    input.stage && VALID_STAGES.has(input.stage) ? input.stage : 'synthesis';

  const timingStage =
    stage === 'synthesis' || stage === 'rtl_estimate'
      ? 'pre_placement'
      : stage === 'placement'
        ? 'post_placement'
        : stage === 'post_cts'
          ? 'post_cts'
          : 'post_route';

  const area = parseYosysAreaReport(areaText, {
    provenance: 'tool_reported',
    dieAreaUm2: typeof input.dieAreaUm2 === 'number' && Number.isFinite(input.dieAreaUm2) ? input.dieAreaUm2 : null,
    coreAreaUm2: typeof input.coreAreaUm2 === 'number' && Number.isFinite(input.coreAreaUm2) ? input.coreAreaUm2 : null,
  });

  const timing = parseOpenStaTimingReport(timingText, {
    stage: timingStage,
    constraintsProvided: input.constraintsProvided,
    sdcReference: typeof input.constraintRef === 'string' ? input.constraintRef.trim().slice(0, 120) : null,
    clockPeriodNs:
      typeof input.clockPeriodNs === 'number' && Number.isFinite(input.clockPeriodNs) && input.clockPeriodNs > 0
        ? input.clockPeriodNs
        : null,
    provenance: 'tool_reported',
  });

  const power = parseOpenStaPowerReport(powerText, {
    hasPowerModels: input.hasPowerModels,
    method: input.powerMethod,
    provenance: 'tool_reported',
    assumptions: input.powerAssumptions,
  });

  const designName = sanitizeShortText(input.designName, 'Imported Design', 100);
  const designId = sanitizeId(designName.toLowerCase().replace(/\s+/g, '_'), 'imported_design');
  const runId = `eda-ppa-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const pdkId = sanitizeShortText(input.pdkId, 'sky130A', 64);
  const libraryId = sanitizeShortText(input.libraryId, 'sky130_fd_sc_hd__tt_025C_1v80', 100);

  const wirelength =
    typeof input.totalWirelengthUm === 'number' && Number.isFinite(input.totalWirelengthUm)
      ? input.totalWirelengthUm
      : null;
  const vias =
    typeof input.viaCount === 'number' && Number.isFinite(input.viaCount) ? input.viaCount : null;
  const drc =
    typeof input.drcViolations === 'number' && Number.isFinite(input.drcViolations)
      ? input.drcViolations
      : null;
  const overflow =
    typeof input.overflowCount === 'number' && Number.isFinite(input.overflowCount)
      ? input.overflowCount
      : null;

  const routingAvailable = wirelength !== null || vias !== null || drc !== null;

  const availableCount = [area.available, timing.available, power.available].filter(Boolean).length;
  const executionStatus: PpaDesignRunRecord['executionStatus'] =
    availableCount === 3 ? 'completed' : availableCount > 0 ? 'partial' : 'unavailable';

  const artifactRefs: { name: string; kind: string }[] = [];
  if (areaText.trim()) artifactRefs.push({ name: `${runId}_area.rpt`, kind: 'area_report' });
  if (timingText.trim()) artifactRefs.push({ name: `${runId}_timing.rpt`, kind: 'timing_report' });
  if (powerText.trim()) artifactRefs.push({ name: `${runId}_power.rpt`, kind: 'power_report' });

  const run: PpaDesignRunRecord = {
    runId,
    label: sanitizeShortText(input.label, `${designName} — ${stage} (${runId})`, 140),
    stage,
    dataSource: 'eda_tool_report',
    executionStatus,
    lineage: {
      projectId:
        typeof input.projectId === 'number' && Number.isInteger(input.projectId)
          ? input.projectId
          : null,
      projectTitle: sanitizeShortText(input.projectTitle, 'Active Workspace', 120),
      designId,
      designName,
      designVersion: sanitizeShortText(input.designVersion, 'v1.0-imported', 64),
      runId,
      synthesisRunId: stage === 'synthesis' ? runId : null,
      placementRunId: stage === 'placement' ? runId : null,
      ctsRunId: stage === 'post_cts' ? runId : null,
      routingRunId: stage === 'post_route' ? runId : null,
      verificationRunId: null,
      pdkId,
      libraryId,
      constraintRef:
        typeof input.constraintRef === 'string' && input.constraintRef.trim()
          ? input.constraintRef.trim().slice(0, 120)
          : timing.sdcReference,
      toolName: sanitizeShortText(input.toolName, 'Yosys / OpenROAD / OpenSTA', 100),
      toolVersion: sanitizeShortText(input.toolVersion, 'imported-report', 64),
      operatingCorner: sanitizeShortText(input.operatingCorner, 'TT / 1.80V / 25C', 64),
    },
    area,
    timing,
    power,
    routing: {
      available: routingAvailable,
      totalWirelengthUm: wirelength,
      viaCount: vias,
      drcViolations: drc,
      overflowCount: overflow,
    },
    artifactRefs,
    notes: sanitizeShortText(
      input.notes,
      'Parsed from imported EDA tool reports with strict provenance preservation.',
      400,
    ),
    createdAt: new Date().toISOString(),
  };

  return { ok: true, run };
}

/**
 * Grounds Stage 6.17 AI Assistant responses strictly in the selected PPA run's real metrics
 * and report excerpts so explanations never hallucinate numbers.
 */
export async function runPpaAiExplanation(params: {
  run: PpaDesignRunRecord;
  question: string;
  comparison?: PpaComparisonResult | null;
  callerKey: string;
}) {
  const { run, question, comparison, callerKey } = params;

  const reportSummaryLines: string[] = [
    `=== SELECTED PPA RUN ===`,
    `Run ID: ${run.runId}`,
    `Label: ${run.label}`,
    `Stage: ${run.stage} | Data Source: ${run.dataSource}`,
    `Design: ${run.lineage.designName} (${run.lineage.designVersion})`,
    `PDK: ${run.lineage.pdkId} | Library: ${run.lineage.libraryId} | Corner: ${run.lineage.operatingCorner}`,
    `SDC Constraints: ${run.lineage.constraintRef ?? 'NONE PROVIDED'}`,
    ``,
    `--- AREA (${run.area.provenance}, libraryBacked=${run.area.libraryBacked}) ---`,
    `Total Cell Area: ${run.area.totalCellAreaUm2 ?? 'Unavailable'} um^2`,
    `Cells: Total=${run.area.standardCellCount ?? 'N/A'}, Comb=${run.area.combinationalCellCount ?? 'N/A'}, Seq=${run.area.sequentialCellCount ?? 'N/A'}, Buf/Inv=${run.area.bufferInverterCount ?? 'N/A'}`,
    `Die=${run.area.dieAreaUm2 ?? 'N/A'} um^2 | Core=${run.area.coreAreaUm2 ?? 'N/A'} um^2 | Util=${run.area.placementUtilizationPercent ?? 'N/A'}%`,
    run.area.missingReason ? `Area Note: ${run.area.missingReason}` : '',
    ``,
    `--- TIMING (${run.timing.provenance}, stage=${run.timing.timingStage}, constraintsProvided=${run.timing.constraintsProvided}) ---`,
    `Clock Period=${run.timing.clockPeriodNs ?? 'N/A'} ns (${run.timing.clockFrequencyMhz ?? 'N/A'} MHz)`,
    `Setup Slack=${run.timing.setupSlackNs ?? 'N/A'} ns | Hold Slack=${run.timing.holdSlackNs ?? 'N/A'} ns | WNS=${run.timing.wnsNs ?? 'N/A'} ns | TNS=${run.timing.tnsNs ?? 'N/A'} ns`,
    `Critical Path=${run.timing.criticalPathDelayNs ?? 'N/A'} ns | Clock Insertion=${run.timing.clockInsertionDelayNs ?? 'N/A'} ns | Skew=${run.timing.clockSkewNs ?? 'N/A'} ns`,
    run.timing.missingReason ? `Timing Note: ${run.timing.missingReason}` : '',
    ``,
    `--- POWER (${run.power.provenance}, method=${run.power.method}) ---`,
    `Total=${run.power.totalPowerUw ?? 'N/A'} uW | Dynamic=${run.power.dynamicPowerUw ?? 'N/A'} uW | Leakage=${run.power.leakagePowerUw ?? 'N/A'} uW | Clock=${run.power.clockNetworkPowerUw ?? 'N/A'} uW`,
    `Assumptions: VDD=${run.power.assumptions.supplyVoltageV ?? 'N/A'}V, Temp=${run.power.assumptions.operatingTempC ?? 'N/A'}C, Activity=${run.power.assumptions.activitySource}`,
    run.power.missingReason ? `Power Note: ${run.power.missingReason}` : '',
    ``,
    `--- ROUTING ---`,
    `Wirelength=${run.routing.totalWirelengthUm ?? 'N/A'} um | Vias=${run.routing.viaCount ?? 'N/A'} | DRC=${run.routing.drcViolations ?? 'N/A'}`,
  ].filter(Boolean);

  if (comparison) {
    reportSummaryLines.push('', `=== COMPARISON (${comparison.baselineRunId} -> ${comparison.candidateRunId}) ===`);
    for (const d of comparison.deltas.filter((x) => x.delta !== null).slice(0, 8)) {
      reportSummaryLines.push(
        `${d.label}: ${d.baselineValue} -> ${d.candidateValue} ${d.unit} (${d.delta! >= 0 ? '+' : ''}${d.delta} ${d.unit}, ${d.direction})`,
      );
    }
  }

  const structuredPrompt = [
    `Student PPA Question: ${question.trim().slice(0, 1200)}`,
    ``,
    `Strictly ground your explanation ONLY in the attached PPA report data (Run ID: ${run.runId}).`,
    `Do NOT invent metrics that are marked Unavailable/N/A, and NEVER claim an optimization improvement is verified until measured in a new tool run.`,
    `Structure your analysis clearly covering:`,
    `1. Source Report & Run ID`,
    `2. Relevant Metric(s) from the run`,
    `3. Engineering Interpretation`,
    `4. Suggested Next Action (hypothesis only)`,
    `5. Validation Method (exact EDA tool & compatibility check required).`,
  ].join('\n');

  return runAiAssistantRequest({
    task: 'ppa_optimize',
    prompt: structuredPrompt,
    secondaryReport: reportSummaryLines.join('\n'),
    difficulty: 'intermediate',
    context: {
      projectId: run.lineage.projectId,
      projectTitle: run.lineage.projectTitle,
      designVersionTag: run.lineage.designVersion,
      synthesisReport: {
        runLabel: run.label,
        toolName: run.lineage.toolName,
        totalCells: run.area.standardCellCount,
        combinationalCells: run.area.combinationalCellCount,
        sequentialCells: run.area.sequentialCellCount,
        areaUm2: run.area.totalCellAreaUm2,
        wnsNs: run.timing.wnsNs,
        warnings: [
          run.area.missingReason,
          run.timing.missingReason,
          run.power.missingReason,
        ].filter((w): w is string => Boolean(w)),
        rawReportExcerpt: reportSummaryLines.join('\n').slice(0, 4000),
      },
      physicalReport: {
        stage: run.stage,
        toolName: run.lineage.toolName,
        summaryText: `Area=${run.area.totalCellAreaUm2 ?? 'N/A'} um^2, CritDelay=${run.timing.criticalPathDelayNs ?? 'N/A'} ns, Power=${run.power.totalPowerUw ?? 'N/A'} uW, Wirelength=${run.routing.totalWirelengthUm ?? 'N/A'} um`,
      },
    },
    privacy: {
      shareActiveHdlFile: false,
      shareCompilerDiagnostics: false,
      shareSimulationLogs: false,
      shareSynthesisReport: true,
      sharePhysicalReport: true,
    },
    callerKey,
  });
}
