import { Router } from 'express';
import { sql } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import {
  deleteNoteForUser,
  deleteProjectForUser,
  getOrCreateUser,
  getUserProgressSummary,
  listNotesForUser,
  listProjectsForUser,
  recordChallengeSubmission,
  saveNoteForUser,
  saveProjectForUser,
} from '../../db/queries.ts';
import { optionalAuth, requireAuth, type AuthRequest } from '../../middleware/auth.ts';
import { APP_ROUTES, CHIP_LIFECYCLE_WORKFLOW, PLATFORM_MODULES_22 } from '../../config/navigation.ts';
import type { HdlWorkspaceFilePayload } from '../../types/platform.ts';
import { inspectEdaCapabilities, WORKER_SANDBOX_POLICY } from '../services/edaProbe.ts';
import {
  getHdlBackendStatus,
  runSandboxedHdlCompile,
  runSandboxedHdlSimulate,
  stopSandboxedHdlJob,
  validateHdlJobPayload,
} from '../services/hdlSandbox.ts';
import { runSandboxedYosysRtl } from '../services/rtlYosysService.ts';
import {
  inspectRoutingCapabilities,
  parseImportedRoutingArtifacts,
  runSandboxedRouting,
  stopSandboxedRoutingJob,
  validateRoutingInputs,
  validateRoutingJobPayload,
} from '../services/routingService.ts';
import {
  getVerificationJobStatus,
  inspectVerificationCapabilities,
  parseImportedVerificationArtifacts,
  runSandboxedVerification,
  stopSandboxedVerificationJob,
  validateVerificationInputs,
  validateVerificationJobPayload,
} from '../services/verificationService.ts';
import {
  getDftJobStatus,
  inspectDftCapabilities,
  parseImportedDftArtifacts,
  runSandboxedAtpg,
  runSandboxedScanInsertion,
  stopSandboxedDftJob,
  validateAtpgPayload,
  validateScanInsertionInputs,
  validateScanInsertionPayload,
} from '../services/dftService.ts';
import { BIST_VERILOG_EXAMPLES } from '../../data/bistEducationalContent.ts';
import type { BistRunRecord } from '../../types/bist.ts';
import {
  buildBistReportPayload,
  compileAndSimulateBistVerilog,
  executeLbistApi,
  executeLfsrApi,
  executeMemoryTestApi,
  executeMisrApi,
  inspectBistCapabilities,
} from '../services/bistService.ts';
import type { FaultSimulationRunRecord } from '../../types/faultAnalysis.ts';
import {
  analyzePatternsApi,
  buildFaultAnalysisReportApi,
  buildUnifiedTestAnalysisApi,
  calculateCoverageApi,
  createRealFaultSimulationJob,
  evaluateTestQualityApi,
  executeEducationalFaultInjectionApi,
  executeEducationalFaultSimApi,
  getFaultAnalysisArtifact,
  getFaultAnalysisJob,
  getFaultModelsCatalogResponse,
  inspectFaultAnalysisCapabilities,
} from '../services/faultAnalysisService.ts';
import type {
  AiContextPrivacyConfig,
  AiConversationRecord,
  AiDifficultyLevel,
  AiSharedProjectContext,
  AiTaskMode,
} from '../../types/aiAssistant.ts';
import {
  getAiProviderStatus,
  runAiAssistantRequest,
} from '../services/aiAssistantService.ts';
import type {
  ParetoObjectiveKey,
  PpaComparisonResult,
  PpaDesignRunRecord,
  PpaExperimentRecord,
} from '../../types/ppa.ts';
import {
  EDUCATIONAL_PPA_REFERENCE_RUNS,
  PPA_BENCHMARK_CIRCUITS,
  PPA_ENGINEERING_AUTHORITY_NOTICE,
  PPA_OPTIMIZATION_CATALOG,
} from '../../data/ppaReferenceDatasets.ts';
import {
  buildPpaPdfReportBytes,
  buildPpaReportPayload,
  comparePpaRuns,
  computeParetoFrontier,
  parseOpenStaPowerReport,
  parseOpenStaTimingReport,
  parseYosysAreaReport,
} from '../../utils/ppaAnalytics.ts';
import {
  inspectPpaCapabilities,
  parseAndCreatePpaRun,
  runPpaAiExplanation,
  type CreatePpaRunInput,
} from '../services/ppaService.ts';

export const platformRouter = Router();

const HDL_WORKSPACE_BUNDLE_CATEGORY = 'HDL Project Workspace';

platformRouter.get('/health', async (_req, res) => {
  const configured = Boolean(process.env['SQL_HOST'] && process.env['SQL_DB_NAME']);
  let connected = false;
  let message = configured
    ? 'Database configured'
    : 'PostgreSQL environment variables not configured';

  if (configured) {
    try {
      await db.execute(sql`SELECT 1`);
      connected = true;
      message = 'PostgreSQL connection verified';
    } catch {
      connected = false;
      message = 'PostgreSQL connection unavailable';
    }
  }

  res.json({
    status: connected || !configured ? 'ok' : 'degraded',
    service: 'VLSI Studio API',
    timestamp: new Date().toISOString(),
    database: {
      configured,
      connected,
      message,
    },
  });
});

platformRouter.get('/eda/capabilities', async (_req, res) => {
  try {
    const capabilities = await inspectEdaCapabilities();
    res.json(capabilities);
  } catch (error) {
    console.error('Failed to probe EDA capabilities:', error);
    res.status(500).json({ error: 'Unable to probe server EDA capabilities.' });
  }
});

platformRouter.get('/hdl/status', async (_req, res) => {
  try {
    const status = await getHdlBackendStatus();
    res.json(status);
  } catch (error) {
    console.error('Failed to probe HDL backend status:', error);
    res.status(500).json({ error: 'Unable to probe HDL compiler backend status.' });
  }
});

