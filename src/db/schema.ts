import { relations } from 'drizzle-orm';
import { boolean, index, integer, pgTable, serial, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';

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

// ============================================================================
// Stage 6.19 — Student Learning Dashboard, VLSI Projects, Assessments & LMS
// ============================================================================

export const learningPaths = pgTable('learning_paths', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  objectivesJson: text('objectives_json').notNull().default('[]'),
  prerequisitesJson: text('prerequisites_json').notNull().default('[]'),
  estimatedMinutes: integer('estimated_minutes').notNull().default(180),
  orderIndex: integer('order_index').notNull().default(0),
  status: text('status').notNull().default('Published'), // Published | Draft
  createdByUserId: integer('created_by_user_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const learningLessons = pgTable(
  'learning_lessons',
  {
    id: serial('id').primaryKey(),
    lessonKey: text('lesson_key').notNull().unique(),
    pathSlug: text('path_slug').notNull(),
    orderIndex: integer('order_index').notNull().default(0),
    title: text('title').notNull(),
    estimatedMinutes: integer('estimated_minutes').notNull().default(25),
    status: text('status').notNull().default('Published'), // Published | Draft
    relatedToolRoute: text('related_tool_route').notNull().default('/studio/hdl'),
    contentJson: text('content_json').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('learning_lessons_path_idx').on(table.pathSlug, table.orderIndex)],
);

export const studentEnrollments = pgTable(
  'student_enrollments',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    pathSlug: text('path_slug').notNull(),
    status: text('status').notNull().default('enrolled'), // enrolled | completed
    enrolledAt: timestamp('enrolled_at').defaultNow().notNull(),
    completedAt: timestamp('completed_at'),
  },
  (table) => [uniqueIndex('student_enrollments_user_path_uidx').on(table.userId, table.pathSlug)],
);

export const projectTemplates = pgTable('project_templates', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  difficulty: text('difficulty').notNull().default('Beginner'), // Beginner | Intermediate | Advanced
  category: text('category').notNull().default('Combinational'),
  status: text('status').notNull().default('Published'), // Published | Draft
  specJson: text('spec_json').notNull(),
  starterVerilog: text('starter_verilog').notNull(),
  starterTestbench: text('starter_testbench').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const projectVersions = pgTable(
  'project_versions',
  {
    id: serial('id').primaryKey(),
    projectId: integer('project_id')
      .references(() => rtlProjects.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    versionNumber: integer('version_number').notNull().default(1),
    label: text('label').notNull().default('v1'),
    notes: text('notes').notNull().default(''),
    verilogCode: text('verilog_code').notNull(),
    testbenchCode: text('testbench_code').notNull().default(''),
    simSummary: text('sim_summary').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('project_versions_project_ver_idx').on(table.projectId, table.versionNumber)],
);

export const projectSubmissions = pgTable(
  'project_submissions',
  {
    id: serial('id').primaryKey(),
    projectId: integer('project_id')
      .references(() => rtlProjects.id, { onDelete: 'cascade' })
      .notNull(),
    versionId: integer('version_id').references(() => projectVersions.id, { onDelete: 'set null' }),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    templateSlug: text('template_slug').notNull().default('custom'),
    status: text('status').notNull().default('submitted'), // submitted | reviewed | needs_revision | approved
    autoTestPassed: boolean('auto_test_passed').notNull().default(false),
    autoTestSummary: text('auto_test_summary').notNull().default(''),
    instructorScore: integer('instructor_score'),
    instructorFeedback: text('instructor_feedback').notNull().default(''),
    reviewedByUserId: integer('reviewed_by_user_id').references(() => users.id, { onDelete: 'set null' }),
    submittedAt: timestamp('submitted_at').defaultNow().notNull(),
    reviewedAt: timestamp('reviewed_at'),
  },
  (table) => [index('project_submissions_user_idx').on(table.userId, table.submittedAt)],
);

export const assessments = pgTable('assessments', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  assessmentType: text('assessment_type').notNull().default('quiz'), // quiz | hdl_coding | circuit_design | concept
  pathSlug: text('path_slug').notNull().default('digital-electronics'),
  difficulty: text('difficulty').notNull().default('Beginner'),
  passingPercent: integer('passing_percent').notNull().default(70),
  maxAttempts: integer('max_attempts').notNull().default(3),
  showAnswersAfterSubmit: boolean('show_answers_after_submit').notNull().default(true),
  randomizeQuestions: boolean('randomize_questions').notNull().default(false),
  status: text('status').notNull().default('Published'), // Published | Draft
  configJson: text('config_json').notNull().default('{}'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const assessmentQuestions = pgTable(
  'assessment_questions',
  {
    id: serial('id').primaryKey(),
    assessmentSlug: text('assessment_slug').notNull(),
    questionType: text('question_type').notNull().default('mcq'), // mcq | true_false | fill_blank | numerical | hdl | circuit
    prompt: text('prompt').notNull(),
    optionsJson: text('options_json').notNull().default('[]'),
    correctAnswerJson: text('correct_answer_json').notNull().default('{}'),
    points: integer('points').notNull().default(10),
    explanation: text('explanation').notNull().default(''),
    topicTag: text('topic_tag').notNull().default('General'),
    orderIndex: integer('order_index').notNull().default(0),
  },
  (table) => [index('assessment_questions_slug_idx').on(table.assessmentSlug, table.orderIndex)],
);

export const assessmentAttempts = pgTable(
  'assessment_attempts',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    assessmentSlug: text('assessment_slug').notNull(),
    attemptNumber: integer('attempt_number').notNull().default(1),
    evaluationSource: text('evaluation_source').notNull().default('automated'), // automated | instructor_pending | instructor_graded
    status: text('status').notNull().default('failed'), // passed | failed | tool_unavailable | pending_review
    scorePercent: integer('score_percent').notNull().default(0),
    earnedPoints: integer('earned_points').notNull().default(0),
    totalPoints: integer('total_points').notNull().default(0),
    answersJson: text('answers_json').notNull().default('{}'),
    feedbackJson: text('feedback_json').notNull().default('[]'),
    executionLog: text('execution_log').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('assessment_attempts_user_slug_idx').on(table.userId, table.assessmentSlug)],
);

export const studentAchievements = pgTable(
  'student_achievements',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    achievementKey: text('achievement_key').notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    criteria: text('criteria').notNull(),
    awardedAt: timestamp('awarded_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('student_achievements_user_key_uidx').on(table.userId, table.achievementKey)],
);

export const studentActivities = pgTable(
  'student_activities',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    activityType: text('activity_type').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id').notNull(),
    title: text('title').notNull(),
    outcome: text('outcome').notNull().default('attempted'), // attempted | passed | failed | completed
    metadataJson: text('metadata_json').notNull().default('{}'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('student_activities_user_time_idx').on(table.userId, table.createdAt)],
);

export const studentProfiles = pgTable('student_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  bio: text('bio').notNull().default(''),
  institution: text('institution').notNull().default(''),
  focusTrack: text('focus_track').notNull().default('RTL Design & Verification'),
  preferencesJson: text('preferences_json').notNull().default('{}'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const studentEnrollmentsRelations = relations(studentEnrollments, ({ one }) => ({
  user: one(users, {
    fields: [studentEnrollments.userId],
    references: [users.id],
  }),
}));

export const projectVersionsRelations = relations(projectVersions, ({ one }) => ({
  project: one(rtlProjects, {
    fields: [projectVersions.projectId],
    references: [rtlProjects.id],
  }),
  user: one(users, {
    fields: [projectVersions.userId],
    references: [users.id],
  }),
}));

export const projectSubmissionsRelations = relations(projectSubmissions, ({ one }) => ({
  project: one(rtlProjects, {
    fields: [projectSubmissions.projectId],
    references: [rtlProjects.id],
  }),
  version: one(projectVersions, {
    fields: [projectSubmissions.versionId],
    references: [projectVersions.id],
  }),
  user: one(users, {
    fields: [projectSubmissions.userId],
    references: [users.id],
  }),
}));

export const assessmentAttemptsRelations = relations(assessmentAttempts, ({ one }) => ({
  user: one(users, {
    fields: [assessmentAttempts.userId],
    references: [users.id],
  }),
}));

export const studentAchievementsRelations = relations(studentAchievements, ({ one }) => ({
  user: one(users, {
    fields: [studentAchievements.userId],
    references: [users.id],
  }),
}));

export const studentActivitiesRelations = relations(studentActivities, ({ one }) => ({
  user: one(users, {
    fields: [studentActivities.userId],
    references: [users.id],
  }),
}));

export const studentProfilesRelations = relations(studentProfiles, ({ one }) => ({
  user: one(users, {
    fields: [studentProfiles.userId],
    references: [users.id],
  }),
}));
