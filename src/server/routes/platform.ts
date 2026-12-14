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
import { requireAuth, type AuthRequest } from '../../middleware/auth.ts';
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
