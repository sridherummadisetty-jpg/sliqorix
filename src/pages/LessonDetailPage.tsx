import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Save,
} from 'lucide-react';
import { LmsSubnavHeader } from '../components/lms/LmsSubnavHeader.tsx';
import { LessonDiagramSvg } from '../components/lms/LessonDiagramSvg.tsx';
import {
  fetchLessonDetail,
  saveLessonNotesApi,
  setLessonCompletedApi,
  toggleLessonBookmarkApi,
} from '../utils/lmsApi.ts';
import type { LmsLessonDetail } from '../types/lms.ts';

interface LessonDetailPageProps {
  lessonId: string;
  currentPath: string;
  onNavigate: (path: string) => void;
  isAuthenticated: boolean;
  onSignIn: () => void;
  isAdminOrInstructor?: boolean;
}

export function LessonDetailPage({
  lessonId,
  currentPath,
  onNavigate,
  isAuthenticated,
  onSignIn,
  isAdminOrInstructor = false,
}: LessonDetailPageProps) {
  const [lesson, setLesson] = useState<LmsLessonDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSavedMsg, setNotesSavedMsg] = useState<string | null>(null);
  const [togglingComplete, setTogglingComplete] = useState(false);
  const [selectedChecks, setSelectedChecks] = useState<Record<string, number>>({});

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setSelectedChecks({});
    setNotesSavedMsg(null);
    fetchLessonDetail(lessonId)
      .then((res) => {
        if (!cancelled) {
          setLesson(res);
          setNotes(res.studentNotes || '');
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load lesson.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [lessonId, isAuthenticated]);

  const handleToggleComplete = async () => {
    if (!lesson) return;
    if (!isAuthenticated) {
      onSignIn();
      return;
    }
    setTogglingComplete(true);
    try {
      const res = await setLessonCompletedApi(lesson.lessonKey, !lesson.completed);
      setLesson({ ...lesson, completed: res.completed });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update completion.');
    } finally {
      setTogglingComplete(false);
    }
  };

  const handleToggleBookmark = async () => {
    if (!lesson) return;
    if (!isAuthenticated) {
      onSignIn();
      return;
    }
    try {
      const res = await toggleLessonBookmarkApi(lesson.lessonKey);
      setLesson({ ...lesson, bookmarked: res.bookmarked });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to toggle bookmark.');
    }
  };

  const handleSaveNotes = async () => {
    if (!lesson) return;
    if (!isAuthenticated) {
      onSignIn();
      return;
    }
    setSavingNotes(true);
    setNotesSavedMsg(null);
    try {
      await saveLessonNotesApi(lesson.lessonKey, notes);
      setNotesSavedMsg('Saved to your personal VLSI study notebook.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save notes.');
    } finally {
      setSavingNotes(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200 pb-14">
      <LmsSubnavHeader
        currentPath={currentPath}
        onNavigate={onNavigate}
        title={lesson ? lesson.title : 'VLSI Lesson Workspace'}
        subtitle={lesson ? `${lesson.pathTitle} • Lesson ${lesson.orderIndex} • Est. ${lesson.estimatedMinutes} min` : 'Loading lesson material...'}
        isAdminOrInstructor={isAdminOrInstructor}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {error && (
          <div className="p-3 bg-[#1B1216] border border-red-900/60 text-red-300 text-xs rounded">
            {error}
          </div>
        )}

        {loading ? (
          <div className="h-96 bg-[#11151E] border border-[#1E2534] rounded-md animate-pulse" />
        ) : lesson ? (
          <>
            {/* Top Action Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#11151E] border border-[#1E2534] rounded-md p-4">
              <button
                type="button"
                onClick={() => onNavigate('/learning/paths')}
                className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-[#38BDF8]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to {lesson.pathTitle}
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleBookmark}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border transition-colors ${
                    lesson.bookmarked
                      ? 'bg-[#261E11] border-amber-700/70 text-amber-300'
                      : 'bg-[#141A26] border-[#263145] text-slate-300 hover:bg-[#1B2333]'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  {lesson.bookmarked ? 'Bookmarked' : 'Bookmark'}
                </button>
                <button
                  type="button"
                  disabled={togglingComplete}
                  onClick={handleToggleComplete}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded border transition-colors ${
                    lesson.completed
                      ? 'bg-[#122620] border-emerald-700 text-emerald-300'
                      : 'bg-[#1D4ED8] hover:bg-[#2563EB] border-[#2563EB] text-white'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {lesson.completed ? 'Completed' : 'Mark as Completed'}
                </button>
              </div>
            </div>

            {/* Section 1 & 2: Introduction & Technical Definition */}
            <section className="bg-[#11151E] border border-[#1E2534] rounded-md p-6 space-y-5">
              <div>
                <h2 className="text-xs font-mono uppercase tracking-wider text-[#38BDF8] mb-1.5">
                  1. Topic Introduction
                </h2>
                <p className="text-sm leading-relaxed text-slate-200">
                  {lesson.content.introduction}
                </p>
              </div>

              <div className="p-4 bg-[#0D1119] border border-[#24324A] rounded">
                <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-400 mb-1.5">
                  2. Technical Definition
                </h2>
                <p className="text-sm leading-relaxed text-slate-100">
                  {lesson.content.technicalDefinition}
                </p>
              </div>

              {/* Section 3: Explanation with Worked Examples */}
              <div>
                <h2 className="text-xs font-mono uppercase tracking-wider text-[#38BDF8] mb-2">
                  3. Engineering Explanation &amp; Worked Examples
                </h2>
                <div className="space-y-3">
                  {lesson.content.explanationWithExamples.map((ex, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-[#0D1119] border border-[#1E2534] rounded space-y-2"
                    >
                      <h3 className="text-sm font-semibold text-slate-100">{ex.heading}</h3>
                      <p className="text-xs leading-relaxed text-slate-300">{ex.detail}</p>
                      {ex.workedExample && (
                        <pre className="p-3 bg-[#080B10] border border-[#1B2333] rounded text-xs font-mono text-cyan-300 overflow-x-auto whitespace-pre-wrap">
                          {ex.workedExample}
                        </pre>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 4: Circuit Diagram / Architectural SVG */}
              <div>
                <h2 className="text-xs font-mono uppercase tracking-wider text-[#38BDF8] mb-2">
                  4. Circuit &amp; Architecture Illustration
                </h2>
                <LessonDiagramSvg
                  diagramKey={lesson.content.diagramKey}
                  caption={lesson.content.diagramCaption}
                />
              </div>

              {/* Section 5 & 6: VLSI Applications & Formulas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-[#0D1119] border border-[#1E2534] rounded">
                  <h2 className="text-xs font-mono uppercase tracking-wider text-[#38BDF8] mb-2">
                    5. VLSI &amp; Silicon Applications
                  </h2>
                  <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                    {lesson.content.vlsiApplications.map((app, idx) => (
                      <li key={idx}>{app}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 bg-[#0D1119] border border-[#1E2534] rounded">
                  <h2 className="text-xs font-mono uppercase tracking-wider text-[#38BDF8] mb-2">
                    6. Important Formulas &amp; Laws
                  </h2>
                  {lesson.content.importantFormulas.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Conceptual architectural rules apply directly to this topic.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {lesson.content.importantFormulas.map((f, idx) => (
                        <div key={idx} className="border-b border-[#1A2130] pb-2 last:border-0 last:pb-0">
                          <div className="text-[11px] text-slate-400">{f.label}</div>
                          <div className="text-xs font-mono text-amber-300 mt-0.5">{f.formula}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">{f.meaning}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Section 7: Advantages & Limitations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-[#0D1119] border border-[#1E2534] rounded">
                  <h2 className="text-xs font-mono uppercase tracking-wider text-emerald-400 mb-2">
                    7A. Engineering Advantages
                  </h2>
                  <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                    {lesson.content.advantages.map((a, idx) => (
                      <li key={idx}>{a}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 bg-[#0D1119] border border-[#1E2534] rounded">
                  <h2 className="text-xs font-mono uppercase tracking-wider text-amber-400 mb-2">
                    7B. Design Limitations &amp; Trade-Offs
                  </h2>
                  <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                    {lesson.content.limitations.map((l, idx) => (
                      <li key={idx}>{l}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Section 8 & 9: Practical Demonstration & Interactive Lab Link */}
              <div className="p-4 bg-[#0D1119] border border-[#1E2534] rounded space-y-3">
                <h2 className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
                  8. Practical Demonstration: {lesson.content.practicalDemo.title}
                </h2>
                <ol className="space-y-1.5 text-xs text-slate-300 list-decimal pl-5">
                  {lesson.content.practicalDemo.steps.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ol>
                {lesson.content.practicalDemo.snippet && (
                  <pre className="p-3 bg-[#080B10] border border-[#1B2333] rounded text-xs font-mono text-slate-200 overflow-x-auto">
                    {lesson.content.practicalDemo.snippet}
                  </pre>
                )}

                <div className="pt-3 border-t border-[#1E2534] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-100">
                      9. Related Interactive Lab: {lesson.content.relatedLab.title}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {lesson.content.relatedLab.note}
                    </p>
                  </div>
                  {lesson.content.relatedLab.availability === 'Active' ? (
                    <button
                      type="button"
                      onClick={() => onNavigate(lesson.content.relatedLab.route)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#162235] hover:bg-[#1D304D] border border-[#2B486B] text-[#38BDF8] rounded"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Launch {lesson.content.relatedLab.title}
                    </button>
                  ) : (
                    <span className="px-3 py-1.5 text-xs font-mono text-amber-400 bg-[#1F1A12] border border-amber-900/60 rounded">
                      Planned Interactive Lab
                    </span>
                  )}
                </div>
              </div>

              {/* Section 10: Knowledge-Check Questions */}
              {lesson.content.knowledgeChecks.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
                    10. Knowledge-Check Questions
                  </h2>
                  {lesson.content.knowledgeChecks.map((chk, idx) => {
                    const chosen = selectedChecks[chk.id];
                    const answered = chosen !== undefined;
                    const isRight = answered && chosen === chk.correctIndex;
                    return (
                      <div
                        key={chk.id}
                        className="p-4 bg-[#0D1119] border border-[#1E2534] rounded space-y-2.5"
                      >
                        <p className="text-xs font-medium text-slate-100">
                          Q{idx + 1}. {chk.question}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {chk.options.map((opt, optIdx) => {
                            const selected = chosen === optIdx;
                            let cls =
                              'bg-[#111722] border-[#253147] text-slate-300 hover:border-[#38BDF8]';
                            if (answered && optIdx === chk.correctIndex) {
                              cls = 'bg-[#10261F] border-emerald-600 text-emerald-200';
                            } else if (selected && !isRight) {
                              cls = 'bg-[#261217] border-red-600 text-red-200';
                            }
                            return (
                              <button
                                key={optIdx}
                                type="button"
                                onClick={() =>
                                  setSelectedChecks((prev) => ({ ...prev, [chk.id]: optIdx }))
                                }
                                className={`text-left px-3 py-2 text-xs rounded border transition-colors ${cls}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {answered && (
                          <p
                            className={`text-xs pt-1 ${
                              isRight ? 'text-emerald-400' : 'text-amber-300'
                            }`}
                          >
                            {isRight ? 'Correct: ' : 'Explanation: '}
                            {chk.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Student Study Notes */}
            <section className="bg-[#11151E] border border-[#1E2534] rounded-md p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">Personal Learning Notes</h2>
                  <p className="text-xs text-slate-400">
                    Saved privately to your VLSI Studio account for revision.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={savingNotes}
                  onClick={handleSaveNotes}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#162235] hover:bg-[#1D304D] border border-[#2B486B] text-[#38BDF8] rounded"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingNotes ? 'Saving...' : 'Save Notes'}
                </button>
              </div>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                placeholder="Write formulas, timing insights, or Verilog reminders for this lesson..."
                className="w-full bg-[#0B0E14] border border-[#243044] rounded p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-[#38BDF8]"
              />
              {notesSavedMsg && <p className="text-xs text-emerald-400">{notesSavedMsg}</p>}
            </section>

            {/* Previous / Next Lesson Navigation */}
            <div className="flex items-center justify-between gap-3">
              {lesson.previousLessonKey ? (
                <button
                  type="button"
                  onClick={() => onNavigate(`/learning/lesson/${lesson.previousLessonKey}`)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#11151E] hover:bg-[#182030] border border-[#1E2534] text-slate-200 rounded"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Previous Lesson
                </button>
              ) : (
                <div />
              )}
              {lesson.nextLessonKey && (
                <button
                  type="button"
                  onClick={() => onNavigate(`/learning/lesson/${lesson.nextLessonKey}`)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1D4ED8] hover:bg-[#2563EB] text-white rounded"
                >
                  Next Lesson
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
