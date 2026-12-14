import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  Flame,
  FolderGit2,
  LogIn,
  Play,
} from 'lucide-react';
import { LmsSubnavHeader } from '../components/lms/LmsSubnavHeader.tsx';
import { fetchStudentDashboard } from '../utils/lmsApi.ts';
import type { StudentDashboardPayload } from '../types/lms.ts';

interface StudentDashboardPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isAuthenticated: boolean;
  onSignIn: () => void;
  isAdminOrInstructor?: boolean;
}

export function StudentDashboardPage({
  currentPath,
  onNavigate,
  isAuthenticated,
  onSignIn,
  isAdminOrInstructor = false,
}: StudentDashboardPageProps) {
  const [data, setData] = useState<StudentDashboardPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setData(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchStudentDashboard()
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load student dashboard.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200 pb-12">
      <LmsSubnavHeader
        currentPath={currentPath}
        onNavigate={onNavigate}
        title="Student Learning Dashboard"
        subtitle="Real-time VLSI learning progress, project workspace history, and assessment readiness computed from your account records."
        isAdminOrInstructor={isAdminOrInstructor}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {!isAuthenticated ? (
          <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-8 text-center max-w-xl mx-auto mt-8">
            <Cpu className="w-10 h-10 text-[#38BDF8] mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-slate-100">
              Sign In to Track Your VLSI Engineering Progress
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Your learning paths, completed lessons, versioned Verilog projects, assessment scores,
              and earned achievements are saved securely to your personal VLSI Studio account.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#1D4ED8] hover:bg-[#2563EB] text-white rounded transition-colors"
              >
                <LogIn className="w-4 h-4" />
                Sign In with Google
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/learning/paths')}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#161C29] hover:bg-[#1E2638] border border-[#28334A] text-slate-200 rounded transition-colors"
              >
                Browse Curriculum First
              </button>
            </div>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 bg-[#11151E] border border-[#1E2534] rounded-md animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="bg-[#1B1216] border border-red-900/60 text-red-300 rounded-md p-4 text-sm">
            {error}
          </div>
        ) : data ? (
          <div className="space-y-6">
            {/* Welcome & Profile Summary */}
            <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
                  Welcome back, {data.user.role}
                </p>
                <h2 className="text-xl font-semibold text-slate-100 mt-0.5">
                  {data.user.displayName}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  {data.user.email}
                  {data.user.institution ? ` • ${data.user.institution}` : ''} • Focus:{' '}
                  {data.user.focusTrack}
                </p>
              </div>
              <div className="flex items-center gap-5">
                <div className="text-right">
                  <div className="text-xs text-slate-400">Active Streak</div>
                  <div className="text-lg font-mono tabular-nums font-semibold text-amber-400 flex items-center justify-end gap-1">
                    <Flame className="w-4 h-4" />
                    {data.metrics.activeStreakDays}d
                  </div>
                </div>
                <div className="text-right border-l border-[#1E2534] pl-5">
                  <div className="text-xs text-slate-400">Overall Completion</div>
                  <div className="text-lg font-mono tabular-nums font-semibold text-[#38BDF8]">
                    {data.metrics.overallProgressPercent}%
                  </div>
                </div>
              </div>
            </div>

            {/* Key Real Database Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Lessons Completed</span>
                  <BookOpen className="w-4 h-4 text-[#38BDF8]" />
                </div>
                <div className="text-2xl font-mono tabular-nums font-semibold text-slate-100 mt-2">
                  {data.metrics.completedLessons}
                  <span className="text-sm text-slate-500">
                    /{data.metrics.totalPublishedLessons}
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {data.metrics.completedPathsCount} paths completed •{' '}
                  {data.metrics.inProgressPathsCount} in progress
                </div>
              </div>

              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Assessments Passed</span>
                  <ClipboardCheck className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-2xl font-mono tabular-nums font-semibold text-slate-100 mt-2">
                  {data.metrics.passedAssessmentsCount}
                  <span className="text-sm text-slate-500">
                    /{data.metrics.completedAssessmentsCount} attempted
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {data.metrics.totalLearningActivities} logged learning activities
                </div>
              </div>

              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>VLSI Projects</span>
                  <FolderGit2 className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="text-2xl font-mono tabular-nums font-semibold text-slate-100 mt-2">
                  {data.metrics.totalProjectsCount}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {data.metrics.submittedProjectsCount} submitted •{' '}
                  {data.metrics.simulationRunsCount} simulation runs
                </div>
              </div>

              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Achievements</span>
                  <Award className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-2xl font-mono tabular-nums font-semibold text-slate-100 mt-2">
                  {data.metrics.earnedAchievementsCount}
                  <span className="text-sm text-slate-500">
                    /{data.metrics.totalAchievementsCount}
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {data.user.xp} engineering XP verified
                </div>
              </div>
            </div>

            {/* Learning Paths Progress + Upcoming Tasks */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-[#11151E] border border-[#1E2534] rounded-md p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-slate-100">
                    Structured VLSI Learning Paths
                  </h3>
                  <button
                    type="button"
                    onClick={() => onNavigate('/learning/paths')}
                    className="text-xs text-[#38BDF8] hover:underline flex items-center gap-1"
                  >
                    View all paths <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-3">
                  {data.pathProgress.map((p) => (
                    <div
                      key={p.slug}
                      className="p-3 bg-[#0D1119] border border-[#1E2534] rounded"
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium text-slate-200">{p.title}</span>
                        <span className="font-mono tabular-nums text-slate-400">
                          {p.completedLessons}/{p.totalLessons} lessons ({p.completionPercent}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-[#1B2230] rounded overflow-hidden">
                        <div
                          className="h-full bg-[#38BDF8]"
                          style={{ width: `${p.completionPercent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-5 space-y-4">
                <h3 className="text-sm font-semibold text-slate-100">Upcoming Tasks</h3>
                {data.upcomingTasks.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    All tracked lessons, assessments, and active projects are up to date.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {data.upcomingTasks.map((task, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onNavigate(task.route)}
                        className="w-full text-left p-3 bg-[#0D1119] hover:bg-[#151C2A] border border-[#1E2534] rounded transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-slate-100">
                            {task.title}
                          </span>
                          <span className="text-[11px] font-mono text-[#38BDF8] shrink-0">
                            {task.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">{task.reason}</p>
                      </button>
                    ))}
                  </div>
                )}

                <div className="pt-3 border-t border-[#1E2534]">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Recommended Next Topics
                  </h4>
                  <div className="space-y-2">
                    {data.recommendedNextTopics.map((topic) => (
                      <button
                        key={topic.lessonKey}
                        type="button"
                        onClick={() => onNavigate(topic.route)}
                        className="w-full flex items-center justify-between gap-2 text-left px-2.5 py-2 bg-[#0D1119] hover:bg-[#151C2A] border border-[#1E2534] rounded text-xs"
                      >
                        <span className="text-slate-200 truncate">{topic.title}</span>
                        <span className="font-mono text-[11px] text-slate-500 shrink-0">
                          ~{topic.estimatedMinutes}m
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Projects & Recent Simulations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-slate-100">Recent VLSI Projects</h3>
                  <button
                    type="button"
                    onClick={() => onNavigate('/projects/library')}
                    className="text-xs text-[#38BDF8] hover:underline"
                  >
                    New from Library
                  </button>
                </div>
                {data.recentProjects.length === 0 ? (
                  <div className="text-xs text-slate-400 py-4">
                    No student projects created yet. Launch a guided template from the{' '}
                    <button
                      type="button"
                      onClick={() => onNavigate('/projects/library')}
                      className="text-[#38BDF8] hover:underline"
                    >
                      Project Library
                    </button>
                    .
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {data.recentProjects.map((proj) => (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => onNavigate(`/projects/workspace/${proj.id}`)}
                        className="w-full text-left p-3 bg-[#0D1119] hover:bg-[#151C2A] border border-[#1E2534] rounded transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-100">
                            {proj.title}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">
                            v{proj.versionCount}
                            {proj.latestSubmissionStatus ? ` • ${proj.latestSubmissionStatus}` : ''}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 truncate">
                          {proj.lastSimSummary || 'Not simulated yet'}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-slate-100">
                    Recent Simulations &amp; Activity Log
                  </h3>
                  <button
                    type="button"
                    onClick={() => onNavigate('/student/progress')}
                    className="text-xs text-[#38BDF8] hover:underline"
                  >
                    Full Analytics
                  </button>
                </div>
                {data.recentSimulations.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {data.recentSimulations.slice(0, 4).map((sim) => (
                      <div
                        key={sim.id}
                        className="p-2.5 bg-[#0D1119] border border-[#1E2534] rounded flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Play className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                          <span className="truncate text-slate-200">{sim.moduleName}</span>
                        </div>
                        <span className="font-mono text-[11px] text-slate-400 shrink-0">
                          {sim.status} • {sim.durationMs}ms
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {data.recentActivities.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3">
                    No activity recorded yet. Complete a lesson or attempt an assessment to start
                    building your learning record.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {data.recentActivities.slice(0, 5).map((act) => (
                      <div
                        key={act.id}
                        className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-[#1A2130] last:border-0"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {act.outcome === 'completed' || act.outcome === 'passed' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <Activity className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          )}
                          <span className="truncate text-slate-300">{act.title}</span>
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
          </div>
        ) : null}
      </div>
    </div>
  );
}