platformRouter.post('/hdl/compile', async (req, res) => {
  try {
    const validated = validateHdlJobPayload(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const result = await runSandboxedHdlCompile(validated.data);
    res.json(result);
  } catch (error) {
    console.error('HDL compile endpoint failure:', error);
    res.status(500).json({ error: 'HDL compilation service encountered an internal error.' });
  }
});

platformRouter.post('/hdl/rtl', async (req, res) => {
  try {
    const validated = validateHdlJobPayload(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const body = req.body as { flatten?: unknown };
    const result = await runSandboxedYosysRtl(validated.data, {
      flatten: body.flatten === true,
    });
    res.json(result);
  } catch (error) {
    console.error('HDL RTL endpoint failure:', error);
    res.status(500).json({ error: 'RTL elaboration service encountered an internal error.' });
  }
});

platformRouter.post('/hdl/simulate', async (req, res) => {
  try {
    const validated = validateHdlJobPayload(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const body = req.body as { jobId?: unknown };
    const jobId = typeof body.jobId === 'string' ? body.jobId : undefined;
    const result = await runSandboxedHdlSimulate(validated.data, jobId);
    res.json(result);
  } catch (error) {
    console.error('HDL simulate endpoint failure:', error);
    res.status(500).json({ error: 'HDL simulation service encountered an internal error.' });
  }
});

platformRouter.post('/hdl/simulate/stop', (req, res) => {
  const body = req.body as { jobId?: unknown } | undefined;
  const jobId = typeof body?.jobId === 'string' ? body.jobId.trim() : '';
  if (!jobId || !/^[A-Za-z0-9_-]{4,64}$/.test(jobId)) {
    res.status(400).json({ error: 'Valid jobId is required.' });
    return;
  }
  const stopped = stopSandboxedHdlJob(jobId);
  res.json({ stopped, jobId });
});

const PHYSICAL_ROUTING_RUN_CATEGORY = 'Physical Routing Run';

platformRouter.get('/physical-design/routing/capabilities', async (_req, res) => {
  try {
    const capabilities = await inspectRoutingCapabilities();
    res.json(capabilities);
  } catch (error) {
    console.error('Failed to probe physical routing capabilities:', error);
    res.status(500).json({ error: 'Unable to probe physical routing capabilities.' });
  }
});

platformRouter.post('/physical-design/routing/validate', async (req, res) => {
  try {
    const stageRaw = (req.body as { stage?: unknown } | undefined)?.stage;
    const stage = stageRaw === 'global' || stageRaw === 'repair' ? stageRaw : 'detailed';
    const validated = validateRoutingJobPayload(req.body, stage);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const result = await validateRoutingInputs(validated.data);
    res.json(result);
  } catch (error) {
    console.error('Routing validation endpoint failure:', error);
    res.status(500).json({ error: 'Routing validation service encountered an internal error.' });
  }
});

platformRouter.post('/physical-design/routing/global', async (req, res) => {
  try {
    const validated = validateRoutingJobPayload(req.body, 'global');
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const result = await runSandboxedRouting(validated.data);
    res.json(result);
  } catch (error) {
    console.error('Global routing endpoint failure:', error);
    res.status(500).json({ error: 'Global routing service encountered an internal error.' });
  }
});

platformRouter.post('/physical-design/routing/detailed', async (req, res) => {
  try {
    const validated = validateRoutingJobPayload(req.body, 'detailed');
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const result = await runSandboxedRouting(validated.data);
    res.json(result);
  } catch (error) {
    console.error('Detailed routing endpoint failure:', error);
    res.status(500).json({ error: 'Detailed routing service encountered an internal error.' });
  }
});

platformRouter.post('/physical-design/routing/repair', async (req, res) => {
  try {
    const validated = validateRoutingJobPayload(req.body, 'repair');
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const result = await runSandboxedRouting(validated.data);
    res.json(result);
  } catch (error) {
    console.error('Routing repair endpoint failure:', error);
    res.status(500).json({ error: 'Routing repair service encountered an internal error.' });
  }
});

platformRouter.post('/physical-design/routing/stop', (req, res) => {
  const body = req.body as { jobId?: unknown } | undefined;
  const jobId = typeof body?.jobId === 'string' ? body.jobId.trim() : '';
  if (!jobId || !/^[A-Za-z0-9_.-]{4,64}$/.test(jobId)) {
    res.status(400).json({ error: 'Valid jobId is required.' });
    return;
  }
  const stopped = stopSandboxedRoutingJob(jobId);
  res.json({ stopped, jobId });
});

platformRouter.post('/physical-design/routing/parse-artifacts', (req, res) => {
  try {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object' || typeof body.defContent !== 'string') {
      res.status(400).json({ error: 'Valid defContent string is required.' });
      return;
    }
    const parsed = parseImportedRoutingArtifacts({
      defContent: body.defContent,
      lefContent: typeof body.lefContent === 'string' ? body.lefContent : undefined,
      spefContent: typeof body.spefContent === 'string' ? body.spefContent : undefined,
      drcContent: typeof body.drcContent === 'string' ? body.drcContent : undefined,
      staReportContent: typeof body.staReportContent === 'string' ? body.staReportContent : undefined,
      globalRouteLogContent:
        typeof body.globalRouteLogContent === 'string' ? body.globalRouteLogContent : undefined,
      projectId: typeof body.projectId === 'number' ? body.projectId : null,
      projectTitle: typeof body.projectTitle === 'string' ? body.projectTitle.slice(0, 120) : undefined,
      topModule: typeof body.topModule === 'string' ? body.topModule.slice(0, 64) : undefined,
      sourceRevision:
        typeof body.sourceRevision === 'string' ? body.sourceRevision.slice(0, 64) : undefined,
      synthesisRunId:
        typeof body.synthesisRunId === 'string' ? body.synthesisRunId.slice(0, 64) : undefined,
      floorplanRunId:
        typeof body.floorplanRunId === 'string' ? body.floorplanRunId.slice(0, 64) : undefined,
      placementRunId:
        typeof body.placementRunId === 'string' ? body.placementRunId.slice(0, 64) : undefined,
      ctsRunId: typeof body.ctsRunId === 'string' ? body.ctsRunId.slice(0, 64) : undefined,
      pdkId: typeof body.pdkId === 'string' ? body.pdkId.slice(0, 32) : undefined,
    });
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    res.json(parsed.response);
  } catch (error) {
    console.error('Routing artifact parse failure:', error);
    res.status(500).json({ error: 'Unable to parse routing artifacts.' });
  }
});

platformRouter.get('/physical-design/routing/runs', requireAuth, async (req: AuthRequest, res) => {
  try {
    const notes = await listNotesForUser(req.user!.uid);
    const runs = notes
      .filter((n) => n.category === PHYSICAL_ROUTING_RUN_CATEGORY)
      .map((n) => {
        try {
          return { dbId: n.id, savedAt: n.updatedAt, run: JSON.parse(n.codeSnippet) };
        } catch {
          return null;
        }
      })
      .filter(Boolean);
    res.json({ runs });
  } catch (error) {
    console.error('Failed to list routing runs:', error);
    res.status(500).json({ error: 'Unable to load saved routing runs.' });
  }
});

platformRouter.post('/physical-design/routing/runs', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body as { run?: Record<string, unknown> } | undefined;
    const run = body?.run;
    const lineage = run?.lineage as Record<string, unknown> | undefined;
    const routingRunId =
      typeof lineage?.routingRunId === 'string' && /^[A-Za-z0-9_.-]{4,64}$/.test(lineage.routingRunId)
        ? lineage.routingRunId
        : '';
    if (!run || !routingRunId) {
      res.status(400).json({ error: 'Valid routing run record with routingRunId is required.' });
      return;
    }

    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );

    // Validate project ownership if projectId is attached
    if (typeof lineage?.projectId === 'number' && Number.isInteger(lineage.projectId)) {
      const ownedProjects = await listProjectsForUser(req.user!.uid);
      if (!ownedProjects.some((p) => p.id === lineage.projectId)) {
        res.status(403).json({ error: 'Project ownership verification failed for selected projectId.' });
        return;
      }
    }

    const topModule = typeof lineage?.topModule === 'string' ? lineage.topModule.slice(0, 64) : 'design';
    const saved = await saveNoteForUser(user.id, {
      title: `${topModule} · ${routingRunId}`,
      category: PHYSICAL_ROUTING_RUN_CATEGORY,
      refId: routingRunId,
      content: typeof run.systemMessage === 'string' ? run.systemMessage.slice(0, 300) : 'Physical routing run',
      formula: typeof lineage?.ctsRunId === 'string' ? lineage.ctsRunId.slice(0, 64) : '',
      codeSnippet: JSON.stringify(run).slice(0, 480000),
    });

    res.json({ id: saved.id, routingRunId });
  } catch (error) {
    console.error('Failed to save routing run:', error);
    res.status(500).json({ error: 'Unable to persist routing run.' });
  }
});

// ---------------------------------------------------------------------------
// Stage 6.12 — Physical Verification & Signoff Readiness APIs
// ---------------------------------------------------------------------------
const PHYSICAL_VERIFICATION_RUN_CATEGORY = 'Physical Verification Run';

platformRouter.get('/physical-design/verification/capabilities', async (_req, res) => {
  try {
    const caps = await inspectVerificationCapabilities();
    res.json(caps);
  } catch (error) {
    console.error('Verification capability probe failed:', error);
    res.status(500).json({ error: 'Failed to inspect physical verification capabilities.' });
  }
});

platformRouter.post('/physical-design/verification/validate', async (req, res) => {
  try {
    const parsed = validateVerificationJobPayload(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    const validation = await validateVerificationInputs(parsed.data);
    res.json(validation);
  } catch (error) {
    console.error('Verification validation error:', error);
    res.status(500).json({ error: 'Unable to validate physical verification inputs.' });
  }
});

platformRouter.post('/physical-design/verification/run', async (req, res) => {
  try {
    const parsed = validateVerificationJobPayload(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    const result = await runSandboxedVerification(parsed.data);
    res.json(result);
  } catch (error) {
    console.error('Verification execution error:', error);
    res.status(500).json({ error: 'Sandboxed physical verification worker encountered an unexpected failure.' });
  }
});

platformRouter.get('/physical-design/verification/jobs/:jobId', (req, res) => {
  const jobId = String(req.params['jobId'] ?? '').trim();
  if (!/^[A-Za-z0-9_.-]{4,64}$/.test(jobId)) {
    res.status(400).json({ error: 'Invalid verification jobId.' });
    return;
  }
  const snapshot = getVerificationJobStatus(jobId);
  if (!snapshot) {
    res.status(404).json({ error: 'Verification job not found.' });
    return;
  }
  res.json(snapshot);
});

platformRouter.post('/physical-design/verification/stop', (req, res) => {
  const body = req.body as { jobId?: unknown } | undefined;
  const jobId = typeof body?.jobId === 'string' ? body.jobId.trim() : '';
  if (!jobId || !/^[A-Za-z0-9_.-]{4,64}$/.test(jobId)) {
    res.status(400).json({ error: 'Valid verification jobId is required.' });
    return;
  }
  const stopped = stopSandboxedVerificationJob(jobId);
  res.json({ jobId, stopped });
});

platformRouter.post('/physical-design/verification/parse-artifacts', (req, res) => {
  try {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body.routedDefContent !== 'string') {
      res.status(400).json({ error: 'Valid routedDefContent string is required.' });
      return;
    }
    const parsed = parseImportedVerificationArtifacts({
      routedDefContent: body.routedDefContent,
      techLefContent: typeof body.techLefContent === 'string' ? body.techLefContent : undefined,
      drcReportContent: typeof body.drcReportContent === 'string' ? body.drcReportContent : undefined,
      drcReportFilename:
        typeof body.drcReportFilename === 'string' ? body.drcReportFilename.slice(0, 120) : undefined,
      lvsReportContent: typeof body.lvsReportContent === 'string' ? body.lvsReportContent : undefined,
      lvsReportFilename:
        typeof body.lvsReportFilename === 'string' ? body.lvsReportFilename.slice(0, 120) : undefined,
      referenceNetlistProvided: Boolean(body.referenceNetlistProvided),
      antennaLogContent: typeof body.antennaLogContent === 'string' ? body.antennaLogContent : undefined,
      ercLogContent: typeof body.ercLogContent === 'string' ? body.ercLogContent : undefined,
      powerIntegrityLogContent:
        typeof body.powerIntegrityLogContent === 'string' ? body.powerIntegrityLogContent : undefined,
      nominalVoltageV:
        typeof body.nominalVoltageV === 'number' && Number.isFinite(body.nominalVoltageV)
          ? body.nominalVoltageV
          : null,
      powerNetName: typeof body.powerNetName === 'string' ? body.powerNetName.slice(0, 48) : undefined,
      groundNetName: typeof body.groundNetName === 'string' ? body.groundNetName.slice(0, 48) : undefined,
      projectId: typeof body.projectId === 'number' ? body.projectId : null,
      projectTitle: typeof body.projectTitle === 'string' ? body.projectTitle.slice(0, 120) : undefined,
      topModule: typeof body.topModule === 'string' ? body.topModule.slice(0, 64) : undefined,
      sourceRevision:
        typeof body.sourceRevision === 'string' ? body.sourceRevision.slice(0, 64) : undefined,
      synthesisRunId:
        typeof body.synthesisRunId === 'string' ? body.synthesisRunId.slice(0, 64) : undefined,
      floorplanRunId:
        typeof body.floorplanRunId === 'string' ? body.floorplanRunId.slice(0, 64) : undefined,
      placementRunId:
        typeof body.placementRunId === 'string' ? body.placementRunId.slice(0, 64) : undefined,
      ctsRunId: typeof body.ctsRunId === 'string' ? body.ctsRunId.slice(0, 64) : undefined,
      routingRunId: typeof body.routingRunId === 'string' ? body.routingRunId.slice(0, 64) : undefined,
      pdkId: typeof body.pdkId === 'string' ? body.pdkId.slice(0, 32) : undefined,
      pdkVersion: typeof body.pdkVersion === 'string' ? body.pdkVersion.slice(0, 64) : undefined,
    });
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    res.json(parsed.response);
  } catch (error) {
    console.error('Verification artifact parse failure:', error);
    res.status(500).json({ error: 'Unable to parse physical verification artifacts.' });
  }
});

platformRouter.get('/physical-design/verification/runs', requireAuth, async (req: AuthRequest, res) => {
  try {
    const notes = await listNotesForUser(req.user!.uid);
    const runs = notes
      .filter((n) => n.category === PHYSICAL_VERIFICATION_RUN_CATEGORY)
      .map((n) => {
        try {
          return { dbId: n.id, savedAt: n.updatedAt, run: JSON.parse(n.codeSnippet) };
        } catch {
          return null;
        }
      })
      .filter(Boolean);
    res.json({ runs });
  } catch (error) {
    console.error('Failed to list verification runs:', error);
    res.status(500).json({ error: 'Unable to load saved verification runs.' });
  }
});

platformRouter.post('/physical-design/verification/runs', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body as { run?: Record<string, unknown> } | undefined;
    const run = body?.run;
    const lineage = run?.lineage as Record<string, unknown> | undefined;
    const verificationRunId =
      typeof lineage?.verificationRunId === 'string' &&
      /^[A-Za-z0-9_.-]{4,64}$/.test(lineage.verificationRunId)
        ? lineage.verificationRunId
        : '';
    if (!run || !verificationRunId) {
      res
        .status(400)
        .json({ error: 'Valid verification run record with verificationRunId is required.' });
      return;
    }

    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );

    if (typeof lineage?.projectId === 'number' && Number.isInteger(lineage.projectId)) {
      const ownedProjects = await listProjectsForUser(req.user!.uid);
      if (!ownedProjects.some((p) => p.id === lineage.projectId)) {
        res
          .status(403)
          .json({ error: 'Project ownership verification failed for selected projectId.' });
        return;
      }
    }

    const topModule =
      typeof lineage?.topModule === 'string' ? lineage.topModule.slice(0, 64) : 'design';
    const routingRunId =
      typeof lineage?.routingRunId === 'string' ? lineage.routingRunId.slice(0, 64) : '';
    const saved = await saveNoteForUser(user.id, {
      title: `${topModule} · ${verificationRunId}`,
      category: PHYSICAL_VERIFICATION_RUN_CATEGORY,
      refId: verificationRunId,
      content:
        typeof run.systemMessage === 'string'
          ? run.systemMessage.slice(0, 300)
          : 'Physical verification run',
      formula: routingRunId,
      codeSnippet: JSON.stringify(run).slice(0, 480000),
    });

    res.json({ id: saved.id, verificationRunId });
  } catch (error) {
    console.error('Failed to save verification run:', error);
    res.status(500).json({ error: 'Unable to persist verification run.' });
  }
});

