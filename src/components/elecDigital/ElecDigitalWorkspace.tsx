import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  LayoutGrid,
  Lightbulb,
  Menu,
  Search,
  Sigma,
  X,
} from 'lucide-react';
import {
  ELEC_DIGITAL_CHAPTERS,
  type ElecDigitalChapter,
} from '../../data/elecDigital/index.ts';
import { ElecDigitalInteractiveLab } from './ElecDigitalInteractiveLab.tsx';
import { ElecDigitalMotionVisual } from './ElecDigitalMotionVisual.tsx';

const STORAGE_KEY = 'silqorix_elec_digital_completed_v1';

function loadCompletedChapters(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const ElecDigitalWorkspace: React.FC = () => {
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>(() => loadCompletedChapters());
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileChaptersOpen, setMobileChaptersOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // ignore storage quota errors
    }
  }, [completedIds]);

  const activeChapter = useMemo(
    () => ELEC_DIGITAL_CHAPTERS.find((c) => c.id === selectedChapterId) ?? null,
    [selectedChapterId],
  );

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ELEC_DIGITAL_CHAPTERS;
    return ELEC_DIGITAL_CHAPTERS.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q) ||
        c.code.includes(q) ||
        c.keyTerms.some((t) => t.term.toLowerCase().includes(q)),
    );
  }, [searchQuery]);

  const handleMarkCompleted = (chapterId: string) => {
    setCompletedIds((prev) => (prev.includes(chapterId) ? prev : [...prev, chapterId]));
  };

  const handleOpenChapter = (chapterId: string) => {
    setSelectedChapterId(chapterId);
    setMobileChaptersOpen(false);
    const dialog = document.querySelector('[role="dialog"]');
    if (dialog) dialog.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const completedCount = completedIds.length;
  const totalCount = ELEC_DIGITAL_CHAPTERS.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);

  /* Overview Grid of All 20 Chapters */
  if (!activeChapter) {
    return (
      <div className="mx-auto w-full max-w-[1440px] space-y-6 px-4 py-7 sm:px-6">
        <section className="rounded-2xl border border-slate-800/90 bg-[#0E1420] p-6 sm:p-7">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div className="max-w-3xl space-y-2">
              <div className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-400">
                Core VLSI Learning Foundation
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Electrical and Digital Electronics Fundamentals
              </h1>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                Build a rock-solid command of circuits and digital systems—from Ohm&apos;s Law, Kirchhoff&apos;s Laws, RC/RL transients, AC signals, Op-Amps, and Diodes through Binary Arithmetic, Boolean Logic, Combinational/Sequential Circuits, Setup/Hold Timing, FSMs, and VLSI SoCs across 20 interactive chapters.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => handleOpenChapter(ELEC_DIGITAL_CHAPTERS[0].id)}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400"
              >
                Start Chapter 01
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 border-t border-slate-800/80 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="h-2 w-40 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="font-mono text-xs text-slate-300 tabular-nums">
                {completedCount} / {totalCount} Completed ({progressPct}%)
              </span>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 20 chapters or terms..."
                aria-label="Search Electrical and Digital Electronics chapters"
                className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] py-2 pl-9 pr-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </section>

        {filteredChapters.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-[#0E1420] p-10 text-center">
            <p className="text-sm text-slate-300">No chapters match &ldquo;{searchQuery}&rdquo;.</p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-3 cursor-pointer rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 text-xs font-medium text-amber-300"
            >
              Reset Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredChapters.map((chapter) => {
              const isDone = completedIds.includes(chapter.id);
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => handleOpenChapter(chapter.id)}
                  className={`group flex min-h-[184px] cursor-pointer flex-col justify-between rounded-xl border p-5 text-left transition-colors hover:bg-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    isDone
                      ? 'border-emerald-700/60 bg-[#0E1420] hover:border-emerald-500/80'
                      : 'border-slate-800/90 bg-[#0E1420] hover:border-amber-500/50'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-amber-400 tabular-nums">
                        {chapter.code}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-[11px] ${
                          isDone ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      >
                        {isDone ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                          </>
                        ) : (
                          <>
                            <Clock className="h-3 w-3" /> ~{chapter.estimatedMinutes} min
                          </>
                        )}
                      </span>
                    </div>

                    <h2 className="mt-3 font-display text-base font-bold leading-snug text-slate-50 transition-colors group-hover:text-amber-300">
                      {chapter.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
                      {chapter.tagline}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
                    <span className="font-mono text-[11px] text-slate-500">
                      Circuit Visual · Interactive Lab · Quiz
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-400 transition-transform group-hover:translate-x-0.5">
                      Learn
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  /* Active Chapter Lesson View */
  const currentIndex = ELEC_DIGITAL_CHAPTERS.findIndex((c) => c.id === activeChapter.id);
  const prevChapter = currentIndex > 0 ? ELEC_DIGITAL_CHAPTERS[currentIndex - 1] : null;
  const nextChapter =
    currentIndex < ELEC_DIGITAL_CHAPTERS.length - 1 ? ELEC_DIGITAL_CHAPTERS[currentIndex + 1] : null;
  const isCompleted = completedIds.includes(activeChapter.id);

  return (
    <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-start gap-6 px-4 py-6 sm:px-6 xl:grid-cols-[290px_minmax(0,1fr)]">
      {/* Sticky Desktop Sidebar Listing All 20 Chapters */}
      <aside className="hidden xl:sticky xl:top-20 xl:block">
        <div className="rounded-xl border border-slate-800/90 bg-[#0E1420] p-3.5">
          <div className="mb-3 flex items-center justify-between border-b border-slate-800/80 pb-3">
            <button
              type="button"
              onClick={() => setSelectedChapterId(null)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-300 transition-colors hover:text-amber-300"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              All 20 Chapters
            </button>
            <span className="font-mono text-[11px] text-emerald-400 tabular-nums">
              {completedCount}/{totalCount}
            </span>
          </div>

          <nav aria-label="Electrical and Digital Electronics Chapters" className="max-h-[70vh] space-y-1 overflow-y-auto pr-1">
            {ELEC_DIGITAL_CHAPTERS.map((ch) => {
              const active = ch.id === activeChapter.id;
              const done = completedIds.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleOpenChapter(ch.id)}
                  className={`flex w-full cursor-pointer items-start gap-2.5 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                    active
                      ? 'border-amber-500/60 bg-amber-500/15 font-semibold text-amber-200'
                      : 'border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                  }`}
                >
                  <span className="mt-0.5 font-mono text-[11px] text-amber-400/90 tabular-nums">
                    {ch.code}
                  </span>
                  <span className="min-w-0 flex-1 leading-snug">{ch.title}</span>
                  {done ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  ) : (
                    <Circle className="mt-0.5 h-3 w-3 shrink-0 text-slate-700" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main Chapter Content Column */}
      <div className="min-w-0 space-y-6">
        {/* Mobile Chapter Switcher */}
        <div className="flex items-center justify-between gap-2 xl:hidden">
          <button
            type="button"
            onClick={() => setSelectedChapterId(null)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0E1420] px-3 py-1.5 text-xs font-medium text-slate-300"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            All 20 Chapters
          </button>
          <button
            type="button"
            onClick={() => setMobileChaptersOpen((o) => !o)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0E1420] px-3 py-1.5 text-xs font-medium text-amber-300"
          >
            <Menu className="h-3.5 w-3.5" />
            Chapters ({activeChapter.code}/20)
          </button>
        </div>

        {mobileChaptersOpen && (
          <div className="grid grid-cols-1 gap-1.5 rounded-xl border border-slate-800 bg-[#0E1420] p-3 sm:grid-cols-2 xl:hidden">
            {ELEC_DIGITAL_CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleOpenChapter(ch.id)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs ${
                  ch.id === activeChapter.id
                    ? 'border-amber-500/60 bg-amber-500/15 font-semibold text-amber-200'
                    : 'border-slate-800 bg-[#0B0F17] text-slate-300'
                }`}
              >
                <span className="truncate">
                  <span className="mr-1.5 font-mono text-amber-400">{ch.code}</span>
                  {ch.title}
                </span>
                {completedIds.includes(ch.id) && (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                )}
              </button>
            ))}
          </div>
        )}

        {/* Chapter Hero Card */}
        <header className="rounded-2xl border border-slate-800/90 bg-[#0E1420] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <span className="font-bold text-amber-400 tabular-nums">
              CHAPTER {activeChapter.code} OF 20
            </span>
            <div className="flex items-center gap-3 text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> ~{activeChapter.estimatedMinutes} min
              </span>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                </span>
              )}
            </div>
          </div>

          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {activeChapter.title}
          </h1>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            {activeChapter.plainEnglishIntro}
          </p>

          <div className="rounded-xl border border-amber-500/30 bg-[#0B0F17] p-4">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-amber-400">
              <Lightbulb className="h-3.5 w-3.5" />
              INTUITION ANALOGY · {activeChapter.analogyTitle.toUpperCase()}
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
              {activeChapter.analogyBody}
            </p>
          </div>

          <div className="border-t border-slate-800/80 pt-3">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              What You Will Master
            </div>
            <ul className="mt-2 grid gap-1.5 text-xs text-slate-300 sm:grid-cols-3">
              {activeChapter.learningObjectives.map((obj) => (
                <li key={obj} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        </header>

        {/* Step-by-Step Animated Visual */}
        <ElecDigitalMotionVisual chapter={activeChapter} />

        {/* Core Concepts Breakdown */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-amber-400">
            <BookOpen className="h-4 w-4" />
            <span>Core Concepts Explained Clearly</span>
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {activeChapter.coreConcepts.map((concept) => (
              <div
                key={concept.title}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800/90 bg-[#0E1420] p-5"
              >
                <div className="space-y-2">
                  <h3 className="font-display text-base font-bold text-white">{concept.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-300">
                    {concept.beginnerExplanation}
                  </p>
                </div>
                <div className="space-y-2 border-t border-slate-800/80 pt-3 text-xs">
                  <div>
                    <span className="font-mono font-semibold text-sky-400">Engineering Insight: </span>
                    <span className="text-slate-300">{concept.engineeringNote}</span>
                  </div>
                  <div>
                    <span className="font-mono font-semibold text-emerald-400">In Real Systems: </span>
                    <span className="text-slate-400">{concept.realWorldExample}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Key Formula Card */}
        {activeChapter.keyFormula && (
          <section className="rounded-xl border border-slate-800/90 bg-[#0E1420] p-5 space-y-3">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-sky-400">
              <Sigma className="h-4 w-4" />
              <span>Key Equation · {activeChapter.keyFormula.name}</span>
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-800 bg-[#0B0F17] px-4 py-3 font-mono text-sm font-bold text-amber-300 sm:text-base">
              {activeChapter.keyFormula.equation}
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              {activeChapter.keyFormula.meaning}
            </p>
            <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-3">
              {activeChapter.keyFormula.variables.map((v) => (
                <div key={v.symbol} className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs">
                  <span className="font-mono font-bold text-sky-300">{v.symbol}</span>
                  <span className="mx-1.5 text-slate-600">—</span>
                  <span className="text-slate-300">{v.meaning}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Hands-On Interactive Micro-Lab */}
        <ElecDigitalInteractiveLab
          labKind={activeChapter.labKind}
          title={activeChapter.labTitle}
          prompt={activeChapter.labPrompt}
        />

        {/* Key Terminology */}
        <section className="rounded-xl border border-slate-800/90 bg-[#0E1420] p-5 space-y-3">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-400">
            Key Engineering Vocabulary
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {activeChapter.keyTerms.map((term) => (
              <div key={term.term} className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 space-y-1.5">
                <div className="font-mono text-sm font-bold text-amber-300">{term.term}</div>
                <p className="text-xs leading-relaxed text-slate-200">{term.simpleMeaning}</p>
                <p className="pt-1 text-[11px] text-slate-500">Used in: {term.whereUsed}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Knowledge Check */}
        <ElecDigitalQuickQuiz
          chapter={activeChapter}
          isCompleted={isCompleted}
          onMarkCompleted={() => handleMarkCompleted(activeChapter.id)}
        />

        {/* Prev / Next Chapter Footer */}
        <footer className="flex flex-col justify-between gap-3 pt-2 sm:flex-row sm:items-center">
          {prevChapter ? (
            <button
              type="button"
              onClick={() => handleOpenChapter(prevChapter.id)}
              className="cursor-pointer rounded-xl border border-slate-800 bg-[#0E1420] px-4 py-3 text-left transition-colors hover:border-amber-500/60 hover:bg-[#111827]"
            >
              <div className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500">
                <ArrowLeft className="h-3.5 w-3.5" /> PREVIOUS CHAPTER
              </div>
              <div className="mt-0.5 text-sm font-semibold text-white">
                {prevChapter.code}. {prevChapter.title}
              </div>
            </button>
          ) : (
            <div />
          )}

          {nextChapter ? (
            <button
              type="button"
              onClick={() => handleOpenChapter(nextChapter.id)}
              className="cursor-pointer rounded-xl border border-amber-500/60 bg-amber-500/15 px-4 py-3 text-right transition-colors hover:bg-amber-500/25"
            >
              <div className="inline-flex items-center gap-1 font-mono text-[11px] text-amber-400">
                NEXT CHAPTER <ArrowRight className="h-3.5 w-3.5" />
              </div>
              <div className="mt-0.5 text-sm font-semibold text-white">
                {nextChapter.code}. {nextChapter.title}
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSelectedChapterId(null)}
              className="cursor-pointer rounded-xl border border-emerald-500/60 bg-emerald-500/15 px-4 py-3 text-right transition-colors hover:bg-emerald-500/25"
            >
              <div className="font-mono text-[11px] text-emerald-400">MODULE COMPLETE</div>
              <div className="mt-0.5 text-sm font-semibold text-white">
                Back to All 20 Chapters
              </div>
            </button>
          )}
        </footer>
      </div>
    </div>
  );
};

interface ElecDigitalQuickQuizProps {
  chapter: ElecDigitalChapter;
  isCompleted: boolean;
  onMarkCompleted: () => void;
}

const ElecDigitalQuickQuiz: React.FC<ElecDigitalQuickQuizProps> = ({
  chapter,
  isCompleted,
  onMarkCompleted,
}) => {
  const [answers, setAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    setAnswers({});
  }, [chapter.id]);

  const correctCount = chapter.quiz.reduce(
    (sum, q, idx) => sum + (answers[idx] === q.correctIndex ? 1 : 0),
    0,
  );
  const allCorrect = correctCount === chapter.quiz.length;

  useEffect(() => {
    if (allCorrect && !isCompleted) {
      onMarkCompleted();
    }
  }, [allCorrect, isCompleted, onMarkCompleted]);

  return (
    <section className="rounded-xl border border-slate-800/90 bg-[#0E1420] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-white">Quick Knowledge Check</h3>
          <p className="text-xs text-slate-400">
            Answer both questions accurately to mark Chapter {chapter.code} completed.
          </p>
        </div>
        <span className="font-mono text-xs text-amber-300 tabular-nums">
          Score: {correctCount} / {chapter.quiz.length}
        </span>
      </div>

      <div className="space-y-4">
        {chapter.quiz.map((q, qIdx) => {
          const picked = answers[qIdx];
          const isPicked = picked !== undefined;
          const isCorrect = picked === q.correctIndex;

          return (
            <div key={q.question} className="space-y-2.5 rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
              <p className="text-sm font-semibold text-white">
                <span className="mr-1.5 font-mono text-amber-400">Q{qIdx + 1}.</span>
                {q.question}
              </p>
              <div className="space-y-1.5">
                {q.options.map((opt, oIdx) => {
                  const chosen = picked === oIdx;
                  let style = 'border-slate-800 bg-[#0E1420] text-slate-300 hover:border-slate-600';
                  if (isPicked && oIdx === q.correctIndex) {
                    style = 'border-emerald-600 bg-emerald-950/35 text-emerald-200';
                  } else if (chosen && !isCorrect) {
                    style = 'border-rose-600 bg-rose-950/35 text-rose-200';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                      className={`w-full cursor-pointer rounded-lg border px-3.5 py-2 text-left text-xs transition-colors sm:text-sm ${style}`}
                    >
                      <span className="mr-2 font-mono text-slate-500">
                        {String.fromCharCode(65 + oIdx)}.
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>
              {isPicked && (
                <div
                  className={`rounded-lg border p-3 text-xs ${
                    isCorrect
                      ? 'border-emerald-800/60 bg-emerald-950/20 text-emerald-200'
                      : 'border-rose-800/60 bg-rose-950/20 text-rose-200'
                  }`}
                >
                  <strong>{isCorrect ? 'Correct! ' : 'Not quite — '}</strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {isCompleted && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-700/60 bg-emerald-950/25 px-4 py-2.5 text-xs font-semibold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Chapter {chapter.code} Completed! Progress saved automatically.
        </div>
      )}
    </section>
  );
};
