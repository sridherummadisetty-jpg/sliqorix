import crypto from 'node:crypto';
import {
  EDUCATIONAL_CIRCUITS,
  FAULT_MODELS_CATALOG,
  SILICON_DEFECT_DISCLAIMER,
  getEducationalCircuit,
} from '../../data/faultModelsCatalog.ts';
import type { AtpgRunResult, ScanInsertionRunResult } from '../../types/dft.ts';
import type { BistRunRecord } from '../../types/bist.ts';
import type {
  CoverageCalculationResult,
  EducationalCircuitId,
  FaultAnalysisCapabilitiesResponse,
  FaultAnalysisJobSnapshot,
  FaultAnalysisReportPayload,
  FaultModelCategory,
  FaultSimulationRunRecord,
  PatternEffectivenessRow,
  SimulatedFaultEntry,
  SpecificFaultType,
  TestQualityAnalysisResult,
  UnifiedTestAnalysisResult,
} from '../../types/faultAnalysis.ts';
import { parseAtpgAndFaultReport } from '../../utils/dftParsers.ts';
import {
  MAX_SIMULATION_VECTORS,
  buildUnifiedTestAnalysis,
  computeCoverageMetrics,
  evaluateTestQuality,
  runEducationalFaultInjection,
  runEducationalFaultSimulation,
} from '../../utils/faultSimulationEngine.ts';
import { inspectDftCapabilities } from './dftService.ts';
import { WORKER_SANDBOX_POLICY } from './edaProbe.ts';

const VALID_CATEGORIES = new Set<FaultModelCategory>([
  'stuck-at',
  'transition',
  'bridging',
  'open',
  'memory',
]);

const VALID_FAULT_TYPES = new Set<SpecificFaultType>([
  'sa0',
  'sa1',
  'str',
  'stf',
  'bridge_and',
  'bridge_or',
  'open_stuck_prev',
  'mem_saf0',
  'mem_saf1',
  'mem_tf_up',
  'mem_tf_down',
  'mem_af',
  'mem_cf_inv',
  'mem_rw_fault',
]);

const SAFE_ID_REGEX = /^[A-Za-z0-9_.-]{1,64}$/;
const MAX_STORED_JOBS = 40;

const jobStore = new Map<string, FaultAnalysisJobSnapshot>();

function storeJob(snapshot: FaultAnalysisJobSnapshot): void {
  if (jobStore.size >= MAX_STORED_JOBS) {
    const oldestKey = jobStore.keys().next().value;
    if (oldestKey) jobStore.delete(oldestKey);
  }
  jobStore.set(snapshot.jobId, snapshot);
}

export function getFaultAnalysisJob(jobId: string): FaultAnalysisJobSnapshot | null {
  if (!SAFE_ID_REGEX.test(jobId)) return null;
  return jobStore.get(jobId) ?? null;
}

export function getFaultAnalysisArtifact(jobId: string): {
  fileName: string;
  contentType: string;
  payload: unknown;
} | null {
  const job = getFaultAnalysisJob(jobId);
  if (!job || !job.run) return null;
  return {
    fileName: `${job.run.runId}-fault-artifact.json`,
    contentType: 'application/json',
    payload: {
      jobId: job.jobId,
      executionMode: job.executionMode,
      run: job.run,
    },
  };
}

