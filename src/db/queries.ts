import { and, desc, eq, sql } from 'drizzle-orm';
import { db, withDbRetry } from './index.ts';
import {
  aiSessions,
  challengeSubmissions,
  cmsLessonRevisions,
  cmsLessons,
  communityDiscussions,
  discussionReplies,
  engineeringJobs,
  instructorAssignments,
  lessonBookmarks,
  lessonProgress,
  portfolioReports,
  quizAttempts,
  rtlProjects,
  skillMastery,
  userNotes,
  users,
} from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    return await withDbRetry(async () => {
      const safeName =
        displayName && displayName.trim().length > 0
          ? displayName.trim()
          : email.split('@')[0] || 'Engineer';
      const result = await db
        .insert(users)
        .values({ uid, email, displayName: safeName })
        .onConflictDoUpdate({
          target: users.uid,
          set: { email },
        })
        .returning();
      return result[0];
    });
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function updateUserRole(uid: string, role: string) {
  try {
    return await withDbRetry(async () => {
      const allowed = ['student', 'instructor', 'professional'];
      const normalized = allowed.includes(role) ? role : 'student';
      const result = await db
        .update(users)
        .set({ role: normalized })
        .where(eq(users.uid, uid))
        .returning();
      return result[0] ?? null;
    });
  } catch (error) {
    console.error('Database updateUserRole failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listProjectsForUser(uid: string) {
  try {
    return await withDbRetry(async () =>
      db
        .select({
          id: rtlProjects.id,
          title: rtlProjects.title,
          description: rtlProjects.description,
          verilogCode: rtlProjects.verilogCode,
          testbenchCode: rtlProjects.testbenchCode,
          lastSimSummary: rtlProjects.lastSimSummary,
          updatedAt: rtlProjects.updatedAt,
          createdAt: rtlProjects.createdAt,
        })
        .from(rtlProjects)
        .innerJoin(users, eq(rtlProjects.userId, users.id))
        .where(eq(users.uid, uid))
        .orderBy(desc(rtlProjects.updatedAt)),
    );
  } catch (error) {
    console.error('Database listProjectsForUser failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function saveProjectForUser(
  userId: number,
  payload: {
    id?: number;
    title: string;
    description?: string;
    verilogCode: string;
    testbenchCode?: string;
    lastSimSummary?: string;
  },
) {
  try {
    return await withDbRetry(async () => {
      if (payload.id) {
        const updated = await db
          .update(rtlProjects)
          .set({
            title: payload.title,
            description: payload.description ?? '',
            verilogCode: payload.verilogCode,
            testbenchCode: payload.testbenchCode ?? '',
            lastSimSummary: payload.lastSimSummary ?? '',
            updatedAt: new Date(),
          })
          .where(and(eq(rtlProjects.id, payload.id), eq(rtlProjects.userId, userId)))
          .returning();
        if (updated[0]) return updated[0];
      }

      const inserted = await db
        .insert(rtlProjects)
        .values({
          userId,
          title: payload.title,
          description: payload.description ?? '',
          verilogCode: payload.verilogCode,
          testbenchCode: payload.testbenchCode ?? '',
          lastSimSummary: payload.lastSimSummary ?? '',
        })
        .returning();
      return inserted[0];
    });
  } catch (error) {
    console.error('Database saveProjectForUser failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function deleteProjectForUser(userId: number, projectId: number) {
  try {
    return await withDbRetry(async () => {
      const deleted = await db
        .delete(rtlProjects)
        .where(and(eq(rtlProjects.id, projectId), eq(rtlProjects.userId, userId)))
        .returning();
      return deleted[0] ?? null;
    });
  } catch (error) {
    console.error('Database deleteProjectForUser failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function recordChallengeSubmission(
  userId: number,
  payload: {
    challengeId: string;
    verilogCode: string;
    passed: boolean;
    passedCases: number;
    totalCases: number;
    compileErrors: string;
  },
) {
  try {
    return await withDbRetry(async () => {
      const previouslyPassed = await db
        .select({ id: challengeSubmissions.id })
        .from(challengeSubmissions)
        .where(
          and(
            eq(challengeSubmissions.userId, userId),
            eq(challengeSubmissions.challengeId, payload.challengeId),
            eq(challengeSubmissions.passed, true),
          ),
        )
        .limit(1);

      const inserted = await db
        .insert(challengeSubmissions)
        .values({
          userId,
          challengeId: payload.challengeId,
          verilogCode: payload.verilogCode,
          passed: payload.passed,
          passedCases: payload.passedCases,
          totalCases: payload.totalCases,
          compileErrors: payload.compileErrors,
        })
        .returning();

      let xpAwarded = 0;
      if (payload.passed && previouslyPassed.length === 0) {
        xpAwarded = 100;
        await db
          .update(users)
          .set({ xp: sql`${users.xp} + 100` })
          .where(eq(users.id, userId));
      }

      return { submission: inserted[0], xpAwarded };
    });
  } catch (error) {
    console.error('Database recordChallengeSubmission failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getUserProgressSummary(uid: string) {
  try {
    return await withDbRetry(async () => {
      const userRows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
      const user = userRows[0];
      if (!user) return null;

      const submissions = await db
        .select()
        .from(challengeSubmissions)
        .where(eq(challengeSubmissions.userId, user.id))
        .orderBy(desc(challengeSubmissions.createdAt))
        .limit(50);

      const lessons = await db
        .select()
        .from(lessonProgress)
        .where(eq(lessonProgress.userId, user.id));

      const projects = await db
        .select()
        .from(rtlProjects)
        .where(eq(rtlProjects.userId, user.id))
        .orderBy(desc(rtlProjects.updatedAt))
        .limit(20);

      const sessions = await db
        .select()
        .from(aiSessions)
        .where(eq(aiSessions.userId, user.id))
        .orderBy(desc(aiSessions.createdAt))
        .limit(15);

      return { user, submissions, lessons, projects, sessions };
    });
  } catch (error) {
    console.error('Database getUserProgressSummary failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function upsertLessonProgress(
  userId: number,
  lessonId: string,
  completed: boolean,
  quizScore: number,
) {
  try {
    return await withDbRetry(async () => {
      const existing = await db
        .select()
        .from(lessonProgress)
        .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)))
        .limit(1);

      if (existing[0]) {
        const wasCompleted = existing[0].completed;
        const updated = await db
          .update(lessonProgress)
          .set({
            completed: completed || wasCompleted,
            quizScore: Math.max(existing[0].quizScore, quizScore),
            updatedAt: new Date(),
          })
          .where(eq(lessonProgress.id, existing[0].id))
          .returning();

        if (completed && !wasCompleted) {
          await db
            .update(users)
            .set({ xp: sql`${users.xp} + 50` })
            .where(eq(users.id, userId));
        }
        return updated[0];
      }

      const inserted = await db
        .insert(lessonProgress)
        .values({ userId, lessonId, completed, quizScore })
        .returning();

      if (completed) {
        await db
          .update(users)
          .set({ xp: sql`${users.xp} + 50` })
          .where(eq(users.id, userId));
      }
      return inserted[0];
    });
  } catch (error) {
    console.error('Database upsertLessonProgress failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function saveAiSession(
  userId: number,
  mode: string,
  prompt: string,
  response: string,
  contextModule: string,
) {
  try {
    return await withDbRetry(async () => {
      const inserted = await db
        .insert(aiSessions)
        .values({ userId, mode, prompt, response, contextModule })
        .returning();
      return inserted[0];
    });
  } catch (error) {
    console.error('Database saveAiSession failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listLeaderboard() {
  try {
    return await withDbRetry(async () =>
      db
        .select({
          id: users.id,
          displayName: users.displayName,
          role: users.role,
          xp: users.xp,
          createdAt: users.createdAt,
        })
        .from(users)
        .orderBy(desc(users.xp))
        .limit(20),
    );
  } catch (error) {
    console.error('Database listLeaderboard failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listInstructorAssignments() {
  try {
    return await withDbRetry(async () =>
      db
        .select({
          id: instructorAssignments.id,
          title: instructorAssignments.title,
          description: instructorAssignments.description,
          difficulty: instructorAssignments.difficulty,
          starterCode: instructorAssignments.starterCode,
          dueDate: instructorAssignments.dueDate,
          createdAt: instructorAssignments.createdAt,
          instructorName: users.displayName,
        })
        .from(instructorAssignments)
        .innerJoin(users, eq(instructorAssignments.instructorId, users.id))
        .orderBy(desc(instructorAssignments.createdAt))
        .limit(30),
    );
  } catch (error) {
    console.error('Database listInstructorAssignments failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function createInstructorAssignment(
  instructorId: number,
  payload: {
    title: string;
    description: string;
    difficulty: string;
    starterCode: string;
    dueDate: string;
  },
) {
  try {
    return await withDbRetry(async () => {
      const inserted = await db
        .insert(instructorAssignments)
        .values({
          instructorId,
          title: payload.title,
          description: payload.description,
          difficulty: payload.difficulty || 'Intermediate',
          starterCode: payload.starterCode,
          dueDate: payload.dueDate || '',
        })
        .returning();
      return inserted[0];
    });
  } catch (error) {
    console.error('Database createInstructorAssignment failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function recordEngineeringJob(payload: {
  userId?: number | null;
  toolEngine: string;
  moduleName: string;
  status: string;
  durationMs: number;
  summary: string;
}) {
  try {
    return await withDbRetry(async () => {
      const inserted = await db
        .insert(engineeringJobs)
        .values({
          userId: payload.userId ?? null,
          toolEngine: payload.toolEngine,
          moduleName: payload.moduleName,
          status: payload.status,
          durationMs: payload.durationMs,
          summary: payload.summary,
        })
        .returning();
      return inserted[0];
    });
  } catch (error) {
    console.error('Database recordEngineeringJob failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listRecentJobs(userId?: number) {
  try {
    return await withDbRetry(async () => {
      if (userId) {
        return await db
          .select()
          .from(engineeringJobs)
          .where(eq(engineeringJobs.userId, userId))
          .orderBy(desc(engineeringJobs.createdAt))
          .limit(20);
      }
      return await db
        .select()
        .from(engineeringJobs)
        .orderBy(desc(engineeringJobs.createdAt))
        .limit(15);
    });
  } catch (error) {
    console.error('Database listRecentJobs failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listPortfolioReportsForUser(uid: string) {
  try {
    return await withDbRetry(async () =>
      db
        .select({
          id: portfolioReports.id,
          title: portfolioReports.title,
          moduleName: portfolioReports.moduleName,
          verilogCode: portfolioReports.verilogCode,
          verificationSummary: portfolioReports.verificationSummary,
          synthesisSummary: portfolioReports.synthesisSummary,
          timingPowerNotes: portfolioReports.timingPowerNotes,
          documentation: portfolioReports.documentation,
          createdAt: portfolioReports.createdAt,
        })
        .from(portfolioReports)
        .innerJoin(users, eq(portfolioReports.userId, users.id))
        .where(eq(users.uid, uid))
        .orderBy(desc(portfolioReports.createdAt))
        .limit(30),
    );
  } catch (error) {
    console.error('Database listPortfolioReportsForUser failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function createPortfolioReport(
  userId: number,
  payload: {
    title: string;
    moduleName: string;
    verilogCode: string;
    verificationSummary: string;
    synthesisSummary: string;
    timingPowerNotes: string;
    documentation: string;
  },
) {
  try {
    return await withDbRetry(async () => {
      const inserted = await db
        .insert(portfolioReports)
        .values({
          userId,
          title: payload.title,
          moduleName: payload.moduleName,
          verilogCode: payload.verilogCode,
          verificationSummary: payload.verificationSummary,
          synthesisSummary: payload.synthesisSummary,
          timingPowerNotes: payload.timingPowerNotes,
          documentation: payload.documentation,
        })
        .returning();
      return inserted[0];
    });
  } catch (error) {
    console.error('Database createPortfolioReport failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function deletePortfolioReportForUser(userId: number, reportId: number) {
  try {
    return await withDbRetry(async () => {
      const deleted = await db
        .delete(portfolioReports)
        .where(and(eq(portfolioReports.id, reportId), eq(portfolioReports.userId, userId)))
        .returning();
      return deleted[0] ?? null;
    });
  } catch (error) {
    console.error('Database deletePortfolioReportForUser failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listNotesForUser(uid: string) {
  try {
    return await withDbRetry(async () =>
      db
        .select({
          id: userNotes.id,
          title: userNotes.title,
          category: userNotes.category,
          refId: userNotes.refId,
          content: userNotes.content,
          formula: userNotes.formula,
          codeSnippet: userNotes.codeSnippet,
          bookmarked: userNotes.bookmarked,
          needsReview: userNotes.needsReview,
          updatedAt: userNotes.updatedAt,
          createdAt: userNotes.createdAt,
        })
        .from(userNotes)
        .innerJoin(users, eq(userNotes.userId, users.id))
        .where(eq(users.uid, uid))
        .orderBy(desc(userNotes.updatedAt))
        .limit(100),
    );
  } catch (error) {
    console.error('Database listNotesForUser failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function saveNoteForUser(
  userId: number,
  payload: {
    id?: number;
    title: string;
    category: string;
    refId?: string;
    content: string;
    formula?: string;
    codeSnippet?: string;
    bookmarked?: boolean;
    needsReview?: boolean;
  },
) {
  try {
    return await withDbRetry(async () => {
      if (payload.id) {
        const updated = await db
          .update(userNotes)
          .set({
            title: payload.title,
            category: payload.category || 'Lesson Note',
            refId: payload.refId ?? '',
            content: payload.content,
            formula: payload.formula ?? '',
            codeSnippet: payload.codeSnippet ?? '',
            bookmarked: Boolean(payload.bookmarked),
            needsReview: Boolean(payload.needsReview),
            updatedAt: new Date(),
          })
          .where(and(eq(userNotes.id, payload.id), eq(userNotes.userId, userId)))
          .returning();
        if (updated[0]) return updated[0];
      }

      const inserted = await db
        .insert(userNotes)
        .values({
          userId,
          title: payload.title,
          category: payload.category || 'Lesson Note',
          refId: payload.refId ?? '',
          content: payload.content,
          formula: payload.formula ?? '',
          codeSnippet: payload.codeSnippet ?? '',
          bookmarked: Boolean(payload.bookmarked),
          needsReview: Boolean(payload.needsReview),
        })
        .returning();
      return inserted[0];
    });
  } catch (error) {
    console.error('Database saveNoteForUser failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function deleteNoteForUser(userId: number, noteId: number) {
  try {
    return await withDbRetry(async () => {
      const deleted = await db
        .delete(userNotes)
        .where(and(eq(userNotes.id, noteId), eq(userNotes.userId, userId)))
        .returning();
      return deleted[0] ?? null;
    });
  } catch (error) {
    console.error('Database deleteNoteForUser failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getOrCreateSkillMastery(userId: number) {
  try {
    return await withDbRetry(async () => {
      const existing = await db
        .select()
        .from(skillMastery)
        .where(eq(skillMastery.userId, userId))
        .limit(1);
      if (existing[0]) return existing[0];
      const inserted = await db
        .insert(skillMastery)
        .values({ userId })
        .returning();
      return inserted[0];
    });
  } catch (error) {
    console.error('Database getOrCreateSkillMastery failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function bumpSkillMastery(
  userId: number,
  deltas: Partial<{
    conceptual: number;
    mathematical: number;
    visual: number;
    practical: number;
    coding: number;
    debugging: number;
    engineeringJudgment: number;
  }>,
) {
  try {
    return await withDbRetry(async () => {
      const curr = await getOrCreateSkillMastery(userId);
      const clamp = (val: number) => Math.max(0, Math.min(100, Math.round(val)));
      const updated = await db
        .update(skillMastery)
        .set({
          conceptual: clamp(curr.conceptual + (deltas.conceptual ?? 0)),
          mathematical: clamp(curr.mathematical + (deltas.mathematical ?? 0)),
          visual: clamp(curr.visual + (deltas.visual ?? 0)),
          practical: clamp(curr.practical + (deltas.practical ?? 0)),
          coding: clamp(curr.coding + (deltas.coding ?? 0)),
          debugging: clamp(curr.debugging + (deltas.debugging ?? 0)),
          engineeringJudgment: clamp(curr.engineeringJudgment + (deltas.engineeringJudgment ?? 0)),
          updatedAt: new Date(),
        })
        .where(eq(skillMastery.userId, userId))
        .returning();
      return updated[0];
    });
  } catch (error) {
    console.error('Database bumpSkillMastery failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function updateUserDisplayName(uid: string, displayName: string) {
  try {
    return await withDbRetry(async () => {
      const updated = await db
        .update(users)
        .set({ displayName: displayName.trim().slice(0, 80) })
        .where(eq(users.uid, uid))
        .returning();
      return updated[0] ?? null;
    });
  } catch (error) {
    console.error('Database updateUserDisplayName failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listDiscussionsWithReplies() {
  try {
    return await withDbRetry(async () => {
      const threads = await db
        .select({
          id: communityDiscussions.id,
          title: communityDiscussions.title,
          category: communityDiscussions.category,
          body: communityDiscussions.body,
          codeSnippet: communityDiscussions.codeSnippet,
          upvotes: communityDiscussions.upvotes,
          createdAt: communityDiscussions.createdAt,
          authorName: users.displayName,
          authorRole: users.role,
        })
        .from(communityDiscussions)
        .innerJoin(users, eq(communityDiscussions.userId, users.id))
        .orderBy(desc(communityDiscussions.createdAt))
        .limit(40);

      const replies = await db
        .select({
          id: discussionReplies.id,
          discussionId: discussionReplies.discussionId,
          body: discussionReplies.body,
          createdAt: discussionReplies.createdAt,
          authorName: users.displayName,
          authorRole: users.role,
        })
        .from(discussionReplies)
        .innerJoin(users, eq(discussionReplies.userId, users.id))
        .orderBy(discussionReplies.createdAt)
        .limit(200);

      const repliesByThread = new Map<number, typeof replies>();
      for (const r of replies) {
        const list = repliesByThread.get(r.discussionId) ?? [];
        list.push(r);
        repliesByThread.set(r.discussionId, list);
      }

      return threads.map((t) => ({
        ...t,
        replies: repliesByThread.get(t.id) ?? [],
      }));
    });
  } catch (error) {
    console.error('Database listDiscussionsWithReplies failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function createDiscussionThread(
  userId: number,
  payload: { title: string; category: string; body: string; codeSnippet?: string },
) {
  try {
    return await withDbRetry(async () => {
      const inserted = await db
        .insert(communityDiscussions)
        .values({
          userId,
          title: payload.title.trim().slice(0, 180),
          category: payload.category || 'RTL & Verilog',
          body: payload.body.trim().slice(0, 4000),
          codeSnippet: (payload.codeSnippet ?? '').slice(0, 8000),
        })
        .returning();
      return inserted[0];
    });
  } catch (error) {
    console.error('Database createDiscussionThread failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function addDiscussionReply(userId: number, discussionId: number, body: string) {
  try {
    return await withDbRetry(async () => {
      const inserted = await db
        .insert(discussionReplies)
        .values({
          userId,
          discussionId,
          body: body.trim().slice(0, 2500),
        })
        .returning();
      return inserted[0];
    });
  } catch (error) {
    console.error('Database addDiscussionReply failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function upvoteDiscussion(discussionId: number) {
  try {
    return await withDbRetry(async () => {
      const updated = await db
        .update(communityDiscussions)
        .set({ upvotes: sql`${communityDiscussions.upvotes} + 1` })
        .where(eq(communityDiscussions.id, discussionId))
        .returning();
      return updated[0] ?? null;
    });
  } catch (error) {
    console.error('Database upvoteDiscussion failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listBookmarksForUser(uid: string) {
  try {
    return await withDbRetry(async () =>
      db
        .select({
          id: lessonBookmarks.id,
          lessonId: lessonBookmarks.lessonId,
          stageId: lessonBookmarks.stageId,
          subtopicId: lessonBookmarks.subtopicId,
          title: lessonBookmarks.title,
          createdAt: lessonBookmarks.createdAt,
        })
        .from(lessonBookmarks)
        .innerJoin(users, eq(lessonBookmarks.userId, users.id))
        .where(eq(users.uid, uid))
        .orderBy(desc(lessonBookmarks.createdAt))
        .limit(100),
    );
  } catch (error) {
    console.error('Database listBookmarksForUser failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function toggleBookmarkForUser(
  userId: number,
  payload: { lessonId: string; stageId: string; subtopicId: string; title: string },
) {
  try {
    return await withDbRetry(async () => {
      const existing = await db
        .select()
        .from(lessonBookmarks)
        .where(
          and(
            eq(lessonBookmarks.userId, userId),
            eq(lessonBookmarks.lessonId, payload.lessonId),
          ),
        )
        .limit(1);

      if (existing[0]) {
        await db.delete(lessonBookmarks).where(eq(lessonBookmarks.id, existing[0].id));
        return { bookmarked: false, bookmark: null };
      }

      const inserted = await db
        .insert(lessonBookmarks)
        .values({
          userId,
          lessonId: payload.lessonId.slice(0, 120),
          stageId: payload.stageId.slice(0, 80),
          subtopicId: payload.subtopicId.slice(0, 80),
          title: payload.title.slice(0, 200),
        })
        .returning();

      return { bookmarked: true, bookmark: inserted[0] };
    });
  } catch (error) {
    console.error('Database toggleBookmarkForUser failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listQuizAttemptsForUser(uid: string, lessonId?: string) {
  try {
    return await withDbRetry(async () => {
      const conditions = [eq(users.uid, uid)];
      if (lessonId) {
        conditions.push(eq(quizAttempts.lessonId, lessonId));
      }
      return db
        .select({
          id: quizAttempts.id,
          lessonId: quizAttempts.lessonId,
          score: quizAttempts.score,
          totalQuestions: quizAttempts.totalQuestions,
          passed: quizAttempts.passed,
          answersJson: quizAttempts.answersJson,
          createdAt: quizAttempts.createdAt,
        })
        .from(quizAttempts)
        .innerJoin(users, eq(quizAttempts.userId, users.id))
        .where(and(...conditions))
        .orderBy(desc(quizAttempts.createdAt))
        .limit(50);
    });
  } catch (error) {
    console.error('Database listQuizAttemptsForUser failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function recordQuizAttemptForUser(
  userId: number,
  payload: {
    lessonId: string;
    score: number;
    totalQuestions: number;
    passed: boolean;
    answersJson: string;
  },
) {
  try {
    return await withDbRetry(async () => {
      const inserted = await db
        .insert(quizAttempts)
        .values({
          userId,
          lessonId: payload.lessonId.slice(0, 120),
          score: Math.max(0, Math.min(100, Math.round(payload.score))),
          totalQuestions: Math.max(1, Math.round(payload.totalQuestions)),
          passed: Boolean(payload.passed),
          answersJson: payload.answersJson.slice(0, 16000),
        })
        .returning();

      const progress = await upsertLessonProgress(
        userId,
        payload.lessonId,
        Boolean(payload.passed),
        Math.max(0, Math.min(100, Math.round(payload.score))),
      );

      return { attempt: inserted[0], progress };
    });
  } catch (error) {
    console.error('Database recordQuizAttemptForUser failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export const CMS_WORKFLOW_STATES = [
  'Draft',
  'Technical Review',
  'Educational Review',
  'Approved',
  'Published',
] as const;

export type CmsWorkflowStatus = (typeof CMS_WORKFLOW_STATES)[number];

const ALLOWED_TRANSITIONS: Record<CmsWorkflowStatus, CmsWorkflowStatus[]> = {
  Draft: ['Technical Review'],
  'Technical Review': ['Educational Review', 'Draft'],
  'Educational Review': ['Approved', 'Draft'],
  Approved: ['Published', 'Draft'],
  Published: ['Draft'],
};

export async function listCmsLessons() {
  try {
    return await withDbRetry(async () =>
      db
        .select()
        .from(cmsLessons)
        .orderBy(desc(cmsLessons.updatedAt))
        .limit(100),
    );
  } catch (error) {
    console.error('Database listCmsLessons failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function createCmsLessonDraft(payload: {
  lessonKey: string;
  stageNumber: number;
  subtopicNumber: number;
  title: string;
  authorEmail: string;
  contentJson: string;
  aiAssisted?: boolean;
  changeSummary?: string;
}) {
  try {
    return await withDbRetry(async () => {
      const inserted = await db
        .insert(cmsLessons)
        .values({
          lessonKey: payload.lessonKey.trim().slice(0, 120),
          stageNumber: Math.max(1, Math.min(24, Math.round(payload.stageNumber))),
          subtopicNumber: Math.max(1, Math.min(50, Math.round(payload.subtopicNumber))),
          title: payload.title.trim().slice(0, 200),
          status: 'Draft',
          version: 1,
          authorEmail: payload.authorEmail.trim().slice(0, 160),
          reviewerNotes: '',
          contentJson: payload.contentJson.slice(0, 48000),
          aiAssisted: Boolean(payload.aiAssisted),
        })
        .returning();

      const lesson = inserted[0];
      await db.insert(cmsLessonRevisions).values({
        cmsLessonId: lesson.id,
        version: 1,
        status: 'Draft',
        changeSummary: (payload.changeSummary || 'Initial draft created').slice(0, 400),
        editorEmail: lesson.authorEmail,
        snapshotJson: lesson.contentJson,
      });

      return lesson;
    });
  } catch (error) {
    console.error('Database createCmsLessonDraft failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function updateCmsLessonDraft(
  id: number,
  payload: {
    title?: string;
    contentJson: string;
    editorEmail: string;
    changeSummary?: string;
    aiAssisted?: boolean;
  },
) {
  try {
    return await withDbRetry(async () => {
      const existing = await db
        .select()
        .from(cmsLessons)
        .where(eq(cmsLessons.id, id))
        .limit(1);
      const current = existing[0];
      if (!current) return null;

      const nextStatus: CmsWorkflowStatus =
        current.status === 'Published' || current.status === 'Approved'
          ? 'Draft'
          : (current.status as CmsWorkflowStatus);
      const nextVersion = current.version + 1;

      const updated = await db
        .update(cmsLessons)
        .set({
          title: payload.title ? payload.title.trim().slice(0, 200) : current.title,
          contentJson: payload.contentJson.slice(0, 48000),
          status: nextStatus,
          version: nextVersion,
          aiAssisted:
            typeof payload.aiAssisted === 'boolean' ? payload.aiAssisted : current.aiAssisted,
          updatedAt: new Date(),
        })
        .where(eq(cmsLessons.id, id))
        .returning();

      const lesson = updated[0];
      await db.insert(cmsLessonRevisions).values({
        cmsLessonId: lesson.id,
        version: nextVersion,
        status: nextStatus,
        changeSummary: (
          payload.changeSummary ||
          (current.status === 'Published'
            ? 'New draft revision forked from Published version for review'
            : 'Updated lesson draft content')
        ).slice(0, 400),
        editorEmail: payload.editorEmail.trim().slice(0, 160),
        snapshotJson: lesson.contentJson,
      });

      return lesson;
    });
  } catch (error) {
    console.error('Database updateCmsLessonDraft failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function transitionCmsLessonStatus(
  id: number,
  targetStatus: CmsWorkflowStatus,
  reviewerEmail: string,
  reviewerNotes: string,
) {
  try {
    return await withDbRetry(async () => {
      const existing = await db
        .select()
        .from(cmsLessons)
        .where(eq(cmsLessons.id, id))
        .limit(1);
      const current = existing[0];
      if (!current) return { error: 'Not found', lesson: null };

      const currentStatus = (current.status as CmsWorkflowStatus) || 'Draft';
      const allowed = ALLOWED_TRANSITIONS[currentStatus] ?? [];
      if (!allowed.includes(targetStatus)) {
        return {
          error: `Invalid transition from "${currentStatus}" to "${targetStatus}". Allowed next states: ${allowed.join(', ')}.`,
          lesson: null,
        };
      }

      const nextVersion = current.version + 1;
      const updated = await db
        .update(cmsLessons)
        .set({
          status: targetStatus,
          version: nextVersion,
          reviewerNotes: reviewerNotes.trim().slice(0, 1000),
          updatedAt: new Date(),
        })
        .where(eq(cmsLessons.id, id))
        .returning();

      const lesson = updated[0];
      await db.insert(cmsLessonRevisions).values({
        cmsLessonId: lesson.id,
        version: nextVersion,
        status: targetStatus,
        changeSummary: `Status moved: ${currentStatus} -> ${targetStatus}${reviewerNotes ? ` (${reviewerNotes.slice(0, 200)})` : ''}`,
        editorEmail: reviewerEmail.trim().slice(0, 160),
        snapshotJson: lesson.contentJson,
      });

      return { error: null, lesson };
    });
  } catch (error) {
    console.error('Database transitionCmsLessonStatus failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function listCmsLessonRevisions(cmsLessonId: number) {
  try {
    return await withDbRetry(async () =>
      db
        .select()
        .from(cmsLessonRevisions)
        .where(eq(cmsLessonRevisions.cmsLessonId, cmsLessonId))
        .orderBy(desc(cmsLessonRevisions.version))
        .limit(50),
    );
  } catch (error) {
    console.error('Database listCmsLessonRevisions failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

