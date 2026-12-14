import { Router, type NextFunction, type Response } from 'express';
import {
  isPrivilegedRole,
  optionalAuth,
  requireAuth,
  type AuthRequest,
} from '../../middleware/auth.ts';
import {
  adminCreateAssessment,
  adminCreateProjectTemplate,
  adminReviewProjectSubmission,
  adminUpdatePathStatus,
  adminUpsertLesson,
  adminUpsertPath,
  createProjectFromTemplate,
  enrollInLearningPath,
  evaluateAndAwardAchievements,
  getAdminOverview,
  getAssessmentDetailForStudent,
  getLearningCatalog,
  getLessonDetail,
  getOwnedProjectWorkspace,
  getStudentDashboard,
  getStudentProfile,
  getStudentProgressAnalytics,
  listStudentProjectsForLms,
  resolveDbUserWithRole,
  saveLessonStudentNotes,
  saveNewProjectVersion,
  setLessonCompleted,
  submitProjectForEvaluation,
  submitStudentAssessment,
  toggleLessonBookmark,
  updateStudentProfile,
} from '../services/lmsService.ts';
import type {
  LmsAssessmentType,
  LmsProjectDifficulty,
  LmsPublishStatus,
  LmsSubmissionStatus,
} from '../../types/lms.ts';

export const lmsRouter = Router();

async function requireAdminOrInstructor(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  try {
    const dbUser = await resolveDbUserWithRole(
      req.user.uid,
      req.user.email ?? '',
      req.user.name,
    );
    if (!isPrivilegedRole(dbUser.role, dbUser.email)) {
      res.status(403).json({
        error: 'Forbidden: Admin or Instructor role required to access learning management controls.',
      });
      return;
    }
    res.locals.dbUser = dbUser;
    next();
  } catch (err) {
    console.error('RBAC check failed:', err);
    res.status(500).json({ error: 'Authorization check failed.' });
  }
}

// ============================================================================
// Public / Optional-Auth Catalog & Lesson Content
// ============================================================================

lmsRouter.get('/catalog', optionalAuth, async (req: AuthRequest, res) => {
  try {
    let userId: number | null = null;
    if (req.user) {
      const dbUser = await resolveDbUserWithRole(
        req.user.uid,
        req.user.email ?? '',
        req.user.name,
      );
      userId = dbUser.id;
    }
    const catalog = await getLearningCatalog(userId);
    res.json(catalog);
  } catch (error) {
    console.error('GET /api/lms/catalog failed:', error);
    res.status(500).json({ error: 'Failed to load learning catalog.' });
  }
});

lmsRouter.get('/lessons/:lessonKey', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const lessonKey = String(req.params.lessonKey ?? '').trim();
    if (!lessonKey || !/^[a-z0-9-]+$/i.test(lessonKey)) {
      res.status(400).json({ error: 'Invalid lesson identifier.' });
      return;
    }
    let userId: number | null = null;
    if (req.user) {
      const dbUser = await resolveDbUserWithRole(
        req.user.uid,
        req.user.email ?? '',
        req.user.name,
      );
      userId = dbUser.id;
    }
    const detail = await getLessonDetail(lessonKey, userId);
    if (!detail) {
      res.status(404).json({ error: 'Lesson not found.' });
      return;
    }
    res.json(detail);
  } catch (error) {
    console.error('GET /api/lms/lessons/:lessonKey failed:', error);
    res.status(500).json({ error: 'Failed to load lesson details.' });
  }
});

// ============================================================================
// Authenticated Student LMS Endpoints (Strictly Scoped to req.user)
// ============================================================================