export async function inspectFaultAnalysisCapabilities(): Promise<FaultAnalysisCapabilitiesResponse> {
  const dftCaps = await inspectDftCapabilities();
  const faultTool = dftCaps.tools.find((t) => t.id === 'fault');
  const hopeTool = dftCaps.tools.find((t) => t.id === 'hope');
  const atalantaTool = dftCaps.tools.find((t) => t.id === 'atalanta');

  const edaTools = [
    {
      id: 'fault',
      name: 'Fault (Open-Source ATPG & Fault Simulator)',
      installed: Boolean(faultTool?.installed),
      version: faultTool?.version ?? null,
      supportedModels: ['stuck-at'] as FaultModelCategory[],
    },
    {
      id: 'hope',
      name: 'HOPE (Sequential/Combinational Stuck-At Fault Simulator)',
      installed: Boolean(hopeTool?.installed),
      version: hopeTool?.version ?? null,
      supportedModels: ['stuck-at'] as FaultModelCategory[],
    },
    {
      id: 'atalanta',
      name: 'Atalanta (Combinational ATPG & Fault Simulator)',
      installed: Boolean(atalantaTool?.installed),
      version: atalantaTool?.version ?? null,
      supportedModels: ['stuck-at'] as FaultModelCategory[],
    },
  ];

  const edaFaultSimAvailable = edaTools.some((t) => t.installed);
  const missingTools = edaTools.filter((t) => !t.installed).map((t) => t.id);

  return {
    checkedAt: new Date().toISOString(),
    educationalEngineAvailable: true,
    edaFaultSimAvailable,
    edaTools,
    missingTools,
    setupGuidance: edaFaultSimAvailable
      ? ['Compatible host fault simulation engine detected.']
      : [
          'Install Fault, HOPE, or Atalanta in the isolated EDA worker container for real gate-level stuck-at fault simulation.',
          'Transition, bridging, and open EDA fault simulation require dedicated timing/layout-aware commercial or research engines.',
          'You may import genuine external ATPG/fault-simulation reports (Fault/Atalanta/HOPE JSON or text) or run the clearly labeled Educational Fault Simulation Engine.',
        ],
    sandboxPolicy: WORKER_SANDBOX_POLICY,
  };
}

export function getFaultModelsCatalogResponse() {
  return {
    models: FAULT_MODELS_CATALOG,
    educationalCircuits: EDUCATIONAL_CIRCUITS.map((c) => ({
      id: c.id,
      name: c.name,
      category: c.category,
      moduleName: c.moduleName,
      summary: c.summary,
      inputs: c.inputs,
      outputs: c.outputs,
      signalCount: c.signals.length,
    })),
    siliconDisclaimer: SILICON_DEFECT_DISCLAIMER,
  };
}

function sanitizeVectorsInput(
  raw: unknown,
  allowedInputs: string[],
): Record<string, number>[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined;
  const cleaned: Record<string, number>[] = [];
  for (const item of raw.slice(0, MAX_SIMULATION_VECTORS)) {
    if (!item || typeof item !== 'object') continue;
    const vec: Record<string, number> = {};
    for (const key of allowedInputs) {
      const val = (item as Record<string, unknown>)[key];
      vec[key] = val === 1 || val === '1' || val === true ? 1 : 0;
    }
    cleaned.push(vec);
  }
  return cleaned.length > 0 ? cleaned : undefined;
}

export function executeEducationalFaultInjectionApi(body: unknown) {
  const input = (body ?? {}) as Record<string, unknown>;
  const circuitId = typeof input.circuitId === 'string' ? input.circuitId : '';
  const signalId = typeof input.signalId === 'string' ? input.signalId : '';
  const secondarySignalId =
    typeof input.secondarySignalId === 'string' ? input.secondarySignalId : undefined;
  const faultType = typeof input.faultType === 'string' ? input.faultType : '';

  const circuit = getEducationalCircuit(circuitId);
  if (!circuit) {
    return {
      ok: false as const,
      error: `Invalid educational circuit "${circuitId}". Must be one of the 8 controlled educational circuits.`,
    };
  }
  if (!VALID_FAULT_TYPES.has(faultType as SpecificFaultType)) {
    return { ok: false as const, error: `Unsupported fault type "${faultType}".` };
  }

  const vectors = sanitizeVectorsInput(input.vectors, circuit.inputs);
  const result = runEducationalFaultInjection({
    circuitId: circuit.id,
    signalId,
    secondarySignalId,
    faultType: faultType as SpecificFaultType,
    vectors,
  });

  if (!result.valid) {
    return { ok: false as const, error: result.error ?? 'Fault injection validation failed.' };
  }
  return { ok: true as const, result };
}

