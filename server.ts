import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  CMS_WORKFLOW_STATES,
  type CmsWorkflowStatus,
  createCmsLessonDraft,
  deleteNoteForUser,
  getOrCreateUser,
  getUserProgressSummary,
  listBookmarksForUser,
  listCmsLessonRevisions,
  listCmsLessons,
  listNotesForUser,
  listQuizAttemptsForUser,
  recordQuizAttemptForUser,
  saveAiSession,
  saveNoteForUser,
  toggleBookmarkForUser,
  transitionCmsLessonStatus,
  updateCmsLessonDraft,
  upsertLessonProgress,
} from './src/db/queries.ts';
import {
  type AssistantActionMode,
  runLessonAssistant,
} from './src/lib/lessonAssistant.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_ASSISTANT_MODES = new Set<AssistantActionMode>([
  'chat',
  'explain_simpler',
  'explain_deeper',
  'another_example',
  'compare_concepts',
  'explain_diagram',
  'practice_questions',
  'interpret_artifact',
  'check_prerequisites',
  'recommend_lessons',
]);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name,
      );
      const summary = await getUserProgressSummary(req.user!.uid);
      res.json({
        user,
        lessons: summary?.lessons ?? [],
      });
    } catch (error: unknown) {
      console.error('Failed to load user profile:', error);
      res.status(500).json({ error: 'Failed to load user profile.' });
    }
  });

  app.get('/api/academy/state', requireAuth, async (req: AuthRequest, res) => {
    try {
      await getOrCreateUser(req.user!.uid, req.user!.email ?? '', req.user!.name);
      const [summary, bookmarks, notes, attempts] = await Promise.all([
        getUserProgressSummary(req.user!.uid),
        listBookmarksForUser(req.user!.uid),
        listNotesForUser(req.user!.uid),
        listQuizAttemptsForUser(req.user!.uid),
      ]);
      res.json({
        lessons: summary?.lessons ?? [],
        bookmarks,
        notes,
        attempts,
      });
    } catch (error: unknown) {
      console.error('Failed to load academy state:', error);
      res.status(500).json({ error: 'Failed to load student learning state.' });
    }
  });

  app.post('/api/lessons/progress', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { lessonId, completed, quizScore } = req.body as {
        lessonId?: string;
        completed?: boolean;
        quizScore?: number;
      };
      if (!lessonId || typeof lessonId !== 'string') {
        res.status(400).json({ error: 'lessonId is required.' });
        return;
      }
      const normalizedScore = Math.max(0, Math.min(100, Number(quizScore ?? 0)));
      const verifiedCompleted = Boolean(completed) && normalizedScore >= 70;
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name,
      );
      const record = await upsertLessonProgress(
        user.id,
        lessonId,
        verifiedCompleted,
        normalizedScore,
      );
      res.json({ progress: record });
    } catch (error: unknown) {
      console.error('Failed to save lesson progress:', error);
      res.status(500).json({ error: 'Failed to save lesson progress.' });
    }
  });

  app.post('/api/academy/quiz-attempts', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { lessonId, score, totalQuestions, answersJson } = req.body as {
        lessonId?: string;
        score?: number;
        totalQuestions?: number;
        answersJson?: string;
      };
      if (!lessonId || typeof lessonId !== 'string') {
        res.status(400).json({ error: 'lessonId is required.' });
        return;
      }
      const numericScore = Math.max(0, Math.min(100, Math.round(Number(score ?? 0))));
      const numericTotal = Math.max(1, Math.round(Number(totalQuestions ?? 1)));
      const passed = numericScore >= 70;

      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name,
      );
      const result = await recordQuizAttemptForUser(user.id, {
        lessonId,
        score: numericScore,
        totalQuestions: numericTotal,
        passed,
        answersJson: typeof answersJson === 'string' ? answersJson : JSON.stringify(answersJson ?? {}),
      });
      res.json(result);
    } catch (error: unknown) {
      console.error('Failed to record quiz attempt:', error);
      res.status(500).json({ error: 'Failed to record quiz attempt.' });
    }
  });

  app.get('/api/academy/bookmarks', requireAuth, async (req: AuthRequest, res) => {
    try {
      const bookmarks = await listBookmarksForUser(req.user!.uid);
      res.json({ bookmarks });
    } catch (error: unknown) {
      console.error('Failed to list bookmarks:', error);
      res.status(500).json({ error: 'Failed to list bookmarks.' });
    }
  });

  app.post('/api/academy/bookmarks', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { lessonId, stageId, subtopicId, title } = req.body as {
        lessonId?: string;
        stageId?: string;
        subtopicId?: string;
        title?: string;
      };
      if (!lessonId || !title) {
        res.status(400).json({ error: 'lessonId and title are required.' });
        return;
      }
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name,
      );
      const result = await toggleBookmarkForUser(user.id, {
        lessonId,
        stageId: stageId ?? 'stage-01',
        subtopicId: subtopicId ?? 's01-01',
        title,
      });
      res.json(result);
    } catch (error: unknown) {
      console.error('Failed to toggle bookmark:', error);
      res.status(500).json({ error: 'Failed to update bookmark.' });
    }
  });

  app.get('/api/academy/notes', requireAuth, async (req: AuthRequest, res) => {
    try {
      const notes = await listNotesForUser(req.user!.uid);
      res.json({ notes });
    } catch (error: unknown) {
      console.error('Failed to list notes:', error);
      res.status(500).json({ error: 'Failed to list notes.' });
    }
  });

  app.post('/api/academy/notes', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { id, title, category, refId, content } = req.body as {
        id?: number;
        title?: string;
        category?: string;
        refId?: string;
        content?: string;
      };
      if (!title || !content) {
        res.status(400).json({ error: 'title and content are required.' });
        return;
      }
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name,
      );
      const note = await saveNoteForUser(user.id, {
        id: typeof id === 'number' ? id : undefined,
        title: title.trim().slice(0, 180),
        category: (category ?? 'Lesson Note').slice(0, 60),
        refId: (refId ?? 's01-01').slice(0, 80),
        content: content.trim().slice(0, 12000),
      });
      res.json({ note });
    } catch (error: unknown) {
      console.error('Failed to save note:', error);
      res.status(500).json({ error: 'Failed to save note.' });
    }
  });

  app.delete('/api/academy/notes/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const noteId = Number(req.params.id);
      if (!Number.isFinite(noteId) || noteId <= 0) {
        res.status(400).json({ error: 'Invalid note ID.' });
        return;
      }
      const user = await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name,
      );
      const deleted = await deleteNoteForUser(user.id, noteId);
      res.json({ deleted: Boolean(deleted) });
    } catch (error: unknown) {
      console.error('Failed to delete note:', error);
      res.status(500).json({ error: 'Failed to delete note.' });
    }
  });

  app.post('/api/academy/assistant', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body as {
        stageTitle?: string;
        subtopicTitle?: string;
        lessonTitle?: string;
        mode?: AssistantActionMode;
        question?: string;
        selectedConcept?: string;
        selectedDiagramBlock?: string;
        selectedArtifactName?: string;
        selectedArtifactSnippet?: string;
        learnerLevel?: 'beginner' | 'intermediate' | 'advanced';
      };

      if (!body.question || typeof body.question !== 'string' || !body.question.trim()) {
        res.status(400).json({ error: 'A question or prompt is required.' });
        return;
      }

      const mode: AssistantActionMode =
        body.mode && ALLOWED_ASSISTANT_MODES.has(body.mode) ? body.mode : 'chat';

      const result = await runLessonAssistant({
        stageTitle: (body.stageTitle ?? 'Stage 1: Product Idea and Requirements Engineering').slice(
          0,
          160,
        ),
        subtopicTitle: (body.subtopicTitle ?? 'Subtopic 1: Product Concept and Vision').slice(
          0,
          160,
        ),
        lessonTitle: (body.lessonTitle ?? 'Product Concept and Vision — SILQORIX EDU-CORE').slice(
          0,
          200,
        ),
        mode,
        question: body.question.trim().slice(0, 2000),
        selectedConcept: body.selectedConcept?.slice(0, 160),
        selectedDiagramBlock: body.selectedDiagramBlock?.slice(0, 160),
        selectedArtifactName: body.selectedArtifactName?.slice(0, 120),
        selectedArtifactSnippet: body.selectedArtifactSnippet?.slice(0, 1800),
        learnerLevel: body.learnerLevel,
      });

      if (req.user?.uid) {
        try {
          const user = await getOrCreateUser(
            req.user.uid,
            req.user.email ?? '',
            req.user.name,
          );
          await saveAiSession(
            user.id,
            mode,
            body.question.trim().slice(0, 2000),
            result.reply.slice(0, 8000),
            (body.subtopicTitle ?? 's01-01').slice(0, 120),
          );
        } catch {
          // Non-fatal logging error
        }
      }

      res.json(result);
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : 'AI Learning Assistant failed to respond.';
      console.error('AI Learning Assistant error:', error);
      res.status(500).json({ error: msg });
    }
  });

  app.get('/api/cms/lessons', async (_req, res) => {
    try {
      const lessons = await listCmsLessons();
      res.json({ lessons, workflowStates: CMS_WORKFLOW_STATES });
    } catch (error: unknown) {
      console.error('Failed to list CMS lessons:', error);
      res.status(500).json({ error: 'Failed to load curriculum CMS records.' });
    }
  });

  app.post('/api/cms/lessons', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const {
        lessonKey,
        stageNumber,
        subtopicNumber,
        title,
        contentJson,
        aiAssisted,
        changeSummary,
      } = req.body as {
        lessonKey?: string;
        stageNumber?: number;
        subtopicNumber?: number;
        title?: string;
        contentJson?: string | Record<string, unknown>;
        aiAssisted?: boolean;
        changeSummary?: string;
      };
      if (!lessonKey || !title) {
        res.status(400).json({ error: 'lessonKey and title are required.' });
        return;
      }
      const authorEmail = req.user?.email ?? 'author@silqorix.edu';
      const serialized =
        typeof contentJson === 'string' ? contentJson : JSON.stringify(contentJson ?? {});
      const lesson = await createCmsLessonDraft({
        lessonKey,
        stageNumber: Number(stageNumber ?? 1),
        subtopicNumber: Number(subtopicNumber ?? 1),
        title,
        authorEmail,
        contentJson: serialized,
        aiAssisted: Boolean(aiAssisted),
        changeSummary,
      });
      res.status(201).json({ lesson });
    } catch (error: unknown) {
      console.error('Failed to create CMS draft:', error);
      res.status(500).json({ error: 'Failed to create CMS lesson draft.' });
    }
  });

  app.patch('/api/cms/lessons/:id', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid lesson ID.' });
        return;
      }
      const { title, contentJson, changeSummary, aiAssisted } = req.body as {
        title?: string;
        contentJson?: string | Record<string, unknown>;
        changeSummary?: string;
        aiAssisted?: boolean;
      };
      const editorEmail = req.user?.email ?? 'editor@silqorix.edu';
      const serialized =
        typeof contentJson === 'string' ? contentJson : JSON.stringify(contentJson ?? {});
      const updated = await updateCmsLessonDraft(id, {
        title,
        contentJson: serialized,
        editorEmail,
        changeSummary,
        aiAssisted,
      });
      if (!updated) {
        res.status(404).json({ error: 'CMS lesson not found.' });
        return;
      }
      res.json({ lesson: updated });
    } catch (error: unknown) {
      console.error('Failed to update CMS draft:', error);
      res.status(500).json({ error: 'Failed to update CMS lesson draft.' });
    }
  });

  app.post('/api/cms/lessons/:id/transition', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid lesson ID.' });
        return;
      }
      const { targetStatus, reviewerNotes } = req.body as {
        targetStatus?: CmsWorkflowStatus;
        reviewerNotes?: string;
      };
      if (!targetStatus || !CMS_WORKFLOW_STATES.includes(targetStatus)) {
        res.status(400).json({
          error: `targetStatus must be one of: ${CMS_WORKFLOW_STATES.join(', ')}`,
        });
        return;
      }
      const reviewerEmail = req.user?.email ?? 'reviewer@silqorix.edu';
      const result = await transitionCmsLessonStatus(
        id,
        targetStatus,
        reviewerEmail,
        reviewerNotes ?? '',
      );
      if (result.error) {
        res.status(400).json({ error: result.error });
        return;
      }
      res.json({ lesson: result.lesson });
    } catch (error: unknown) {
      console.error('Failed to transition CMS lesson:', error);
      res.status(500).json({ error: 'Failed to update lesson workflow state.' });
    }
  });

  app.get('/api/cms/lessons/:id/revisions', async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid lesson ID.' });
        return;
      }
      const revisions = await listCmsLessonRevisions(id);
      res.json({ revisions });
    } catch (error: unknown) {
      console.error('Failed to load CMS revisions:', error);
      res.status(500).json({ error: 'Failed to load lesson revision history.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SILQORIX server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