const DFT_RUN_RECORD_CATEGORY = 'DFT Run Record';

platformRouter.get('/dft/capabilities', async (_req, res) => {
  try {
    const capabilities = await inspectDftCapabilities();
    res.json(capabilities);
  } catch (error) {
    console.error('Failed to inspect DFT capabilities:', error);
    res.status(500).json({ error: 'Unable to inspect host DFT toolchain capabilities.' });
  }
});

platformRouter.post('/dft/scan-insertion/validate', async (req, res) => {
  try {
    const parsed = validateScanInsertionPayload(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    const result = await validateScanInsertionInputs(parsed.data);
    res.json(result);
  } catch (error) {
    console.error('DFT scan insertion validation failure:', error);
    res.status(500).json({ error: 'Scan insertion validation encountered an internal error.' });
  }
});

platformRouter.post('/dft/scan-insertion/run', async (req, res) => {
  try {
    const parsed = validateScanInsertionPayload(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    const result = await runSandboxedScanInsertion(parsed.data);
    res.json(result);
  } catch (error) {
    console.error('DFT scan insertion run failure:', error);
    res.status(500).json({ error: 'Sandboxed scan insertion service encountered an internal error.' });
  }
});

platformRouter.post('/dft/atpg/run', async (req, res) => {
  try {
    const parsed = validateAtpgPayload(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    const result = await runSandboxedAtpg(parsed.data);
    res.json(result);
  } catch (error) {
    console.error('DFT ATPG run failure:', error);
    res.status(500).json({ error: 'Sandboxed ATPG service encountered an internal error.' });
  }
});

platformRouter.get('/dft/jobs/:jobId', (req, res) => {
  const jobId = String(req.params['jobId'] ?? '').trim();
  if (!/^[A-Za-z0-9_.-]{4,64}$/.test(jobId)) {
    res.status(400).json({ error: 'Invalid DFT jobId.' });
    return;
  }
  const snapshot = getDftJobStatus(jobId);
  if (!snapshot) {
    res.status(404).json({ error: 'DFT job not found.' });
    return;
  }
  res.json(snapshot);
});

platformRouter.post('/dft/stop', (req, res) => {
  const body = req.body as { jobId?: unknown } | undefined;
  const jobId = typeof body?.jobId === 'string' ? body.jobId.trim() : '';
  if (!jobId || !/^[A-Za-z0-9_.-]{4,64}$/.test(jobId)) {
    res.status(400).json({ error: 'Valid DFT jobId is required.' });
    return;
  }
  const stopped = stopSandboxedDftJob(jobId);
  res.json({ jobId, stopped });
});

platformRouter.post('/dft/parse-artifacts', (req, res) => {
  try {
    const parsed = parseImportedDftArtifacts(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    res.json(parsed.data);
  } catch (error) {
    console.error('DFT artifact import parse failure:', error);
    res.status(500).json({ error: 'Unable to parse imported DFT artifacts.' });
  }
});

platformRouter.get('/dft/runs', requireAuth, async (req: AuthRequest, res) => {
  try {
    const notes = await listNotesForUser(req.user!.uid);
    const runs = notes
      .filter((n) => n.category === DFT_RUN_RECORD_CATEGORY)
      .map((n) => {
        try {
          return {
            dbId: n.id,
            savedAt: n.updatedAt,
            kind: n.formula === 'atpg' ? 'atpg' : 'scan_insertion',
            run: JSON.parse(n.codeSnippet),
          };
        } catch {
          return null;
        }
      })
      .filter(Boolean);
    res.json({ runs });
  } catch (error) {
    console.error('Failed to list DFT runs:', error);
    res.status(500).json({ error: 'Unable to load saved DFT runs.' });
  }
});

platformRouter.post('/dft/runs', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body as { kind?: unknown; run?: Record<string, unknown> } | undefined;
    const kind = body?.kind === 'atpg' ? 'atpg' : 'scan_insertion';
    const run = body?.run;
    const jobId =
      typeof run?.jobId === 'string' && /^[A-Za-z0-9_.-]{4,64}$/.test(run.jobId) ? run.jobId : '';
    const lineage = run?.lineage as Record<string, unknown> | undefined;
    if (!run || !jobId || !lineage) {
      res.status(400).json({ error: 'Valid DFT run record with jobId and lineage is required.' });
      return;
    }

    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );

    if (typeof lineage.projectId === 'number' && Number.isInteger(lineage.projectId)) {
      const ownedProjects = await listProjectsForUser(req.user!.uid);
      if (!ownedProjects.some((p) => p.id === lineage.projectId)) {
        res
          .status(403)
          .json({ error: 'Project ownership verification failed for selected projectId.' });
        return;
      }
    }

    const topModule =
      typeof lineage.topModule === 'string' ? lineage.topModule.slice(0, 64) : 'design';
    const saved = await saveNoteForUser(user.id, {
      title: `${topModule} · ${kind === 'atpg' ? 'ATPG' : 'Scan'} · ${jobId}`,
      category: DFT_RUN_RECORD_CATEGORY,
      refId: jobId,
      content:
        typeof run.systemMessage === 'string' ? run.systemMessage.slice(0, 300) : 'DFT run record',
      formula: kind,
      codeSnippet: JSON.stringify(run).slice(0, 480000),
    });

    res.json({ id: saved.id, jobId, kind });
  } catch (error) {
    console.error('Failed to persist DFT run:', error);
    res.status(500).json({ error: 'Unable to persist DFT run record.' });
  }
});

const BIST_RUN_RECORD_CATEGORY = 'BIST Run Record';

platformRouter.get('/bist/capabilities', async (_req, res) => {
  try {
    const capabilities = await inspectBistCapabilities();
    res.json(capabilities);
  } catch (error) {
    console.error('Failed to inspect BIST capabilities:', error);
    res.status(500).json({ error: 'Unable to inspect BIST and host EDA capabilities.' });
  }
});

platformRouter.get('/bist/examples', (_req, res) => {
  res.json({ examples: BIST_VERILOG_EXAMPLES });
});

platformRouter.post('/bist/lfsr/simulate', (req, res) => {
  const outcome = executeLfsrApi(req.body);
  if (!outcome.ok) {
    res.status(400).json({ error: outcome.error });
    return;
  }
  res.json(outcome.result);
});

platformRouter.post('/bist/misr/simulate', (req, res) => {
  const outcome = executeMisrApi(req.body);
  if (!outcome.ok) {
    res.status(400).json({ error: outcome.error });
    return;
  }
  res.json(outcome.result);
});

platformRouter.post('/bist/lbist/run', (req, res) => {
  const outcome = executeLbistApi(req.body);
  if (!outcome.ok) {
    res.status(400).json({ error: outcome.error });
    return;
  }
  res.json({ result: outcome.result, run: outcome.record });
});

platformRouter.post('/bist/mbist/run', (req, res) => {
  const outcome = executeMemoryTestApi({ ...(req.body ?? {}), bistType: 'mbist' });
  if (!outcome.ok) {
    res.status(400).json({ error: outcome.error });
    return;
  }
  res.json({ result: outcome.result, run: outcome.record });
});

platformRouter.post('/bist/memory-test/run', (req, res) => {
  const outcome = executeMemoryTestApi({ ...(req.body ?? {}), bistType: 'memory_algorithm' });
  if (!outcome.ok) {
    res.status(400).json({ error: outcome.error });
    return;
  }
  res.json({ result: outcome.result, run: outcome.record });
});

platformRouter.post('/bist/verilog/simulate', async (req, res) => {
  try {
    const outcome = await compileAndSimulateBistVerilog(req.body);
    if (!outcome.ok) {
      res.status(400).json({ error: outcome.error });
      return;
    }
    res.json(outcome);
  } catch (error) {
    console.error('BIST Verilog compile/simulate endpoint error:', error);
    res.status(500).json({ error: 'Sandboxed BIST HDL compilation/simulation encountered an error.' });
  }
});

platformRouter.post('/bist/report', async (req, res) => {
  try {
    const body = req.body as { run?: BistRunRecord } | undefined;
    if (!body?.run || typeof body.run.bistRunId !== 'string') {
      res.status(400).json({ error: 'Valid BIST run record is required to generate report.' });
      return;
    }
    const payload = await buildBistReportPayload(body.run);
    res.json(payload);
  } catch (error) {
    console.error('Failed to build BIST report:', error);
    res.status(500).json({ error: 'Unable to generate BIST report.' });
  }
});

platformRouter.get('/bist/runs', requireAuth, async (req: AuthRequest, res) => {
  try {
    const notes = await listNotesForUser(req.user!.uid);
    const runs = notes
      .filter((n) => n.category === BIST_RUN_RECORD_CATEGORY)
      .map((n) => {
        try {
          return {
            dbId: n.id,
            savedAt: n.updatedAt,
            run: JSON.parse(n.codeSnippet) as BistRunRecord,
          };
        } catch {
          return null;
        }
      })
      .filter(Boolean);
    res.json({ runs });
  } catch (error) {
    console.error('Failed to list BIST runs:', error);
    res.status(500).json({ error: 'Unable to load saved BIST runs.' });
  }
});

platformRouter.post('/bist/runs', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body as { run?: Record<string, unknown> } | undefined;
    const run = body?.run;
    const bistRunId =
      typeof run?.bistRunId === 'string' && /^[A-Za-z0-9_.-]{4,64}$/.test(run.bistRunId)
        ? run.bistRunId
        : '';
    if (!run || !bistRunId) {
      res.status(400).json({ error: 'Valid BIST run record with bistRunId is required.' });
      return;
    }

    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );

    if (typeof run.projectId === 'number' && Number.isInteger(run.projectId)) {
      const ownedProjects = await listProjectsForUser(req.user!.uid);
      if (!ownedProjects.some((p) => p.id === run.projectId)) {
        res
          .status(403)
          .json({ error: 'Project ownership verification failed for selected projectId.' });
        return;
      }
    }

    const designTitle =
      typeof run.designTitle === 'string' ? run.designTitle.slice(0, 80) : 'BIST Run';
    const bistType = typeof run.bistType === 'string' ? run.bistType.slice(0, 32) : 'bist';
    const saved = await saveNoteForUser(user.id, {
      title: `${designTitle} · ${bistRunId}`,
      category: BIST_RUN_RECORD_CATEGORY,
      refId: bistRunId,
      content: typeof run.notes === 'string' ? run.notes.slice(0, 300) : 'BIST execution record',
      formula: bistType,
      codeSnippet: JSON.stringify(run).slice(0, 480000),
    });

    res.json({ id: saved.id, bistRunId });
  } catch (error) {
    console.error('Failed to save BIST run:', error);
    res.status(500).json({ error: 'Unable to persist BIST run record.' });
  }
});