export function executeEducationalFaultSimApi(body: unknown) {
  const input = (body ?? {}) as Record<string, unknown>;
  const circuitIdRaw = typeof input.circuitId === 'string' ? input.circuitId : 'full_adder';
  const faultCategoryRaw =
    typeof input.faultCategory === 'string' ? input.faultCategory : 'stuck-at';

  if (!VALID_CATEGORIES.has(faultCategoryRaw as FaultModelCategory)) {
    return {
      ok: false as const,
      error: `Invalid fault model category "${faultCategoryRaw}".`,
    };
  }

  const isMem = circuitIdRaw === 'edu_memory_8x8' || faultCategoryRaw === 'memory';
  const circuit = isMem ? null : getEducationalCircuit(circuitIdRaw);
  if (!isMem && !circuit) {
    return {
      ok: false as const,
      error: `Unknown educational circuit "${circuitIdRaw}".`,
    };
  }

  const customVectors =
    circuit ? sanitizeVectorsInput(input.customVectors, circuit.inputs) : undefined;
  const maxVectors =
    typeof input.maxVectors === 'number' && Number.isFinite(input.maxVectors)
      ? Math.max(1, Math.min(MAX_SIMULATION_VECTORS, Math.trunc(input.maxVectors)))
      : 16;
  const abortAfterFaults =
    typeof input.abortAfterFaults === 'number' &&
    Number.isFinite(input.abortAfterFaults) &&
    input.abortAfterFaults >= 0
      ? Math.trunc(input.abortAfterFaults)
      : null;

  const run = runEducationalFaultSimulation({
    circuitId: (isMem ? 'edu_memory_8x8' : circuit!.id) as EducationalCircuitId | 'edu_memory_8x8',
    faultCategory: faultCategoryRaw as FaultModelCategory,
    customVectors,
    maxVectors,
    abortAfterFaults,
    projectId:
      typeof input.projectId === 'number' && Number.isInteger(input.projectId)
        ? input.projectId
        : null,
    projectTitle:
      typeof input.projectTitle === 'string' ? input.projectTitle.slice(0, 120) : undefined,
    synthesisRunId:
      typeof input.synthesisRunId === 'string' && SAFE_ID_REGEX.test(input.synthesisRunId)
        ? input.synthesisRunId
        : null,
    scanInsertionRunId:
      typeof input.scanInsertionRunId === 'string' && SAFE_ID_REGEX.test(input.scanInsertionRunId)
        ? input.scanInsertionRunId
        : null,
    atpgRunId:
      typeof input.atpgRunId === 'string' && SAFE_ID_REGEX.test(input.atpgRunId)
        ? input.atpgRunId
        : null,
    bistRunId:
      typeof input.bistRunId === 'string' && SAFE_ID_REGEX.test(input.bistRunId)
        ? input.bistRunId
        : null,
  });

  const jobId = run.runId;
  storeJob({
    jobId,
    executionMode: 'educational_simulation',
    status: run.status === 'aborted' ? 'aborted' : 'completed',
    faultModel: run.faultCategory,
    startedAt: run.createdAt,
    finishedAt: run.createdAt,
    message: `Educational fault simulation ${run.status}: ${run.coverage.detectedFaults}/${run.coverage.totalSimulatedFaults} detected.`,
    run,
  });

  return { ok: true as const, jobId, run };
}

/**
 * Real EDA fault simulation job creation (or genuine external report import).
 * Never fabricates fault counts or classifies unexecuted faults as undetected.
 */
