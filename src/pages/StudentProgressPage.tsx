import { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  TrendingUp,
} from 'lucide-react';
import { LmsSubnavHeader } from '../components/lms/LmsSubnavHeader.tsx';
import { fetchStudentProgressApi } from '../utils/lmsApi.ts';
import type { StudentProgressPayload } from '../types/lms.ts';

interface StudentProgressPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isAuthenticated: boolean;
  onSignIn: () => void;
  isAdminOrInstructor?: boolean;
}

export function StudentProgressPage({
  currentPath,
  onNavigate,
  isAuthenticated,
  onSignIn,
  isAdminOrInstructor = false,
}: StudentProgressPageProps) {
  const [data, setData] = useState<StudentProgressPayload | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setData(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchStudentProgressApi(page, 12)
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load progress analytics.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, page]);

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200 pb-12">
      <LmsSubnavHeader
        currentPath={currentPath}
        onNavigate={onNavigate}
        title="Student Progress & Mastery Analytics"
        subtitle="Strict separation between Attempted, Passed, Failed, and Completed activities computed directly from PostgreSQL."
        isAdminOrInstructor={isAdminOrInstructor}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {!isAuthenticated ? (
          <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-8 text-center max-w-lg mx-auto">
            <TrendingUp className="w-10 h-10 text-[#38BDF8] mx-auto mb-3" />
            <p className="text-sm text-slate-300">
              Sign in to view your detailed VLSI learning analytics and performance history.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="mt-4 px-4 py-2 text-xs font-medium bg-[#1D4ED8] hover:bg-[#2563EB] text-white rounded"
            >
              Sign In with Google
            </button>
          </div>
        ) : loading ? (
          <div className="h-72 bg-[#11151E] border border-[#1E2534] rounded-md animate-pulse" />
        ) : error ? (
          <div className="p-4 bg-[#1B1216] border border-red-900/60 text-red-300 text-xs rounded">
            {error}
          </div>
        ) : data ? (
          <>
            {/* Strict Outcome Summary Row */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4">
                <div className="text-[11px] font-mono text-slate-400">LESSONS COMPLETED</div>
                <div className="text-xl font-mono tabular-nums font-semibold text-slate-100 mt-1">
                  {data.summary.lessonsCompleted}/{data.summary.lessonsTotal}
                </div>
              </div>
              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4">
                <div className="text-[11px] font-mono text-emerald-400">ASSESSMENTS PASSED</div>
                <div className="text-xl font-mono tabular-nums font-semibold text-emerald-300 mt-1">
                  {data.summary.assessmentsPassed}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {data.summary.assessmentsFailed} failed • {data.summary.assessmentsAttempted}{' '}
                  attempted
                </div>
              </div>
              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4">
                <div className="text-[11px] font-mono text-cyan-400">PROJECTS VERIFIED</div>
                <div className="text-xl font-mono tabular-nums font-semibold text-slate-100 mt-1">
                  {data.summary.projectsApproved}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  of {data.summary.projectsCreated} created
                </div>
              </div>
              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4">
                <div className="text-[11px] font-mono text-slate-400">SIMULATION RUNS</div>
                <div className="text-xl font-mono tabular-nums font-semibold text-slate-100 mt-1">
                  {data.summary.simulationsRun}
                </div>
              </div>
              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4">
                <div className="text-[11px] font-mono text-amber-400">REAL STREAK</div>
                <div className="text-xl font-mono tabular-nums font-semibold text-amber-300 mt-1 flex items-center gap-1">
                  <Flame className="w-4 h-4" />
                  {data.summary.activeStreakDays}d
                </div>
              </div>
            </div>

            {/* SVG Bar Chart: Path Completion Progress */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-[#11151E] border border-[#1E2534] rounded-md p-5">
                <h2 className="text-sm font-semibold text-slate-100 mb-4">
                  Learning Path Completion Chart
                </h2>
                <svg viewBox="0 0 560 220" className="w-full h-auto" role="img" aria-label="Learning path progress chart">
                  <rect x="0" y="0" width="560" height="220" fill="#0B0E14" rx="4" />
                  {data.pathBreakdown.map((p, idx) => {
                    const y = 20 + idx * 32;
                    const barW = Math.round((p.completionPercent / 100) * 290);
                    return (
                      <g key={p.slug} fontFamily="ui-monospace, SFMono-Regular, monospace">
                        <text x="14" y={y + 14} fill="#CBD5E1" fontSize="10">
                          {p.title.replace(/^Path \d+:\s*/, '').slice(0, 24)}
                        </text>
                        <rect x="190" y={y + 3} width="290" height="14" rx="2" fill="#172030" />
                        <rect x="190" y={y + 3} width={barW} height="14" rx="2" fill="#38BDF8" />
                        <text x="492" y={y + 14} fill="#94A3B8" fontSize="10">
                          {p.completedLessons}/{p.totalLessons} ({p.completionPercent}%)
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Topic Strengths & Improvement Areas */}
              <div className="lg:col-span-5 bg-[#11151E] border border-[#1E2534] rounded-md p-5 space-y-4">
                <h2 className="text-sm font-semibold text-slate-100">
                  Topic Strengths &amp; Improvement Areas
                </h2>
                {data.topicPerformance.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Complete at least one graded assessment to compute topic-wise strengths and
                    improvement areas. Opening lessons alone is never treated as mastery.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-52 overflow-y-auto">
                    {data.topicPerformance.map((t) => (
                      <div
                        key={t.topic}
                        className="p-2.5 bg-[#0D1119] border border-[#1E2534] rounded flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-medium text-slate-200">{t.topic}</div>
                          <div className="text-[11px] font-mono text-slate-500">
                            {t.passed}/{t.attempted} passed • avg {t.averageScore}%
                          </div>
                        </div>
                        <span
                          className={`text-[11px] font-mono ${
                            t.classification === 'Strength'
                              ? 'text-emerald-400'
                              : t.classification === 'Developing'
                                ? 'text-amber-400'
                                : 'text-red-400'
                          }`}
                        >
                          {t.classification}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {data.recommendations.length > 0 && (
                  <div className="pt-3 border-t border-[#1E2534]">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-[#38BDF8] mb-2">
                      Next Recommended Actions
                    </h3>
                    <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                      {data.recommendations.map((rec, i) => (
                        <li key={i}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Paginated Assessment History & Activity Log */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-100">
                    Assessment Submission History ({data.assessmentHistory.total})
                  </h2>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="p-1 bg-[#0D1119] border border-[#1E2534] rounded disabled:opacity-40"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[11px] font-mono px-1.5">Page {page}</span>
                    <button
                      type="button"
                      disabled={page * data.assessmentHistory.limit >= data.assessmentHistory.total}
                      onClick={() => setPage((p) => p + 1)}
                      className="p-1 bg-[#0D1119] border border-[#1E2534] rounded disabled:opacity-40"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {data.assessmentHistory.items.length === 0 ? (
                  <p className="text-xs text-slate-400">No assessment attempts recorded yet.</p>
                ) : (
                  <div className="divide-y divide-[#1E2534] text-xs">
                    {data.assessmentHistory.items.map((item) => (
                      <div key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-medium text-slate-200 truncate">
                            {item.assessmentTitle}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500">
                            Attempt #{item.attemptNumber} • {item.evaluationSource}
                          </div>
                        </div>
                        <span
                          className={`font-mono shrink-0 ${
                            item.status === 'passed'
                              ? 'text-emerald-400'
                              : item.status === 'tool_unavailable'
                                ? 'text-amber-400'
                                : 'text-red-400'
                          }`}
                        >
                          {item.status.toUpperCase()} ({item.scorePercent}%)
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-5 space-y-3">
                <h2 className="text-sm font-semibold text-slate-100">
                  Recent Learning Activities ({data.activityHistory.total})
                </h2>
                {data.activityHistory.items.length === 0 ? (
                  <p className="text-xs text-slate-400">No activity events recorded yet.</p>
                ) : (
                  <div className="divide-y divide-[#1E2534] text-xs">
                    {data.activityHistory.items.map((act) => (
                      <div key={act.id} className="py-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {act.outcome === 'completed' || act.outcome === 'passed' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <Activity className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          )}
                          <span className="text-slate-300 truncate">{act.title}</span>
                        </div>
                        <span className="font-mono text-[11px] text-slate-500 shrink-0">
                          {act.outcome}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