lmsRouter.get('/dashboard', requireAuth, async (req: AuthRequest, res) => {
  try {
    const dbUser = await resolveDbUserWithRole(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const dashboard = await getStudentDashboard(dbUser.id);
    res.json(dashboard);
  } catch (error) {
    console.error('GET /api/lms/dashboard failed:', error);
    res.status(500).json({ error: 'Failed to load student dashboard.' });
  }
});

lmsRouter.post('/enroll', requireAuth, async (req: AuthRequest, res) => {
  try {
    const pathSlug = String(req.body?.pathSlug ?? '').trim();
    if (!pathSlug || !/^[a-z0-9-]+$/i.test(pathSlug)) {
      res.status(400).json({ error: 'Valid pathSlug is required.' });
      return;
    }
    const dbUser = await resolveDbUserWithRole(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const enrollment = await enrollInLearningPath(dbUser.id, pathSlug);
    if (!enrollment) {
      res.status(404).json({ error: 'Learning path not found.' });
      return;
    }
    res.json({ enrolled: true, enrollment });
  } catch (error) {
    console.error('POST /api/lms/enroll failed:', error);
    res.status(500).json({ error: 'Failed to enroll in learning path.' });
  }
});

lmsRouter.post('/lessons/:lessonKey/complete', requireAuth, async (req: AuthRequest, res) => {
  try {
    const lessonKey = String(req.params.lessonKey ?? '').trim();
    const completed = req.body?.completed !== false;
    const dbUser = await resolveDbUserWithRole(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const result = await setLessonCompleted(dbUser.id, lessonKey, completed);
    if (!result) {
      res.status(404).json({ error: 'Lesson not found.' });
      return;
    }
    res.json(result);
  } catch (error) {
    console.error('POST /api/lms/lessons/:lessonKey/complete failed:', error);
    res.status(500).json({ error: 'Failed to update lesson completion.' });
  }
});

lmsRouter.post('/lessons/:lessonKey/bookmark', requireAuth, async (req: AuthRequest, res) => {
  try {
    const lessonKey = String(req.params.lessonKey ?? '').trim();
    const dbUser = await resolveDbUserWithRole(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const result = await toggleLessonBookmark(dbUser.id, lessonKey);
    if (!result) {
      res.status(404).json({ error: 'Lesson not found.' });
      return;
    }
    res.json(result);
  } catch (error) {
    console.error('POST /api/lms/lessons/:lessonKey/bookmark failed:', error);
    res.status(500).json({ error: 'Failed to toggle lesson bookmark.' });
  }
});

lmsRouter.post('/lessons/:lessonKey/notes', requireAuth, async (req: AuthRequest, res) => {
  try {
    const lessonKey = String(req.params.lessonKey ?? '').trim();
    const content = typeof req.body?.content === 'string' ? req.body.content.slice(0, 12_000) : '';
    const dbUser = await resolveDbUserWithRole(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const result = await saveLessonStudentNotes(dbUser.id, lessonKey, content);
    if (!result) {
      res.status(404).json({ error: 'Lesson not found.' });
      return;
    }
    res.json(result);
  } catch (error) {
    console.error('POST /api/lms/lessons/:lessonKey/notes failed:', error);
    res.status(500).json({ error: 'Failed to save lesson notes.' });
  }
});

// ============================================================================
// Versioned Student Projects & Submissions (Strict Ownership Check)
// ============================================================================

lmsRouter.get('/projects', requireAuth, async (req: AuthRequest, res) => {
  try {
    const dbUser = await resolveDbUserWithRole(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const items = await listStudentProjectsForLms(dbUser.id);
    res.json({ projects: items });
  } catch (error) {
    console.error('GET /api/lms/projects failed:', error);
    res.status(500).json({ error: 'Failed to list projects.' });
  }
});

lmsRouter.post('/projects/from-template', requireAuth, async (req: AuthRequest, res) => {
  try {
    const templateSlug =
      typeof req.body?.templateSlug === 'string' && req.body.templateSlug.trim().length > 0
        ? req.body.templateSlug.trim()
        : null;
    const customTitle =
      typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 120) : undefined;
    const dbUser = await resolveDbUserWithRole(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const project = await createProjectFromTemplate(dbUser.id, templateSlug, customTitle);
    res.status(201).json({ project });
  } catch (error) {
    console.error('POST /api/lms/projects/from-template failed:', error);
    res.status(500).json({ error: 'Failed to create project from template.' });
  }
});

lmsRouter.get('/projects/:projectId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const projectId = Number(req.params.projectId);
    if (!Number.isInteger(projectId) || projectId <= 0) {
      res.status(400).json({ error: 'Invalid project ID.' });
      return;
    }
    const dbUser = await resolveDbUserWithRole(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const result = await getOwnedProjectWorkspace(dbUser.id, projectId);
    if (result.status !== 'ok') {
      if (result.status === 'not_found') {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      res.status(403).json({ error: 'Forbidden: You can only access your own VLSI projects.' });
      return;
    }
    res.json(result.data);
  } catch (error) {
    console.error('GET /api/lms/projects/:projectId failed:', error);
    res.status(500).json({ error: 'Failed to load project workspace.' });
  }
});

lmsRouter.post('/projects/:projectId/versions', requireAuth, async (req: AuthRequest, res) => {
  try {
    const projectId = Number(req.params.projectId);
    if (!Number.isInteger(projectId) || projectId <= 0) {
      res.status(400).json({ error: 'Invalid project ID.' });
      return;
    }
    const verilogCode = typeof req.body?.verilogCode === 'string' ? req.body.verilogCode : '';
    const testbenchCode = typeof req.body?.testbenchCode === 'string' ? req.body.testbenchCode : '';
    if (!verilogCode.trim()) {
      res.status(400).json({ error: 'verilogCode is required to save a project version.' });
      return;
    }
    const dbUser = await resolveDbUserWithRole(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const result = await saveNewProjectVersion(dbUser.id, projectId, {
      title: typeof req.body?.title === 'string' ? req.body.title.slice(0, 120) : undefined,
      description:
        typeof req.body?.description === 'string' ? req.body.description.slice(0, 1000) : undefined,
      label: typeof req.body?.label === 'string' ? req.body.label.slice(0, 80) : undefined,
      notes: typeof req.body?.notes === 'string' ? req.body.notes.slice(0, 2000) : '',
      verilogCode: verilogCode.slice(0, 200_000),
      testbenchCode: testbenchCode.slice(0, 200_000),
      simSummary:
        typeof req.body?.simSummary === 'string' ? req.body.simSummary.slice(0, 500) : undefined,
    });
    if (result.status === 'not_found') {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    if (result.status === 'forbidden') {
      res.status(403).json({ error: 'Forbidden: Cannot save versions to another user’s project.' });
      return;
    }
    res.status(201).json({ version: result.version });
  } catch (error) {
    console.error('POST /api/lms/projects/:projectId/versions failed:', error);
    res.status(500).json({ error: 'Failed to save project version.' });
  }
});

lmsRouter.post('/projects/:projectId/submit', requireAuth, async (req: AuthRequest, res) => {
  try {
    const projectId = Number(req.params.projectId);
    if (!Number.isInteger(projectId) || projectId <= 0) {
      res.status(400).json({ error: 'Invalid project ID.' });
      return;
    }
    const versionId =
      typeof req.body?.versionId === 'number' && Number.isInteger(req.body.versionId)
        ? req.body.versionId
        : null;
    const dbUser = await resolveDbUserWithRole(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const result = await submitProjectForEvaluation(dbUser.id, projectId, versionId);
    if (result.status === 'not_found') {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    if (result.status === 'forbidden') {
      res.status(403).json({ error: 'Forbidden: Cannot submit another user’s project.' });
      return;
    }
    res.status(201).json({ submission: result.submission });
  } catch (error) {
    console.error('POST /api/lms/projects/:projectId/submit failed:', error);
    res.status(500).json({ error: 'Failed to submit project.' });
  }
});

// ============================================================================
// Assessments (Server-Side Grading & Anti-Tampering)
// ============================================================================

lmsRouter.get('/assessments/:slug', requireAuth, async (req: AuthRequest, res) => {
  try {
    const slug = String(req.params.slug ?? '').trim();
    if (!slug || !/^[a-z0-9-]+$/i.test(slug)) {
      res.status(400).json({ error: 'Invalid assessment slug.' });
      return;
    }
    const dbUser = await resolveDbUserWithRole(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const detail = await getAssessmentDetailForStudent(dbUser.id, slug);
    if (!detail) {
      res.status(404).json({ error: 'Assessment not found.' });
      return;
    }
    res.json(detail);
  } catch (error) {
    console.error('GET /api/lms/assessments/:slug failed:', error);
    res.status(500).json({ error: 'Failed to load assessment.' });
  }
});

lmsRouter.post('/assessments/:slug/submit', requireAuth, async (req: AuthRequest, res) => {
  try {
    const slug = String(req.params.slug ?? '').trim();
    if (!slug || !/^[a-z0-9-]+$/i.test(slug)) {
      res.status(400).json({ error: 'Invalid assessment slug.' });
      return;
    }
    const dbUser = await resolveDbUserWithRole(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const result = await submitStudentAssessment(dbUser.id, slug, {
      answers:
        req.body?.answers && typeof req.body.answers === 'object' ? req.body.answers : undefined,
      verilogCode:
        typeof req.body?.verilogCode === 'string'
          ? req.body.verilogCode.slice(0, 100_000)
          : undefined,
      circuitGraph: req.body?.circuitGraph ?? undefined,
    });

    if (result.status === 'not_found') {
      res.status(404).json({ error: 'Assessment not found.' });
      return;
    }
    if (result.status === 'retake_limit_exceeded') {
      res.status(409).json({
        error: `Retake limit reached (${result.maxAttempts} maximum attempts allowed).`,
      });
      return;
    }
    res.status(201).json({
      attempt: result.attempt,
      achievements: result.achievements,
    });
  } catch (error) {
    console.error('POST /api/lms/assessments/:slug/submit failed:', error);
    res.status(500).json({ error: 'Failed to evaluate assessment submission.' });
  }
});

// ============================================================================
// Progress, Achievements & Student Profile
// ============================================================================

lmsRouter.get('/progress', requireAuth, async (req: AuthRequest, res) => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 15);
    const dbUser = await resolveDbUserWithRole(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const progress = await getStudentProgressAnalytics(
      dbUser.id,
      Number.isFinite(page) ? page : 1,
      Number.isFinite(limit) ? limit : 15,
    );
    res.json(progress);
  } catch (error) {
    console.error('GET /api/lms/progress failed:', error);
    res.status(500).json({ error: 'Failed to load student progress.' });
  }
});

lmsRouter.get('/achievements', requireAuth, async (req: AuthRequest, res) => {
  try {
    const dbUser = await resolveDbUserWithRole(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const achievements = await evaluateAndAwardAchievements(dbUser.id);
    res.json({ achievements });
  } catch (error) {
    console.error('GET /api/lms/achievements failed:', error);
    res.status(500).json({ error: 'Failed to load achievements.' });
  }
});

lmsRouter.get('/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const dbUser = await resolveDbUserWithRole(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const profile = await getStudentProfile(dbUser.id);
    res.json(profile);
  } catch (error) {
    console.error('GET /api/lms/profile failed:', error);
    res.status(500).json({ error: 'Failed to load student profile.' });
  }
});

lmsRouter.patch('/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const dbUser = await resolveDbUserWithRole(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name,
    );
    const updated = await updateStudentProfile(dbUser.id, {
      displayName: typeof req.body?.displayName === 'string' ? req.body.displayName : undefined,
      bio: typeof req.body?.bio === 'string' ? req.body.bio : undefined,
      institution: typeof req.body?.institution === 'string' ? req.body.institution : undefined,
      focusTrack: typeof req.body?.focusTrack === 'string' ? req.body.focusTrack : undefined,
      preferences:
        req.body?.preferences && typeof req.body.preferences === 'object'
          ? req.body.preferences
          : undefined,
    });
    res.json(updated);
  } catch (error) {
    console.error('PATCH /api/lms/profile failed:', error);
    res.status(500).json({ error: 'Failed to update student profile.' });
  }
});

// ============================================================================
// Admin & Instructor Learning Management (Strict RBAC: Admin / Instructor Only)
// ============================================================================

lmsRouter.get(
  '/admin/overview',
  requireAuth,
  requireAdminOrInstructor,
  async (_req: AuthRequest, res) => {
    try {
      const overview = await getAdminOverview();
      res.json(overview);
    } catch (error) {
      console.error('GET /api/lms/admin/overview failed:', error);
      res.status(500).json({ error: 'Failed to load admin overview.' });
    }
  },
);

lmsRouter.post(
  '/admin/paths',
  requireAuth,
  requireAdminOrInstructor,
  async (req: AuthRequest, res) => {
    try {
      const { slug, title, description, estimatedMinutes, status } = req.body ?? {};
      if (!slug || !title || !description) {
        res.status(400).json({ error: 'slug, title, and description are required.' });
        return;
      }
      const saved = await adminUpsertPath(res.locals.dbUser.id, {
        slug: String(slug),
        title: String(title),
        description: String(description),
        estimatedMinutes: Number(estimatedMinutes ?? 180),
        status: status === 'Draft' ? 'Draft' : 'Published',
      });
      res.status(201).json({ path: saved });
    } catch (error) {
      console.error('POST /api/lms/admin/paths failed:', error);
      res.status(500).json({ error: 'Failed to save learning path.' });
    }
  },
);

lmsRouter.patch(
  '/admin/paths/:slug/status',
  requireAuth,
  requireAdminOrInstructor,
  async (req: AuthRequest, res) => {
    try {
      const status: LmsPublishStatus = req.body?.status === 'Draft' ? 'Draft' : 'Published';
      const updated = await adminUpdatePathStatus(String(req.params.slug), status);
      if (!updated) {
        res.status(404).json({ error: 'Learning path not found.' });
        return;
      }
      res.json({ path: updated });
    } catch (error) {
      console.error('PATCH /api/lms/admin/paths/:slug/status failed:', error);
      res.status(500).json({ error: 'Failed to update path status.' });
    }
  },
);

lmsRouter.post(
  '/admin/lessons',
  requireAuth,
  requireAdminOrInstructor,
  async (req: AuthRequest, res) => {
    try {
      const {
        lessonKey,
        pathSlug,
        title,
        estimatedMinutes,
        status,
        relatedToolRoute,
        introduction,
        technicalDefinition,
      } = req.body ?? {};
      if (!lessonKey || !pathSlug || !title) {
        res.status(400).json({ error: 'lessonKey, pathSlug, and title are required.' });
        return;
      }
      const saved = await adminUpsertLesson({
        lessonKey: String(lessonKey),
        pathSlug: String(pathSlug),
        title: String(title),
        estimatedMinutes: Number(estimatedMinutes ?? 25),
        status: status === 'Draft' ? 'Draft' : 'Published',
        relatedToolRoute: typeof relatedToolRoute === 'string' ? relatedToolRoute : '/studio/hdl',
        introduction: typeof introduction === 'string' ? introduction : undefined,
        technicalDefinition:
          typeof technicalDefinition === 'string' ? technicalDefinition : undefined,
      });
      res.status(201).json({ lesson: saved });
    } catch (error) {
      console.error('POST /api/lms/admin/lessons failed:', error);
      res.status(500).json({ error: 'Failed to save lesson.' });
    }
  },
);

lmsRouter.post(
  '/admin/templates',
  requireAuth,
  requireAdminOrInstructor,
  async (req: AuthRequest, res) => {
    try {
      const {
        slug,
        title,
        difficulty,
        category,
        status,
        objective,
        problemStatement,
        starterVerilog,
        starterTestbench,
      } = req.body ?? {};
      if (!slug || !title || !starterVerilog) {
        res.status(400).json({ error: 'slug, title, and starterVerilog are required.' });
        return;
      }
      const saved = await adminCreateProjectTemplate({
        slug: String(slug),
        title: String(title),
        difficulty: (['Beginner', 'Intermediate', 'Advanced'].includes(difficulty)
          ? difficulty
          : 'Beginner') as LmsProjectDifficulty,
        category: String(category ?? 'RTL Design'),
        status: status === 'Draft' ? 'Draft' : 'Published',
        objective: String(objective ?? title),
        problemStatement: String(problemStatement ?? objective ?? title),
        starterVerilog: String(starterVerilog),
        starterTestbench: String(starterTestbench ?? ''),
      });
      res.status(201).json({ template: saved });
    } catch (error) {
      console.error('POST /api/lms/admin/templates failed:', error);
      res.status(500).json({ error: 'Failed to save project template.' });
    }
  },
);

lmsRouter.post(
  '/admin/assessments',
  requireAuth,
  requireAdminOrInstructor,
  async (req: AuthRequest, res) => {
    try {
      const {
        slug,
        title,
        assessmentType,
        pathSlug,
        difficulty,
        passingPercent,
        maxAttempts,
        status,
        questionPrompt,
        questionOptions,
        correctIndex,
      } = req.body ?? {};
      if (!slug || !title) {
        res.status(400).json({ error: 'slug and title are required.' });
        return;
      }
      const saved = await adminCreateAssessment({
        slug: String(slug),
        title: String(title),
        assessmentType: (['quiz', 'hdl_coding', 'circuit_design', 'concept'].includes(assessmentType)
          ? assessmentType
          : 'quiz') as LmsAssessmentType,
        pathSlug: String(pathSlug ?? 'digital-electronics'),
        difficulty: (['Beginner', 'Intermediate', 'Advanced'].includes(difficulty)
          ? difficulty
          : 'Beginner') as LmsProjectDifficulty,
        passingPercent: Number(passingPercent ?? 70),
        maxAttempts: Number(maxAttempts ?? 3),
        status: status === 'Draft' ? 'Draft' : 'Published',
        questionPrompt: typeof questionPrompt === 'string' ? questionPrompt : undefined,
        questionOptions: Array.isArray(questionOptions) ? questionOptions.map(String) : undefined,
        correctIndex: Number(correctIndex ?? 0),
      });
      res.status(201).json({ assessment: saved });
    } catch (error) {
      console.error('POST /api/lms/admin/assessments failed:', error);
      res.status(500).json({ error: 'Failed to save assessment.' });
    }
  },
);

lmsRouter.post(
  '/admin/submissions/:id/review',
  requireAuth,
  requireAdminOrInstructor,
  async (req: AuthRequest, res) => {
    try {
      const submissionId = Number(req.params.id);
      if (!Number.isInteger(submissionId) || submissionId <= 0) {
        res.status(400).json({ error: 'Invalid submission ID.' });
        return;
      }
      const updated = await adminReviewProjectSubmission(res.locals.dbUser.id, submissionId, {
        status: (req.body?.status ?? 'reviewed') as LmsSubmissionStatus,
        instructorScore: Number(req.body?.instructorScore ?? 0),
        instructorFeedback: String(req.body?.instructorFeedback ?? ''),
      });
      if (!updated) {
        res.status(404).json({ error: 'Submission not found.' });
        return;
      }
      res.json({ submission: updated });
    } catch (error) {
      console.error('POST /api/lms/admin/submissions/:id/review failed:', error);
      res.status(500).json({ error: 'Failed to save instructor review.' });
    }
  },
);