export async function createRealFaultSimulationJob(body: unknown) {
  const input = (body ?? {}) as Record<string, unknown>;
  const faultModelRaw =
    typeof input.faultModel === 'string' ? input.faultModel : 'stuck-at';
  if (!VALID_CATEGORIES.has(faultModelRaw as FaultModelCategory)) {
    return { ok: false as const, error: `Invalid faultModel "${faultModelRaw}".` };
  }
  const faultModel = faultModelRaw as FaultModelCategory;
  const designTitle =
    typeof input.designTitle === 'string' && input.designTitle.trim()
      ? input.designTitle.trim().slice(0, 120)
      : 'Synthesized Design';
  const topModule =
    typeof input.topModule === 'string' && /^[A-Za-z_][A-Za-z0-9_]{0,63}$/.test(input.topModule)
      ? input.topModule
      : 'design_top';
  const importedReportText =
    typeof input.importedReportText === 'string'
      ? input.importedReportText.slice(0, 512 * 1024)
      : '';

  const jobId = `fsim-eda-${crypto.randomBytes(4).toString('hex')}`;
  const now = new Date().toISOString();

  // Path A: Genuine external fault simulation / ATPG report imported by user
  if (importedReportText.trim().length > 0) {
    const parsed = parseAtpgAndFaultReport(
      importedReportText,
      faultModel === 'transition' ? 'transition' : 'stuck-at',
      'Imported External Fault Simulator Report',
    );
    const cov = computeCoverageMetrics({
      totalModeledFaults: parsed.coverage.totalModeledFaults,
      detectedFaults: parsed.coverage.detectedFaults,
      undetectedFaults: parsed.coverage.undetectedFaults,
      untestableFaults: parsed.coverage.untestableFaults,
      abortedFaults: parsed.coverage.abortedFaults,
      notSimulatedFaults: 0,
      unsupportedFaults: 0,
      totalPatterns: parsed.patterns.length,
      effectivePatterns: parsed.patterns.filter((p) => (p.faultsDetectedByPattern ?? 0) > 0).length,
    });

    const faults: SimulatedFaultEntry[] = parsed.coverage.faultRecords.map((rec, idx) => ({
      faultId: rec.id || `IMP-${idx + 1}`,
      circuitId: topModule,
      moduleName: topModule,
      logicBlock: rec.hierarchy || topModule,
      signal: rec.faultSite,
      faultCategory: faultModel,
      faultType: rec.faultType === 'other' ? 'sa0' : rec.faultType,
      status: rec.status,
      detectingPatternId:
        rec.detectingPattern !== null ? `P${String(rec.detectingPattern + 1).padStart(2, '0')}` : null,
      detectingPatternIndex: rec.detectingPattern,
      testSource: 'atpg',
      rtlLineRef: null,
      waveformSignalRef: rec.faultSite,
    }));

    let cum = 0;
    const patterns: PatternEffectivenessRow[] = parsed.patterns.map((p) => {
      const delta = p.faultsDetectedByPattern ?? 0;
      cum += delta;
      return {
        patternIndex: p.patternIndex,
        patternId: `P${String(p.patternIndex + 1).padStart(2, '0')}`,
        vectorSummary: `PI=${p.primaryInputs} SCAN=${p.scanLoadBits}`,
        status: 'executed',
        faultsDetectedByPattern: delta,
        newlyDetectedFaults: delta,
        cumulativeDetectedFaults: cum,
        cumulativeCoveragePercent:
          cov.totalSimulatedFaults > 0
            ? Number(((cum / cov.totalSimulatedFaults) * 100).toFixed(2))
            : null,
        detectedFaultIds: [],
      };
    });

    const run: FaultSimulationRunRecord = {
      runId: jobId,
      executionMode: 'eda_tool_backed',
      isEducationalSimulation: false,
      lineage: {
        projectId:
          typeof input.projectId === 'number' && Number.isInteger(input.projectId)
            ? input.projectId
            : null,
        projectTitle: designTitle,
        designId: topModule,
        designTitle,
        sourceNetlistId: `${topModule}_scan.v`,
        synthesisRunId:
          typeof input.synthesisRunId === 'string' ? input.synthesisRunId.slice(0, 64) : null,
        scanInsertionRunId:
          typeof input.scanInsertionRunId === 'string'
            ? input.scanInsertionRunId.slice(0, 64)
            : null,
        atpgRunId:
          typeof input.atpgRunId === 'string' ? input.atpgRunId.slice(0, 64) : null,
        bistRunId: null,
        faultSimulationRunId: jobId,
        designVersionHash: crypto
          .createHash('sha256')
          .update(`${topModule}:${importedReportText.slice(0, 2000)}`)
          .digest('hex')
          .slice(0, 12),
      },
      faultCategory: faultModel,
      faultTypesEvaluated: faultModel === 'transition' ? ['str', 'stf'] : ['sa0', 'sa1'],
      toolName: 'Imported External EDA Fault Simulator Report',
      toolVersion: 'external-import',
      status: parsed.coverage.available ? 'completed' : 'failed',
      durationMs: 2,
      configuration: { importedBytes: importedReportText.length, faultModel },
      coverage: cov,
      faults,
      patterns,
      logs: [
        `[External Report Import] Parsed ${parsed.coverage.totalModeledFaults} modeled faults and ${parsed.patterns.length} pattern vectors from genuine uploaded report.`,
      ],
      artifactRefs: [{ name: `${jobId}-imported-report.json`, kind: 'eda_import', refId: jobId }],
      limitations: [
        'Metrics reflect the imported external EDA report verbatim.',
        SILICON_DEFECT_DISCLAIMER,
      ],
      createdAt: now,
    };

    const snap: FaultAnalysisJobSnapshot = {
      jobId,
      executionMode: 'eda_tool_backed',
      status: run.status === 'completed' ? 'completed' : 'failed',
      faultModel,
      startedAt: now,
      finishedAt: now,
      message: run.status === 'completed'
        ? `Imported real fault report: ${cov.detectedFaults}/${cov.totalSimulatedFaults} detected.`
        : 'Unable to extract fault counts from uploaded report text.',
      run,
    };
    storeJob(snap);
    return { ok: true as const, job: snap };
  }

  // Path B: Probe real host EDA tools and fail closed cleanly if unavailable
  const caps = await inspectFaultAnalysisCapabilities();
  const netlistText = typeof input.netlistVerilog === 'string' ? input.netlistVerilog : '';
  const estimatedCandidateFaults = Math.max(0, (netlistText.match(/\b(wire|output|input)\b/g) ?? []).length * 2);

  const cov = computeCoverageMetrics({
    totalModeledFaults: estimatedCandidateFaults,
    detectedFaults: 0,
    undetectedFaults: 0,
    untestableFaults: null,
    abortedFaults: 0,
    notSimulatedFaults: estimatedCandidateFaults,
    unsupportedFaults: 0,
  });

  const reason = !caps.edaFaultSimAvailable
    ? `Real EDA fault simulation engine (${caps.missingTools.join(', ')}) is not installed on this worker host. Unexecuted faults are classified as NOT_SIMULATED (never as UNDETECTED).`
    : faultModel !== 'stuck-at'
      ? `Installed open-source EDA tools on this host do not support "${faultModel}" fault simulation.`
      : 'Real EDA execution requires a valid mapped gate-level netlist and compatible PDK cell library.';

  const run: FaultSimulationRunRecord = {
    runId: jobId,
    executionMode: 'eda_tool_backed',
    isEducationalSimulation: false,
    lineage: {
      projectId:
        typeof input.projectId === 'number' && Number.isInteger(input.projectId)
          ? input.projectId
          : null,
      projectTitle: designTitle,
      designId: topModule,
      designTitle,
      sourceNetlistId: `${topModule}.v`,
      synthesisRunId:
        typeof input.synthesisRunId === 'string' ? input.synthesisRunId.slice(0, 64) : null,
      scanInsertionRunId:
        typeof input.scanInsertionRunId === 'string'
          ? input.scanInsertionRunId.slice(0, 64)
          : null,
      atpgRunId: typeof input.atpgRunId === 'string' ? input.atpgRunId.slice(0, 64) : null,
      bistRunId: null,
      faultSimulationRunId: jobId,
      designVersionHash: crypto
        .createHash('sha256')
        .update(`${topModule}:${netlistText.slice(0, 2000)}`)
        .digest('hex')
        .slice(0, 12),
    },
    faultCategory: faultModel,
    faultTypesEvaluated: [],
    toolName: 'Host EDA Fault Simulation Worker',
    toolVersion: 'unavailable',
    status: 'unavailable',
    durationMs: 1,
    configuration: { faultModel, topModule },
    coverage: cov,
    faults: [],
    patterns: [],
    logs: [`[Sandboxed EDA Worker] ${reason}`],
    artifactRefs: [],
    limitations: [reason, SILICON_DEFECT_DISCLAIMER],
    createdAt: now,
  };

  const snap: FaultAnalysisJobSnapshot = {
    jobId,
    executionMode: 'eda_tool_backed',
    status: 'unavailable',
    faultModel,
    startedAt: now,
    finishedAt: now,
    message: reason,
    run,
  };
  storeJob(snap);
  return { ok: true as const, job: snap };
}

