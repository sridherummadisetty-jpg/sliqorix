import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Lock,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { LmsSubnavHeader } from '../components/lms/LmsSubnavHeader.tsx';
import {
  adminCreateAssessmentApi,
  adminCreateTemplateApi,
  adminReviewSubmissionApi,
  adminUpdatePathStatusApi,
  adminUpsertLessonApi,
  adminUpsertPathApi,
  fetchAdminOverviewApi,
} from '../utils/lmsApi.ts';
import type {
  AdminOverviewPayload,
  LmsAssessmentType,
  LmsProjectDifficulty,
  LmsPublishStatus,
  LmsSubmissionStatus,
} from '../types/lms.ts';

interface AdminLearningManagementPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isAuthenticated: boolean;
  onSignIn: () => void;
  isAdminOrInstructor?: boolean;
}

export function AdminLearningManagementPage({
  currentPath,
  onNavigate,
  isAuthenticated,
  onSignIn,
  isAdminOrInstructor = false,
}: AdminLearningManagementPageProps) {
  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null);
  const [tab, setTab] = useState<'submissions' | 'paths' | 'lessons' | 'templates' | 'assessments' | 'students'>('submissions');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Form states
  const [pathForm, setPathForm] = useState({
    slug: '',
    title: '',
    description: '',
    estimatedMinutes: 180,
    status: 'Published' as LmsPublishStatus,
  });
  const [lessonForm, setLessonForm] = useState({
    lessonKey: '',
    pathSlug: 'digital-electronics',
    title: '',
    estimatedMinutes: 25,
    status: 'Published' as LmsPublishStatus,
    relatedToolRoute: '/studio/hdl',
    introduction: '',
    technicalDefinition: '',
  });
  const [tplForm, setTplForm] = useState({
    slug: '',
    title: '',
    difficulty: 'Beginner' as LmsProjectDifficulty,
    category: 'RTL Design',
    status: 'Published' as LmsPublishStatus,
    objective: '',
    starterVerilog: 'module custom_ip (input wire a, output wire y);\n  assign y = ~a;\nendmodule\n',
    starterTestbench: '',
  });
  const [assessForm, setAssessForm] = useState({
    slug: '',
    title: '',
    assessmentType: 'quiz' as LmsAssessmentType,
    pathSlug: 'digital-electronics',
    difficulty: 'Beginner' as LmsProjectDifficulty,
    passingPercent: 70,
    maxAttempts: 3,
    status: 'Published' as LmsPublishStatus,
    questionPrompt: '',
    optionA: '',
    optionB: '',
    correctIndex: 0,
  });

  const [reviewDrafts, setReviewDrafts] = useState<
    Record<number, { status: LmsSubmissionStatus; score: number; feedback: string }>
  >({});

  const loadOverview = () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError(null);
    setForbidden(false);
    fetchAdminOverviewApi()
      .then((res) => setOverview(res))
      .catch((err: unknown) => {
        const status = (err as { status?: number })?.status;
        if (status === 403) {
          setForbidden(true);
        } else {
          setError(err instanceof Error ? err.message : 'Failed to load admin console.');
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const handleTogglePathStatus = async (slug: string, currentStatus: LmsPublishStatus) => {
    setStatusMsg(null);
    try {
      const next: LmsPublishStatus = currentStatus === 'Published' ? 'Draft' : 'Published';
      await adminUpdatePathStatusApi(slug, next);
      setStatusMsg(`Updated path "${slug}" to ${next}.`);
      loadOverview();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleSavePath = async () => {
    setStatusMsg(null);
    setError(null);
    try {
      await adminUpsertPathApi(pathForm);
      setPathForm({ slug: '', title: '', description: '', estimatedMinutes: 180, status: 'Published' });
      setStatusMsg('Learning path saved.');
      loadOverview();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save path.');
    }
  };

  const handleSaveLesson = async () => {
    setStatusMsg(null);
    setError(null);
    try {
      await adminUpsertLessonApi(lessonForm);
      setLessonForm({
        ...lessonForm,
        lessonKey: '',
        title: '',
        introduction: '',
        technicalDefinition: '',
      });
      setStatusMsg('Lesson saved to PostgreSQL.');
      loadOverview();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save lesson.');
    }
  };

  const handleSaveTemplate = async () => {
    setStatusMsg(null);
    setError(null);
    try {
      await adminCreateTemplateApi({
        ...tplForm,
        problemStatement: tplForm.objective,
      });
      setTplForm({ ...tplForm, slug: '', title: '', objective: '' });
      setStatusMsg('Project template published.');
      loadOverview();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create project template.');
    }
  };

  const handleSaveAssessment = async () => {
    setStatusMsg(null);
    setError(null);
    try {
      await adminCreateAssessmentApi({
        slug: assessForm.slug,
        title: assessForm.title,
        assessmentType: assessForm.assessmentType,
        pathSlug: assessForm.pathSlug,
        difficulty: assessForm.difficulty,
        passingPercent: assessForm.passingPercent,
        maxAttempts: assessForm.maxAttempts,
        status: assessForm.status,
        questionPrompt: assessForm.questionPrompt,
        questionOptions: [assessForm.optionA || 'True', assessForm.optionB || 'False'],
        correctIndex: assessForm.correctIndex,
      });
      setAssessForm({ ...assessForm, slug: '', title: '', questionPrompt: '', optionA: '', optionB: '' });
      setStatusMsg('Assessment created.');
      loadOverview();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create assessment.');
    }
  };

  const handleSubmitReview = async (submissionId: number) => {
    const draft = reviewDrafts[submissionId] ?? {
      status: 'approved' as LmsSubmissionStatus,
      score: 90,
      feedback: 'Verified RTL structure and testbench behavior.',
    };
    setStatusMsg(null);
    setError(null);
    try {
      await adminReviewSubmissionApi(submissionId, {
        status: draft.status,
        instructorScore: draft.score,
        instructorFeedback: draft.feedback,
      });
      setStatusMsg(`Submission #${submissionId} reviewed (${draft.status}).`);
      loadOverview();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to review submission.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200 pb-12">
      <LmsSubnavHeader
        currentPath={currentPath}
        onNavigate={onNavigate}
        title="Admin & Instructor Learning Management"
        subtitle="Role-protected console for managing VLSI learning paths, lessons, project templates, assessments, and student project reviews."
        isAdminOrInstructor={isAdminOrInstructor}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {!isAuthenticated ? (
          <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-8 text-center max-w-lg mx-auto">
            <ShieldCheck className="w-10 h-10 text-[#38BDF8] mx-auto mb-3" />
            <p className="text-sm text-slate-300">
              Sign in with an Admin or Instructor account to access learning management controls.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="mt-4 px-4 py-2 text-xs font-medium bg-[#1D4ED8] hover:bg-[#2563EB] text-white rounded"
            >
              Sign In with Google
            </button>
          </div>
        ) : forbidden ? (
          <div className="bg-[#1B1216] border border-red-900/60 rounded-md p-8 text-center max-w-lg mx-auto">
            <Lock className="w-10 h-10 text-red-400 mx-auto mb-3" />
            <h2 className="text-base font-semibold text-red-200">
              Access Restricted — Instructor / Admin Role Required
            </h2>
            <p className="text-xs text-red-300/80 mt-2">
              Your account is signed in with a standard Student role. Administrative learning
              management endpoints enforce server-side role authorization and returned 403
              Forbidden.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/student/dashboard')}
              className="mt-4 px-4 py-2 text-xs font-medium bg-[#162235] border border-[#2B486B] text-[#38BDF8] rounded"
            >
              Return to Student Dashboard
            </button>
          </div>
        ) : loading ? (
          <div className="h-72 bg-[#11151E] border border-[#1E2534] rounded-md animate-pulse" />
        ) : overview ? (
          <>
            {error && (
              <div className="p-3 bg-[#1B1216] border border-red-900/60 text-red-300 text-xs rounded">
                {error}
              </div>
            )}
            {statusMsg && (
              <div className="p-3 bg-[#10241D] border border-emerald-800/70 text-emerald-200 text-xs rounded flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{statusMsg}</span>
              </div>
            )}

            {/* Admin KPI Strip */}
            <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
              {[
                { label: 'Students', val: overview.counts.students },
                { label: 'Paths', val: overview.counts.paths },
                { label: 'Lessons', val: overview.counts.lessons },
                { label: 'Templates', val: overview.counts.templates },
                { label: 'Assessments', val: overview.counts.assessments },
                { label: 'Pending Reviews', val: overview.counts.pendingSubmissions },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-[#11151E] border border-[#1E2534] rounded p-3">
                  <div className="text-[11px] font-mono text-slate-400">{kpi.label}</div>
                  <div className="text-xl font-mono tabular-nums font-semibold text-slate-100 mt-1">
                    {kpi.val}
                  </div>
                </div>
              ))}
            </div>

            {/* Section Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-[#1E2534] pb-3">
              {(
                [
                  ['submissions', 'Project Reviews'],
                  ['paths', 'Learning Paths'],
                  ['lessons', 'Lessons'],
                  ['templates', 'Project Templates'],
                  ['assessments', 'Assessments'],
                  ['students', 'Student Progress'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded border ${
                    tab === key
                      ? 'bg-[#162235] border-[#2B486B] text-[#38BDF8]'
                      : 'bg-[#11151E] border-[#1E2534] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* TAB 1: Project Submission Review */}
            {tab === 'submissions' && (
              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-5 space-y-4">
                <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-[#38BDF8]" />
                  Student Project Submissions ({overview.submissions.length})
                </h2>
                {overview.submissions.length === 0 ? (
                  <p className="text-xs text-slate-400">No student project submissions yet.</p>
                ) : (
                  <div className="space-y-3">
                    {overview.submissions.map((sub) => {
                      const draft = reviewDrafts[sub.id] ?? {
                        status: sub.status === 'submitted' ? 'approved' : sub.status,
                        score: sub.instructorScore ?? 90,
                        feedback: sub.instructorFeedback || '',
                      };
                      return (
                        <div
                          key={sub.id}
                          className="p-4 bg-[#0D1119] border border-[#1E2534] rounded space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div>
                              <span className="font-semibold text-slate-100">
                                {sub.projectTitle}
                              </span>{' '}
                              <span className="text-slate-400">
                                by {sub.studentName} ({sub.studentEmail})
                              </span>
                            </div>
                            <span className="font-mono text-[#38BDF8]">
                              Status: {sub.status.toUpperCase()} • Auto-Test:{' '}
                              {sub.autoTestPassed ? 'PASSED' : 'NOT PASSED'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400">{sub.autoTestSummary}</p>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-[#1E2534]">
                            <select
                              value={draft.status}
                              onChange={(e) =>
                                setReviewDrafts((prev) => ({
                                  ...prev,
                                  [sub.id]: {
                                    ...draft,
                                    status: e.target.value as LmsSubmissionStatus,
                                  },
                                }))
                              }
                              className="sm:col-span-2 bg-[#080B10] border border-[#243044] rounded px-2 py-1.5 text-xs text-slate-200"
                            >
                              <option value="approved">Approved</option>
                              <option value="reviewed">Reviewed</option>
                              <option value="needs_revision">Needs Revision</option>
                            </select>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={draft.score}
                              onChange={(e) =>
                                setReviewDrafts((prev) => ({
                                  ...prev,
                                  [sub.id]: { ...draft, score: Number(e.target.value) },
                                }))
                              }
                              className="sm:col-span-2 bg-[#080B10] border border-[#243044] rounded px-2 py-1.5 text-xs font-mono text-slate-200"
                              placeholder="Score 0-100"
                            />
                            <input
                              type="text"
                              value={draft.feedback}
                              onChange={(e) =>
                                setReviewDrafts((prev) => ({
                                  ...prev,
                                  [sub.id]: { ...draft, feedback: e.target.value },
                                }))
                              }
                              placeholder="Instructor review feedback..."
                              className="sm:col-span-6 bg-[#080B10] border border-[#243044] rounded px-2.5 py-1.5 text-xs text-slate-200"
                            />
                            <button
                              type="button"
                              onClick={() => handleSubmitReview(sub.id)}
                              className="sm:col-span-2 px-3 py-1.5 text-xs font-medium bg-[#1D4ED8] hover:bg-[#2563EB] text-white rounded"
                            >
                              Save Grade
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: Learning Paths Management */}
            {tab === 'paths' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-slate-100">
                    Existing Paths (Draft vs Published)
                  </h2>
                  {overview.paths.map((p) => (
                    <div
                      key={p.slug}
                      className="p-3 bg-[#0D1119] border border-[#1E2534] rounded flex items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-100">{p.title}</div>
                        <div className="text-[11px] font-mono text-slate-500">
                          {p.slug} • {p.lessonCount} lessons
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTogglePathStatus(p.slug, p.status)}
                        className={`px-2.5 py-1 text-[11px] font-mono rounded border ${
                          p.status === 'Published'
                            ? 'bg-[#10241D] border-emerald-800 text-emerald-300'
                            : 'bg-[#261E11] border-amber-800 text-amber-300'
                        }`}
                      >
                        {p.status}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-[#38BDF8]" /> Create / Update Learning Path
                  </h2>
                  <input
                    type="text"
                    placeholder="Slug (e.g. analog-cmos-basics)"
                    value={pathForm.slug}
                    onChange={(e) => setPathForm({ ...pathForm, slug: e.target.value })}
                    className="w-full bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-xs font-mono text-slate-200"
                  />
                  <input
                    type="text"
                    placeholder="Path Title"
                    value={pathForm.title}
                    onChange={(e) => setPathForm({ ...pathForm, title: e.target.value })}
                    className="w-full bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-xs text-slate-200"
                  />
                  <textarea
                    rows={3}
                    placeholder="Description"
                    value={pathForm.description}
                    onChange={(e) => setPathForm({ ...pathForm, description: e.target.value })}
                    className="w-full bg-[#0B0E14] border border-[#243044] rounded p-2.5 text-xs text-slate-200"
                  />
                  <div className="flex gap-2">
                    <select
                      value={pathForm.status}
                      onChange={(e) =>
                        setPathForm({ ...pathForm, status: e.target.value as LmsPublishStatus })
                      }
                      className="bg-[#0B0E14] border border-[#243044] rounded px-3 py-1.5 text-xs text-slate-200"
                    >
                      <option value="Published">Published</option>
                      <option value="Draft">Draft</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleSavePath}
                      className="px-4 py-1.5 text-xs font-medium bg-[#1D4ED8] hover:bg-[#2563EB] text-white rounded"
                    >
                      Save Path
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Lessons */}
            {tab === 'lessons' && (
              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-5 space-y-4">
                <h2 className="text-sm font-semibold text-slate-100">
                  Add / Update Lesson ({overview.lessons.length} total)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Lesson Key (e.g. vh-fsm-coding)"
                    value={lessonForm.lessonKey}
                    onChange={(e) => setLessonForm({ ...lessonForm, lessonKey: e.target.value })}
                    className="bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-xs font-mono text-slate-200"
                  />
                  <select
                    value={lessonForm.pathSlug}
                    onChange={(e) => setLessonForm({ ...lessonForm, pathSlug: e.target.value })}
                    className="bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-xs text-slate-200"
                  >
                    {overview.paths.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Lesson Title"
                    value={lessonForm.title}
                    onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                    className="bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-xs text-slate-200"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Topic Introduction"
                  value={lessonForm.introduction}
                  onChange={(e) => setLessonForm({ ...lessonForm, introduction: e.target.value })}
                  className="w-full bg-[#0B0E14] border border-[#243044] rounded p-2.5 text-xs text-slate-200"
                />
                <button
                  type="button"
                  onClick={handleSaveLesson}
                  className="px-4 py-2 text-xs font-medium bg-[#1D4ED8] hover:bg-[#2563EB] text-white rounded"
                >
                  Save Lesson
                </button>
              </div>
            )}

            {/* TAB 4: Project Templates */}
            {tab === 'templates' && (
              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-5 space-y-3">
                <h2 className="text-sm font-semibold text-slate-100">
                  Create Guided VLSI Project Template ({overview.templates.length} active)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Slug (e.g. custom-barrel-shifter)"
                    value={tplForm.slug}
                    onChange={(e) => setTplForm({ ...tplForm, slug: e.target.value })}
                    className="bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-xs font-mono text-slate-200"
                  />
                  <input
                    type="text"
                    placeholder="Project Title"
                    value={tplForm.title}
                    onChange={(e) => setTplForm({ ...tplForm, title: e.target.value })}
                    className="bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-xs text-slate-200"
                  />
                  <select
                    value={tplForm.difficulty}
                    onChange={(e) =>
                      setTplForm({ ...tplForm, difficulty: e.target.value as LmsProjectDifficulty })
                    }
                    className="bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-xs text-slate-200"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <input
                  type="text"
                  placeholder="Objective / Problem Statement"
                  value={tplForm.objective}
                  onChange={(e) => setTplForm({ ...tplForm, objective: e.target.value })}
                  className="w-full bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-xs text-slate-200"
                />
                <textarea
                  rows={4}
                  value={tplForm.starterVerilog}
                  onChange={(e) => setTplForm({ ...tplForm, starterVerilog: e.target.value })}
                  className="w-full bg-[#080B10] border border-[#243044] rounded p-2.5 text-xs font-mono text-slate-200"
                />
                <button
                  type="button"
                  onClick={handleSaveTemplate}
                  className="px-4 py-2 text-xs font-medium bg-[#1D4ED8] hover:bg-[#2563EB] text-white rounded"
                >
                  Save Project Template
                </button>
              </div>
            )}

            {/* TAB 5: Assessments */}
            {tab === 'assessments' && (
              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-5 space-y-3">
                <h2 className="text-sm font-semibold text-slate-100">
                  Create Assessment ({overview.assessments.length} configured)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <input
                    type="text"
                    placeholder="Slug"
                    value={assessForm.slug}
                    onChange={(e) => setAssessForm({ ...assessForm, slug: e.target.value })}
                    className="bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-xs font-mono text-slate-200"
                  />
                  <input
                    type="text"
                    placeholder="Assessment Title"
                    value={assessForm.title}
                    onChange={(e) => setAssessForm({ ...assessForm, title: e.target.value })}
                    className="bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-xs text-slate-200"
                  />
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={assessForm.passingPercent}
                    onChange={(e) =>
                      setAssessForm({ ...assessForm, passingPercent: Number(e.target.value) })
                    }
                    className="bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-xs font-mono text-slate-200"
                  />
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={assessForm.maxAttempts}
                    onChange={(e) =>
                      setAssessForm({ ...assessForm, maxAttempts: Number(e.target.value) })
                    }
                    className="bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-xs font-mono text-slate-200"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Initial MCQ Prompt"
                  value={assessForm.questionPrompt}
                  onChange={(e) => setAssessForm({ ...assessForm, questionPrompt: e.target.value })}
                  className="w-full bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-xs text-slate-200"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Option 1 (Correct by default)"
                    value={assessForm.optionA}
                    onChange={(e) => setAssessForm({ ...assessForm, optionA: e.target.value })}
                    className="bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-xs text-slate-200"
                  />
                  <input
                    type="text"
                    placeholder="Option 2"
                    value={assessForm.optionB}
                    onChange={(e) => setAssessForm({ ...assessForm, optionB: e.target.value })}
                    className="bg-[#0B0E14] border border-[#243044] rounded px-3 py-2 text-xs text-slate-200"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSaveAssessment}
                  className="px-4 py-2 text-xs font-medium bg-[#1D4ED8] hover:bg-[#2563EB] text-white rounded"
                >
                  Create Assessment
                </button>
              </div>
            )}

            {/* TAB 6: Student Progress Summaries */}
            {tab === 'students' && (
              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-5">
                <h2 className="text-sm font-semibold text-slate-100 mb-3 flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#38BDF8]" />
                  Registered Learners Progress Summary
                </h2>
                <div className="overflow-x-auto border border-[#1E2534] rounded">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#0D1119] font-mono text-slate-400">
                      <tr>
                        <th className="px-3 py-2">Student</th>
                        <th className="px-3 py-2">Role</th>
                        <th className="px-3 py-2">Lessons</th>
                        <th className="px-3 py-2">Passed Quizzes</th>
                        <th className="px-3 py-2">Projects</th>
                        <th className="px-3 py-2">Approved</th>
                        <th className="px-3 py-2">Badges</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E2534] font-mono">
                      {overview.studentSummaries.map((s) => (
                        <tr key={s.userId} className="bg-[#11151E]">
                          <td className="px-3 py-2 font-sans">
                            <div className="text-slate-200 font-medium">{s.displayName}</div>
                            <div className="text-[11px] text-slate-500">{s.email}</div>
                          </td>
                          <td className="px-3 py-2 text-slate-400">{s.role}</td>
                          <td className="px-3 py-2 text-slate-200">{s.completedLessons}</td>
                          <td className="px-3 py-2 text-emerald-400">{s.passedAssessments}</td>
                          <td className="px-3 py-2 text-slate-200">{s.projectsCreated}</td>
                          <td className="px-3 py-2 text-cyan-400">{s.approvedProjects}</td>
                          <td className="px-3 py-2 text-amber-400">{s.achievementsEarned}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
