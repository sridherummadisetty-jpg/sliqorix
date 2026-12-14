import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { db, withDbRetry } from '../../db/index.ts';
import {
  assessmentAttempts,
  assessmentQuestions,
  assessments,
  engineeringJobs,
  learningLessons,
  learningPaths,
  lessonBookmarks,
  lessonProgress,
  projectSubmissions,
  projectTemplates,
  projectVersions,
  rtlProjects,
  studentAchievements,
  studentActivities,
  studentEnrollments,
  studentProfiles,
  userNotes,
  users,
} from '../../db/schema.ts';
import { getOrCreateUser } from '../../db/queries.ts';
import { INITIAL_ADMIN_EMAIL, isPrivilegedRole } from '../../middleware/auth.ts';
import { LMS_LEARNING_PATHS, LMS_LESSONS } from '../../data/lmsCurriculum.ts';
import { LMS_PROJECT_TEMPLATES } from '../../data/lmsProjects.ts';
import { LMS_ACHIEVEMENT_DEFINITIONS, LMS_ASSESSMENTS } from '../../data/lmsAssessments.ts';
import type {
  AdminOverviewPayload,
  CircuitAssessmentConfig,
  HdlAssessmentConfig,
  LessonContentSpec,
  LmsAchievementItem,
  LmsActivityOutcome,
  LmsAssessmentAttemptRecord,
  LmsAssessmentDetail,
  LmsAssessmentFeedbackItem,
  LmsAssessmentQuestionPublic,
  LmsAssessmentSummary,
  LmsAssessmentType,
  LmsLearningPathSummary,
  LmsLessonDetail,
  LmsProjectDifficulty,
  LmsProjectSubmission,
  LmsProjectTemplate,
  LmsProjectWorkspaceData,
  LmsPublishStatus,
  LmsSubmissionStatus,
  ProjectTemplateSpec,
  StudentDashboardPayload,
  StudentProfilePayload,
  StudentProgressPayload,
} from '../../types/lms.ts';
import type { CircuitGraph } from '../../engine/digitalLogic/types.ts';
import {
  gradeCircuitDesignAssessment,
  gradeHdlCodingAssessment,
  gradeObjectiveAssessment,
  type AutomatedGradeResult,
} from './lmsGrading.ts';
import { runSandboxedHdlSimulate } from './hdlSandbox.ts';

let seedPromise: Promise<void> | null = null;

function safeJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function ensureLmsSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = withDbRetry(async () => {
      // Seed paths idempotently
      for (const pathItem of LMS_LEARNING_PATHS) {
        await db
          .insert(learningPaths)
          .values({
            slug: pathItem.slug,
            title: pathItem.title,
            description: pathItem.description,
            objectivesJson: JSON.stringify(pathItem.objectives),
            prerequisitesJson: JSON.stringify(pathItem.prerequisites),
            estimatedMinutes: pathItem.estimatedMinutes,
            orderIndex: pathItem.orderIndex,
            status: 'Published',
          })
          .onConflictDoNothing({ target: learningPaths.slug });
      }

      // Seed lessons idempotently
      for (const lesson of LMS_LESSONS) {
        await db
          .insert(learningLessons)
          .values({
            lessonKey: lesson.lessonKey,
            pathSlug: lesson.pathSlug,
            orderIndex: lesson.orderIndex,
            title: lesson.title,
            estimatedMinutes: lesson.estimatedMinutes,
            status: 'Published',
            relatedToolRoute: lesson.relatedToolRoute,
            contentJson: JSON.stringify(lesson.content),
          })
          .onConflictDoNothing({ target: learningLessons.lessonKey });
      }

      // Seed 18 project templates idempotently
      for (const tpl of LMS_PROJECT_TEMPLATES) {
        await db
          .insert(projectTemplates)
          .values({
            slug: tpl.slug,
            title: tpl.title,
            difficulty: tpl.difficulty,
            category: tpl.category,
            status: tpl.status,
            specJson: JSON.stringify(tpl.spec),
            starterVerilog: tpl.starterVerilog,
            starterTestbench: tpl.starterTestbench,
          })
          .onConflictDoNothing({ target: projectTemplates.slug });
      }

      // Seed assessments & questions idempotently
      for (const assess of LMS_ASSESSMENTS) {
        const inserted = await db
          .insert(assessments)
          .values({
            slug: assess.slug,
            title: assess.title,
            assessmentType: assess.assessmentType,
            pathSlug: assess.pathSlug,
            difficulty: assess.difficulty,
            passingPercent: assess.passingPercent,
            maxAttempts: assess.maxAttempts,
            showAnswersAfterSubmit: assess.showAnswersAfterSubmit,
            randomizeQuestions: assess.randomizeQuestions,
            status: 'Published',
            configJson: JSON.stringify(assess.config),
          })
          .onConflictDoNothing({ target: assessments.slug })
          .returning();

        // Only insert seed questions if none exist yet for this slug
        const existingQ = await db
          .select({ id: assessmentQuestions.id })
          .from(assessmentQuestions)
          .where(eq(assessmentQuestions.assessmentSlug, assess.slug))
          .limit(1);

        if (inserted.length > 0 || existingQ.length === 0) {
          for (const q of assess.questions) {
            await db.insert(assessmentQuestions).values({
              assessmentSlug: assess.slug,
              questionType: q.questionType,
              prompt: q.prompt,
              optionsJson: JSON.stringify(q.options),
              correctAnswerJson: JSON.stringify(q.correctAnswer),
              points: q.points,
              explanation: q.explanation,
              topicTag: q.topicTag,
              orderIndex: q.orderIndex,
            });
          }
        }
      }
    }).catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

export async function resolveDbUserWithRole(
  uid: string,
  email: string,
  displayName?: string,
) {
  const user = await getOrCreateUser(uid, email, displayName);
  if (
    email.trim().toLowerCase() === INITIAL_ADMIN_EMAIL &&
    user.role !== 'admin'
  ) {
    const updated = await db
      .update(users)
      .set({ role: 'admin' })
      .where(eq(users.id, user.id))
      .returning();
    return updated[0] ?? user;
  }
  return user;
}

export async function recordStudentActivity(
  userId: number,
  activityType: string,
  entityType: string,
  entityId: string,
  title: string,
  outcome: LmsActivityOutcome,
  metadata: Record<string, unknown> = {},
): Promise<void> {
  await db.insert(studentActivities).values({
    userId,
    activityType,
    entityType,
    entityId,
    title,
    outcome,
    metadataJson: JSON.stringify(metadata),
  });
}

export function computeActiveStreakDays(dates: Date[]): number {
  if (dates.length === 0) return 0;
  const uniqueDays = Array.from(
    new Set(dates.map((d) => d.toISOString().slice(0, 10))),
  ).sort((a, b) => (a < b ? 1 : -1));

  if (uniqueDays.length === 0) return 0;
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  if (uniqueDays[0] !== today && uniqueDays[0] !== yesterday) {
    return 0;
  }

  let streak = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    const prev = new Date(`${uniqueDays[i - 1]}T00:00:00Z`).getTime();
    const curr = new Date(`${uniqueDays[i]}T00:00:00Z`).getTime();
    if (Math.round((prev - curr) / 86_400_000) === 1) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

export async function evaluateAndAwardAchievements(userId: number): Promise<LmsAchievementItem[]> {
  await ensureLmsSeeded();

  const [
    completedLessonRows,
    attemptRows,
    versionRows,
    submissionRows,
    simJobRows,
    existingAwards,
  ] = await Promise.all([
    db
      .select({ lessonId: lessonProgress.lessonId })
      .from(lessonProgress)
      .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.completed, true))),
    db
      .select({
        slug: assessmentAttempts.assessmentSlug,
        status: assessmentAttempts.status,
      })
      .from(assessmentAttempts)
      .where(eq(assessmentAttempts.userId, userId)),
    db
      .select({ id: projectVersions.id })
      .from(projectVersions)
      .where(eq(projectVersions.userId, userId))
      .limit(1),
    db
      .select({
        status: projectSubmissions.status,
        autoTestPassed: projectSubmissions.autoTestPassed,
      })
      .from(projectSubmissions)
      .where(eq(projectSubmissions.userId, userId)),
    db
      .select({ id: engineeringJobs.id, status: engineeringJobs.status })
      .from(engineeringJobs)
      .where(eq(engineeringJobs.userId, userId)),
    db
      .select()
      .from(studentAchievements)
      .where(eq(studentAchievements.userId, userId)),
  ]);

  const completedSet = new Set(completedLessonRows.map((r) => r.lessonId));
  const passedAssessments = new Set(
    attemptRows.filter((a) => a.status === 'passed').map((a) => a.slug),
  );

  const digitalLessonsCompleted = Array.from(completedSet).filter((k) => k.startsWith('de-')).length;
  const rtlOrVerilogCompleted = Array.from(completedSet).filter(
    (k) => k.startsWith('vh-') || k.startsWith('rv-'),
  ).length;
  const dftCompleted = Array.from(completedSet).filter((k) => k.startsWith('dft-')).length;

  const hasSuccessfulSim = simJobRows.some(
    (j) => j.status === 'success' || j.status === 'completed',
  );
  const hasCompletedProject = submissionRows.some(
    (s) => s.status === 'approved' || s.autoTestPassed,
  );

  const conditionMap: Record<string, boolean> = {
    first_verilog_program: versionRows.length > 0,
    first_successful_simulation: hasSuccessfulSim,
    digital_logic_beginner:
      digitalLessonsCompleted >= 2 && passedAssessments.has('quiz-digital-electronics-core'),
    half_adder_designer:
      passedAssessments.has('circuit-half-adder-design') ||
      passedAssessments.has('hdl-half-adder-coding'),
    rtl_explorer: rtlOrVerilogCompleted >= 3,
    waveform_analyst:
      completedSet.has('rv-waveform-analysis') &&
      passedAssessments.has('concept-vlsi-full-flow'),
    first_completed_vlsi_project: hasCompletedProject,
    dft_fundamentals_completed: dftCompleted >= 3,
  };

  const awardedMap = new Map(existingAwards.map((a) => [a.achievementKey, a]));

  for (const def of LMS_ACHIEVEMENT_DEFINITIONS) {
    if (conditionMap[def.key] && !awardedMap.has(def.key)) {
      const inserted = await db
        .insert(studentAchievements)
        .values({
          userId,
          achievementKey: def.key,
          title: def.title,
          description: def.description,
          criteria: def.criteria,
        })
        .onConflictDoNothing({
          target: [studentAchievements.userId, studentAchievements.achievementKey],
        })
        .returning();

      if (inserted[0]) {
        awardedMap.set(def.key, inserted[0]);
        await db
          .update(users)
          .set({ xp: sql`${users.xp} + 50` })
          .where(eq(users.id, userId));
      }
    }
  }

  return LMS_ACHIEVEMENT_DEFINITIONS.map((def) => {
    const found = awardedMap.get(def.key);
    return {
      key: def.key,
      title: def.title,
      description: def.description,
      criteria: def.criteria,
      category: def.category,
      earned: Boolean(found),
      awardedAt: found ? found.awardedAt.toISOString() : null,
    };
  });
}

