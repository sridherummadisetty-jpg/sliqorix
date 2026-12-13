import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Cpu,
  FolderKanban,
  Lightbulb,
  Search,
  Sparkles,
  Terminal,
  Wrench,
  X,
} from 'lucide-react';
import {
  EDA_SECTIONS,
  EDA_TOPICS,
  getEdaSectionById,
  getEdaTopicsBySection,
  type EdaSectionId,
  type EdaTopic,
} from '../../data/edaTools/index.ts';
import { EdaToolsMotionVisual } from './EdaToolsMotionVisual.tsx';
import { EdaToolsInteractiveLab } from './EdaToolsInteractiveLab.tsx';

const STORAGE_KEY = 'silqorix_eda_tools_completed_v1';

interface EdaQuickQuizProps {
  topic: EdaTopic;
  isCompleted: boolean;
  onMarkCompleted: () => void;
}

const EdaQuickQuiz: React.FC<EdaQuickQuizProps> = ({ topic, isCompleted, onMarkCompleted }) => {
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSelected({});
    setSubmitted(false);
  }, [topic.id]);

  const allAnswered = topic.quiz.every((_, idx) => selected[idx] !== undefined);
  const score = topic.quiz.reduce(
    (acc, q, idx) => acc + (selected[idx] === q.correctIndex ? 1 : 0),
    0
  );

  const handleSubmit = () => {
    setSubmitted(true);
    if (score === topic.quiz.length) {
      onMarkCompleted();
    }
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">
            Quick Knowledge Check
          </span>
          <h3 className="text-base font-semibold text-white">
            Verify Your Understanding — {topic.title}
          </h3>
        </div>
        {isCompleted && (
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            Completed
          </span>
        )}
      </div>

      <div className="space-y-4">
        {topic.quiz.map((q, qIdx) => {
          const picked = selected[qIdx];
          return (
            <div key={q.question} className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
              <p className="text-sm font-medium text-white">
                {qIdx + 1}. {q.question}
              </p>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isPicked = picked === optIdx;
                  const isRight = optIdx === q.correctIndex;
                  let cls =
                    'border-slate-800 bg-[#0E1420] text-slate-300 hover:border-slate-600 hover:text-white';
                  if (submitted) {
                    if (isRight) {
                      cls = 'border-emerald-500/70 bg-emerald-500/15 text-emerald-200';
                    } else if (isPicked && !isRight) {
                      cls = 'border-rose-500/70 bg-rose-500/15 text-rose-200';
                    } else {
                      cls = 'border-slate-800/70 bg-[#0E1420] text-slate-500';
                    }
                  } else if (isPicked) {
                    cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-200';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        if (!submitted) {
                          setSelected((prev) => ({ ...prev, [qIdx]: optIdx }));
                        }
                      }}
                      className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-xs transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <p className="mt-2.5 border-t border-slate-800 pt-2 text-xs text-slate-300">
                  <span className="font-semibold text-emerald-300">Explanation: </span>
                  {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {submitted ? (
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`font-mono text-sm font-semibold tabular-nums ${
                score === topic.quiz.length ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              Score: {score} / {topic.quiz.length}
              {score === topic.quiz.length
                ? ' — Perfect! Topic marked complete.'
                : ' — Review explanations and retry.'}
            </span>
            <button
              type="button"
              onClick={() => {
                setSelected({});
                setSubmitted(false);
              }}
              className="cursor-pointer rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-300 hover:border-slate-500 hover:text-white"
            >
              Retry Quiz
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmit}
            className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              allAnswered
                ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                : 'cursor-not-allowed bg-slate-800 text-slate-500'
            }`}
          >
            Check Answers
          </button>
        )}
      </div>
    </section>
  );
};

export const EdaToolsWorkspace: React.FC = () => {
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [activeSectionId, setActiveSectionId] = useState<EdaSectionId | null>(null);
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sectionScrollRef = useRef<HTMLDivElement | null>(null);
  const topicScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedIds]);

  // Layered Escape key handling: Topic window -> Section window -> ModuleWorkspaceShell
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (activeTopicId !== null) {
        event.preventDefault();
        setActiveTopicId(null);
      } else if (activeSectionId !== null) {
        event.preventDefault();
        setActiveSectionId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [activeSectionId, activeTopicId]);

  useEffect(() => {
    if (topicScrollRef.current) {
      topicScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeTopicId]);

  useEffect(() => {
    if (sectionScrollRef.current) {
      sectionScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeSectionId]);

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const markCompleted = (topicId: string) => {
    setCompletedIds((prev) => (prev.includes(topicId) ? prev : [...prev, topicId]));
  };

  const toggleCompleted = (topicId: string) => {
    setCompletedIds((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId]
    );
  };

  const openSectionWindow = (sectionId: EdaSectionId) => {
    setActiveSectionId(sectionId);
    setActiveTopicId(null);
  };

  const openTopicWindow = (topic: EdaTopic) => {
    setActiveSectionId(topic.sectionId);
    setActiveTopicId(topic.id);
  };

  const handleCopyCommand = async (topic: EdaTopic) => {
    try {
      await navigator.clipboard.writeText(topic.commandSnippet);
      setCopiedId(topic.id);
      window.setTimeout(() => setCopiedId((curr) => (curr === topic.id ? null : curr)), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return EDA_TOPICS.filter((t) => {
      const sec = getEdaSectionById(t.sectionId);
      return (
        t.title.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        sec.title.toLowerCase().includes(q) ||
        t.commercialTools.some((tool) => tool.toLowerCase().includes(q)) ||
        t.openSourceTools.some((tool) => tool.toLowerCase().includes(q)) ||
        t.keyTerms.some((kt) => kt.term.toLowerCase().includes(q))
      );
    });
  }, [searchQuery]);

  const activeSection = activeSectionId ? getEdaSectionById(activeSectionId) : null;
  const activeSectionIndex = activeSection
    ? EDA_SECTIONS.findIndex((s) => s.id === activeSection.id)
    : -1;
  const prevSection = activeSectionIndex > 0 ? EDA_SECTIONS[activeSectionIndex - 1] : null;
  const nextSection =
    activeSectionIndex >= 0 && activeSectionIndex < EDA_SECTIONS.length - 1
      ? EDA_SECTIONS[activeSectionIndex + 1]
      : null;

  const activeSectionTopics = activeSectionId ? getEdaTopicsBySection(activeSectionId) : [];
  const activeTopic = activeTopicId ? EDA_TOPICS.find((t) => t.id === activeTopicId) ?? null : null;
  const activeTopicIndex = activeTopic
    ? EDA_TOPICS.findIndex((t) => t.id === activeTopic.id)
    : -1;
  const prevTopic = activeTopicIndex > 0 ? EDA_TOPICS[activeTopicIndex - 1] : null;
  const nextTopic =
    activeTopicIndex >= 0 && activeTopicIndex < EDA_TOPICS.length - 1
      ? EDA_TOPICS[activeTopicIndex + 1]
      : null;

  const overallPct = Math.round((completedIds.length / EDA_TOPICS.length) * 100);

  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 sm:py-8">
      {/* =================================================================== */}
      {/* LEVEL 1: MAIN SCREEN — 5 CLEAN SECTION CARDS                        */}
      {/* =================================================================== */}
      <section className="rounded-2xl border border-slate-800 bg-[#0E1420] p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-emerald-400">
              <Cpu className="h-3.5 w-3.5" />
              <span>Front-End · Synthesis · P&amp;R · Sign-Off · Linux Farms</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              EDA Tools and Engineering Software
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Explore the complete semiconductor software ecosystem—from RTL simulators, formal
              provers, and logic synthesizers to Place-and-Route, STA, Calibre DRC/LVS, AMS SPICE,
              FPGA flows, memory compilers, and enterprise Linux compute farms.
            </p>
          </div>

          <div className="w-full max-w-sm rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-300">Progress</span>
              <span className="font-mono font-semibold tabular-nums text-emerald-400">
                {completedIds.length} / {EDA_TOPICS.length} ({overallPct}%)
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-emerald-400 transition-all duration-300"
                style={{ width: `${overallPct}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
              <span>Tap any category to open its window</span>
              <button
                type="button"
                onClick={() => openSectionWindow('eda-fundamentals')}
                className="cursor-pointer font-mono font-semibold text-emerald-400 hover:text-emerald-300"
              >
                Start Learning →
              </button>
            </div>
          </div>
        </div>

        {/* Instant Search across all 20 EDA topics, vendors & tools */}
        <div className="relative mt-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search EDA tools or topics (e.g., VCS, Innovus, PrimeTime, Calibre, Vivado, Virtuoso, OpenROAD, LSF)..."
            className="w-full rounded-xl border border-slate-800 bg-[#0B0F17] py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-emerald-500/60 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {searchQuery.trim() && (
          <div className="mt-3 rounded-xl border border-slate-800 bg-[#0B0F17] p-3">
            <div className="mb-2 font-mono text-[11px] uppercase text-slate-400">
              {searchMatches.length} matching topic{searchMatches.length === 1 ? '' : 's'}
            </div>
            {searchMatches.length === 0 ? (
              <p className="py-2 text-xs text-slate-500">
                No topics matched &ldquo;{searchQuery}&rdquo;. Try searching Synopsys, Cadence,
                Siemens, Verilator, Yosys, SpyGlass, Tessent, or SPICE.
              </p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {searchMatches.map((t) => {
                  const sec = getEdaSectionById(t.sectionId);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => openTopicWindow(t)}
                      className="flex cursor-pointer items-start justify-between gap-2 rounded-lg border border-slate-800 bg-[#0E1420] p-3 text-left transition-colors hover:border-emerald-500/50"
                    >
                      <div className="min-w-0">
                        <div className={`font-mono text-[10px] ${sec.accentText}`}>
                          {sec.shortTitle}
                        </div>
                        <div className="mt-0.5 truncate text-xs font-semibold text-white">
                          {t.title}
                        </div>
                        <div className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                          {t.commercialTools[0]}
                        </div>
                      </div>
                      <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-500" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 5 Clean Section Cards — zero static pill badges or count labels */}
      <section className="mt-6" aria-label="EDA Tools and Software Categories">
        <div className="mb-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
            Select a Category to Open in a New Window
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {EDA_SECTIONS.map((section) => {
            const sectionTopics = getEdaTopicsBySection(section.id);
            const doneCount = sectionTopics.filter((t) => completedSet.has(t.id)).length;

            return (
              <button
                key={section.id}
                type="button"
                onClick={() => openSectionWindow(section.id)}
                className="group flex min-h-[196px] cursor-pointer flex-col justify-between rounded-2xl border border-slate-800 bg-[#0E1420] p-5 text-left transition-all hover:border-emerald-500/50 hover:bg-[#111928] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              >
                <div>
                  <h3 className="text-lg font-bold text-white transition-colors group-hover:text-emerald-300">
                    {section.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{section.summary}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3.5">
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] uppercase text-slate-500">Focus</div>
                    <div className="truncate text-xs font-medium text-slate-300">
                      {section.keyFocus}
                    </div>
                  </div>
                  <div className="ml-3 flex shrink-0 items-center gap-2.5">
                    <span className="font-mono text-[11px] tabular-nums text-slate-400">
                      {doneCount}/{sectionTopics.length}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition-colors group-hover:bg-emerald-500 group-hover:text-slate-950">
                      Open
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* =================================================================== */}
      {/* LEVEL 2: DEDICATED SECTION PORTAL WINDOW (z-[70])                   */}
      {/* =================================================================== */}
      {activeSection &&
        !activeTopic &&
        createPortal(
          <div
            ref={sectionScrollRef}
            className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-[#0B0F17] text-slate-100"
            role="dialog"
            aria-modal="true"
            aria-label={activeSection.title}
          >
            <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#0B0F17]/95 backdrop-blur-md">
              <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveSectionId(null)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>EDA Tools &amp; Software</span>
                  </button>
                  <div className="hidden h-4 w-px bg-slate-800 sm:block" />
                  <div className="flex min-w-0 items-center gap-2 truncate">
                    <span className="hidden font-mono text-xs font-bold text-amber-400 md:inline">
                      SILQORIX
                    </span>
                    <span className="hidden text-slate-600 md:inline">·</span>
                    <span className="truncate text-xs font-semibold text-white sm:text-sm">
                      {activeSection.title}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {prevSection && (
                    <button
                      type="button"
                      onClick={() => setActiveSectionId(prevSection.id)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Previous</span>
                    </button>
                  )}
                  {nextSection && (
                    <button
                      type="button"
                      onClick={() => setActiveSectionId(nextSection.id)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveSectionId(null)}
                    aria-label="Close section window"
                    className="ml-1 cursor-pointer rounded-lg border border-slate-800 bg-[#0E1420] p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </header>

            <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 sm:py-8">
              <section className="rounded-2xl border border-slate-800 bg-[#0E1420] p-5 sm:p-7">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                  <div className="max-w-2xl">
                    <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                      {activeSection.title}
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {activeSection.summary}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#0B0F17] p-4 sm:min-w-[290px]">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Key Focus
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-white">
                        {activeSection.keyFocus}
                      </div>
                    </div>
                    {activeSectionTopics[0] && (
                      <button
                        type="button"
                        onClick={() => openTopicWindow(activeSectionTopics[0])}
                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
                      >
                        <span>Start First Topic</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </section>

              <section className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                    Topics
                  </h2>
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {activeSectionTopics.filter((t) => completedSet.has(t.id)).length} /{' '}
                    {activeSectionTopics.length} Completed
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {activeSectionTopics.map((topic) => {
                    const done = completedSet.has(topic.id);
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => openTopicWindow(topic)}
                        className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-800 bg-[#0E1420] p-5 text-left transition-all hover:border-emerald-500/50 hover:bg-[#111928]"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-mono text-xs font-bold tabular-nums ${activeSection.accentText}`}
                            >
                              {topic.code}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                                <Clock className="h-3 w-3" />
                                {topic.estimatedMinutes} min
                              </span>
                              {done && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                            </div>
                          </div>

                          <h3 className="mt-2 text-lg font-bold text-white transition-colors group-hover:text-emerald-300">
                            {topic.title}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-slate-400">
                            {topic.tagline}
                          </p>

                          <div className="mt-4 border-t border-slate-800/80 pt-3 text-[11px]">
                            <span className="font-mono text-[10px] uppercase text-slate-500">
                              Key Industry Tools
                            </span>
                            <div className="mt-0.5 truncate text-slate-300">
                              {topic.commercialTools.slice(0, 2).join(' · ')}
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3">
                          <span className="truncate font-mono text-[11px] text-slate-400">
                            Sandbox: {topic.labTitle}
                          </span>
                          <span className="ml-2 inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-400 transition-transform group-hover:translate-x-0.5">
                            Open
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </main>
          </div>,
          document.body
        )}

      {/* =================================================================== */}
      {/* LEVEL 3: DEDICATED TOPIC LESSON PORTAL WINDOW (z-[80])              */}
      {/* =================================================================== */}
      {activeSection &&
        activeTopic &&
        createPortal(
          <div
            ref={topicScrollRef}
            className="fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-[#0B0F17] text-slate-100"
            role="dialog"
            aria-modal="true"
            aria-label={activeTopic.title}
          >
            <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#0B0F17]/95 backdrop-blur-md">
              <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTopicId(null)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span className="max-w-[140px] truncate">{activeSection.shortTitle}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTopicId(null);
                      setActiveSectionId(null);
                    }}
                    className="hidden shrink-0 cursor-pointer items-center rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-400 transition-colors hover:bg-slate-800 hover:text-white sm:inline-flex"
                  >
                    All Categories
                  </button>
                  <div className="hidden h-4 w-px bg-slate-800 md:block" />
                  <div className="flex min-w-0 items-center gap-1.5 truncate">
                    <span
                      className={`font-mono text-xs font-bold tabular-nums ${activeSection.accentText}`}
                    >
                      {activeTopic.code}
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="truncate text-xs font-semibold text-white sm:text-sm">
                      {activeTopic.title}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleCompleted(activeTopic.id)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      completedSet.has(activeTopic.id)
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                        : 'border-slate-700 bg-[#0E1420] text-slate-300 hover:border-emerald-500/50 hover:text-white'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">
                      {completedSet.has(activeTopic.id) ? 'Completed' : 'Mark Complete'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTopicId(null)}
                    aria-label="Close topic window"
                    className="cursor-pointer rounded-lg border border-slate-800 bg-[#0E1420] p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </header>

            <div className="mx-auto grid w-full max-w-[1440px] flex-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[270px_minmax(0,1fr)]">
              {/* Desktop Sticky Sidebar */}
              <aside className="hidden lg:block">
                <div className="sticky top-20 space-y-4">
                  <div className="rounded-xl border border-slate-800 bg-[#0E1420] p-3.5">
                    <div className={`font-mono text-[11px] font-bold ${activeSection.accentText}`}>
                      TOPICS
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-slate-300">
                      {activeSection.shortTitle}
                    </div>
                    <div className="mt-3 space-y-1">
                      {activeSectionTopics.map((t) => {
                        const isCurrent = t.id === activeTopic.id;
                        const done = completedSet.has(t.id);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => openTopicWindow(t)}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                              isCurrent
                                ? 'border-emerald-500/60 bg-emerald-500/10 font-semibold text-white'
                                : 'border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                            }`}
                          >
                            <span className="truncate">
                              <span className="mr-1.5 font-mono text-[10px] text-slate-500">
                                {t.code}
                              </span>
                              {t.title}
                            </span>
                            {done && (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quick Category Switcher */}
                  <div className="rounded-xl border border-slate-800 bg-[#0E1420] p-3.5">
                    <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                      Switch Category
                    </div>
                    <div className="space-y-1">
                      {EDA_SECTIONS.map((sec) => (
                        <button
                          key={sec.id}
                          type="button"
                          onClick={() => {
                            const first = getEdaTopicsBySection(sec.id)[0];
                            if (first) openTopicWindow(first);
                          }}
                          title={sec.title}
                          className={`w-full cursor-pointer truncate rounded border px-2 py-1.5 text-left text-[11px] font-medium transition-colors ${
                            sec.id === activeSection.id
                              ? `${sec.accentBg} ${sec.accentBorder} ${sec.accentText}`
                              : 'border-slate-800/80 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
                          }`}
                        >
                          {sec.shortTitle}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </aside>

              {/* Main Lesson Content */}
              <main className="min-w-0 space-y-6 pb-10">
                {/* Mobile Topic Switcher */}
                <div className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
                  {activeSectionTopics.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => openTopicWindow(t)}
                      className={`shrink-0 cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs ${
                        t.id === activeTopic.id
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                          : 'border-slate-800 bg-[#0E1420] text-slate-400'
                      }`}
                    >
                      {t.code}. {t.title}
                    </button>
                  ))}
                </div>

                {/* Topic Hero */}
                <section className="rounded-2xl border border-slate-800 bg-[#0E1420] p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                    <span className={`font-semibold ${activeSection.accentText}`}>
                      {activeSection.shortTitle}
                    </span>
                    <span className="text-slate-500">·</span>
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Clock className="h-3.5 w-3.5" />
                      {activeTopic.estimatedMinutes} min
                    </span>
                  </div>

                  <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {activeTopic.code}. {activeTopic.title}
                  </h1>
                  <p className="mt-1.5 text-sm font-medium text-emerald-300">
                    {activeTopic.tagline}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {activeTopic.plainEnglishIntro}
                  </p>

                  {/* Analogy + Learning Objectives */}
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
                      <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-amber-400">
                        <Lightbulb className="h-3.5 w-3.5" />
                        <span>Real-World Analogy · {activeTopic.analogyTitle}</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-200">
                        {activeTopic.analogyBody}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
                      <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>What You Will Master</span>
                      </div>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                        {activeTopic.learningObjectives.map((obj) => (
                          <li key={obj} className="flex items-start gap-2">
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </section>

                {/* Quick Reference Strip: Commercial Tools · Open-Source · Inputs & Outputs */}
                <section className="grid gap-3 md:grid-cols-3">
                  <div className="rounded-xl border border-slate-800 bg-[#0E1420] p-4">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                      <Wrench className="h-3 w-3" />
                      <span>Commercial EDA Suites</span>
                    </div>
                    <ul className="mt-2 space-y-1 text-xs text-slate-300">
                      {activeTopic.commercialTools.map((tool) => (
                        <li key={tool}>• {tool}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#0E1420] p-4">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-sky-400">
                      <Terminal className="h-3 w-3" />
                      <span>Open-Source Alternatives</span>
                    </div>
                    <ul className="mt-2 space-y-1 text-xs text-slate-300">
                      {activeTopic.openSourceTools.map((tool) => (
                        <li key={tool}>• {tool}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#0E1420] p-4">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-amber-400">
                      <FolderKanban className="h-3 w-3" />
                      <span>Inputs &amp; Outputs</span>
                    </div>
                    <ul className="mt-2 space-y-1 text-xs text-slate-300">
                      {activeTopic.inputsAndOutputs.map((io) => (
                        <li key={io}>• {io}</li>
                      ))}
                    </ul>
                  </div>
                </section>

                {/* Real EDA CLI / Tcl Workflow Spotlight */}
                <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
                        Real EDA Workflow · {activeTopic.commandLanguage.toUpperCase()}
                      </span>
                      <h3 className="text-base font-semibold text-white">
                        {activeTopic.commandTitle}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopyCommand(activeTopic)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
                    >
                      {copiedId === activeTopic.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span className="text-emerald-300">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#080C14] p-4 font-mono text-xs leading-relaxed text-slate-200">
                    {activeTopic.commandSnippet}
                  </pre>
                </section>

                {/* Animated Workflow Visualizer */}
                <EdaToolsMotionVisual topic={activeTopic} />

                {/* Core Concepts */}
                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-emerald-400" />
                    <h2 className="text-base font-semibold text-white">Core Engineering Concepts</h2>
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    {activeTopic.coreConcepts.map((c) => (
                      <article
                        key={c.title}
                        className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0E1420] p-4"
                      >
                        <div>
                          <h3 className="text-sm font-bold text-white">{c.title}</h3>
                          <p className="mt-2 text-xs leading-relaxed text-slate-300">
                            {c.beginnerExplanation}
                          </p>
                        </div>
                        <div className="mt-3 space-y-2 border-t border-slate-800/80 pt-3 text-[11px]">
                          <div>
                            <span className="font-mono font-semibold text-emerald-400">
                              Engineering Depth:{' '}
                            </span>
                            <span className="text-slate-300">{c.engineeringDepth}</span>
                          </div>
                          <div>
                            <span className="font-mono font-semibold text-amber-400">
                              In Practice:{' '}
                            </span>
                            <span className="text-slate-400">{c.realUsage}</span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                {/* Hands-On Interactive Sandbox */}
                <EdaToolsInteractiveLab topic={activeTopic} />

                {/* Key Vocabulary */}
                <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Essential Vocabulary
                  </span>
                  <h3 className="text-base font-semibold text-white">Key EDA &amp; Software Terms</h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {activeTopic.keyTerms.map((kt) => (
                      <div
                        key={kt.term}
                        className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3"
                      >
                        <div className="font-mono text-xs font-bold text-emerald-300">
                          {kt.term}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">{kt.meaning}</p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Knowledge Check Quiz */}
                <EdaQuickQuiz
                  topic={activeTopic}
                  isCompleted={completedSet.has(activeTopic.id)}
                  onMarkCompleted={() => markCompleted(activeTopic.id)}
                />

                {/* Previous / Next Navigation Across All 20 Topics */}
                <nav
                  className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5"
                  aria-label="Topic navigation"
                >
                  {prevTopic ? (
                    <button
                      type="button"
                      onClick={() => openTopicWindow(prevTopic)}
                      className="flex max-w-xs cursor-pointer items-center gap-2 rounded-xl border border-slate-800 bg-[#0E1420] px-4 py-3 text-left transition-colors hover:border-emerald-500/50 hover:text-white"
                    >
                      <ChevronLeft className="h-4 w-4 shrink-0 text-slate-400" />
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] uppercase text-slate-500">
                          Previous Topic
                        </div>
                        <div className="truncate text-xs font-semibold text-white">
                          {prevTopic.code}. {prevTopic.title}
                        </div>
                      </div>
                    </button>
                  ) : (
                    <div />
                  )}

                  {nextTopic ? (
                    <button
                      type="button"
                      onClick={() => openTopicWindow(nextTopic)}
                      className="flex max-w-xs cursor-pointer items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-right transition-colors hover:bg-emerald-500/20"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] uppercase text-emerald-400">
                          Next Topic
                        </div>
                        <div className="truncate text-xs font-semibold text-white">
                          {nextTopic.code}. {nextTopic.title}
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-emerald-400" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTopicId(null);
                        setActiveSectionId(null);
                      }}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                    >
                      <span>Back to All EDA Categories</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </nav>
              </main>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