// =============================================================================
// Stage 6.16 — Advanced Fault Simulation, Fault Coverage & Test Quality APIs
// =============================================================================
const FAULT_HISTORY_CATEGORY = 'Fault Simulation Run Record';

platformRouter.get('/fault-analysis/models', (_req, res) => {
  res.json(getFaultModelsCatalogResponse());
});

platformRouter.get('/fault-analysis/capabilities', async (_req, res) => {
  try {
    const caps = await inspectFaultAnalysisCapabilities();
    res.json(caps);
  } catch (error) {
    console.error('Fault analysis capabilities check failed:', error);
    res.status(500).json({ error: 'Unable to probe fault simulation capabilities.' });
  }
});

platformRouter.post('/fault-analysis/inject/educational', (req, res) => {
  const outcome = executeEducationalFaultInjectionApi(req.body);
  if (!outcome.ok) {
    res.status(400).json({ error: outcome.error });
    return;
  }
  res.json(outcome.result);
});

platformRouter.post('/fault-analysis/simulate/educational', (req, res) => {
  const outcome = executeEducationalFaultSimApi(req.body);
  if (!outcome.ok) {
    res.status(400).json({ error: outcome.error });
    return;
  }
  res.json({ jobId: outcome.jobId, run: outcome.run });
});

platformRouter.post('/fault-analysis/jobs', async (req, res) => {
  try {
    const outcome = await createRealFaultSimulationJob(req.body);
    if (!outcome.ok) {
      res.status(400).json({ error: outcome.error });
      return;
    }
    res.json(outcome.job);
  } catch (error) {
    console.error('Fault simulation job creation error:', error);
    res.status(500).json({ error: 'Unable to create fault simulation job.' });
  }
});

platformRouter.get('/fault-analysis/jobs/:jobId', (req, res) => {
  const jobId = String(req.params['jobId'] ?? '');
  const job = getFaultAnalysisJob(jobId);
  if (!job) {
    res.status(404).json({ error: 'Fault simulation job not found.' });
    return;
  }
  res.json(job);
});

platformRouter.get('/fault-analysis/artifacts/:jobId', (req, res) => {
  const jobId = String(req.params['jobId'] ?? '');
  const artifact = getFaultAnalysisArtifact(jobId);
  if (!artifact) {
    res.status(404).json({ error: 'Fault simulation artifact not found.' });
    return;
  }
  res.setHeader('Content-Type', artifact.contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${artifact.fileName}"`);
  res.json(artifact.payload);
});

platformRouter.post('/fault-analysis/coverage', (req, res) => {
  const outcome = calculateCoverageApi(req.body);
  if (!outcome.ok) {
    res.status(400).json({ error: outcome.error });
    return;
  }
  res.json(outcome.coverage);
});

platformRouter.post('/fault-analysis/pattern-analysis', (req, res) => {
  const outcome = analyzePatternsApi(req.body);
  if (!outcome.ok) {
    res.status(400).json({ error: outcome.error });
    return;
  }
  res.json(outcome.summary);
});

platformRouter.post('/fault-analysis/unified', (req, res) => {
  const unified = buildUnifiedTestAnalysisApi(req.body);
  res.json(unified);
});

platformRouter.post('/fault-analysis/quality', (req, res) => {
  const outcome = evaluateTestQualityApi(req.body);
  if (!outcome.ok) {
    res.status(400).json({ error: outcome.error });
    return;
  }
  res.json(outcome.quality);
});

platformRouter.post('/fault-analysis/reports', async (req, res) => {
  try {
    const outcome = await buildFaultAnalysisReportApi(req.body);
    if (!outcome.ok) {
      res.status(400).json({ error: outcome.error });
      return;
    }
    res.json(outcome.report);
  } catch (error) {
    console.error('Failed to generate fault analysis report:', error);
    res.status(500).json({ error: 'Unable to generate fault analysis report.' });
  }
});

platformRouter.get('/fault-analysis/history', requireAuth, async (req: AuthRequest, res) => {
  try {
    const notes = await listNotesForUser(req.user!.uid);
    const runs = notes
      .filter((n) => n.category === FAULT_HISTORY_CATEGORY)
      .map((n) => {
        try {
          return {
            dbId: n.id,
            savedAt: n.updatedAt,
            run: JSON.parse(n.codeSnippet) as FaultSimulationRunRecord,
          };
        } catch {
          return null;
        }
      })
      .filter(Boolean);
    res.json({ runs });
  } catch (error) {
    console.error('Failed to load fault simulation history:', error);
    res.status(500).json({ error: 'Unable to load saved fault simulation history.' });
  }
});

platformRouter.post('/fault-analysis/history', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body as { run?: FaultSimulationRunRecord } | undefined;
    const run = body?.run;
    const runId =
      typeof run?.runId === 'string' && /^[A-Za-z0-9_.-]{4,64}$/.test(run.runId)
        ? run.runId
        : '';
    if (!run || !runId || !run.lineage) {
      res.status(400).json({ error: 'Valid fault simulation run record with lineage is required.' });
      return;
    }

    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );

    if (typeof run.lineage.projectId === 'number' && Number.isInteger(run.lineage.projectId)) {
      const ownedProjects = await listProjectsForUser(req.user!.uid);
      if (!ownedProjects.some((p) => p.id === run.lineage.projectId)) {
        res
          .status(403)
          .json({ error: 'Project ownership verification failed for selected projectId.' });
        return;
      }
    }

    const designTitle = String(run.lineage.designTitle || 'Fault Sim Run').slice(0, 80);
    const saved = await saveNoteForUser(user.id, {
      title: `${designTitle} · ${runId}`,
      category: FAULT_HISTORY_CATEGORY,
      refId: runId,
      content: `${run.faultCategory} · ${run.status} · FC=${run.coverage.faultCoveragePercent ?? 'N/A'}%`,
      formula: run.lineage.designVersionHash.slice(0, 64),
      codeSnippet: JSON.stringify(run).slice(0, 480000),
    });

    res.json({ id: saved.id, runId });
  } catch (error) {
    console.error('Failed to persist fault simulation run:', error);
    res.status(500).json({ error: 'Unable to persist fault simulation history.' });
  }
});