export async function getLearningCatalog(userId: number | null): Promise<{
  paths: LmsLearningPathSummary[];
  templates: LmsProjectTemplate[];
  assessments: LmsAssessmentSummary[];
}> {
  await ensureLmsSeeded();

  const [pathRows, lessonRows, templateRows, assessmentRows, questionRows] = await Promise.all([
    db
      .select()
      .from(learningPaths)
      .where(eq(learningPaths.status, 'Published'))
      .orderBy(asc(learningPaths.orderIndex)),
    db
      .select()
      .from(learningLessons)
      .where(eq(learningLessons.status, 'Published'))
      .orderBy(asc(learningLessons.orderIndex)),
    db
      .select()
      .from(projectTemplates)
      .where(eq(projectTemplates.status, 'Published'))
      .orderBy(asc(projectTemplates.id)),
    db
      .select()
      .from(assessments)
      .where(eq(assessments.status, 'Published'))
      .orderBy(asc(assessments.id)),
    db.select({ slug: assessmentQuestions.assessmentSlug }).from(assessmentQuestions),
  ]);

  let completedSet = new Set<string>();
  let bookmarkedSet = new Set<string>();
  const enrollmentMap = new Map<string, string>();
  const attemptsBySlug = new Map<
    string,
    Array<{ scorePercent: number; status: string }>
  >();

  if (userId) {
    const [progRows, bmRows, enrollRows, attemptRows] = await Promise.all([
      db
        .select({ lessonId: lessonProgress.lessonId })
        .from(lessonProgress)
        .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.completed, true))),
      db
        .select({ lessonId: lessonBookmarks.lessonId })
        .from(lessonBookmarks)
        .where(eq(lessonBookmarks.userId, userId)),
      db.select().from(studentEnrollments).where(eq(studentEnrollments.userId, userId)),
      db
        .select({
          slug: assessmentAttempts.assessmentSlug,
          scorePercent: assessmentAttempts.scorePercent,
          status: assessmentAttempts.status,
        })
        .from(assessmentAttempts)
        .where(eq(assessmentAttempts.userId, userId))
        .orderBy(desc(assessmentAttempts.createdAt)),
    ]);

    completedSet = new Set(progRows.map((r) => r.lessonId));
    bookmarkedSet = new Set(bmRows.map((r) => r.lessonId));
    for (const e of enrollRows) enrollmentMap.set(e.pathSlug, e.status);
    for (const a of attemptRows) {
      const list = attemptsBySlug.get(a.slug) ?? [];
      list.push({ scorePercent: a.scorePercent, status: a.status });
      attemptsBySlug.set(a.slug, list);
    }
  }

  const questionCounts = new Map<string, number>();
  for (const q of questionRows) {
    questionCounts.set(q.slug, (questionCounts.get(q.slug) ?? 0) + 1);
  }

  const paths: LmsLearningPathSummary[] = pathRows.map((p) => {
    const pathLessons = lessonRows
      .filter((l) => l.pathSlug === p.slug)
      .map((l) => {
        const parsedContent = safeJson<Partial<LessonContentSpec>>(l.contentJson, {});
        return {
          id: l.id,
          lessonKey: l.lessonKey,
          pathSlug: l.pathSlug,
          orderIndex: l.orderIndex,
          title: l.title,
          estimatedMinutes: l.estimatedMinutes,
          status: l.status as LmsPublishStatus,
          relatedToolRoute: l.relatedToolRoute,
          relatedToolAvailability: parsedContent.relatedLab?.availability ?? 'Active',
          completed: completedSet.has(l.lessonKey),
          bookmarked: bookmarkedSet.has(l.lessonKey),
        };
      });

    const completedCount = pathLessons.filter((l) => l.completed).length;
    const totalCount = pathLessons.length;
    const completionPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    const enrolledStatus = enrollmentMap.get(p.slug);

    return {
      id: p.id,
      slug: p.slug,
      title: p.title,
      description: p.description,
      objectives: safeJson<string[]>(p.objectivesJson, []),
      prerequisites: safeJson<string[]>(p.prerequisitesJson, []),
      estimatedMinutes: p.estimatedMinutes,
      estimatedTimeDisclaimer: 'Estimated learning duration (self-paced; actual completion time varies).',
      orderIndex: p.orderIndex,
      status: p.status as LmsPublishStatus,
      lessonCount: totalCount,
      completedLessons: completedCount,
      completionPercent,
      enrolled: Boolean(enrolledStatus),
      enrollmentStatus:
        completedCount > 0 && completedCount === totalCount
          ? 'completed'
          : enrolledStatus === 'enrolled' || enrolledStatus === 'completed'
            ? (enrolledStatus as 'enrolled' | 'completed')
            : 'not_enrolled',
      lessons: pathLessons,
    };
  });

  const templates: LmsProjectTemplate[] = templateRows.map((t) => ({
    id: t.id,
    slug: t.slug,
    title: t.title,
    difficulty: t.difficulty as LmsProjectDifficulty,
    category: t.category,
    status: t.status as LmsPublishStatus,
    spec: safeJson<ProjectTemplateSpec>(t.specJson, {
      objective: '',
      problemStatement: '',
      blockDiagramInputs: [],
      blockDiagramOutputs: [],
      blockDiagramSubblocks: [],
      requirements: [],
      expectedIoBehavior: [],
      testbenchRequirements: [],
      expectedSimulationBehavior: [],
      implementationSteps: [],
      evaluationCriteria: [],
      recommendedToolRoutes: [],
    }),
    starterVerilog: t.starterVerilog,
    starterTestbench: t.starterTestbench,
  }));

  const assessmentSummaries: LmsAssessmentSummary[] = assessmentRows.map((a) => {
    const userAttempts = attemptsBySlug.get(a.slug) ?? [];
    const bestScorePercent =
      userAttempts.length > 0 ? Math.max(...userAttempts.map((x) => x.scorePercent)) : null;
    const latestStatus =
      userAttempts.length > 0
        ? (userAttempts[0].status as LmsAssessmentSummary['latestStatus'])
        : 'not_started';

    return {
      slug: a.slug,
      title: a.title,
      assessmentType: a.assessmentType as LmsAssessmentType,
      pathSlug: a.pathSlug,
      difficulty: a.difficulty as LmsProjectDifficulty,
      passingPercent: a.passingPercent,
      maxAttempts: a.maxAttempts,
      showAnswersAfterSubmit: a.showAnswersAfterSubmit,
      randomizeQuestions: a.randomizeQuestions,
      status: a.status as LmsPublishStatus,
      questionCount: questionCounts.get(a.slug) ?? 0,
      attemptsUsed: userAttempts.length,
      attemptsRemaining: Math.max(0, a.maxAttempts - userAttempts.length),
      bestScorePercent,
      latestStatus,
    };
  });

  return { paths, templates, assessments: assessmentSummaries };
}

export async function getLessonDetail(
  lessonKey: string,
  userId: number | null,
): Promise<LmsLessonDetail | null> {
  await ensureLmsSeeded();

  const found = await db
    .select()
    .from(learningLessons)
    .where(eq(learningLessons.lessonKey, lessonKey))
    .limit(1);

  const row = found[0];
  if (!row) return null;

  const [pathRow, siblingRows] = await Promise.all([
    db
      .select({ title: learningPaths.title })
      .from(learningPaths)
      .where(eq(learningPaths.slug, row.pathSlug))
      .limit(1),
    db
      .select({ lessonKey: learningLessons.lessonKey, orderIndex: learningLessons.orderIndex })
      .from(learningLessons)
      .where(and(eq(learningLessons.pathSlug, row.pathSlug), eq(learningLessons.status, 'Published')))
      .orderBy(asc(learningLessons.orderIndex)),
  ]);

  const idx = siblingRows.findIndex((s) => s.lessonKey === row.lessonKey);
  const previousLessonKey = idx > 0 ? siblingRows[idx - 1].lessonKey : null;
  const nextLessonKey = idx >= 0 && idx < siblingRows.length - 1 ? siblingRows[idx + 1].lessonKey : null;

  let completed = false;
  let bookmarked = false;
  let studentNotes = '';

  if (userId) {
    const [prog, bm, note] = await Promise.all([
      db
        .select({ completed: lessonProgress.completed })
        .from(lessonProgress)
        .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonKey)))
        .limit(1),
      db
        .select({ id: lessonBookmarks.id })
        .from(lessonBookmarks)
        .where(and(eq(lessonBookmarks.userId, userId), eq(lessonBookmarks.lessonId, lessonKey)))
        .limit(1),
      db
        .select({ content: userNotes.content })
        .from(userNotes)
        .where(and(eq(userNotes.userId, userId), eq(userNotes.refId, `lms-lesson:${lessonKey}`)))
        .orderBy(desc(userNotes.updatedAt))
        .limit(1),
    ]);

    completed = Boolean(prog[0]?.completed);
    bookmarked = Boolean(bm[0]);
    studentNotes = note[0]?.content ?? '';
  }

  return {
    lessonKey: row.lessonKey,
    pathSlug: row.pathSlug,
    pathTitle: pathRow[0]?.title ?? row.pathSlug,
    orderIndex: row.orderIndex,
    title: row.title,
    estimatedMinutes: row.estimatedMinutes,
    status: row.status as LmsPublishStatus,
    relatedToolRoute: row.relatedToolRoute,
    content: safeJson<LessonContentSpec>(row.contentJson, {
      introduction: '',
      technicalDefinition: '',
      explanationWithExamples: [],
      diagramKey: 'verilog-rtl',
      diagramCaption: '',
      vlsiApplications: [],
      importantFormulas: [],
      advantages: [],
      limitations: [],
      practicalDemo: { title: '', steps: [] },
      relatedLab: { title: 'HDL Studio', route: '/hdl-studio', availability: 'Active', note: '' },
      knowledgeChecks: [],
    }),
    completed,
    bookmarked,
    studentNotes,
    previousLessonKey,
    nextLessonKey,
  };
}

