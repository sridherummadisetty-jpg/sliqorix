import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Layers,
} from 'lucide-react';
import { LmsSubnavHeader } from '../components/lms/LmsSubnavHeader.tsx';
import { enrollLearningPathApi, fetchLmsCatalog } from '../utils/lmsApi.ts';
import type { LmsLearningPathSummary } from '../types/lms.ts';

interface LearningPathsPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isAuthenticated: boolean;
  onSignIn: () => void;
  isAdminOrInstructor?: boolean;
}

export function LearningPathsPage({
  currentPath,
  onNavigate,
  isAuthenticated,
  onSignIn,
  isAdminOrInstructor = false,
}: LearningPathsPageProps) {
  const [paths, setPaths] = useState<LmsLearningPathSummary[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('digital-electronics');
  const [loading, setLoading] = useState(true);
  const [enrollingSlug, setEnrollingSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCatalog = () => {
    setLoading(true);
    fetchLmsCatalog()
      .then((res) => {
        setPaths(res.paths);
        if (res.paths.length > 0 && !res.paths.some((p) => p.slug === selectedSlug)) {
          setSelectedSlug(res.paths[0].slug);
        }
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Failed to load learning paths.'),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCatalog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const activePath = paths.find((p) => p.slug === selectedSlug) ?? paths[0] ?? null;

  const handleEnroll = async (slug: string) => {
    if (!isAuthenticated) {
      onSignIn();
      return;
    }
    setEnrollingSlug(slug);
    setError(null);
    try {
      await enrollLearningPathApi(slug);
      loadCatalog();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Enrollment failed.');
    } finally {
      setEnrollingSlug(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200 pb-12">
      <LmsSubnavHeader
        currentPath={currentPath}
        onNavigate={onNavigate}
        title="Structured VLSI Learning Paths"
        subtitle="Six sequential engineering tracks from Digital Electronics and Verilog HDL through Synthesis, Physical Design, and DFT."
        isAdminOrInstructor={isAdminOrInstructor}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {error && (
          <div className="mb-4 p-3 bg-[#1B1216] border border-red-900/60 text-red-300 text-xs rounded">
            {error}
          </div>
        )}

        {loading ? (
          <div className="h-64 bg-[#11151E] border border-[#1E2534] rounded-md animate-pulse" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Path Selector Column */}
            <div className="lg:col-span-4 space-y-2.5">
              {paths.map((path) => {
                const selected = activePath?.slug === path.slug;
                return (
                  <button
                    key={path.slug}
                    type="button"
                    onClick={() => setSelectedSlug(path.slug)}
                    className={`w-full text-left p-4 rounded-md border transition-colors ${
                      selected
                        ? 'bg-[#131C2B] border-[#38BDF8]'
                        : 'bg-[#11151E] border-[#1E2534] hover:border-[#2E3A52]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-sm font-semibold text-slate-100">{path.title}</h2>
                      <span className="text-[11px] font-mono tabular-nums text-[#38BDF8] shrink-0">
                        {path.completionPercent}%
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{path.description}</p>
                    <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>
                        {path.completedLessons}/{path.lessonCount} lessons
                      </span>
                      <span>Est. ~{Math.round(path.estimatedMinutes / 60)}h</span>
                    </div>
                    <div className="mt-1.5 w-full h-1 bg-[#1C2434] rounded overflow-hidden">
                      <div
                        className="h-full bg-[#38BDF8]"
                        style={{ width: `${path.completionPercent}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Path Detail & Lessons */}
            <div className="lg:col-span-8">
              {activePath && (
                <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-6 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1E2534] pb-4">
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex items-center gap-2 text-xs font-mono text-[#38BDF8]">
                        <Layers className="w-3.5 h-3.5" />
                        <span>Track {activePath.orderIndex} of {paths.length}</span>
                        <span className="text-slate-500">•</span>
                        <span className="text-slate-400">
                          {activePath.enrollmentStatus === 'completed'
                            ? 'Completed'
                            : activePath.enrolled
                              ? 'Enrolled'
                              : 'Not Enrolled'}
                        </span>
                      </div>
                      <h2 className="text-xl font-semibold text-slate-100">{activePath.title}</h2>
                      <p className="text-sm text-slate-300">{activePath.description}</p>
                    </div>
                    <div className="shrink-0">
                      {!activePath.enrolled ? (
                        <button
                          type="button"
                          disabled={enrollingSlug === activePath.slug}
                          onClick={() => handleEnroll(activePath.slug)}
                          className="px-4 py-2 text-xs font-medium bg-[#1D4ED8] hover:bg-[#2563EB] disabled:opacity-60 text-white rounded transition-colors"
                        >
                          {enrollingSlug === activePath.slug
                            ? 'Enrolling...'
                            : isAuthenticated
                              ? 'Enroll in Path'
                              : 'Sign In to Enroll'}
                        </button>
                      ) : (
                        <span className="inline-block px-3 py-1.5 text-xs font-mono bg-[#122620] border border-emerald-800/70 text-emerald-300 rounded">
                          Enrolled • {activePath.completionPercent}% Complete
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Objectives, Prerequisites & Estimated Time Disclaimer */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-[#0D1119] border border-[#1E2534] rounded p-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                        Learning Objectives
                      </h3>
                      <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                        {activePath.objectives.map((obj, idx) => (
                          <li key={idx}>{obj}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-[#0D1119] border border-[#1E2534] rounded p-4 space-y-3">
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                          Prerequisites
                        </h3>
                        <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
                          {activePath.prerequisites.map((pre, idx) => (
                            <li key={idx}>{pre}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="pt-2 border-t border-[#1E2534] flex items-start gap-2 text-[11px] text-slate-400">
                        <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <span>
                          Estimated total study time: ~{activePath.estimatedMinutes} minutes.{' '}
                          {activePath.estimatedTimeDisclaimer}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Lesson Curriculum Table */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100 mb-3">
                      Path Curriculum ({activePath.lessons.length} Lessons)
                    </h3>
                    <div className="divide-y divide-[#1E2534] border border-[#1E2534] rounded overflow-hidden">
                      {activePath.lessons.map((lesson) => (
                        <div
                          key={lesson.lessonKey}
                          className="p-3.5 bg-[#0D1119] hover:bg-[#131A26] flex flex-wrap items-center justify-between gap-3 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {lesson.completed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-600 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => onNavigate(`/learning/lesson/${lesson.lessonKey}`)}
                                className="text-sm font-medium text-slate-100 hover:text-[#38BDF8] text-left truncate block"
                              >
                                {lesson.orderIndex}. {lesson.title}
                              </button>
                              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500 mt-0.5">
                                <span>Est. {lesson.estimatedMinutes} min</span>
                                {lesson.bookmarked && (
                                  <span className="inline-flex items-center gap-1 text-amber-400">
                                    <Bookmark className="w-3 h-3" /> Bookmarked
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {lesson.relatedToolAvailability === 'Active' ? (
                              <button
                                type="button"
                                onClick={() => onNavigate(lesson.relatedToolRoute)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-[#141C2B] hover:bg-[#1C273D] border border-[#26354E] text-slate-300 rounded"
                              >
                                <ExternalLink className="w-3 h-3" />
                                Open Lab
                              </button>
                            ) : (
                              <span className="px-2 py-1 text-[11px] font-mono text-amber-400 bg-[#1F1A12] border border-amber-900/60 rounded">
                                Planned Lab
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => onNavigate(`/learning/lesson/${lesson.lessonKey}`)}
                              className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium bg-[#162235] hover:bg-[#1D304D] border border-[#2B486B] text-[#38BDF8] rounded"
                            >
                              {lesson.completed ? 'Review' : 'Study'}
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