platformRouter.get('/architecture/modules', (_req, res) => {
  res.json({
    routes: APP_ROUTES,
    modules: PLATFORM_MODULES_22,
    workflow: CHIP_LIFECYCLE_WORKFLOW,
    sandboxPolicy: WORKER_SANDBOX_POLICY,
  });
});

function sanitizeWorkspaceFilesInput(rawFiles: unknown): HdlWorkspaceFilePayload[] | undefined {
  if (!Array.isArray(rawFiles) || rawFiles.length === 0) return undefined;
  const normalized: HdlWorkspaceFilePayload[] = [];
  for (let i = 0; i < Math.min(rawFiles.length, 16); i++) {
    const item = rawFiles[i] as Record<string, unknown> | null;
    if (!item || typeof item !== 'object') continue;
    const rawName = typeof item.name === 'string' ? item.name.trim().replace(/[^A-Za-z0-9_.-]/g, '_') : '';
    const kind = item.kind === 'testbench' ? 'testbench' : item.kind === 'rtl' ? 'rtl' : null;
    const content = typeof item.content === 'string' ? item.content.slice(0, 256 * 1024) : null;
    if (!rawName || !kind || content === null) continue;
    normalized.push({
      id: typeof item.id === 'string' && item.id.trim() ? item.id.slice(0, 64) : `file-${i}`,
      name: rawName,
      kind,
      content,
    });
  }
  return normalized.length > 0 ? normalized : undefined;
}

platformRouter.get('/projects', requireAuth, async (req: AuthRequest, res) => {
  try {
    const [projects, notes] = await Promise.all([
      listProjectsForUser(req.user!.uid),
      listNotesForUser(req.user!.uid),
    ]);
    const bundleByRef = new Map<string, { topModule?: string; files?: HdlWorkspaceFilePayload[] }>();
    for (const note of notes) {
      if (note.category === HDL_WORKSPACE_BUNDLE_CATEGORY && note.refId.startsWith('hdl-project-')) {
        try {
          const parsed = JSON.parse(note.codeSnippet) as {
            topModule?: string;
            files?: HdlWorkspaceFilePayload[];
          };
          bundleByRef.set(note.refId, parsed);
        } catch {
          // Ignore malformed workspace bundle JSON
        }
      }
    }

    const hydrated = projects.map((proj) => {
      const bundle = bundleByRef.get(`hdl-project-${proj.id}`);
      return {
        ...proj,
        topModule: bundle?.topModule,
        files: bundle?.files,
      };
    });

    res.json({ projects: hydrated });
  } catch (error) {
    console.error('Failed to list user projects:', error);
    res.status(500).json({ error: 'Unable to load user projects.' });
  }
});

platformRouter.post('/projects', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body as {
      id?: unknown;
      title?: unknown;
      description?: unknown;
      verilogCode?: unknown;
      testbenchCode?: unknown;
      lastSimSummary?: unknown;
      topModule?: unknown;
      files?: unknown;
    };

    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : '';
    const files = sanitizeWorkspaceFilesInput(body.files);
    const verilogCode =
      typeof body.verilogCode === 'string'
        ? body.verilogCode.slice(0, 256 * 1024)
        : (files?.find((f) => f.kind === 'rtl')?.content ?? '');
    const testbenchCode =
      typeof body.testbenchCode === 'string'
        ? body.testbenchCode.slice(0, 256 * 1024)
        : (files?.find((f) => f.kind === 'testbench')?.content ?? '');
    const description =
      typeof body.description === 'string' ? body.description.trim().slice(0, 400) : '';
    const lastSimSummary =
      typeof body.lastSimSummary === 'string' ? body.lastSimSummary.trim().slice(0, 240) : '';
    const topModule =
      typeof body.topModule === 'string' ? body.topModule.trim().slice(0, 80) : undefined;
    const projectId =
      typeof body.id === 'number' && Number.isInteger(body.id) && body.id > 0
        ? body.id
        : undefined;

    if (!title) {
      res.status(400).json({ error: 'Project title is required.' });
      return;
    }

    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );

    const saved = await saveProjectForUser(user.id, {
      id: projectId,
      title,
      description,
      verilogCode,
      testbenchCode,
      lastSimSummary,
    });

    if (files && files.length > 0) {
      const refId = `hdl-project-${saved.id}`;
      const existingNotes = await listNotesForUser(req.user!.uid);
      const existingBundle = existingNotes.find(
        (n) => n.category === HDL_WORKSPACE_BUNDLE_CATEGORY && n.refId === refId,
      );
      await saveNoteForUser(user.id, {
        id: existingBundle?.id,
        title: saved.title,
        category: HDL_WORKSPACE_BUNDLE_CATEGORY,
        refId,
        content: saved.description || 'Multi-file HDL workspace bundle',
        formula: topModule ?? '',
        codeSnippet: JSON.stringify({ topModule, files }).slice(0, 512000),
      });
    }

    res.json({
      project: {
        ...saved,
        topModule,
        files,
      },
    });
  } catch (error) {
    console.error('Failed to save user project:', error);
    res.status(500).json({ error: 'Unable to save project.' });
  }
});

platformRouter.patch('/projects/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const idNum = Number(req.params['id']);
    const body = req.body as { title?: unknown; description?: unknown };
    const nextTitle = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : '';
    if (!Number.isInteger(idNum) || idNum <= 0 || !nextTitle) {
      res.status(400).json({ error: 'Valid project ID and new title are required.' });
      return;
    }

    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const existingList = await listProjectsForUser(req.user!.uid);
    const existing = existingList.find((p) => p.id === idNum);
    if (!existing) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }

    const updated = await saveProjectForUser(user.id, {
      id: idNum,
      title: nextTitle,
      description:
        typeof body.description === 'string'
          ? body.description.trim().slice(0, 400)
          : existing.description,
      verilogCode: existing.verilogCode,
      testbenchCode: existing.testbenchCode,
      lastSimSummary: existing.lastSimSummary,
    });

    res.json({ project: updated });
  } catch (error) {
    console.error('Failed to rename user project:', error);
    res.status(500).json({ error: 'Unable to rename project.' });
  }
});

platformRouter.delete('/projects/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const idNum = Number(req.params['id']);
    if (!Number.isInteger(idNum) || idNum <= 0) {
      res.status(400).json({ error: 'Invalid project ID.' });
      return;
    }
    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const deleted = await deleteProjectForUser(user.id, idNum);
    if (!deleted) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const notes = await listNotesForUser(req.user!.uid);
    const bundle = notes.find(
      (n) => n.category === HDL_WORKSPACE_BUNDLE_CATEGORY && n.refId === `hdl-project-${idNum}`,
    );
    if (bundle) {
      await deleteNoteForUser(user.id, bundle.id);
    }
    res.json({ deleted: true });
  } catch (error) {
    console.error('Failed to delete user project:', error);
    res.status(500).json({ error: 'Unable to delete project.' });
  }
});

const LOGIC_CIRCUIT_CATEGORY = 'Digital Logic Circuit';

platformRouter.get('/logic-lab/circuits', requireAuth, async (req: AuthRequest, res) => {
  try {
    const notes = await listNotesForUser(req.user!.uid);
    const circuits = notes
      .filter((n) => n.category === LOGIC_CIRCUIT_CATEGORY)
      .map((n) => {
        let graph = { nodes: [], wires: [] };
        try {
          const parsed = JSON.parse(n.codeSnippet);
          if (parsed && Array.isArray(parsed.nodes) && Array.isArray(parsed.wires)) {
            graph = parsed;
          }
        } catch {
          // Ignore malformed JSON
        }
        return {
          id: `pg-${n.id}`,
          dbId: n.id,
          title: n.title,
          description: n.content,
          formulaSummary: n.formula,
          graph,
          updatedAt: n.updatedAt,
          source: 'postgresql',
        };
      });
    res.json({ circuits });
  } catch (error) {
    console.error('Failed to list logic circuits:', error);
    res.status(500).json({ error: 'Unable to load saved circuits.' });
  }
});

platformRouter.post('/logic-lab/circuits', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body as {
      title?: unknown;
      description?: unknown;
      formulaSummary?: unknown;
      graph?: unknown;
    };
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : '';
    const description =
      typeof body.description === 'string' ? body.description.trim().slice(0, 400) : '';
    const formulaSummary =
      typeof body.formulaSummary === 'string' ? body.formulaSummary.trim().slice(0, 400) : '';
    const graphObj =
      body.graph &&
      typeof body.graph === 'object' &&
      Array.isArray((body.graph as { nodes?: unknown }).nodes) &&
      Array.isArray((body.graph as { wires?: unknown }).wires)
        ? body.graph
        : null;

    if (!title || !graphObj) {
      res.status(400).json({ error: 'Valid circuit title and graph payload are required.' });
      return;
    }

    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );

    const saved = await saveNoteForUser(user.id, {
      title,
      category: LOGIC_CIRCUIT_CATEGORY,
      refId: 'digital-logic-lab',
      content: description || 'Digital Logic Design Lab circuit',
      formula: formulaSummary,
      codeSnippet: JSON.stringify(graphObj).slice(0, 120000),
    });

    res.json({ id: saved.id, title: saved.title });
  } catch (error) {
    console.error('Failed to save logic circuit:', error);
    res.status(500).json({ error: 'Unable to save circuit.' });
  }
});

platformRouter.delete('/logic-lab/circuits/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const idNum = Number(req.params['id']);
    if (!Number.isInteger(idNum) || idNum <= 0) {
      res.status(400).json({ error: 'Invalid circuit ID.' });
      return;
    }
    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    await deleteNoteForUser(user.id, idNum);
    res.json({ deleted: true });
  } catch (error) {
    console.error('Failed to delete logic circuit:', error);
    res.status(500).json({ error: 'Unable to delete circuit.' });
  }
});