export async function enrollInLearningPath(userId: number, pathSlug: string) {
  await ensureLmsSeeded();
  const pathRow = await db
    .select()
    .from(learningPaths)
    .where(and(eq(learningPaths.slug, pathSlug), eq(learningPaths.status, 'Published')))
    .limit(1);
  if (!pathRow[0]) return null;

  const inserted = await db
    .insert(studentEnrollments)
    .values({ userId, pathSlug, status: 'enrolled' })
    .onConflictDoNothing({
      target: [studentEnrollments.userId, studentEnrollments.pathSlug],
    })
    .returning();

  await recordStudentActivity(
    userId,
    'path_enrolled',
    'learning_path',
    pathSlug,
    `Enrolled in ${pathRow[0].title}`,
    'attempted',
  );

  return inserted[0] ?? { userId, pathSlug, status: 'enrolled' };
}

export async function setLessonCompleted(
  userId: number,
  lessonKey: string,
  completed: boolean,
) {
  await ensureLmsSeeded();
  const lessonRow = await db
    .select()
    .from(learningLessons)
    .where(eq(learningLessons.lessonKey, lessonKey))
    .limit(1);
  if (!lessonRow[0]) return null;

  // Auto-enroll in parent path if completing a lesson
  await db
    .insert(studentEnrollments)
    .values({ userId, pathSlug: lessonRow[0].pathSlug, status: 'enrolled' })
    .onConflictDoNothing({
      target: [studentEnrollments.userId, studentEnrollments.pathSlug],
    });

  const existing = await db
    .select()
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonKey)))
    .limit(1);

  if (existing[0]) {
    await db
      .update(lessonProgress)
      .set({ completed, updatedAt: new Date() })
      .where(eq(lessonProgress.id, existing[0].id));
  } else {
    await db.insert(lessonProgress).values({
      userId,
      lessonId: lessonKey,
      completed,
      quizScore: 0,
    });
  }

  // Check if entire path is now completed
  if (completed) {
    const pathLessons = await db
      .select({ lessonKey: learningLessons.lessonKey })
      .from(learningLessons)
      .where(
        and(
          eq(learningLessons.pathSlug, lessonRow[0].pathSlug),
          eq(learningLessons.status, 'Published'),
        ),
      );
    const doneRows = await db
      .select({ lessonId: lessonProgress.lessonId })
      .from(lessonProgress)
      .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.completed, true)));
    const doneSet = new Set(doneRows.map((d) => d.lessonId));
    if (pathLessons.length > 0 && pathLessons.every((l) => doneSet.has(l.lessonKey))) {
      await db
        .update(studentEnrollments)
        .set({ status: 'completed', completedAt: new Date() })
        .where(
          and(
            eq(studentEnrollments.userId, userId),
            eq(studentEnrollments.pathSlug, lessonRow[0].pathSlug),
          ),
        );
    }

    await recordStudentActivity(
      userId,
      'lesson_completed',
      'lesson',
      lessonKey,
      `Completed lesson: ${lessonRow[0].title}`,
      'completed',
    );
  }

  const achievements = await evaluateAndAwardAchievements(userId);
  return { lessonKey, completed, achievements };
}

export async function toggleLessonBookmark(userId: number, lessonKey: string) {
  await ensureLmsSeeded();
  const lessonRow = await db
    .select()
    .from(learningLessons)
    .where(eq(learningLessons.lessonKey, lessonKey))
    .limit(1);
  if (!lessonRow[0]) return null;

  const existing = await db
    .select()
    .from(lessonBookmarks)
    .where(and(eq(lessonBookmarks.userId, userId), eq(lessonBookmarks.lessonId, lessonKey)))
    .limit(1);

  if (existing[0]) {
    await db.delete(lessonBookmarks).where(eq(lessonBookmarks.id, existing[0].id));
    return { lessonKey, bookmarked: false };
  }

  await db.insert(lessonBookmarks).values({
    userId,
    lessonId: lessonKey,
    stageId: lessonRow[0].pathSlug,
    subtopicId: lessonKey,
    title: lessonRow[0].title,
  });
  return { lessonKey, bookmarked: true };
}

export async function saveLessonStudentNotes(
  userId: number,
  lessonKey: string,
  content: string,
) {
  await ensureLmsSeeded();
  const lessonRow = await db
    .select({ title: learningLessons.title })
    .from(learningLessons)
    .where(eq(learningLessons.lessonKey, lessonKey))
    .limit(1);
  if (!lessonRow[0]) return null;

  const refId = `lms-lesson:${lessonKey}`;
  const existing = await db
    .select()
    .from(userNotes)
    .where(and(eq(userNotes.userId, userId), eq(userNotes.refId, refId)))
    .limit(1);

  if (existing[0]) {
    await db
      .update(userNotes)
      .set({ content, updatedAt: new Date() })
      .where(eq(userNotes.id, existing[0].id));
  } else {
    await db.insert(userNotes).values({
      userId,
      title: `Notes: ${lessonRow[0].title}`,
      category: 'lesson',
      refId,
      content,
    });
  }

  await recordStudentActivity(
    userId,
    'lesson_notes_saved',
    'lesson',
    lessonKey,
    `Saved study notes for ${lessonRow[0].title}`,
    'attempted',
  );
  return { lessonKey, saved: true };
}

export async function createProjectFromTemplate(
  userId: number,
  templateSlug: string | null,
  customTitle?: string,
) {
  await ensureLmsSeeded();
  let title = (customTitle ?? '').trim() || 'Custom Verilog Project';
  let description = 'Custom student VLSI workspace project.';
  let verilogCode = `module custom_design (\n  input  wire a,\n  input  wire b,\n  output wire y\n);\n  assign y = a & b;\nendmodule\n`;
  let testbenchCode = `\`timescale 1ns/1ps\nmodule tb_custom;\n  reg a, b;\n  wire y;\n  custom_design dut (.a(a), .b(b), .y(y));\n  initial begin\n    $dumpfile("dump.vcd");\n    $dumpvars(0, tb_custom);\n    a = 0; b = 0; #10;\n    a = 1; b = 1; #10;\n    $display("PASS: Custom simulation completed");\n    $finish;\n  end\nendmodule\n`;

  if (templateSlug) {
    const found = await db
      .select()
      .from(projectTemplates)
      .where(eq(projectTemplates.slug, templateSlug))
      .limit(1);
    if (found[0]) {
      const spec = safeJson<Partial<ProjectTemplateSpec>>(found[0].specJson, {});
      title = (customTitle ?? '').trim() || found[0].title;
      description = `[template:${found[0].slug}] ${spec.objective ?? found[0].title}`;
      verilogCode = found[0].starterVerilog;
      testbenchCode = found[0].starterTestbench;
    }
  }

  const inserted = await db
    .insert(rtlProjects)
    .values({
      userId,
      title,
      description,
      verilogCode,
      testbenchCode,
      lastSimSummary: 'Not simulated yet',
    })
    .returning();

  const proj = inserted[0];

  // Create immutable v1 snapshot preserving the initial baseline
  await db.insert(projectVersions).values({
    projectId: proj.id,
    userId,
    versionNumber: 1,
    label: 'v1 (Initial Baseline)',
    notes: templateSlug
      ? `Created from guided template: ${templateSlug}`
      : 'Initial custom project creation',
    verilogCode,
    testbenchCode,
    simSummary: 'Baseline version created',
  });

  await recordStudentActivity(
    userId,
    'project_created',
    'project',
    String(proj.id),
    `Started VLSI project: ${proj.title}`,
    'attempted',
  );
  await evaluateAndAwardAchievements(userId);
  return proj;
}

export async function getOwnedProjectWorkspace(
  userId: number,
  projectId: number,
): Promise<{ status: 'ok'; data: LmsProjectWorkspaceData } | { status: 'not_found' | 'forbidden' }> {
  await ensureLmsSeeded();
  const rows = await db
    .select()
    .from(rtlProjects)
    .where(eq(rtlProjects.id, projectId))
    .limit(1);

  const project = rows[0];
  if (!project) return { status: 'not_found' };
  if (project.userId !== userId) return { status: 'forbidden' };

  const [versions, submissions] = await Promise.all([
    db
      .select()
      .from(projectVersions)
      .where(eq(projectVersions.projectId, project.id))
      .orderBy(desc(projectVersions.versionNumber)),
    db
      .select()
      .from(projectSubmissions)
      .where(eq(projectSubmissions.projectId, project.id))
      .orderBy(desc(projectSubmissions.submittedAt)),
  ]);

  let template: LmsProjectTemplate | null = null;
  const tplMatch = project.description.match(/\[template:([a-z0-9-]+)\]/i);
  if (tplMatch) {
    const tplRow = await db
      .select()
      .from(projectTemplates)
      .where(eq(projectTemplates.slug, tplMatch[1]))
      .limit(1);
    if (tplRow[0]) {
      template = {
        id: tplRow[0].id,
        slug: tplRow[0].slug,
        title: tplRow[0].title,
        difficulty: tplRow[0].difficulty as LmsProjectDifficulty,
        category: tplRow[0].category,
        status: tplRow[0].status as LmsPublishStatus,
        spec: safeJson<ProjectTemplateSpec>(tplRow[0].specJson, {
          objective: '',
          problemStatement: '',
          blockDiagramInputs: [],
          blockDiagramOutputs: [],
          blockDiagramSubblocks: [],
          requirements: [],
          expectedIoBehavior: [],
          testbenchRequirements: [],
          expectedSimulationBehavior: [],
          implementationSteps: [],
          evaluationCriteria: [],
          recommendedToolRoutes: [],
        }),
        starterVerilog: tplRow[0].starterVerilog,
        starterTestbench: tplRow[0].starterTestbench,
      };
    }
  }

  return {
    status: 'ok',
    data: {
      project: {
        id: project.id,
        title: project.title,
        description: project.description,
        verilogCode: project.verilogCode,
        testbenchCode: project.testbenchCode,
        lastSimSummary: project.lastSimSummary,
        updatedAt: project.updatedAt.toISOString(),
        createdAt: project.createdAt.toISOString(),
      },
      template,
      versions: versions.map((v) => ({
        id: v.id,
        projectId: v.projectId,
        versionNumber: v.versionNumber,
        label: v.label,
        notes: v.notes,
        verilogCode: v.verilogCode,
        testbenchCode: v.testbenchCode,
        simSummary: v.simSummary,
        createdAt: v.createdAt.toISOString(),
      })),
      submissions: submissions.map((s) => ({
        id: s.id,
        projectId: s.projectId,
        versionId: s.versionId,
        userId: s.userId,
        templateSlug: s.templateSlug,
        status: s.status as LmsSubmissionStatus,
        autoTestPassed: s.autoTestPassed,
        autoTestSummary: s.autoTestSummary,
        instructorScore: s.instructorScore,
        instructorFeedback: s.instructorFeedback,
        submittedAt: s.submittedAt.toISOString(),
        reviewedAt: s.reviewedAt ? s.reviewedAt.toISOString() : null,
      })),
    },
  };
}

