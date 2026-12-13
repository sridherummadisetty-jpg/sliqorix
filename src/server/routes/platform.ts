import { Router } from 'express';
import { sql } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import {
  deleteNoteForUser,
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
import { inspectEdaCapabilities, WORKER_SANDBOX_POLICY } from '../services/edaProbe.ts';

export const platformRouter = Router();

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

platformRouter.get('/architecture/modules', (_req, res) => {
  res.json({
    routes: APP_ROUTES,
    modules: PLATFORM_MODULES_22,
    workflow: CHIP_LIFECYCLE_WORKFLOW,
    sandboxPolicy: WORKER_SANDBOX_POLICY,
  });
});

platformRouter.get('/projects', requireAuth, async (req: AuthRequest, res) => {
  try {
    const projects = await listProjectsForUser(req.user!.uid);
    res.json({ projects });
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
    };

    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : '';
    const verilogCode =
      typeof body.verilogCode === 'string' ? body.verilogCode.slice(0, 256 * 1024) : '';
    const testbenchCode =
      typeof body.testbenchCode === 'string' ? body.testbenchCode.slice(0, 256 * 1024) : '';
    const description =
      typeof body.description === 'string' ? body.description.trim().slice(0, 400) : '';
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
    });

    res.json({ project: saved });
  } catch (error) {
    console.error('Failed to save user project:', error);
    res.status(500).json({ error: 'Unable to save project.' });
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