platformRouter.get('/logic-lab/challenges', requireAuth, async (req: AuthRequest, res) => {
  try {
    await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const summary = await getUserProgressSummary(req.user!.uid);
    const completedIds = Array.from(
      new Set(
        (summary?.submissions ?? [])
          .filter((s) => s.passed && s.challengeId.startsWith('logic-challenge-'))
          .map((s) => s.challengeId),
      ),
    );
    res.json({ completedIds });
  } catch (error) {
    console.error('Failed to load logic challenge progress:', error);
    res.status(500).json({ error: 'Unable to load challenge progress.' });
  }
});

platformRouter.post('/logic-lab/challenges', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body as {
      challengeId?: unknown;
      circuitJson?: unknown;
      passed?: unknown;
      passedCases?: unknown;
      totalCases?: unknown;
    };
    const challengeId =
      typeof body.challengeId === 'string' && body.challengeId.startsWith('logic-challenge-')
        ? body.challengeId.slice(0, 80)
        : '';
    if (!challengeId) {
      res.status(400).json({ error: 'Invalid challenge identifier.' });
      return;
    }

    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );

    const record = await recordChallengeSubmission(user.id, {
      challengeId,
      verilogCode: typeof body.circuitJson === 'string' ? body.circuitJson.slice(0, 120000) : '{}',
      passed: Boolean(body.passed),
      passedCases: Number.isFinite(Number(body.passedCases)) ? Number(body.passedCases) : 0,
      totalCases: Number.isFinite(Number(body.totalCases)) ? Number(body.totalCases) : 0,
      compileErrors: '',
    });

    res.json(record);
  } catch (error) {
    console.error('Failed to record logic challenge:', error);
    res.status(500).json({ error: 'Unable to save challenge submission.' });
  }
});

const STUDIO_CIRCUIT_CATEGORY = 'Circuit Design Studio';

platformRouter.get('/circuit-studio/circuits', requireAuth, async (req: AuthRequest, res) => {
  try {
    const notes = await listNotesForUser(req.user!.uid);
    const circuits = notes
      .filter((n) => n.category === STUDIO_CIRCUIT_CATEGORY)
      .map((n) => {
        let graph = { nodes: [], wires: [] };
        try {
          const parsed = JSON.parse(n.codeSnippet);
          if (parsed && Array.isArray(parsed.nodes) && Array.isArray(parsed.wires)) {
            graph = parsed;
          }
        } catch {
          // Ignore malformed JSON
        }
        return {
          id: `pg-${n.id}`,
          dbId: n.id,
          name: n.title,
          description: n.content,
          graph,
          updatedAt: n.updatedAt,
          source: 'postgresql',
        };
      });
    res.json({ circuits });
  } catch (error) {
    console.error('Failed to list studio circuits:', error);
    res.status(500).json({ error: 'Unable to load studio circuits.' });
  }
});

platformRouter.post('/circuit-studio/circuits', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body as {
      id?: unknown;
      name?: unknown;
      description?: unknown;
      graph?: unknown;
    };
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
    const description =
      typeof body.description === 'string' ? body.description.trim().slice(0, 400) : '';
    const dbId =
      typeof body.id === 'number' && Number.isInteger(body.id) && body.id > 0 ? body.id : undefined;
    const graphObj =
      body.graph &&
      typeof body.graph === 'object' &&
      Array.isArray((body.graph as { nodes?: unknown }).nodes) &&
      Array.isArray((body.graph as { wires?: unknown }).wires)
        ? body.graph
        : null;

    if (!name || !graphObj) {
      res.status(400).json({ error: 'Valid circuit name and graph payload are required.' });
      return;
    }

    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );

    const saved = await saveNoteForUser(user.id, {
      id: dbId,
      title: name,
      category: STUDIO_CIRCUIT_CATEGORY,
      refId: 'circuit-designer',
      content: description || 'Circuit Design Studio schematic',
      formula: '',
      codeSnippet: JSON.stringify(graphObj).slice(0, 180000),
    });

    res.json({ id: saved.id, name: saved.title });
  } catch (error) {
    console.error('Failed to save studio circuit:', error);
    res.status(500).json({ error: 'Unable to save studio circuit.' });
  }
});

platformRouter.patch('/circuit-studio/circuits/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const idNum = Number(req.params['id']);
    const body = req.body as { name?: unknown };
    const nextName = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
    if (!Number.isInteger(idNum) || idNum <= 0 || !nextName) {
      res.status(400).json({ error: 'Valid circuit ID and new name are required.' });
      return;
    }

    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const notes = await listNotesForUser(req.user!.uid);
    const existing = notes.find((n) => n.id === idNum && n.category === STUDIO_CIRCUIT_CATEGORY);
    if (!existing) {
      res.status(404).json({ error: 'Studio circuit not found.' });
      return;
    }

    const updated = await saveNoteForUser(user.id, {
      id: idNum,
      title: nextName,
      category: existing.category,
      refId: existing.refId,
      content: existing.content,
      formula: existing.formula,
      codeSnippet: existing.codeSnippet,
    });

    res.json({ id: updated.id, name: updated.title });
  } catch (error) {
    console.error('Failed to rename studio circuit:', error);
    res.status(500).json({ error: 'Unable to rename studio circuit.' });
  }
});

platformRouter.delete('/circuit-studio/circuits/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const idNum = Number(req.params['id']);
    if (!Number.isInteger(idNum) || idNum <= 0) {
      res.status(400).json({ error: 'Invalid circuit ID.' });
      return;
    }
    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    await deleteNoteForUser(user.id, idNum);
    res.json({ deleted: true });
  } catch (error) {
    console.error('Failed to delete studio circuit:', error);
    res.status(500).json({ error: 'Unable to delete studio circuit.' });
  }
});

platformRouter.get('/circuit-studio/labs', requireAuth, async (req: AuthRequest, res) => {
  try {
    await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
    const summary = await getUserProgressSummary(req.user!.uid);
    const completedIds = Array.from(
      new Set(
        (summary?.submissions ?? [])
          .filter((s) => s.passed && s.challengeId.startsWith('studio-lab-'))
          .map((s) => s.challengeId),
      ),
    );
    res.json({ completedIds });
  } catch (error) {
    console.error('Failed to load studio lab progress:', error);
    res.status(500).json({ error: 'Unable to load lab progress.' });
  }
});

platformRouter.post('/circuit-studio/labs', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = req.body as {
      labId?: unknown;
      circuitJson?: unknown;
      passed?: unknown;
      passedCases?: unknown;
      totalCases?: unknown;
    };
    const labId =
      typeof body.labId === 'string' && body.labId.startsWith('studio-lab-')
        ? body.labId.slice(0, 80)
        : '';
    if (!labId) {
      res.status(400).json({ error: 'Invalid lab identifier.' });
      return;
    }

    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );

    const record = await recordChallengeSubmission(user.id, {
      challengeId: labId,
      verilogCode: typeof body.circuitJson === 'string' ? body.circuitJson.slice(0, 180000) : '{}',
      passed: Boolean(body.passed),
      passedCases: Number.isFinite(Number(body.passedCases)) ? Number(body.passedCases) : 0,
      totalCases: Number.isFinite(Number(body.totalCases)) ? Number(body.totalCases) : 0,
      compileErrors: '',
    });

    res.json(record);
  } catch (error) {
    console.error('Failed to record studio lab completion:', error);
    res.status(500).json({ error: 'Unable to save lab completion.' });
  }
});

// ============================================================================
// Stage 6.17 — AI-Powered HDL Assistant & Intelligent VLSI Design Optimization
// ============================================================================
const AI_CONVERSATION_HISTORY_CATEGORY = 'AI Assistant Conversation';

async function authorizeAiProjectAccess(
  req: AuthRequest,
  rawProjectId: unknown,
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  if (rawProjectId === null || rawProjectId === undefined || rawProjectId === '') {
    return { ok: true };
  }
  const projectId = Number(rawProjectId);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    return { ok: false, status: 400, error: 'Invalid projectId in AI context.' };
  }
  if (!req.user) {
    return {
      ok: false,
      status: 401,
      error: 'Authentication is required to attach saved project context to AI requests.',
    };
  }
  await getOrCreateUser(
    req.user.uid,
    req.user.email ?? '',
    req.user.name,
  );
  const ownedProjects = await listProjectsForUser(req.user.uid);
  const ownsProject = ownedProjects.some((p) => p.id === projectId);
  if (!ownsProject) {
    return {
      ok: false,
      status: 403,
      error: 'Forbidden: You do not have permission to share context from this project.',
    };
  }
  return { ok: true };
}

function registerAiTaskRoute(routePath: string, task: AiTaskMode) {
  platformRouter.post(routePath, optionalAuth, async (req: AuthRequest, res) => {
    try {
      const body = (req.body ?? {}) as {
        prompt?: unknown;
        code?: unknown;
        secondaryReport?: unknown;
        difficulty?: unknown;
        liveAssessmentMode?: unknown;
        context?: AiSharedProjectContext;
        privacy?: Partial<AiContextPrivacyConfig>;
        conversationHistory?: { role: 'user' | 'assistant'; content: string }[];
      };

      const authCheck = await authorizeAiProjectAccess(req, body.context?.projectId);
      if (!authCheck.ok) {
        res.status(authCheck.status).json({ ok: false, error: authCheck.error });
        return;
      }

      const difficultyRaw = typeof body.difficulty === 'string' ? body.difficulty : undefined;
      const difficulty: AiDifficultyLevel | undefined =
        difficultyRaw === 'beginner' ||
        difficultyRaw === 'intermediate' ||
        difficultyRaw === 'advanced'
          ? difficultyRaw
          : undefined;

      const callerKey = req.user?.uid ?? req.ip ?? 'anonymous';
      const result = await runAiAssistantRequest({
        task,
        prompt: typeof body.prompt === 'string' ? body.prompt : '',
        code: typeof body.code === 'string' ? body.code : undefined,
        secondaryReport:
          typeof body.secondaryReport === 'string' ? body.secondaryReport : undefined,
        difficulty,
        liveAssessmentMode: body.liveAssessmentMode === true,
        context: body.context,
        privacy: body.privacy,
        conversationHistory: Array.isArray(body.conversationHistory)
          ? body.conversationHistory
          : undefined,
        callerKey,
      });

      res.status(result.statusCode).json(result.payload);
    } catch (error) {
      console.error(`AI endpoint ${routePath} failed:`, error);
      res.status(500).json({
        ok: false,
        error: 'AI assistant endpoint encountered an internal error.',
      });
    }
  });
}