export async function saveNewProjectVersion(
  userId: number,
  projectId: number,
  payload: {
    title?: string;
    description?: string;
    label?: string;
    notes?: string;
    verilogCode: string;
    testbenchCode: string;
    simSummary?: string;
  },
) {
  const rows = await db
    .select()
    .from(rtlProjects)
    .where(eq(rtlProjects.id, projectId))
    .limit(1);
  const project = rows[0];
  if (!project) return { status: 'not_found' as const };
  if (project.userId !== userId) return { status: 'forbidden' as const };

  const existingVersions = await db
    .select({ versionNumber: projectVersions.versionNumber })
    .from(projectVersions)
    .where(eq(projectVersions.projectId, projectId))
    .orderBy(desc(projectVersions.versionNumber))
    .limit(1);

  const nextVer = (existingVersions[0]?.versionNumber ?? 0) + 1;

  // Update active workspace head while preserving ALL previous versions intact in projectVersions!
  await db
    .update(rtlProjects)
    .set({
      title: payload.title?.trim() || project.title,
      description: payload.description !== undefined ? payload.description : project.description,
      verilogCode: payload.verilogCode,
      testbenchCode: payload.testbenchCode,
      lastSimSummary: payload.simSummary ?? project.lastSimSummary,
      updatedAt: new Date(),
    })
    .where(eq(rtlProjects.id, projectId));

  const inserted = await db
    .insert(projectVersions)
    .values({
      projectId,
      userId,
      versionNumber: nextVer,
      label: payload.label?.trim() || `v${nextVer}`,
      notes: payload.notes ?? '',
      verilogCode: payload.verilogCode,
      testbenchCode: payload.testbenchCode,
      simSummary: payload.simSummary ?? '',
    })
    .returning();

  await recordStudentActivity(
    userId,
    'project_version_saved',
    'project',
    String(projectId),
    `Saved ${inserted[0].label} of ${payload.title?.trim() || project.title}`,
    'attempted',
  );
  await evaluateAndAwardAchievements(userId);

  return { status: 'ok' as const, version: inserted[0] };
}

export async function submitProjectForEvaluation(
  userId: number,
  projectId: number,
  versionId: number | null,
) {
  const rows = await db
    .select()
    .from(rtlProjects)
    .where(eq(rtlProjects.id, projectId))
    .limit(1);
  const project = rows[0];
  if (!project) return { status: 'not_found' as const };
  if (project.userId !== userId) return { status: 'forbidden' as const };

  let targetVerilog = project.verilogCode;
  let targetTb = project.testbenchCode;
  let resolvedVersionId = versionId;

  if (versionId) {
    const vRows = await db
      .select()
      .from(projectVersions)
      .where(and(eq(projectVersions.id, versionId), eq(projectVersions.projectId, projectId)))
      .limit(1);
    if (vRows[0]) {
      targetVerilog = vRows[0].verilogCode;
      targetTb = vRows[0].testbenchCode;
    } else {
      resolvedVersionId = null;
    }
  }

  let autoTestPassed = false;
  let autoTestSummary = 'Awaiting instructor review (no testbench executed).';

  if (targetTb.trim().length > 0) {
    const sim = await runSandboxedHdlSimulate({
      files: [
        { id: 'design', name: 'design.v', kind: 'rtl', content: targetVerilog },
        { id: 'tb', name: 'tb.v', kind: 'testbench', content: targetTb },
      ],
      topModule: null,
    });

    await db.insert(engineeringJobs).values({
      userId,
      toolEngine: 'iverilog+vvp',
      moduleName: project.title,
      status: sim.status,
      durationMs: sim.durationMs,
      summary: sim.systemMessage,
    });

    if (!sim.available || sim.status === 'unavailable') {
      autoTestPassed = false;
      autoTestSummary =
        'Automated HDL simulator unavailable on this server host (iverilog/vvp not installed). Submitted for instructor evaluation; no automated pass claimed.';
    } else if (sim.status === 'error') {
      autoTestPassed = false;
      autoTestSummary = `Automated simulation failed (${sim.phase}): ${sim.systemMessage}`;
    } else {
      const hasPass = sim.simulationOutput.includes('PASS');
      const hasFail = sim.simulationOutput.includes('FAIL');
      autoTestPassed = hasPass && !hasFail;
      autoTestSummary = autoTestPassed
        ? 'Automated Stage 6.3 simulation passed testbench assertions.'
        : 'Simulation ran cleanly, but testbench did not emit a clean PASS confirmation (or emitted FAIL).';
    }
  }

  const tplMatch = project.description.match(/\[template:([a-z0-9-]+)\]/i);
  const inserted = await db
    .insert(projectSubmissions)
    .values({
      projectId,
      versionId: resolvedVersionId,
      userId,
      templateSlug: tplMatch ? tplMatch[1] : 'custom',
      status: 'submitted',
      autoTestPassed,
      autoTestSummary,
    })
    .returning();

  await recordStudentActivity(
    userId,
    'project_submitted',
    'project',
    String(projectId),
    `Submitted project: ${project.title}`,
    autoTestPassed ? 'passed' : 'attempted',
  );
  await evaluateAndAwardAchievements(userId);

  return { status: 'ok' as const, submission: inserted[0] };
}

export async function getAssessmentDetailForStudent(
  userId: number,
  slug: string,
): Promise<LmsAssessmentDetail | null> {
  await ensureLmsSeeded();
  const aRows = await db
    .select()
    .from(assessments)
    .where(and(eq(assessments.slug, slug), eq(assessments.status, 'Published')))
    .limit(1);
  const a = aRows[0];
  if (!a) return null;

  const [qRows, attemptRows] = await Promise.all([
    db
      .select()
      .from(assessmentQuestions)
      .where(eq(assessmentQuestions.assessmentSlug, slug))
      .orderBy(asc(assessmentQuestions.orderIndex)),
    db
      .select()
      .from(assessmentAttempts)
      .where(and(eq(assessmentAttempts.userId, userId), eq(assessmentAttempts.assessmentSlug, slug)))
      .orderBy(desc(assessmentAttempts.createdAt)),
  ]);

  // Strictly strip correctAnswerJson before sending to client!
  let publicQuestions: LmsAssessmentQuestionPublic[] = qRows.map((q) => ({
    id: q.id,
    questionType: q.questionType as LmsAssessmentQuestionPublic['questionType'],
    prompt: q.prompt,
    options: safeJson<string[]>(q.optionsJson, []),
    points: q.points,
    topicTag: q.topicTag,
    orderIndex: q.orderIndex,
  }));

  if (a.randomizeQuestions && publicQuestions.length > 1) {
    publicQuestions = [...publicQuestions].sort(() => Math.random() - 0.5);
  }

  const rawConfig = safeJson<Partial<HdlAssessmentConfig & CircuitAssessmentConfig>>(
    a.configJson,
    {},
  );
  // Never expose locked server referenceTestbench to students taking HDL assessments
  const sanitizedConfig: Partial<HdlAssessmentConfig & CircuitAssessmentConfig> = {
    ...rawConfig,
    referenceTestbench: undefined,
  };

  const bestScorePercent =
    attemptRows.length > 0 ? Math.max(...attemptRows.map((r) => r.scorePercent)) : null;

  return {
    assessment: {
      slug: a.slug,
      title: a.title,
      assessmentType: a.assessmentType as LmsAssessmentType,
      pathSlug: a.pathSlug,
      difficulty: a.difficulty as LmsProjectDifficulty,
      passingPercent: a.passingPercent,
      maxAttempts: a.maxAttempts,
      showAnswersAfterSubmit: a.showAnswersAfterSubmit,
      randomizeQuestions: a.randomizeQuestions,
      status: a.status as LmsPublishStatus,
      questionCount: qRows.length,
      attemptsUsed: attemptRows.length,
      attemptsRemaining: Math.max(0, a.maxAttempts - attemptRows.length),
      bestScorePercent,
      latestStatus:
        attemptRows.length > 0
          ? (attemptRows[0].status as LmsAssessmentSummary['latestStatus'])
          : 'not_started',
    },
    config: sanitizedConfig,
    questions: publicQuestions,
    history: attemptRows.map((r) => ({
      id: r.id,
      assessmentSlug: r.assessmentSlug,
      assessmentTitle: a.title,
      assessmentType: a.assessmentType as LmsAssessmentType,
      attemptNumber: r.attemptNumber,
      evaluationSource: r.evaluationSource as LmsAssessmentAttemptRecord['evaluationSource'],
      status: r.status as LmsAssessmentAttemptRecord['status'],
      scorePercent: r.scorePercent,
      earnedPoints: r.earnedPoints,
      totalPoints: r.totalPoints,
      feedback: safeJson<LmsAssessmentFeedbackItem[]>(r.feedbackJson, []),
      executionLog: r.executionLog,
      createdAt: r.createdAt.toISOString(),
    })),
  };
}

export async function submitStudentAssessment(
  userId: number,
  slug: string,
  payload: {
    answers?: Record<string, unknown>;
    verilogCode?: string;
    circuitGraph?: CircuitGraph;
  },
): Promise<
  | { status: 'not_found' }
  | { status: 'retake_limit_exceeded'; maxAttempts: number }
  | { status: 'ok'; attempt: LmsAssessmentAttemptRecord; achievements: LmsAchievementItem[] }
