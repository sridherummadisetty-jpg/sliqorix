import { relations } from 'drizzle-orm';
import { boolean, integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default('Engineer'),
  role: text('role').notNull().default('student'),
  xp: integer('xp').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const rtlProjects = pgTable('rtl_projects', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  verilogCode: text('verilog_code').notNull(),
  testbenchCode: text('testbench_code').notNull().default(''),
  lastSimSummary: text('last_sim_summary').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const challengeSubmissions = pgTable('challenge_submissions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  challengeId: text('challenge_id').notNull(),
  verilogCode: text('verilog_code').notNull(),
  passed: boolean('passed').notNull().default(false),
  passedCases: integer('passed_cases').notNull().default(0),
  totalCases: integer('total_cases').notNull().default(0),
  compileErrors: text('compile_errors').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const lessonProgress = pgTable('lesson_progress', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  lessonId: text('lesson_id').notNull(),
  completed: boolean('completed').notNull().default(false),
  quizScore: integer('quiz_score').notNull().default(0),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const aiSessions = pgTable('ai_sessions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  mode: text('mode').notNull(),
  prompt: text('prompt').notNull(),
  response: text('response').notNull(),
  contextModule: text('context_module').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const instructorAssignments = pgTable('instructor_assignments', {
  id: serial('id').primaryKey(),
  instructorId: integer('instructor_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  difficulty: text('difficulty').notNull().default('Intermediate'),
  starterCode: text('starter_code').notNull(),
  dueDate: text('due_date').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const engineeringJobs = pgTable('engineering_jobs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  toolEngine: text('tool_engine').notNull().default('silqorix-sim-v1'),
  moduleName: text('module_name').notNull(),
  status: text('status').notNull().default('completed'),
  durationMs: integer('duration_ms').notNull().default(0),
  summary: text('summary').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const portfolioReports = pgTable('portfolio_reports', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  moduleName: text('module_name').notNull(),
  verilogCode: text('verilog_code').notNull(),
  verificationSummary: text('verification_summary').notNull().default(''),
  synthesisSummary: text('synthesis_summary').notNull().default(''),
  timingPowerNotes: text('timing_power_notes').notNull().default(''),
  documentation: text('documentation').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const userNotes = pgTable('user_notes', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  category: text('category').notNull().default('Lesson Note'),
  refId: text('ref_id').notNull().default(''),
  content: text('content').notNull(),
  formula: text('formula').notNull().default(''),
  codeSnippet: text('code_snippet').notNull().default(''),
  bookmarked: boolean('bookmarked').notNull().default(false),
  needsReview: boolean('needs_review').notNull().default(false),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const skillMastery = pgTable('skill_mastery', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  conceptual: integer('conceptual').notNull().default(35),
  mathematical: integer('mathematical').notNull().default(30),
  visual: integer('visual').notNull().default(40),
  practical: integer('practical').notNull().default(25),
  coding: integer('coding').notNull().default(20),
  debugging: integer('debugging').notNull().default(20),
  engineeringJudgment: integer('engineering_judgment').notNull().default(25),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const communityDiscussions = pgTable('community_discussions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  category: text('category').notNull().default('RTL & Verilog'),
  body: text('body').notNull(),
  codeSnippet: text('code_snippet').notNull().default(''),
  upvotes: integer('upvotes').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const discussionReplies = pgTable('discussion_replies', {
  id: serial('id').primaryKey(),
  discussionId: integer('discussion_id')
    .references(() => communityDiscussions.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  body: text('body').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const lessonBookmarks = pgTable('lesson_bookmarks', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  lessonId: text('lesson_id').notNull(),
  stageId: text('stage_id').notNull(),
  subtopicId: text('subtopic_id').notNull(),
  title: text('title').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const quizAttempts = pgTable('quiz_attempts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  lessonId: text('lesson_id').notNull(),
  score: integer('score').notNull(),
  totalQuestions: integer('total_questions').notNull(),
  passed: boolean('passed').notNull().default(false),
  answersJson: text('answers_json').notNull().default('{}'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const cmsLessons = pgTable('cms_lessons', {
  id: serial('id').primaryKey(),
  lessonKey: text('lesson_key').notNull(),
  stageNumber: integer('stage_number').notNull().default(1),
  subtopicNumber: integer('subtopic_number').notNull().default(1),
  title: text('title').notNull(),
  status: text('status').notNull().default('Draft'),
  version: integer('version').notNull().default(1),
  authorEmail: text('author_email').notNull().default('curriculum@silqorix.edu'),
  reviewerNotes: text('reviewer_notes').notNull().default(''),
  contentJson: text('content_json').notNull().default('{}'),
  aiAssisted: boolean('ai_assisted').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const cmsLessonRevisions = pgTable('cms_lesson_revisions', {
  id: serial('id').primaryKey(),
  cmsLessonId: integer('cms_lesson_id')
    .references(() => cmsLessons.id, { onDelete: 'cascade' })
    .notNull(),
  version: integer('version').notNull(),
  status: text('status').notNull(),
  changeSummary: text('change_summary').notNull().default(''),
  editorEmail: text('editor_email').notNull().default('curriculum@silqorix.edu'),
  snapshotJson: text('snapshot_json').notNull().default('{}'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many, one }) => ({
  projects: many(rtlProjects),
  submissions: many(challengeSubmissions),
  lessonProgress: many(lessonProgress),
  lessonBookmarks: many(lessonBookmarks),
  quizAttempts: many(quizAttempts),
  aiSessions: many(aiSessions),
  assignments: many(instructorAssignments),
  jobs: many(engineeringJobs),
  portfolioReports: many(portfolioReports),
  notes: many(userNotes),
  discussions: many(communityDiscussions),
  discussionReplies: many(discussionReplies),
  skillMastery: one(skillMastery, {
    fields: [users.id],
    references: [skillMastery.userId],
  }),
}));

export const rtlProjectsRelations = relations(rtlProjects, ({ one }) => ({
  owner: one(users, {
    fields: [rtlProjects.userId],
    references: [users.id],
  }),
}));

export const challengeSubmissionsRelations = relations(challengeSubmissions, ({ one }) => ({
  student: one(users, {
    fields: [challengeSubmissions.userId],
    references: [users.id],
  }),
}));

export const lessonProgressRelations = relations(lessonProgress, ({ one }) => ({
  student: one(users, {
    fields: [lessonProgress.userId],
    references: [users.id],
  }),
}));

export const aiSessionsRelations = relations(aiSessions, ({ one }) => ({
  user: one(users, {
    fields: [aiSessions.userId],
    references: [users.id],
  }),
}));

export const instructorAssignmentsRelations = relations(instructorAssignments, ({ one }) => ({
  instructor: one(users, {
    fields: [instructorAssignments.instructorId],
    references: [users.id],
  }),
}));

export const engineeringJobsRelations = relations(engineeringJobs, ({ one }) => ({
  user: one(users, {
    fields: [engineeringJobs.userId],
    references: [users.id],
  }),
}));

export const portfolioReportsRelations = relations(portfolioReports, ({ one }) => ({
  owner: one(users, {
    fields: [portfolioReports.userId],
    references: [users.id],
  }),
}));

export const userNotesRelations = relations(userNotes, ({ one }) => ({
  owner: one(users, {
    fields: [userNotes.userId],
    references: [users.id],
  }),
}));

export const skillMasteryRelations = relations(skillMastery, ({ one }) => ({
  owner: one(users, {
    fields: [skillMastery.userId],
    references: [users.id],
  }),
}));

export const communityDiscussionsRelations = relations(communityDiscussions, ({ one, many }) => ({
  author: one(users, {
    fields: [communityDiscussions.userId],
    references: [users.id],
  }),
  replies: many(discussionReplies),
}));

export const discussionRepliesRelations = relations(discussionReplies, ({ one }) => ({
  discussion: one(communityDiscussions, {
    fields: [discussionReplies.discussionId],
    references: [communityDiscussions.id],
  }),
  author: one(users, {
    fields: [discussionReplies.userId],
    references: [users.id],
  }),
}));

export const lessonBookmarksRelations = relations(lessonBookmarks, ({ one }) => ({
  user: one(users, {
    fields: [lessonBookmarks.userId],
    references: [users.id],
  }),
}));

export const quizAttemptsRelations = relations(quizAttempts, ({ one }) => ({
  user: one(users, {
    fields: [quizAttempts.userId],
    references: [users.id],
  }),
}));

export const cmsLessonsRelations = relations(cmsLessons, ({ many }) => ({
  revisions: many(cmsLessonRevisions),
}));

export const cmsLessonRevisionsRelations = relations(cmsLessonRevisions, ({ one }) => ({
  lesson: one(cmsLessons, {
    fields: [cmsLessonRevisions.cmsLessonId],
    references: [cmsLessons.id],
  }),
}));
