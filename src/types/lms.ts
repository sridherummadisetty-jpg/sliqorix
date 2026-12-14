import type { CircuitGraph, GateType, LogicBit } from '../engine/digitalLogic/types.ts';

export type LmsPublishStatus = 'Published' | 'Draft';
export type LmsProjectDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type LmsAssessmentType = 'quiz' | 'hdl_coding' | 'circuit_design' | 'concept';
export type LmsQuestionType = 'mcq' | 'true_false' | 'fill_blank' | 'numerical' | 'hdl' | 'circuit';
export type LmsActivityOutcome = 'attempted' | 'passed' | 'failed' | 'completed';
export type LmsSubmissionStatus = 'submitted' | 'reviewed' | 'needs_revision' | 'approved';
export type LmsAttemptStatus = 'passed' | 'failed' | 'tool_unavailable' | 'pending_review';
export type LmsEvaluationSource = 'automated' | 'instructor_pending' | 'instructor_graded';

export type LessonDiagramKey =
  | 'number-systems'
  | 'logic-gates'
  | 'boolean-kmap'
  | 'combinational'
  | 'sequential'
  | 'verilog-rtl'
  | 'testbench-sim'
  | 'synthesis-ppa'
  | 'physical-design'
  | 'dft-scan-bist';

export interface LessonKnowledgeCheck {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonContentSpec {
  introduction: string;
  technicalDefinition: string;
  explanationWithExamples: Array<{
    heading: string;
    detail: string;
    workedExample?: string;
  }>;
  diagramKey: LessonDiagramKey;
  diagramCaption: string;
  vlsiApplications: string[];
  importantFormulas: Array<{
    label: string;
    formula: string;
    meaning: string;
  }>;
  advantages: string[];
  limitations: string[];
  practicalDemo: {
    title: string;
    steps: string[];
    snippet?: string;
  };
  relatedLab: {
    title: string;
    route: string;
    availability: 'Active' | 'Planned';
    note: string;
  };
  knowledgeChecks: LessonKnowledgeCheck[];
}

export interface LmsLearningPathSummary {
  id?: number;
  slug: string;
  title: string;
  description: string;
  objectives: string[];
  prerequisites: string[];
  estimatedMinutes: number;
  estimatedTimeDisclaimer: string;
  orderIndex: number;
  status: LmsPublishStatus;
  lessonCount: number;
  completedLessons: number;
  completionPercent: number;
  enrolled: boolean;
  enrollmentStatus: 'not_enrolled' | 'enrolled' | 'completed';
  lessons: LmsLessonSummary[];
}

export interface LmsLessonSummary {
  id?: number;
  lessonKey: string;
  pathSlug: string;
  orderIndex: number;
  title: string;
  estimatedMinutes: number;
  status: LmsPublishStatus;
  relatedToolRoute: string;
  relatedToolAvailability: 'Active' | 'Planned';
  completed: boolean;
  bookmarked: boolean;
}

export interface LmsLessonDetail {
  lessonKey: string;
  pathSlug: string;
  pathTitle: string;
  orderIndex: number;
  title: string;
  estimatedMinutes: number;
  status: LmsPublishStatus;
  relatedToolRoute: string;
  content: LessonContentSpec;
  completed: boolean;
  bookmarked: boolean;
  studentNotes: string;
  previousLessonKey: string | null;
  nextLessonKey: string | null;
}

export interface ProjectTemplateSpec {
  objective: string;
  problemStatement: string;
  blockDiagramInputs: string[];
  blockDiagramOutputs: string[];
  blockDiagramSubblocks: string[];
  requirements: string[];
  expectedIoBehavior: Array<{
    signal: string;
    direction: 'input' | 'output';
    width: string;
    behavior: string;
  }>;
  testbenchRequirements: string[];
  expectedSimulationBehavior: string[];
  implementationSteps: string[];
  evaluationCriteria: string[];
  recommendedToolRoutes: Array<{ label: string; route: string }>;
}

export interface LmsProjectTemplate {
  id?: number;
  slug: string;
  title: string;
  difficulty: LmsProjectDifficulty;
  category: string;
  status: LmsPublishStatus;
  spec: ProjectTemplateSpec;
  starterVerilog: string;
  starterTestbench: string;
}

export interface LmsProjectVersion {
  id: number;
  projectId: number;
  versionNumber: number;
  label: string;
  notes: string;
  verilogCode: string;
  testbenchCode: string;
  simSummary: string;
  createdAt: string;
}

export interface LmsProjectSubmission {
  id: number;
  projectId: number;
  versionId: number | null;
  userId: number;
  studentName?: string;
  studentEmail?: string;
  projectTitle?: string;
  templateSlug: string;
  status: LmsSubmissionStatus;
  autoTestPassed: boolean;
  autoTestSummary: string;
  instructorScore: number | null;
  instructorFeedback: string;
  submittedAt: string;
  reviewedAt: string | null;
}

export interface LmsProjectWorkspaceData {
  project: {
    id: number;
    title: string;
    description: string;
    verilogCode: string;
    testbenchCode: string;
    lastSimSummary: string;
    updatedAt: string;
    createdAt: string;
  };
  template: LmsProjectTemplate | null;
  versions: LmsProjectVersion[];
  submissions: LmsProjectSubmission[];
}

export interface HdlAssessmentConfig {
  moduleName: string;
  starterVerilog: string;
  referenceTestbench: string;
  requiredPassToken: string;
  forbiddenFailToken: string;
  expectedTestCount: number;
  specificationSummary: string;
}

export interface CircuitExpectedRow {
  inputs: Record<string, LogicBit>;
  outputs: Record<string, LogicBit>;
}

export interface CircuitAssessmentConfig {
  specificationSummary: string;
  inputNames: string[];
  outputNames: string[];
  allowedGates?: GateType[];
  expectedRows: CircuitExpectedRow[];
  starterGraph: CircuitGraph;
}

export interface LmsAssessmentQuestionPublic {
  id: number;
  questionType: LmsQuestionType;
  prompt: string;
  options: string[];
  points: number;
  topicTag: string;
  orderIndex: number;
}

export interface LmsAssessmentQuestionSeed {
  questionType: LmsQuestionType;
  prompt: string;
  options: string[];
  correctAnswer: {
    selectedIndex?: number;
    booleanValue?: boolean;
    acceptedStrings?: string[];
    numericValue?: number;
    tolerance?: number;
  };
  points: number;
  explanation: string;
  topicTag: string;
  orderIndex: number;
}

export interface LmsAssessmentSummary {
  slug: string;
  title: string;
  assessmentType: LmsAssessmentType;
  pathSlug: string;
  difficulty: LmsProjectDifficulty;
  passingPercent: number;
  maxAttempts: number;
  showAnswersAfterSubmit: boolean;
  randomizeQuestions: boolean;
  status: LmsPublishStatus;
  questionCount: number;
  attemptsUsed: number;
  attemptsRemaining: number;
  bestScorePercent: number | null;
  latestStatus: LmsAttemptStatus | 'not_started';
}

export interface LmsAssessmentDetail {
  assessment: LmsAssessmentSummary;
  config: Partial<HdlAssessmentConfig & CircuitAssessmentConfig>;
  questions: LmsAssessmentQuestionPublic[];
  history: LmsAssessmentAttemptRecord[];
}

export interface LmsAssessmentFeedbackItem {
  questionId?: number;
  label: string;
  correct: boolean;
  earnedPoints: number;
  maxPoints: number;
  explanation: string;
  correctAnswerDisplay?: string;
}

export interface LmsAssessmentAttemptRecord {
  id: number;
  assessmentSlug: string;
  assessmentTitle?: string;
  assessmentType?: LmsAssessmentType;
  attemptNumber: number;
  evaluationSource: LmsEvaluationSource;
  status: LmsAttemptStatus;
  scorePercent: number;
  earnedPoints: number;
  totalPoints: number;
  feedback: LmsAssessmentFeedbackItem[];
  executionLog: string;
  createdAt: string;
}

export interface LmsAchievementItem {
  key: string;
  title: string;
  description: string;
  criteria: string;
  category: 'HDL' | 'Digital Logic' | 'Verification' | 'Projects' | 'DFT';
  earned: boolean;
  awardedAt: string | null;
}

export interface LmsActivityRecord {
  id: number;
  activityType: string;
  entityType: string;
  entityId: string;
  title: string;
  outcome: LmsActivityOutcome;
  createdAt: string;
}

export interface StudentDashboardPayload {
  user: {
    id: number;
    email: string;
    displayName: string;
    role: string;
    xp: number;
    focusTrack: string;
    institution: string;
  };
  metrics: {
    overallProgressPercent: number;
    completedLessons: number;
    totalPublishedLessons: number;
    enrolledPathsCount: number;
    completedPathsCount: number;
    inProgressPathsCount: number;
    totalLearningActivities: number;
    completedAssessmentsCount: number;
    passedAssessmentsCount: number;
    totalProjectsCount: number;
    submittedProjectsCount: number;
    simulationRunsCount: number;
    activeStreakDays: number;
    earnedAchievementsCount: number;
    totalAchievementsCount: number;
  };
  pathProgress: Array<{
    slug: string;
    title: string;
    enrolled: boolean;
    completedLessons: number;
    totalLessons: number;
    completionPercent: number;
  }>;
  recentProjects: Array<{
    id: number;
    title: string;
    description: string;
    lastSimSummary: string;
    updatedAt: string;
    versionCount: number;
    latestSubmissionStatus: LmsSubmissionStatus | null;
  }>;
  recentSimulations: Array<{
    id: number;
    toolEngine: string;
    moduleName: string;
    status: string;
    durationMs: number;
    summary: string;
    createdAt: string;
  }>;
  upcomingTasks: Array<{
    title: string;
    category: 'Lesson' | 'Assessment' | 'Project';
    route: string;
    reason: string;
  }>;
  recommendedNextTopics: Array<{
    lessonKey: string;
    title: string;
    pathTitle: string;
    route: string;
    estimatedMinutes: number;
  }>;
  recentActivities: LmsActivityRecord[];
}

export interface StudentProgressPayload {
  summary: {
    lessonsCompleted: number;
    lessonsTotal: number;
    assessmentsAttempted: number;
    assessmentsPassed: number;
    assessmentsFailed: number;
    assessmentsToolUnavailable: number;
    projectsCreated: number;
    projectsApproved: number;
    simulationsRun: number;
    activeStreakDays: number;
  };
  pathBreakdown: Array<{
    slug: string;
    title: string;
    completedLessons: number;
    totalLessons: number;
    completionPercent: number;
    assessmentsPassed: number;
    assessmentsTotal: number;
  }>;
  topicPerformance: Array<{
    topic: string;
    attempted: number;
    passed: number;
    averageScore: number;
    classification: 'Strength' | 'Developing' | 'Needs Improvement';
  }>;
  assessmentHistory: {
    items: LmsAssessmentAttemptRecord[];
    page: number;
    limit: number;
    total: number;
  };
  activityHistory: {
    items: LmsActivityRecord[];
    page: number;
    limit: number;
    total: number;
  };
  completedProjects: LmsProjectSubmission[];
  recommendations: string[];
}

export interface StudentProfilePayload {
  user: {
    id: number;
    email: string;
    displayName: string;
    role: string;
    xp: number;
    createdAt: string;
  };
  profile: {
    bio: string;
    institution: string;
    focusTrack: string;
    preferences: {
      dailyGoalMinutes: number;
      showFormulaHints: boolean;
      preferredEditorTheme: 'dark-graphite' | 'high-contrast';
    };
    updatedAt: string | null;
  };
  enrolledPaths: Array<{
    slug: string;
    title: string;
    status: string;
    enrolledAt: string;
    completionPercent: number;
  }>;
  projectHistory: Array<{
    id: number;
    title: string;
    updatedAt: string;
    lastSimSummary: string;
  }>;
  assessmentHistory: LmsAssessmentAttemptRecord[];
}

export interface AdminOverviewPayload {
  counts: {
    students: number;
    paths: number;
    lessons: number;
    templates: number;
    assessments: number;
    pendingSubmissions: number;
  };
  paths: Array<{
    id: number;
    slug: string;
    title: string;
    description: string;
    estimatedMinutes: number;
    orderIndex: number;
    status: LmsPublishStatus;
    lessonCount: number;
  }>;
  lessons: Array<{
    id: number;
    lessonKey: string;
    pathSlug: string;
    orderIndex: number;
    title: string;
    estimatedMinutes: number;
    status: LmsPublishStatus;
    relatedToolRoute: string;
  }>;
  templates: LmsProjectTemplate[];
  assessments: Array<{
    id: number;
    slug: string;
    title: string;
    assessmentType: LmsAssessmentType;
    pathSlug: string;
    difficulty: LmsProjectDifficulty;
    passingPercent: number;
    maxAttempts: number;
    status: LmsPublishStatus;
  }>;
  submissions: LmsProjectSubmission[];
  studentSummaries: Array<{
    userId: number;
    displayName: string;
    email: string;
    role: string;
    completedLessons: number;
    passedAssessments: number;
    projectsCreated: number;
    approvedProjects: number;
    achievementsEarned: number;
  }>;
}