> {
  await ensureLmsSeeded();
  const aRows = await db
    .select()
    .from(assessments)
    .where(and(eq(assessments.slug, slug), eq(assessments.status, 'Published')))
    .limit(1);
  const a = aRows[0];
  if (!a) return { status: 'not_found' };

  const priorAttempts = await db
    .select({ id: assessmentAttempts.id })
    .from(assessmentAttempts)
    .where(and(eq(assessmentAttempts.userId, userId), eq(assessmentAttempts.assessmentSlug, slug)));

  if (priorAttempts.length >= a.maxAttempts) {
    return { status: 'retake_limit_exceeded', maxAttempts: a.maxAttempts };
  }

  let grade: AutomatedGradeResult;
  const config = safeJson<Partial<HdlAssessmentConfig & CircuitAssessmentConfig>>(a.configJson, {});

  if (a.assessmentType === 'hdl_coding') {
    grade = await gradeHdlCodingAssessment(
      payload.verilogCode ?? '',
      config as HdlAssessmentConfig,
      a.passingPercent,
    );
  } else if (a.assessmentType === 'circuit_design') {
    grade = gradeCircuitDesignAssessment(
      payload.circuitGraph as CircuitGraph,
      config as CircuitAssessmentConfig,
      a.passingPercent,
    );
  } else {
    const qRows = await db
      .select()
      .from(assessmentQuestions)
      .where(eq(assessmentQuestions.assessmentSlug, slug))
      .orderBy(asc(assessmentQuestions.orderIndex));

    grade = gradeObjectiveAssessment(
      qRows.map((q) => ({
        id: q.id,
        questionType: q.questionType as LmsAssessmentQuestionPublic['questionType'],
        prompt: q.prompt,
        optionsJson: q.optionsJson,
        correctAnswerJson: q.correctAnswerJson,
        points: q.points,
        explanation: q.explanation,
        topicTag: q.topicTag,
      })),
      payload.answers ?? {},
      a.passingPercent,
      a.showAnswersAfterSubmit,
    );
  }

  const attemptNumber = priorAttempts.length + 1;
  const inserted = await db
    .insert(assessmentAttempts)
    .values({
      userId,
      assessmentSlug: slug,
      attemptNumber,
      evaluationSource: grade.evaluationSource,
      status: grade.status,
      scorePercent: grade.scorePercent,
      earnedPoints: grade.earnedPoints,
      totalPoints: grade.totalPoints,
      answersJson: JSON.stringify(payload),
      feedbackJson: JSON.stringify(grade.feedback),
      executionLog: grade.executionLog,
    })
    .returning();

  const row = inserted[0];

  await recordStudentActivity(
    userId,
    'assessment_submitted',
    'assessment',
    slug,
    `${a.title} (Attempt #${attemptNumber}: ${grade.scorePercent}%)`,
    grade.status === 'passed' ? 'passed' : grade.status === 'failed' ? 'failed' : 'attempted',
    { scorePercent: grade.scorePercent, status: grade.status },
  );

  if (grade.status === 'passed') {
    await db
      .update(users)
      .set({ xp: sql`${users.xp} + 40` })
      .where(eq(users.id, userId));
  }

  const achievements = await evaluateAndAwardAchievements(userId);

  return {
    status: 'ok',
    attempt: {
      id: row.id,
      assessmentSlug: row.assessmentSlug,
      assessmentTitle: a.title,
      assessmentType: a.assessmentType as LmsAssessmentType,
      attemptNumber: row.attemptNumber,
      evaluationSource: row.evaluationSource as LmsAssessmentAttemptRecord['evaluationSource'],
      status: row.status as LmsAssessmentAttemptRecord['status'],
      scorePercent: row.scorePercent,
      earnedPoints: row.earnedPoints,
      totalPoints: row.totalPoints,
      feedback: grade.feedback,
      executionLog: row.executionLog,
      createdAt: row.createdAt.toISOString(),
    },
    achievements,
  };
}

export async function getStudentDashboard(userId: number): Promise<StudentDashboardPayload> {
  await ensureLmsSeeded();

  const [
    userRows,
    profileRows,
    catalog,
    projects,
    versions,
    submissions,
    simJobs,
    attempts,
    activities,
    achievements,
  ] = await Promise.all([
    db.select().from(users).where(eq(users.id, userId)).limit(1),
    db.select().from(studentProfiles).where(eq(studentProfiles.userId, userId)).limit(1),
    getLearningCatalog(userId),
    db
      .select()
      .from(rtlProjects)
      .where(eq(rtlProjects.userId, userId))
      .orderBy(desc(rtlProjects.updatedAt)),
    db.select({ projectId: projectVersions.projectId }).from(projectVersions).where(eq(projectVersions.userId, userId)),
    db
      .select()
      .from(projectSubmissions)
      .where(eq(projectSubmissions.userId, userId))
      .orderBy(desc(projectSubmissions.submittedAt)),
    db
      .select()
      .from(engineeringJobs)
      .where(eq(engineeringJobs.userId, userId))
      .orderBy(desc(engineeringJobs.createdAt))
      .limit(8),
    db.select().from(assessmentAttempts).where(eq(assessmentAttempts.userId, userId)),
    db
      .select()
      .from(studentActivities)
      .where(eq(studentActivities.userId, userId))
      .orderBy(desc(studentActivities.createdAt))
      .limit(30),
    evaluateAndAwardAchievements(userId),
  ]);

  const user = userRows[0];
  const profile = profileRows[0];

  const totalPublishedLessons = catalog.paths.reduce((acc, p) => acc + p.lessonCount, 0);
  const completedLessons = catalog.paths.reduce((acc, p) => acc + p.completedLessons, 0);
  const overallProgressPercent =
    totalPublishedLessons > 0 ? Math.round((completedLessons / totalPublishedLessons) * 100) : 0;

  const enrolledPaths = catalog.paths.filter((p) => p.enrolled || p.completedLessons > 0);
  const completedPathsCount = catalog.paths.filter(
    (p) => p.lessonCount > 0 && p.completedLessons === p.lessonCount,
  ).length;
  const inProgressPathsCount = enrolledPaths.filter(
    (p) => p.completedLessons < p.lessonCount,
  ).length;

  const uniqueAttemptedAssessments = new Set(attempts.map((a) => a.assessmentSlug));
  const uniquePassedAssessments = new Set(
    attempts.filter((a) => a.status === 'passed').map((a) => a.assessmentSlug),
  );

  const versionCountByProj = new Map<number, number>();
  for (const v of versions) {
    versionCountByProj.set(v.projectId, (versionCountByProj.get(v.projectId) ?? 0) + 1);
  }
  const latestSubByProj = new Map<number, LmsSubmissionStatus>();
  for (const s of submissions) {
    if (!latestSubByProj.has(s.projectId)) {
      latestSubByProj.set(s.projectId, s.status as LmsSubmissionStatus);
    }
  }

  // Real recommended next topics strictly from incomplete lessons
  const recommendedNextTopics: StudentDashboardPayload['recommendedNextTopics'] = [];
  for (const p of catalog.paths) {
    const nextLesson = p.lessons.find((l) => !l.completed);
    if (nextLesson) {
      recommendedNextTopics.push({
        lessonKey: nextLesson.lessonKey,
        title: nextLesson.title,
        pathTitle: p.title,
        route: `/learning/lesson/${nextLesson.lessonKey}`,
        estimatedMinutes: nextLesson.estimatedMinutes,
      });
    }
    if (recommendedNextTopics.length >= 4) break;
  }

  // Real upcoming tasks computed from actual unpassed assessments / unstarted projects / next lessons
  const upcomingTasks: StudentDashboardPayload['upcomingTasks'] = [];
  if (recommendedNextTopics[0]) {
    upcomingTasks.push({
      title: `Study: ${recommendedNextTopics[0].title}`,
      category: 'Lesson',
      route: recommendedNextTopics[0].route,
      reason: `Next uncompleted lesson in ${recommendedNextTopics[0].pathTitle}`,
    });
  }
  const nextAssessment = catalog.assessments.find((a) => a.latestStatus !== 'passed');
  if (nextAssessment) {
    upcomingTasks.push({
      title: `Take: ${nextAssessment.title}`,
      category: 'Assessment',
      route: '/assessment/dashboard',
      reason:
        nextAssessment.attemptsUsed === 0
          ? 'Not yet attempted'
          : `Best score ${nextAssessment.bestScorePercent ?? 0}% (needs ${nextAssessment.passingPercent}%)`,
    });
  }
  if (projects.length === 0) {
    upcomingTasks.push({
      title: 'Start your first guided VLSI Project',
      category: 'Project',
      route: '/projects/library',
      reason: 'Choose from 18 Beginner, Intermediate, or Advanced RTL templates',
    });
  } else {
    const unsubmitted = projects.find((p) => !latestSubByProj.has(p.id));
    if (unsubmitted) {
      upcomingTasks.push({
        title: `Verify & Submit: ${unsubmitted.title}`,
        category: 'Project',
        route: `/projects/workspace/${unsubmitted.id}`,
        reason: 'Project saved in workspace but not yet submitted for evaluation',
      });
    }
  }

  const activityDates = [
    ...activities.map((a) => a.createdAt),
    ...attempts.map((a) => a.createdAt),
    ...simJobs.map((j) => j.createdAt),
  ];

  return {
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: isPrivilegedRole(user.role, user.email) ? user.role : 'student',
      xp: user.xp,
      focusTrack: profile?.focusTrack ?? 'RTL Design & Verification',
      institution: profile?.institution ?? '',
    },
    metrics: {
      overallProgressPercent,
      completedLessons,
      totalPublishedLessons,
      enrolledPathsCount: enrolledPaths.length,
      completedPathsCount,
      inProgressPathsCount,
      totalLearningActivities: activities.length,
      completedAssessmentsCount: uniqueAttemptedAssessments.size,
      passedAssessmentsCount: uniquePassedAssessments.size,
      totalProjectsCount: projects.length,
      submittedProjectsCount: submissions.length,
      simulationRunsCount: simJobs.length,
      activeStreakDays: computeActiveStreakDays(activityDates),
      earnedAchievementsCount: achievements.filter((a) => a.earned).length,
      totalAchievementsCount: achievements.length,
    },
    pathProgress: catalog.paths.map((p) => ({
      slug: p.slug,
      title: p.title,
      enrolled: p.enrolled,
      completedLessons: p.completedLessons,
      totalLessons: p.lessonCount,
      completionPercent: p.completionPercent,
    })),
    recentProjects: projects.slice(0, 5).map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      lastSimSummary: p.lastSimSummary,
      updatedAt: p.updatedAt.toISOString(),
      versionCount: versionCountByProj.get(p.id) ?? 1,
      latestSubmissionStatus: latestSubByProj.get(p.id) ?? null,
    })),
    recentSimulations: simJobs.map((j) => ({
      id: j.id,
      toolEngine: j.toolEngine,
      moduleName: j.moduleName,
      status: j.status,
      durationMs: j.durationMs,
      summary: j.summary,
      createdAt: j.createdAt.toISOString(),
    })),
    upcomingTasks,
    recommendedNextTopics,
    recentActivities: activities.slice(0, 10).map((a) => ({
      id: a.id,
      activityType: a.activityType,
      entityType: a.entityType,
      entityId: a.entityId,
      title: a.title,
      outcome: a.outcome as LmsActivityOutcome,
      createdAt: a.createdAt.toISOString(),
    })),
  };
}