platformRouter.get('/ai/status', (_req, res) => {
  res.json(getAiProviderStatus());
});

registerAiTaskRoute('/ai/chat', 'chat');
registerAiTaskRoute('/ai/hdl/generate', 'hdl_generate');
registerAiTaskRoute('/ai/hdl/explain', 'hdl_explain');
registerAiTaskRoute('/ai/error-explain', 'error_explain');
registerAiTaskRoute('/ai/testbench/generate', 'testbench_generate');
registerAiTaskRoute('/ai/waveform/explain', 'waveform_explain');
registerAiTaskRoute('/ai/rtl/explain', 'rtl_explain');
registerAiTaskRoute('/ai/synthesis/analyze', 'synthesis_analyze');
registerAiTaskRoute('/ai/ppa/optimize', 'ppa_optimize');
registerAiTaskRoute('/ai/dft/analyze', 'dft_analyze');
registerAiTaskRoute('/ai/physical-design/analyze', 'physical_design_analyze');
registerAiTaskRoute('/ai/learning/tutor', 'learning_tutor');

platformRouter.get('/ai/history', requireAuth, async (req: AuthRequest, res) => {
  try {
    await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const projectFilterRaw = req.query['projectId'];
    const projectFilter =
      typeof projectFilterRaw === 'string' && projectFilterRaw.trim() !== ''
        ? Number(projectFilterRaw)
        : null;

    if (projectFilter !== null && (!Number.isInteger(projectFilter) || projectFilter <= 0)) {
      res.status(400).json({ error: 'Invalid projectId filter.' });
      return;
    }

    const notes = await listNotesForUser(req.user!.uid);
    const conversations: AiConversationRecord[] = [];
    for (const note of notes) {
      if (note.category !== AI_CONVERSATION_HISTORY_CATEGORY) continue;
      try {
        const parsed = JSON.parse(note.content) as AiConversationRecord;
        if (!parsed || !parsed.conversationId) continue;
        if (projectFilter !== null && parsed.projectId !== projectFilter) continue;
        conversations.push(parsed);
      } catch {
        // Ignore malformed legacy entry
      }
    }
    res.json({ conversations });
  } catch (error) {
    console.error('Failed to load AI conversation history:', error);
    res.status(500).json({ error: 'Unable to load AI conversation history.' });
  }
});

platformRouter.post('/ai/history', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = (req.body ?? {}) as { conversation?: AiConversationRecord };
    const conv = body.conversation;
    if (
      !conv ||
      typeof conv.conversationId !== 'string' ||
      !Array.isArray(conv.messages) ||
      conv.messages.length === 0
    ) {
      res.status(400).json({ error: 'Valid conversation payload with messages is required.' });
      return;
    }

    const authCheck = await authorizeAiProjectAccess(req, conv.projectId);
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }

    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );

    const safeRecord: AiConversationRecord = {
      conversationId: conv.conversationId.slice(0, 64),
      projectId: typeof conv.projectId === 'number' ? conv.projectId : null,
      projectTitle: String(conv.projectTitle || 'Untitled Workspace').slice(0, 120),
      title: String(conv.title || 'AI Session').slice(0, 140),
      messages: conv.messages.slice(-40),
      updatedAt: new Date().toISOString(),
    };

    const serialized = JSON.stringify(safeRecord);
    if (serialized.length > 180_000) {
      res.status(413).json({ error: 'Conversation payload exceeds maximum storage size.' });
      return;
    }

    const saved = await saveNoteForUser(user.id, {
      title: `[AI] ${safeRecord.projectTitle} — ${safeRecord.title}`.slice(0, 160),
      category: AI_CONVERSATION_HISTORY_CATEGORY,
      content: serialized,
    });

    res.json({ savedId: saved.id, conversation: safeRecord });
  } catch (error) {
    console.error('Failed to save AI conversation history:', error);
    res.status(500).json({ error: 'Unable to save AI conversation history.' });
  }
});

// ============================================================================
// Stage 6.18 — Advanced PPA Analysis, Multi-Objective Optimization & Comparison
// ============================================================================
const PPA_RUN_HISTORY_CATEGORY = 'PPA Design Run';
const PPA_EXPERIMENT_CATEGORY = 'PPA Optimization Experiment';

const VALID_PARETO_KEYS = new Set<ParetoObjectiveKey>([
  'area_um2',
  'critical_path_ns',
  'total_power_uw',
  'cell_count',
  'wirelength_um',
]);

platformRouter.get('/ppa/capabilities', async (_req, res) => {
  try {
    const caps = await inspectPpaCapabilities();
    res.json(caps);
  } catch (error) {
    console.error('Failed to inspect PPA capabilities:', error);
    res.status(500).json({ error: 'Unable to probe PPA EDA capabilities.' });
  }
});

platformRouter.get('/ppa/reference-runs', (_req, res) => {
  res.json({
    engineeringAuthorityNotice: PPA_ENGINEERING_AUTHORITY_NOTICE,
    benchmarkCircuits: PPA_BENCHMARK_CIRCUITS,
    referenceRuns: EDUCATIONAL_PPA_REFERENCE_RUNS,
    optimizationCatalog: PPA_OPTIMIZATION_CATALOG,
  });
});

platformRouter.post('/ppa/parse-area', (req, res) => {
  const body = (req.body ?? {}) as {
    reportText?: unknown;
    dieAreaUm2?: unknown;
    coreAreaUm2?: unknown;
  };
  const reportText = typeof body.reportText === 'string' ? body.reportText : '';
  if (reportText.length > 200_000) {
    res.status(413).json({ error: 'Area report exceeds 200 KB limit.' });
    return;
  }
  const area = parseYosysAreaReport(reportText, {
    provenance: 'tool_reported',
    dieAreaUm2:
      typeof body.dieAreaUm2 === 'number' && Number.isFinite(body.dieAreaUm2)
        ? body.dieAreaUm2
        : null,
    coreAreaUm2:
      typeof body.coreAreaUm2 === 'number' && Number.isFinite(body.coreAreaUm2)
        ? body.coreAreaUm2
        : null,
  });
  res.json({ area });
});

platformRouter.post('/ppa/parse-timing', (req, res) => {
  const body = (req.body ?? {}) as {
    reportText?: unknown;
    stage?: unknown;
    constraintsProvided?: unknown;
    sdcReference?: unknown;
    clockPeriodNs?: unknown;
  };
  const reportText = typeof body.reportText === 'string' ? body.reportText : '';
  if (reportText.length > 200_000) {
    res.status(413).json({ error: 'Timing report exceeds 200 KB limit.' });
    return;
  }
  const stage =
    body.stage === 'pre_placement' ||
    body.stage === 'post_placement' ||
    body.stage === 'post_cts' ||
    body.stage === 'post_route'
      ? body.stage
      : 'post_route';
  const timing = parseOpenStaTimingReport(reportText, {
    stage,
    constraintsProvided:
      typeof body.constraintsProvided === 'boolean' ? body.constraintsProvided : undefined,
    sdcReference: typeof body.sdcReference === 'string' ? body.sdcReference.slice(0, 120) : null,
    clockPeriodNs:
      typeof body.clockPeriodNs === 'number' &&
      Number.isFinite(body.clockPeriodNs) &&
      body.clockPeriodNs > 0
        ? body.clockPeriodNs
        : null,
    provenance: 'tool_reported',
  });
  res.json({ timing });
});

platformRouter.post('/ppa/parse-power', (req, res) => {
  const body = (req.body ?? {}) as {
    reportText?: unknown;
    hasPowerModels?: unknown;
    assumptions?: Record<string, unknown>;
  };
  const reportText = typeof body.reportText === 'string' ? body.reportText : '';
  if (reportText.length > 200_000) {
    res.status(413).json({ error: 'Power report exceeds 200 KB limit.' });
    return;
  }
  const a = (body.assumptions ?? {}) as Record<string, unknown>;
  const power = parseOpenStaPowerReport(reportText, {
    hasPowerModels: typeof body.hasPowerModels === 'boolean' ? body.hasPowerModels : undefined,
    provenance: 'tool_reported',
    assumptions: {
      supplyVoltageV:
        typeof a.supplyVoltageV === 'number' && Number.isFinite(a.supplyVoltageV)
          ? a.supplyVoltageV
          : null,
      operatingTempC:
        typeof a.operatingTempC === 'number' && Number.isFinite(a.operatingTempC)
          ? a.operatingTempC
          : null,
      clockFrequencyMhz:
        typeof a.clockFrequencyMhz === 'number' && Number.isFinite(a.clockFrequencyMhz)
          ? a.clockFrequencyMhz
          : null,
      switchingActivityDescription:
        typeof a.switchingActivityDescription === 'string'
          ? a.switchingActivityDescription.slice(0, 200)
          : undefined,
      libraryName: typeof a.libraryName === 'string' ? a.libraryName.slice(0, 100) : null,
      powerTool: typeof a.powerTool === 'string' ? a.powerTool.slice(0, 100) : 'OpenSTA report_power',
      activitySource:
        a.activitySource === 'vcd' ||
        a.activitySource === 'saif' ||
        a.activitySource === 'vectorless_default' ||
        a.activitySource === 'none'
          ? a.activitySource
          : 'none',
      activityFileRef:
        typeof a.activityFileRef === 'string' ? a.activityFileRef.slice(0, 120) : null,
    },
  });
  res.json({ power });
});

