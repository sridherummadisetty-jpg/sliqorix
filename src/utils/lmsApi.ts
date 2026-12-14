import { authFetch, optionalAuthFetch } from '../lib/firebase.ts';
import type { CircuitGraph } from '../engine/digitalLogic/types.ts';
import type {
  AdminOverviewPayload,
  LmsAchievementItem,
  LmsAssessmentAttemptRecord,
  LmsAssessmentDetail,
  LmsAssessmentSummary,
  LmsAssessmentType,
  LmsLearningPathSummary,
  LmsLessonDetail,
  LmsProjectDifficulty,
  LmsProjectSubmission,
  LmsProjectTemplate,
  LmsProjectVersion,
  LmsProjectWorkspaceData,
  LmsPublishStatus,
  LmsSubmissionStatus,
  StudentDashboardPayload,
  StudentProfilePayload,
  StudentProgressPayload,
} from '../types/lms.ts';

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      (data as { error?: string }).error || `Request failed with status ${res.status}`;
    const err = new Error(message) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return data as T;
}

export async function fetchLmsCatalog(): Promise<{
  paths: LmsLearningPathSummary[];
  templates: LmsProjectTemplate[];
  assessments: LmsAssessmentSummary[];
}> {
  const res = await optionalAuthFetch('/api/lms/catalog');
  return parseJsonOrThrow(res);
}

export async function fetchLessonDetail(lessonKey: string): Promise<LmsLessonDetail> {
  const res = await optionalAuthFetch(`/api/lms/lessons/${encodeURIComponent(lessonKey)}`);
  return parseJsonOrThrow(res);
}

export async function fetchStudentDashboard(): Promise<StudentDashboardPayload> {
  const res = await authFetch('/api/lms/dashboard');
  return parseJsonOrThrow(res);
}

export async function enrollLearningPathApi(pathSlug: string) {
  const res = await authFetch('/api/lms/enroll', {
    method: 'POST',
    body: JSON.stringify({ pathSlug }),
  });
  return parseJsonOrThrow<{ enrolled: boolean }>(res);
}

export async function setLessonCompletedApi(lessonKey: string, completed: boolean) {
  const res = await authFetch(`/api/lms/lessons/${encodeURIComponent(lessonKey)}/complete`, {
    method: 'POST',
    body: JSON.stringify({ completed }),
  });
  return parseJsonOrThrow<{
    lessonKey: string;
    completed: boolean;
    achievements: LmsAchievementItem[];
  }>(res);
}

export async function toggleLessonBookmarkApi(lessonKey: string) {
  const res = await authFetch(`/api/lms/lessons/${encodeURIComponent(lessonKey)}/bookmark`, {
    method: 'POST',
  });
  return parseJsonOrThrow<{ lessonKey: string; bookmarked: boolean }>(res);
}

export async function saveLessonNotesApi(lessonKey: string, content: string) {
  const res = await authFetch(`/api/lms/lessons/${encodeURIComponent(lessonKey)}/notes`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  });
  return parseJsonOrThrow<{ lessonKey: string; saved: boolean }>(res);
}

export async function fetchStudentProjectsApi() {
  const res = await authFetch('/api/lms/projects');
  return parseJsonOrThrow<{
    projects: Array<{
      id: number;
      title: string;
      description: string;
      lastSimSummary: string;
      updatedAt: string;
      versionCount: number;
    }>;
  }>(res);
}

export async function createProjectFromTemplateApi(
  templateSlug: string | null,
  title?: string,
) {
  const res = await authFetch('/api/lms/projects/from-template', {
    method: 'POST',
    body: JSON.stringify({ templateSlug, title }),
  });
  return parseJsonOrThrow<{ project: { id: number; title: string } }>(res);
}

export async function fetchProjectWorkspaceApi(
  projectId: number,
): Promise<LmsProjectWorkspaceData> {
  const res = await authFetch(`/api/lms/projects/${projectId}`);
  return parseJsonOrThrow(res);
}

export async function saveProjectVersionApi(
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
  const res = await authFetch(`/api/lms/projects/${projectId}/versions`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<{ version: LmsProjectVersion }>(res);
}

export async function submitProjectApi(projectId: number, versionId: number | null) {
  const res = await authFetch(`/api/lms/projects/${projectId}/submit`, {
    method: 'POST',
    body: JSON.stringify({ versionId }),
  });
  return parseJsonOrThrow<{ submission: LmsProjectSubmission }>(res);
}

export async function fetchAssessmentDetailApi(slug: string): Promise<LmsAssessmentDetail> {
  const res = await authFetch(`/api/lms/assessments/${encodeURIComponent(slug)}`);
  return parseJsonOrThrow(res);
}

export async function submitAssessmentApi(
  slug: string,
  payload: {
    answers?: Record<string, unknown>;
    verilogCode?: string;
    circuitGraph?: CircuitGraph;
  },
) {
  const res = await authFetch(`/api/lms/assessments/${encodeURIComponent(slug)}/submit`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<{
    attempt: LmsAssessmentAttemptRecord;
    achievements: LmsAchievementItem[];
  }>(res);
}

export async function fetchStudentProgressApi(
  page = 1,
  limit = 15,
): Promise<StudentProgressPayload> {
  const res = await authFetch(`/api/lms/progress?page=${page}&limit=${limit}`);
  return parseJsonOrThrow(res);
}

export async function fetchStudentAchievementsApi(): Promise<{
  achievements: LmsAchievementItem[];
}> {
  const res = await authFetch('/api/lms/achievements');
  return parseJsonOrThrow(res);
}

export async function fetchStudentProfileApi(): Promise<StudentProfilePayload> {
  const res = await authFetch('/api/lms/profile');
  return parseJsonOrThrow(res);
}

export async function updateStudentProfileApi(payload: {
  displayName?: string;
  bio?: string;
  institution?: string;
  focusTrack?: string;
  preferences?: {
    dailyGoalMinutes?: number;
    showFormulaHints?: boolean;
    preferredEditorTheme?: 'dark-graphite' | 'high-contrast';
  };
}): Promise<StudentProfilePayload> {
  const res = await authFetch('/api/lms/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function fetchAdminOverviewApi(): Promise<AdminOverviewPayload> {
  const res = await authFetch('/api/lms/admin/overview');
  return parseJsonOrThrow(res);
}

export async function adminUpsertPathApi(payload: {
  slug: string;
  title: string;
  description: string;
  estimatedMinutes?: number;
  status?: LmsPublishStatus;
}) {
  const res = await authFetch('/api/lms/admin/paths', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function adminUpdatePathStatusApi(slug: string, status: LmsPublishStatus) {
  const res = await authFetch(`/api/lms/admin/paths/${encodeURIComponent(slug)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return parseJsonOrThrow(res);
}

export async function adminUpsertLessonApi(payload: {
  lessonKey: string;
  pathSlug: string;
  title: string;
  estimatedMinutes?: number;
  status?: LmsPublishStatus;
  relatedToolRoute?: string;
  introduction?: string;
  technicalDefinition?: string;
}) {
  const res = await authFetch('/api/lms/admin/lessons', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function adminCreateTemplateApi(payload: {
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
  const res = await authFetch('/api/lms/admin/templates', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function adminCreateAssessmentApi(payload: {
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
  const res = await authFetch('/api/lms/admin/assessments', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}

export async function adminReviewSubmissionApi(
  submissionId: number,
  payload: {
    status: LmsSubmissionStatus;
    instructorScore: number;
    instructorFeedback: string;
  },
) {
  const res = await authFetch(`/api/lms/admin/submissions/${submissionId}/review`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res);
}