export async function getStudentProgressAnalytics(
  userId: number,
  page = 1,
  limit = 15,
): Promise<StudentProgressPayload> {
  await ensureLmsSeeded();
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(5, limit));
  const offset = (safePage - 1) * safeLimit;

  const [catalog, allAttempts, allActivities, projects, submissions, simJobs] = await Promise.all([
    getLearningCatalog(userId),
    db
      .select()
      .from(assessmentAttempts)
      .where(eq(assessmentAttempts.userId, userId))
      .orderBy(desc(assessmentAttempts.createdAt)),
    db
      .select()
      .from(studentActivities)
      .where(eq(studentActivities.userId, userId))
      .orderBy(desc(studentActivities.createdAt)),
    db.select({ id: rtlProjects.id, title: rtlProjects.title }).from(rtlProjects).where(eq(rtlProjects.userId, userId)),
    db
      .select()
      .from(projectSubmissions)
      .where(eq(projectSubmissions.userId, userId))
      .orderBy(desc(projectSubmissions.submittedAt)),
    db.select({ createdAt: engineeringJobs.createdAt }).from(engineeringJobs).where(eq(engineeringJobs.userId, userId)),
  ]);

  const assessMap = new Map(catalog.assessments.map((a) => [a.slug, a]));
  const projTitleMap = new Map(projects.map((p) => [p.id, p.title]));

  // Topic-wise performance strictly from actual graded feedback items
  const topicAgg = new Map<string, { attempted: number; passed: number; totalPct: number }>();
  for (const att of allAttempts) {
    if (att.status === 'tool_unavailable') continue;
    const assessMeta = assessMap.get(att.assessmentSlug);
    const feedback = safeJson<LmsAssessmentFeedbackItem[]>(att.feedbackJson, []);
    if (feedback.length > 0 && assessMeta && (assessMeta.assessmentType === 'quiz' || assessMeta.assessmentType === 'concept')) {
      for (const f of feedback) {
        const key = f.label || 'General';
        const cur = topicAgg.get(key) ?? { attempted: 0, passed: 0, totalPct: 0 };
        cur.attempted += 1;
        if (f.correct) cur.passed += 1;
        cur.totalPct += f.maxPoints > 0 ? Math.round((f.earnedPoints / f.maxPoints) * 100) : 0;
        topicAgg.set(key, cur);
      }
    } else {
      const key = assessMeta?.title ?? att.assessmentSlug;
      const cur = topicAgg.get(key) ?? { attempted: 0, passed: 0, totalPct: 0 };
      cur.attempted += 1;
      if (att.status === 'passed') cur.passed += 1;
      cur.totalPct += att.scorePercent;
      topicAgg.set(key, cur);
    }
  }

  const topicPerformance: StudentProgressPayload['topicPerformance'] = Array.from(
    topicAgg.entries(),
  ).map(([topic, agg]) => {
    const averageScore = agg.attempted > 0 ? Math.round(agg.totalPct / agg.attempted) : 0;
    return {
      topic,
      attempted: agg.attempted,
      passed: agg.passed,
      averageScore,
      classification:
        averageScore >= 80
          ? 'Strength'
          : averageScore >= 60
            ? 'Developing'
            : 'Needs Improvement',
    };
  });

  const pathBreakdown = catalog.paths.map((p) => {
    const pathAssessments = catalog.assessments.filter((a) => a.pathSlug === p.slug);
    const passedInPath = pathAssessments.filter((a) => a.latestStatus === 'passed').length;
    return {
      slug: p.slug,
      title: p.title,
      completedLessons: p.completedLessons,
      totalLessons: p.lessonCount,
      completionPercent: p.completionPercent,
      assessmentsPassed: passedInPath,
      assessmentsTotal: pathAssessments.length,
    };
  });

  const recommendations: string[] = [];
  const weakTopics = topicPerformance.filter((t) => t.classification === 'Needs Improvement');
  for (const w of weakTopics.slice(0, 3)) {
    recommendations.push(
      `Review "${w.topic}" (current average ${w.averageScore}%) before retrying its assessment.`,
    );
  }
  const incompletePath = pathBreakdown.find((p) => p.completionPercent < 100);
  if (incompletePath) {
    recommendations.push(
      `Continue ${incompletePath.title} (${incompletePath.completedLessons}/${incompletePath.totalLessons} lessons completed).`,
    );
  }
  if (submissions.length === 0) {
    recommendations.push(
      'Launch a Beginner template from the Project Library and submit a verified Verilog version.',
    );
  }

  return {
    summary: {
      lessonsCompleted: catalog.paths.reduce((a, p) => a + p.completedLessons, 0),
      lessonsTotal: catalog.paths.reduce((a, p) => a + p.lessonCount, 0),
      assessmentsAttempted: allAttempts.length,
      assessmentsPassed: allAttempts.filter((a) => a.status === 'passed').length,
      assessmentsFailed: allAttempts.filter((a) => a.status === 'failed').length,
      assessmentsToolUnavailable: allAttempts.filter((a) => a.status === 'tool_unavailable').length,
      projectsCreated: projects.length,
      projectsApproved: submissions.filter((s) => s.status === 'approved' || s.autoTestPassed).length,
      simulationsRun: simJobs.length,
      activeStreakDays: computeActiveStreakDays([
        ...allActivities.map((a) => a.createdAt),
        ...allAttempts.map((a) => a.createdAt),
        ...simJobs.map((j) => j.createdAt),
      ]),
    },
    pathBreakdown,
    topicPerformance,
    assessmentHistory: {
      items: allAttempts.slice(offset, offset + safeLimit).map((r) => ({
        id: r.id,
        assessmentSlug: r.assessmentSlug,
        assessmentTitle: assessMap.get(r.assessmentSlug)?.title ?? r.assessmentSlug,
        assessmentType: assessMap.get(r.assessmentSlug)?.assessmentType,
        attemptNumber: r.attemptNumber,
        evaluationSource: r.evaluationSource as LmsAssessmentAttemptRecord['evaluationSource'],
        status: r.status as LmsAssessmentAttemptRecord['status'],
        scorePercent: r.scorePercent,
        earnedPoints: r.earnedPoints,
        totalPoints: r.totalPoints,
        feedback: safeJson<LmsAssessmentFeedbackItem[]>(r.feedbackJson, []),
        executionLog: r.executionLog,
        createdAt: r.createdAt.toISOString(),
      })),
      page: safePage,
      limit: safeLimit,
      total: allAttempts.length,
    },
    activityHistory: {
      items: allActivities.slice(offset, offset + safeLimit).map((a) => ({
        id: a.id,
        activityType: a.activityType,
        entityType: a.entityType,
        entityId: a.entityId,
        title: a.title,
        outcome: a.outcome as LmsActivityOutcome,
        createdAt: a.createdAt.toISOString(),
      })),
      page: safePage,
      limit: safeLimit,
      total: allActivities.length,
    },
    completedProjects: submissions.map((s) => ({
      id: s.id,
      projectId: s.projectId,
      versionId: s.versionId,
      userId: s.userId,
      projectTitle: projTitleMap.get(s.projectId) ?? `Project #${s.projectId}`,
      templateSlug: s.templateSlug,
      status: s.status as LmsSubmissionStatus,
      autoTestPassed: s.autoTestPassed,
      autoTestSummary: s.autoTestSummary,
      instructorScore: s.instructorScore,
      instructorFeedback: s.instructorFeedback,
      submittedAt: s.submittedAt.toISOString(),
      reviewedAt: s.reviewedAt ? s.reviewedAt.toISOString() : null,
    })),
    recommendations,
  };
}

export async function getStudentProfile(userId: number): Promise<StudentProfilePayload> {
  await ensureLmsSeeded();
  const [userRows, profileRows, catalog, enrollRows, projects, attempts] = await Promise.all([
    db.select().from(users).where(eq(users.id, userId)).limit(1),
    db.select().from(studentProfiles).where(eq(studentProfiles.userId, userId)).limit(1),
    getLearningCatalog(userId),
    db.select().from(studentEnrollments).where(eq(studentEnrollments.userId, userId)),
    db
      .select()
      .from(rtlProjects)
      .where(eq(rtlProjects.userId, userId))
      .orderBy(desc(rtlProjects.updatedAt))
      .limit(15),
    db
      .select()
      .from(assessmentAttempts)
      .where(eq(assessmentAttempts.userId, userId))
      .orderBy(desc(assessmentAttempts.createdAt))
      .limit(15),
  ]);

  const user = userRows[0];
  const prof = profileRows[0];
  const prefs = safeJson<StudentProfilePayload['profile']['preferences']>(prof?.preferencesJson, {
    dailyGoalMinutes: 45,
    showFormulaHints: true,
    preferredEditorTheme: 'dark-graphite',
  });

  const pathMap = new Map(catalog.paths.map((p) => [p.slug, p]));
  const assessMap = new Map(catalog.assessments.map((a) => [a.slug, a]));

  return {
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      xp: user.xp,
      createdAt: user.createdAt.toISOString(),
    },
    profile: {
      bio: prof?.bio ?? '',
      institution: prof?.institution ?? '',
      focusTrack: prof?.focusTrack ?? 'RTL Design & Verification',
      preferences: {
        dailyGoalMinutes: prefs.dailyGoalMinutes ?? 45,
        showFormulaHints: prefs.showFormulaHints ?? true,
        preferredEditorTheme: prefs.preferredEditorTheme ?? 'dark-graphite',
      },
      updatedAt: prof?.updatedAt ? prof.updatedAt.toISOString() : null,
    },
    enrolledPaths: enrollRows.map((e) => {
      const p = pathMap.get(e.pathSlug);
      return {
        slug: e.pathSlug,
        title: p?.title ?? e.pathSlug,
        status: e.status,
        enrolledAt: e.enrolledAt.toISOString(),
        completionPercent: p?.completionPercent ?? 0,
      };
    }),
    projectHistory: projects.map((p) => ({
      id: p.id,
      title: p.title,
      updatedAt: p.updatedAt.toISOString(),
      lastSimSummary: p.lastSimSummary,
    })),
    assessmentHistory: attempts.map((a) => ({
      id: a.id,
      assessmentSlug: a.assessmentSlug,
      assessmentTitle: assessMap.get(a.assessmentSlug)?.title ?? a.assessmentSlug,
      assessmentType: assessMap.get(a.assessmentSlug)?.assessmentType,
      attemptNumber: a.attemptNumber,
      evaluationSource: a.evaluationSource as LmsAssessmentAttemptRecord['evaluationSource'],
      status: a.status as LmsAssessmentAttemptRecord['status'],
      scorePercent: a.scorePercent,
      earnedPoints: a.earnedPoints,
      totalPoints: a.totalPoints,
      feedback: safeJson<LmsAssessmentFeedbackItem[]>(a.feedbackJson, []),
      executionLog: a.executionLog,
      createdAt: a.createdAt.toISOString(),
    })),
  };
}