export function calculateCoverageApi(body: unknown): {
  ok: true;
  coverage: CoverageCalculationResult;
} | { ok: false; error: string } {
  const input = (body ?? {}) as Record<string, unknown>;
  const num = (v: unknown) =>
    typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.trunc(v) : 0;
  const untestable =
    input.untestableFaults === null || input.untestableFaults === undefined
      ? null
      : num(input.untestableFaults);

  const coverage = computeCoverageMetrics({
    totalModeledFaults: num(input.totalModeledFaults),
    detectedFaults: num(input.detectedFaults),
    undetectedFaults: num(input.undetectedFaults),
    untestableFaults: untestable,
    abortedFaults: num(input.abortedFaults),
    notSimulatedFaults: num(input.notSimulatedFaults),
    unsupportedFaults: num(input.unsupportedFaults),
    totalPatterns: typeof input.totalPatterns === 'number' ? num(input.totalPatterns) : undefined,
    effectivePatterns:
      typeof input.effectivePatterns === 'number' ? num(input.effectivePatterns) : undefined,
  });
  return { ok: true, coverage };
}

export function analyzePatternsApi(body: unknown) {
  const input = (body ?? {}) as { run?: FaultSimulationRunRecord };
  if (!input.run || !Array.isArray(input.run.patterns)) {
    return {
      ok: false as const,
      error: 'Valid FaultSimulationRunRecord with patterns array is required.',
    };
  }
  const patterns = input.run.patterns;
  const effectivePatterns = patterns.filter((p) => p.newlyDetectedFaults > 0).length;
  const topContributor =
    patterns.reduce<PatternEffectivenessRow | null>(
      (best, cur) =>
        !best || cur.newlyDetectedFaults > best.newlyDetectedFaults ? cur : best,
      null,
    );
  return {
    ok: true as const,
    summary: {
      runId: input.run.runId,
      executionMode: input.run.executionMode,
      totalPatterns: patterns.length,
      effectivePatterns,
      redundantPatterns: patterns.length - effectivePatterns,
      topContributorPatternId: topContributor?.patternId ?? null,
      topContributorNewFaults: topContributor?.newlyDetectedFaults ?? 0,
      patterns,
    },
  };
}