platformRouter.post('/ppa/analyze-run', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const body = (req.body ?? {}) as CreatePpaRunInput;
    const authCheck = await authorizeAiProjectAccess(req, body.projectId);
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }
    const outcome = parseAndCreatePpaRun(body);
    if (!outcome.ok) {
      res.status(400).json({ error: outcome.error });
      return;
    }
    res.json({ run: outcome.run });
  } catch (error) {
    console.error('Failed to analyze PPA run:', error);
    res.status(500).json({ error: 'Unable to parse and analyze PPA run.' });
  }
});

platformRouter.post('/ppa/compare', (req, res) => {
  const body = (req.body ?? {}) as {
    baseline?: PpaDesignRunRecord;
    candidate?: PpaDesignRunRecord;
  };
  if (!body.baseline?.runId || !body.candidate?.runId || !body.baseline.lineage || !body.candidate.lineage) {
    res.status(400).json({ error: 'Both baseline and candidate PPA run records are required.' });
    return;
  }
  const comparison = comparePpaRuns(body.baseline, body.candidate);
  res.json({ comparison });
});

platformRouter.post('/ppa/pareto', (req, res) => {
  const body = (req.body ?? {}) as {
    runs?: PpaDesignRunRecord[];
    xMetric?: ParetoObjectiveKey;
    yMetric?: ParetoObjectiveKey;
  };
  if (!Array.isArray(body.runs) || body.runs.length === 0) {
    res.status(400).json({ error: 'At least one PPA run is required for Pareto analysis.' });
    return;
  }
  const xMetric: ParetoObjectiveKey =
    body.xMetric && VALID_PARETO_KEYS.has(body.xMetric) ? body.xMetric : 'area_um2';
  const yMetric: ParetoObjectiveKey =
    body.yMetric && VALID_PARETO_KEYS.has(body.yMetric) ? body.yMetric : 'critical_path_ns';
  if (xMetric === yMetric) {
    res.status(400).json({ error: 'Select two distinct PPA metrics for Pareto frontier analysis.' });
    return;
  }
  const pareto = computeParetoFrontier(body.runs.slice(0, 60), xMetric, yMetric);
  res.json({ pareto });
});

platformRouter.post('/ppa/ai-explain', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const body = (req.body ?? {}) as {
      run?: PpaDesignRunRecord;
      question?: unknown;
      comparison?: PpaComparisonResult | null;
    };
    const question = typeof body.question === 'string' ? body.question.trim() : '';
    if (!body.run?.runId || !body.run.lineage || !question) {
      res.status(400).json({ error: 'A valid PPA run and engineering question are required.' });
      return;
    }
    const authCheck = await authorizeAiProjectAccess(req, body.run.lineage.projectId);
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }
    const callerKey = req.user?.uid ?? req.ip ?? 'anonymous';
    const result = await runPpaAiExplanation({
      run: body.run,
      question,
      comparison: body.comparison ?? null,
      callerKey,
    });
    res.status(result.statusCode).json(result.payload);
  } catch (error) {
    console.error('PPA AI explanation failed:', error);
    res.status(500).json({ ok: false, error: 'Unable to run AI PPA explanation.' });
  }
});

platformRouter.post('/ppa/report/json', (req, res) => {
  const body = (req.body ?? {}) as {
    primaryRun?: PpaDesignRunRecord;
    comparisonRuns?: PpaDesignRunRecord[];
    comparisons?: PpaComparisonResult[];
    paretoSummary?: ReturnType<typeof computeParetoFrontier> | null;
    experiments?: PpaExperimentRecord[];
  };
  if (!body.primaryRun?.runId || !body.primaryRun.lineage) {
    res.status(400).json({ error: 'Valid primaryRun with lineage is required to generate a PPA report.' });
    return;
  }
  const report = buildPpaReportPayload({
    primaryRun: body.primaryRun,
    comparisonRuns: Array.isArray(body.comparisonRuns) ? body.comparisonRuns.slice(0, 20) : [],
    comparisons: Array.isArray(body.comparisons) ? body.comparisons.slice(0, 10) : [],
    paretoSummary: body.paretoSummary ?? null,
    experiments: Array.isArray(body.experiments) ? body.experiments.slice(0, 20) : [],
  });
  res.json({ report });
});

platformRouter.post('/ppa/report/pdf', (req, res) => {
  const body = (req.body ?? {}) as {
    primaryRun?: PpaDesignRunRecord;
    comparisonRuns?: PpaDesignRunRecord[];
    comparisons?: PpaComparisonResult[];
    paretoSummary?: ReturnType<typeof computeParetoFrontier> | null;
    experiments?: PpaExperimentRecord[];
  };
  if (!body.primaryRun?.runId || !body.primaryRun.lineage) {
    res.status(400).json({ error: 'Valid primaryRun with lineage is required to generate a PDF report.' });
    return;
  }
  const report = buildPpaReportPayload({
    primaryRun: body.primaryRun,
    comparisonRuns: Array.isArray(body.comparisonRuns) ? body.comparisonRuns.slice(0, 20) : [],
    comparisons: Array.isArray(body.comparisons) ? body.comparisons.slice(0, 10) : [],
    paretoSummary: body.paretoSummary ?? null,
    experiments: Array.isArray(body.experiments) ? body.experiments.slice(0, 20) : [],
  });
  const pdfBytes = buildPpaPdfReportBytes(report);
  const safeFileName = `${report.reportId.replace(/[^A-Za-z0-9_.-]/g, '_')}.pdf`;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${safeFileName}"`);
  res.send(Buffer.from(pdfBytes));
});

platformRouter.get('/ppa/history', requireAuth, async (req: AuthRequest, res) => {
  try {
    const notes = await listNotesForUser(req.user!.uid);
    const runs: PpaDesignRunRecord[] = [];
    for (const note of notes) {
      if (note.category !== PPA_RUN_HISTORY_CATEGORY) continue;
      try {
        const parsed = JSON.parse(note.codeSnippet) as PpaDesignRunRecord;
        if (parsed?.runId && parsed.lineage) runs.push(parsed);
      } catch {
        // Ignore malformed entry
      }
    }
    res.json({ runs });
  } catch (error) {
    console.error('Failed to load PPA run history:', error);
    res.status(500).json({ error: 'Unable to load saved PPA runs.' });
  }
});

platformRouter.post('/ppa/history', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = (req.body ?? {}) as { run?: PpaDesignRunRecord };
    const run = body.run;
    const runId =
      typeof run?.runId === 'string' && /^[A-Za-z0-9_.-]{3,64}$/.test(run.runId) ? run.runId : '';
    if (!run || !runId || !run.lineage) {
      res.status(400).json({ error: 'Valid PPA design run record with lineage is required.' });
      return;
    }
    const authCheck = await authorizeAiProjectAccess(req, run.lineage.projectId);
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }
    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const serialized = JSON.stringify(run);
    if (serialized.length > 350_000) {
      res.status(413).json({ error: 'PPA run payload exceeds maximum storage size.' });
      return;
    }
    const saved = await saveNoteForUser(user.id, {
      title: `${run.lineage.designName.slice(0, 70)} · ${runId}`,
      category: PPA_RUN_HISTORY_CATEGORY,
      refId: runId,
      content: `${run.stage} · ${run.dataSource} · Area=${run.area.totalCellAreaUm2 ?? 'N/A'}`,
      formula: run.lineage.pdkId.slice(0, 64),
      codeSnippet: serialized,
    });
    res.json({ id: saved.id, runId });
  } catch (error) {
    console.error('Failed to persist PPA design run:', error);
    res.status(500).json({ error: 'Unable to save PPA design run.' });
  }
});

platformRouter.get('/ppa/experiments', requireAuth, async (req: AuthRequest, res) => {
  try {
    const notes = await listNotesForUser(req.user!.uid);
    const experiments: PpaExperimentRecord[] = [];
    for (const note of notes) {
      if (note.category !== PPA_EXPERIMENT_CATEGORY) continue;
      try {
        const parsed = JSON.parse(note.codeSnippet) as PpaExperimentRecord;
        if (parsed?.experimentId) experiments.push(parsed);
      } catch {
        // Ignore malformed entry
      }
    }
    res.json({ experiments });
  } catch (error) {
    console.error('Failed to load PPA experiments:', error);
    res.status(500).json({ error: 'Unable to load PPA optimization experiments.' });
  }
});

platformRouter.post('/ppa/experiments', requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = (req.body ?? {}) as { experiment?: PpaExperimentRecord };
    const exp = body.experiment;
    const expId =
      typeof exp?.experimentId === 'string' && /^[A-Za-z0-9_.-]{3,64}$/.test(exp.experimentId)
        ? exp.experimentId
        : '';
    if (!exp || !expId || !exp.originalRunId) {
      res.status(400).json({ error: 'Valid PPA experiment record with originalRunId is required.' });
      return;
    }
    const authCheck = await authorizeAiProjectAccess(req, exp.projectId);
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }
    const user = await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const safeExp: PpaExperimentRecord = {
      ...exp,
      originalDesignPreserved: true,
      updatedAt: new Date().toISOString(),
    };
    const serialized = JSON.stringify(safeExp);
    if (serialized.length > 350_000) {
      res.status(413).json({ error: 'Experiment payload exceeds maximum storage size.' });
      return;
    }
    const saved = await saveNoteForUser(user.id, {
      title: `${safeExp.designName.slice(0, 60)} · ${expId}`,
      category: PPA_EXPERIMENT_CATEGORY,
      refId: expId,
      content: `${safeExp.optimizationCategory} · ${safeExp.executionStatus}`,
      formula: safeExp.goal,
      codeSnippet: serialized,
    });
    res.json({ id: saved.id, experimentId: expId, experiment: safeExp });
  } catch (error) {
    console.error('Failed to persist PPA experiment:', error);
    res.status(500).json({ error: 'Unable to save PPA optimization experiment.' });
  }
});