export async function updateStudentProfile(
  userId: number,
  input: {
    displayName?: string;
    bio?: string;
    institution?: string;
    focusTrack?: string;
    preferences?: {
      dailyGoalMinutes?: number;
      showFormulaHints?: boolean;
      preferredEditorTheme?: 'dark-graphite' | 'high-contrast';
    };
  },
) {
  if (input.displayName && input.displayName.trim().length > 0) {
    await db
      .update(users)
      .set({ displayName: input.displayName.trim().slice(0, 80) })
      .where(eq(users.id, userId));
  }

  const existing = await db
    .select()
    .from(studentProfiles)
    .where(eq(studentProfiles.userId, userId))
    .limit(1);

  const mergedPrefs = {
    dailyGoalMinutes: Math.min(240, Math.max(10, Number(input.preferences?.dailyGoalMinutes ?? 45))),
    showFormulaHints: Boolean(input.preferences?.showFormulaHints ?? true),
    preferredEditorTheme:
      input.preferences?.preferredEditorTheme === 'high-contrast'
        ? 'high-contrast'
        : 'dark-graphite',
  };

  if (existing[0]) {
    await db
      .update(studentProfiles)
      .set({
        bio: (input.bio ?? existing[0].bio).slice(0, 500),
        institution: (input.institution ?? existing[0].institution).slice(0, 120),
        focusTrack: (input.focusTrack ?? existing[0].focusTrack).slice(0, 80),
        preferencesJson: JSON.stringify(mergedPrefs),
        updatedAt: new Date(),
      })
      .where(eq(studentProfiles.userId, userId));
  } else {
    await db.insert(studentProfiles).values({
      userId,
      bio: (input.bio ?? '').slice(0, 500),
      institution: (input.institution ?? '').slice(0, 120),
      focusTrack: (input.focusTrack ?? 'RTL Design & Verification').slice(0, 80),
      preferencesJson: JSON.stringify(mergedPrefs),
    });
  }

  return getStudentProfile(userId);
}

// ============================================================================
// Admin & Instructor Operations (Strictly RBAC-protected at route layer)
// ============================================================================

export async function getAdminOverview(): Promise<AdminOverviewPayload> {
  await ensureLmsSeeded();

  const [
    allUsers,
    allPaths,
    allLessons,
    allTemplates,
    allAssessments,
    allSubmissions,
    allProjects,
    allCompletedLessons,
    allPassedAttempts,
    allAwards,
  ] = await Promise.all([
    db.select().from(users).orderBy(desc(users.createdAt)).limit(100),
    db.select().from(learningPaths).orderBy(asc(learningPaths.orderIndex)),
    db.select().from(learningLessons).orderBy(asc(learningLessons.pathSlug), asc(learningLessons.orderIndex)),
    db.select().from(projectTemplates).orderBy(asc(projectTemplates.id)),
    db.select().from(assessments).orderBy(asc(assessments.id)),
    db.select().from(projectSubmissions).orderBy(desc(projectSubmissions.submittedAt)).limit(50),
    db.select({ id: rtlProjects.id, userId: rtlProjects.userId, title: rtlProjects.title }).from(rtlProjects),
    db
      .select({ userId: lessonProgress.userId })
      .from(lessonProgress)
      .where(eq(lessonProgress.completed, true)),
    db
      .select({ userId: assessmentAttempts.userId, slug: assessmentAttempts.assessmentSlug })
      .from(assessmentAttempts)
      .where(eq(assessmentAttempts.status, 'passed')),
    db.select({ userId: studentAchievements.userId }).from(studentAchievements),
  ]);

  const userMap = new Map(allUsers.map((u) => [u.id, u]));
  const projectMap = new Map(allProjects.map((p) => [p.id, p]));

  const lessonCountByPath = new Map<string, number>();
  for (const l of allLessons) {
    lessonCountByPath.set(l.pathSlug, (lessonCountByPath.get(l.pathSlug) ?? 0) + 1);
  }

  const completedLessonsByUser = new Map<number, number>();
  for (const r of allCompletedLessons) {
    completedLessonsByUser.set(r.userId, (completedLessonsByUser.get(r.userId) ?? 0) + 1);
  }

  const passedAssessByUser = new Map<number, Set<string>>();
  for (const a of allPassedAttempts) {
    const s = passedAssessByUser.get(a.userId) ?? new Set<string>();
    s.add(a.slug);
    passedAssessByUser.set(a.userId, s);
  }

  const projectsByUser = new Map<number, number>();
  for (const p of allProjects) {
    projectsByUser.set(p.userId, (projectsByUser.get(p.userId) ?? 0) + 1);
  }

  const approvedByUser = new Map<number, number>();
  for (const s of allSubmissions) {
    if (s.status === 'approved' || s.autoTestPassed) {
      approvedByUser.set(s.userId, (approvedByUser.get(s.userId) ?? 0) + 1);
    }
  }

  const awardsByUser = new Map<number, number>();
  for (const aw of allAwards) {
    awardsByUser.set(aw.userId, (awardsByUser.get(aw.userId) ?? 0) + 1);
  }

  const pendingSubmissions = allSubmissions.filter((s) => s.status === 'submitted').length;

  return {
    counts: {
      students: allUsers.length,
      paths: allPaths.length,
      lessons: allLessons.length,
      templates: allTemplates.length,
      assessments: allAssessments.length,
      pendingSubmissions,
    },
    paths: allPaths.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      description: p.description,
      estimatedMinutes: p.estimatedMinutes,
      orderIndex: p.orderIndex,
      status: p.status as LmsPublishStatus,
      lessonCount: lessonCountByPath.get(p.slug) ?? 0,
    })),
    lessons: allLessons.map((l) => ({
      id: l.id,
      lessonKey: l.lessonKey,
      pathSlug: l.pathSlug,
      orderIndex: l.orderIndex,
      title: l.title,
      estimatedMinutes: l.estimatedMinutes,
      status: l.status as LmsPublishStatus,
      relatedToolRoute: l.relatedToolRoute,
    })),
    templates: allTemplates.map((t) => ({
      id: t.id,
      slug: t.slug,
      title: t.title,
      difficulty: t.difficulty as LmsProjectDifficulty,
      category: t.category,
      status: t.status as LmsPublishStatus,
      spec: safeJson<ProjectTemplateSpec>(t.specJson, {
        objective: '',
        problemStatement: '',
        blockDiagramInputs: [],
        blockDiagramOutputs: [],
        blockDiagramSubblocks: [],
        requirements: [],
        expectedIoBehavior: [],
        testbenchRequirements: [],
        expectedSimulationBehavior: [],
        implementationSteps: [],
        evaluationCriteria: [],
        recommendedToolRoutes: [],
      }),
      starterVerilog: t.starterVerilog,
      starterTestbench: t.starterTestbench,
    })),
    assessments: allAssessments.map((a) => ({
      id: a.id,
      slug: a.slug,
      title: a.title,
      assessmentType: a.assessmentType as LmsAssessmentType,
      pathSlug: a.pathSlug,
      difficulty: a.difficulty as LmsProjectDifficulty,
      passingPercent: a.passingPercent,
      maxAttempts: a.maxAttempts,
      status: a.status as LmsPublishStatus,
    })),
    submissions: allSubmissions.map((s) => {
      const stu = userMap.get(s.userId);
      const proj = projectMap.get(s.projectId);
      return {
        id: s.id,
        projectId: s.projectId,
        versionId: s.versionId,
        userId: s.userId,
        studentName: stu?.displayName ?? 'Student',
        studentEmail: stu?.email ?? '',
        projectTitle: proj?.title ?? `Project #${s.projectId}`,
        templateSlug: s.templateSlug,
        status: s.status as LmsSubmissionStatus,
        autoTestPassed: s.autoTestPassed,
        autoTestSummary: s.autoTestSummary,
        instructorScore: s.instructorScore,
        instructorFeedback: s.instructorFeedback,
        submittedAt: s.submittedAt.toISOString(),
        reviewedAt: s.reviewedAt ? s.reviewedAt.toISOString() : null,
      };
    }),
    studentSummaries: allUsers.map((u) => ({
      userId: u.id,
      displayName: u.displayName,
      email: u.email,
      role: u.role,
      completedLessons: completedLessonsByUser.get(u.id) ?? 0,
      passedAssessments: passedAssessByUser.get(u.id)?.size ?? 0,
      projectsCreated: projectsByUser.get(u.id) ?? 0,
      approvedProjects: approvedByUser.get(u.id) ?? 0,
      achievementsEarned: awardsByUser.get(u.id) ?? 0,
    })),
  };
}

export async function adminUpsertPath(
  adminUserId: number,
  input: {
    slug: string;
    title: string;
    description: string;
    estimatedMinutes?: number;
    status?: LmsPublishStatus;
  },
) {
  const safeSlug = input.slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-');
  const status: LmsPublishStatus = input.status === 'Draft' ? 'Draft' : 'Published';
  const result = await db
    .insert(learningPaths)
    .values({
      slug: safeSlug,
      title: input.title.trim(),
      description: input.description.trim(),
      estimatedMinutes: Math.max(15, Number(input.estimatedMinutes ?? 180)),
      orderIndex: 99,
      status,
      createdByUserId: adminUserId,
    })
    .onConflictDoUpdate({
      target: learningPaths.slug,
      set: {
        title: input.title.trim(),
        description: input.description.trim(),
        estimatedMinutes: Math.max(15, Number(input.estimatedMinutes ?? 180)),
        status,
        updatedAt: new Date(),
      },
    })
    .returning();
  return result[0];
}