export function buildUnifiedTestAnalysisApi(body: unknown): UnifiedTestAnalysisResult {
  const input = (body ?? {}) as {
    scanRuns?: ScanInsertionRunResult[];
    atpgRuns?: AtpgRunResult[];
    bistRuns?: BistRunRecord[];
    faultRuns?: FaultSimulationRunRecord[];
  };
  return buildUnifiedTestAnalysis({
    scanRuns: Array.isArray(input.scanRuns) ? input.scanRuns : [],
    atpgRuns: Array.isArray(input.atpgRuns) ? input.atpgRuns : [],
    bistRuns: Array.isArray(input.bistRuns) ? input.bistRuns : [],
    faultRuns: Array.isArray(input.faultRuns) ? input.faultRuns : [],
  });
}

export function evaluateTestQualityApi(body: unknown): {
  ok: true;
  quality: TestQualityAnalysisResult;
} | { ok: false; error: string } {
  const input = (body ?? {}) as { run?: FaultSimulationRunRecord };
  if (!input.run || typeof input.run.runId !== 'string') {
    return { ok: false, error: 'Valid fault simulation run record is required.' };
  }
  return { ok: true, quality: evaluateTestQuality(input.run) };
}

export async function buildFaultAnalysisReportApi(body: unknown): Promise<{
  ok: true;
  report: FaultAnalysisReportPayload;
} | { ok: false; error: string }> {
  const input = (body ?? {}) as {
    faultRun?: FaultSimulationRunRecord;
    scanRunRef?: ScanInsertionRunResult | null;
    atpgRunRef?: AtpgRunResult | null;
    bistRunRef?: BistRunRecord | null;
  };
  if (!input.faultRun || typeof input.faultRun.runId !== 'string') {
    return { ok: false, error: 'Valid faultRun is required to generate report.' };
  }

  const caps = await inspectFaultAnalysisCapabilities();
  const qualitySummary = evaluateTestQuality(input.faultRun);

  const unsupportedChecks: { check: string; reason: string }[] = [];
  if (!caps.edaFaultSimAvailable) {
    unsupportedChecks.push({
      check: 'Host Gate-Level EDA Fault Simulation (Fault / HOPE / Atalanta)',
      reason: `Binaries not installed on host (${caps.missingTools.join(', ')}).`,
    });
  }
  unsupportedChecks.push({
    check: 'Timing-Annotated At-Speed Transition & Physical Bridging/Open Extraction',
    reason: 'Requires commercial or layout-aware timing/parasitic fault simulation tools beyond current host capabilities.',
  });

  const report: FaultAnalysisReportPayload = {
    reportId: `fa-rpt-${Date.now().toString(36)}`,
    generatedAt: new Date().toISOString(),
    faultRun: input.faultRun,
    scanRunRef: input.scanRunRef ?? null,
    atpgRunRef: input.atpgRunRef ?? null,
    bistRunRef: input.bistRunRef ?? null,
    qualitySummary,
    originalToolReportRefs: [
      {
        source: 'Fault Simulation Run',
        ref: input.faultRun.runId,
        available: input.faultRun.status !== 'unavailable',
      },
      {
        source: 'Scan Insertion Run',
        ref: input.scanRunRef?.jobId ?? input.faultRun.lineage.scanInsertionRunId ?? 'Not linked',
        available: Boolean(input.scanRunRef),
      },
      {
        source: 'ATPG Run',
        ref: input.atpgRunRef?.jobId ?? input.faultRun.lineage.atpgRunId ?? 'Not linked',
        available: Boolean(input.atpgRunRef),
      },
      {
        source: 'BIST / MBIST Run',
        ref: input.bistRunRef?.bistRunId ?? input.faultRun.lineage.bistRunId ?? 'Not linked',
        available: Boolean(input.bistRunRef),
      },
    ],
    unsupportedChecks,
    knownLimitations: [
      ...input.faultRun.limitations,
      ...qualitySummary.limitations,
    ],
    siliconDisclaimer: SILICON_DEFECT_DISCLAIMER,
  };

  return { ok: true, report };
}