export async function adminUpdatePathStatus(slug: string, status: LmsPublishStatus) {
  const safeStatus: LmsPublishStatus = status === 'Draft' ? 'Draft' : 'Published';
  const updated = await db
    .update(learningPaths)
    .set({ status: safeStatus, updatedAt: new Date() })
    .where(eq(learningPaths.slug, slug))
    .returning();
  return updated[0] ?? null;
}

export async function adminUpsertLesson(input: {
  lessonKey: string;
  pathSlug: string;
  title: string;
  estimatedMinutes?: number;
  status?: LmsPublishStatus;
  relatedToolRoute?: string;
  introduction?: string;
  technicalDefinition?: string;
}) {
  const safeKey = input.lessonKey
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-');
  const status: LmsPublishStatus = input.status === 'Draft' ? 'Draft' : 'Published';

  const existing = await db
    .select()
    .from(learningLessons)
    .where(eq(learningLessons.lessonKey, safeKey))
    .limit(1);

  if (existing[0]) {
    const prevContent = safeJson<LessonContentSpec>(existing[0].contentJson, {
      introduction: '',
      technicalDefinition: '',
      explanationWithExamples: [],
      diagramKey: 'verilog-rtl',
      diagramCaption: input.title,
      vlsiApplications: [],
      importantFormulas: [],
      advantages: [],
      limitations: [],
      practicalDemo: { title: input.title, steps: [] },
      relatedLab: {
        title: 'HDL Studio',
        route: input.relatedToolRoute || '/hdl-studio',
        availability: 'Active',
        note: '',
      },
      knowledgeChecks: [],
    });

    const merged: LessonContentSpec = {
      ...prevContent,
      introduction: input.introduction?.trim() || prevContent.introduction,
      technicalDefinition: input.technicalDefinition?.trim() || prevContent.technicalDefinition,
    };

    const updated = await db
      .update(learningLessons)
      .set({
        title: input.title.trim(),
        pathSlug: input.pathSlug.trim(),
        estimatedMinutes: Math.max(5, Number(input.estimatedMinutes ?? existing[0].estimatedMinutes)),
        status,
        relatedToolRoute: input.relatedToolRoute?.trim() || existing[0].relatedToolRoute,
        contentJson: JSON.stringify(merged),
        updatedAt: new Date(),
      })
      .where(eq(learningLessons.lessonKey, safeKey))
      .returning();
    return updated[0];
  }

  const content: LessonContentSpec = {
    introduction: input.introduction?.trim() || `${input.title} module overview.`,
    technicalDefinition:
      input.technicalDefinition?.trim() ||
      `Technical engineering definition and principles for ${input.title}.`,
    explanationWithExamples: [
      {
        heading: 'Core Architecture & Example',
        detail: `Worked walkthrough for ${input.title}.`,
      },
    ],
    diagramKey: 'verilog-rtl',
    diagramCaption: `${input.title} — conceptual hardware diagram`,
    vlsiApplications: ['ASIC and FPGA digital design flows'],
    importantFormulas: [],
    advantages: ['Structured reusable VLSI methodology'],
    limitations: ['Requires verification under target silicon constraints'],
    practicalDemo: {
      title: `Hands-on Lab: ${input.title}`,
      steps: ['Open the linked VLSI Studio workspace and inspect design behavior.'],
    },
    relatedLab: {
      title: 'VLSI Studio Workspace',
      route: input.relatedToolRoute?.trim() || '/hdl-studio',
      availability: 'Active',
      note: 'Practice directly inside VLSI Studio.',
    },
    knowledgeChecks: [],
  };

  const inserted = await db
    .insert(learningLessons)
    .values({
      lessonKey: safeKey,
      pathSlug: input.pathSlug.trim(),
      orderIndex: 50,
      title: input.title.trim(),
      estimatedMinutes: Math.max(5, Number(input.estimatedMinutes ?? 25)),
      status,
      relatedToolRoute: input.relatedToolRoute?.trim() || '/hdl-studio',
      contentJson: JSON.stringify(content),
    })
    .returning();
  return inserted[0];
}

export async function adminCreateProjectTemplate(input: {
  slug: string;
  title: string;
  difficulty: LmsProjectDifficulty;
  category: string;
  status?: LmsPublishStatus;
  objective: string;
  problemStatement: string;
  starterVerilog: string;
  starterTestbench: string;
}) {
  const safeSlug = input.slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-');
  const spec: ProjectTemplateSpec = {
    objective: input.objective.trim(),
    problemStatement: input.problemStatement.trim(),
    blockDiagramInputs: ['clk', 'rst', 'din'],
    blockDiagramOutputs: ['dout'],
    blockDiagramSubblocks: ['Control Logic', 'Datapath Core'],
    requirements: ['Synthesizable Verilog-2001/SystemVerilog', 'Self-checking testbench'],
    expectedIoBehavior: [],
    testbenchRequirements: ['Emit PASS/FAIL verification tokens and dump VCD'],
    expectedSimulationBehavior: ['Zero X-propagation after reset'],
    implementationSteps: ['Implement RTL', 'Simulate in Stage 6.3 engine', 'Save version & submit'],
    evaluationCriteria: ['Clean compile', 'Functional test pass'],
    recommendedToolRoutes: [{ label: 'HDL Studio', route: '/hdl-studio' }],
  };

  const result = await db
    .insert(projectTemplates)
    .values({
      slug: safeSlug,
      title: input.title.trim(),
      difficulty: input.difficulty,
      category: input.category.trim() || 'RTL Design',
      status: input.status === 'Draft' ? 'Draft' : 'Published',
      specJson: JSON.stringify(spec),
      starterVerilog: input.starterVerilog,
      starterTestbench: input.starterTestbench,
    })
    .onConflictDoUpdate({
      target: projectTemplates.slug,
      set: {
        title: input.title.trim(),
        difficulty: input.difficulty,
        category: input.category.trim() || 'RTL Design',
        status: input.status === 'Draft' ? 'Draft' : 'Published',
        specJson: JSON.stringify(spec),
        starterVerilog: input.starterVerilog,
        starterTestbench: input.starterTestbench,
        updatedAt: new Date(),
      },
    })
    .returning();
  return result[0];
}

export async function adminCreateAssessment(input: {
  slug: string;
  title: string;
  assessmentType: LmsAssessmentType;
  pathSlug: string;
  difficulty: LmsProjectDifficulty;
  passingPercent: number;
  maxAttempts: number;
  status?: LmsPublishStatus;
  questionPrompt?: string;
  questionOptions?: string[];
  correctIndex?: number;
}) {
  const safeSlug = input.slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-');
  const inserted = await db
    .insert(assessments)
    .values({
      slug: safeSlug,
      title: input.title.trim(),
      assessmentType: input.assessmentType,
      pathSlug: input.pathSlug.trim(),
      difficulty: input.difficulty,
      passingPercent: Math.min(100, Math.max(10, Number(input.passingPercent || 70))),
      maxAttempts: Math.min(20, Math.max(1, Number(input.maxAttempts || 3))),
      showAnswersAfterSubmit: true,
      randomizeQuestions: false,
      status: input.status === 'Draft' ? 'Draft' : 'Published',
      configJson: '{}',
    })
    .onConflictDoUpdate({
      target: assessments.slug,
      set: {
        title: input.title.trim(),
        passingPercent: Math.min(100, Math.max(10, Number(input.passingPercent || 70))),
        maxAttempts: Math.min(20, Math.max(1, Number(input.maxAttempts || 3))),
        status: input.status === 'Draft' ? 'Draft' : 'Published',
        updatedAt: new Date(),
      },
    })
    .returning();

  if (input.questionPrompt && input.questionPrompt.trim().length > 0) {
    await db.insert(assessmentQuestions).values({
      assessmentSlug: safeSlug,
      questionType: 'mcq',
      prompt: input.questionPrompt.trim(),
      optionsJson: JSON.stringify(
        input.questionOptions && input.questionOptions.length >= 2
          ? input.questionOptions
          : ['Option A', 'Option B'],
      ),
      correctAnswerJson: JSON.stringify({ selectedIndex: Number(input.correctIndex ?? 0) }),
      points: 100,
      explanation: 'Instructor-configured grading rubric.',
      topicTag: input.pathSlug,
      orderIndex: 1,
    });
  }

  return inserted[0];
}

export async function adminReviewProjectSubmission(
  reviewerUserId: number,
  submissionId: number,
  input: {
    status: LmsSubmissionStatus;
    instructorScore: number;
    instructorFeedback: string;
  },
) {
  const allowed: LmsSubmissionStatus[] = ['submitted', 'reviewed', 'needs_revision', 'approved'];
  const safeStatus: LmsSubmissionStatus = allowed.includes(input.status) ? input.status : 'reviewed';
  const safeScore = Math.min(100, Math.max(0, Math.round(Number(input.instructorScore))));

  const updated = await db
    .update(projectSubmissions)
    .set({
      status: safeStatus,
      instructorScore: safeScore,
      instructorFeedback: input.instructorFeedback.trim().slice(0, 2000),
      reviewedByUserId: reviewerUserId,
      reviewedAt: new Date(),
    })
    .where(eq(projectSubmissions.id, submissionId))
    .returning();

  const row = updated[0];
  if (!row) return null;

  await recordStudentActivity(
    row.userId,
    'project_reviewed',
    'project',
    String(row.projectId),
    `Instructor reviewed submission (${safeStatus}, score ${safeScore}%)`,
    safeStatus === 'approved' ? 'completed' : 'attempted',
  );
  await evaluateAndAwardAchievements(row.userId);
  return row;
}

export async function listStudentProjectsForLms(userId: number) {
  const projects = await db
    .select()
    .from(rtlProjects)
    .where(eq(rtlProjects.userId, userId))
    .orderBy(desc(rtlProjects.updatedAt));
  if (projects.length === 0) return [];

  const ids = projects.map((p) => p.id);
  const versions = await db
    .select({ projectId: projectVersions.projectId })
    .from(projectVersions)
    .where(inArray(projectVersions.projectId, ids));
  const counts = new Map<number, number>();
  for (const v of versions) counts.set(v.projectId, (counts.get(v.projectId) ?? 0) + 1);

  return projects.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description,
    lastSimSummary: p.lastSimSummary,
    updatedAt: p.updatedAt.toISOString(),
    versionCount: counts.get(p.id) ?? 1,
  }));
}
