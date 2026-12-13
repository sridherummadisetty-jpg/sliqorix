import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Lightbulb,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  VLSI_JOURNEY_PHASES,
  VLSI_JOURNEY_STAGES,
  getVlsiPhaseByNumber,
  getVlsiStagesByPhase,
  type VlsiPhaseNumber,
  type VlsiStageItem,
} from '../../data/vlsiJourney/index.ts';
import { VlsiJourneyMotionVisual } from './VlsiJourneyMotionVisual.tsx';
import { VlsiJourneyInteractiveLab } from './VlsiJourneyInteractiveLab.tsx';

const STORAGE_KEY = 'silqorix_vlsi_journey_completed_v1';

interface StageQuickQuizProps {
  stage: VlsiStageItem;
  isCompleted: boolean;
  onMarkCompleted: () => void;
}

const StageQuickQuiz: React.FC<StageQuickQuizProps> = ({
  stage,
  isCompleted,
  onMarkCompleted,
}) => {
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSelected({});
    setSubmitted(false);
  }, [stage.id]);

  const allAnswered = stage.quiz.every((_, idx) => selected[idx] !== undefined);
  const score = stage.quiz.reduce(
    (acc, q, idx) => acc + (selected[idx] === q.correctIndex ? 1 : 0),
    0
  );

  const handleSubmit = () => {
    setSubmitted(true);
    if (score === stage.quiz.length) {
      onMarkCompleted();
    }
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
            Quick Knowledge Check
          </span>
          <h3 className="text-base font-semibold text-white">
            Verify Your Understanding — Stage {stage.code}
          </h3>
        </div>
        {isCompleted && (
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            Stage Completed
          </span>
        )}
      </div>

      <div className="space-y-4">
        {stage.quiz.map((q, qIdx) => {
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
                    cls = 'border-amber-500 bg-amber-500/15 text-amber-200';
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
                  <span className="font-semibold text-amber-300">Explanation: </span>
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
              className={`font-mono text-sm font-semibold ${
                score === stage.quiz.length ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              Score: {score} / {stage.quiz.length}
              {score === stage.quiz.length
                ? ' — Perfect! Stage marked complete.'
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
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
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

export const VlsiJourneyWorkspace: React.FC = () => {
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
  const [activePhaseNumber, setActivePhaseNumber] = useState<VlsiPhaseNumber | null>(null);
  const [activeStageId, setActiveStageId] = useState<string | null>(null);

  const stageScrollRef = useRef<HTMLDivElement | null>(null);
  const phaseScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedIds]);

  // Layered Escape key handling: closes Stage window -> Phase window -> ModuleWorkspaceShell
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (activeStageId !== null) {
        event.preventDefault();
        setActiveStageId(null);
      } else if (activePhaseNumber !== null) {
        event.preventDefault();
        setActivePhaseNumber(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [activePhaseNumber, activeStageId]);

  useEffect(() => {
    if (stageScrollRef.current) {
      stageScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeStageId]);

  useEffect(() => {
    if (phaseScrollRef.current) {
      phaseScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activePhaseNumber]);

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const markCompleted = (stageId: string) => {
    setCompletedIds((prev) => (prev.includes(stageId) ? prev : [...prev, stageId]));
  };

  const toggleCompleted = (stageId: string) => {
    setCompletedIds((prev) =>
      prev.includes(stageId) ? prev.filter((id) => id !== stageId) : [...prev, stageId]
    );
  };

  const openPhaseWindow = (phaseNumber: VlsiPhaseNumber) => {
    setActivePhaseNumber(phaseNumber);
    setActiveStageId(null);
  };

  const openStageWindow = (stage: VlsiStageItem) => {
    setActivePhaseNumber(stage.phaseNumber);
    setActiveStageId(stage.id);
  };

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return VLSI_JOURNEY_STAGES.filter((s) => {
      const phase = getVlsiPhaseByNumber(s.phaseNumber);
      return (
        s.title.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q) ||
        s.code.includes(q) ||
        phase.title.toLowerCase().includes(q) ||
        s.tools.some((t) => t.toLowerCase().includes(q)) ||
        s.keyTerms.some((kt) => kt.term.toLowerCase().includes(q))
      );
    });
  }, [searchQuery]);

  const activePhase = activePhaseNumber ? getVlsiPhaseByNumber(activePhaseNumber) : null;
  const activePhaseStages = activePhaseNumber ? getVlsiStagesByPhase(activePhaseNumber) : [];
  const activeStage = activeStageId
    ? VLSI_JOURNEY_STAGES.find((s) => s.id === activeStageId) ?? null
    : null;
  const activeStageIndex = activeStage
    ? VLSI_JOURNEY_STAGES.findIndex((s) => s.id === activeStage.id)
    : -1;
  const prevStage = activeStageIndex > 0 ? VLSI_JOURNEY_STAGES[activeStageIndex - 1] : null;
  const nextStage =
    activeStageIndex >= 0 && activeStageIndex < VLSI_JOURNEY_STAGES.length - 1
      ? VLSI_JOURNEY_STAGES[activeStageIndex + 1]
      : null;

  const overallPct = Math.round((completedIds.length / VLSI_JOURNEY_STAGES.length) * 100);

  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 sm:py-8">
      {/* =================================================================== */}
      {/* LEVEL 1: MAIN VLSI JOURNEY SCREEN — 7 PHASE SUBTOPIC CARDS          */}
      {/* =================================================================== */}
      <section className="rounded-2xl border border-slate-800 bg-[#0E1420] p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-amber-400">
              <Layers className="h-3.5 w-3.5" />
              <span>End-to-End Silicon Lifecycle</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              VLSI Journey: From Product Idea to Packaged Silicon
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Explore every phase of building a real microchip. Tap any phase below to open its
              dedicated workspace window with all stages, animated flows, interactive engineering
              labs, and knowledge checks.
            </p>
          </div>

          <div className="w-full max-w-sm rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-300">Journey Completion</span>
              <span className="font-mono font-semibold tabular-nums text-amber-400">
                {completedIds.length} / {VLSI_JOURNEY_STAGES.length} Stages ({overallPct}%)
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-amber-400 transition-all duration-300"
                style={{ width: `${overallPct}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
              <span>Tap any phase card to launch window</span>
              <button
                type="button"
                onClick={() => openPhaseWindow(1)}
                className="cursor-pointer font-mono font-semibold text-amber-400 hover:text-amber-300"
              >
                Start Journey →
              </button>
            </div>
          </div>
        </div>

        {/* Global Search across all 30 stages */}
        <div className="relative mt-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search any of the 30 VLSI stages, EDA tools, or concepts (e.g., Synthesis, CDC, CTS, Wafer, Shmoo)..."
            className="w-full rounded-xl border border-slate-800 bg-[#0B0F17] py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-amber-500/60 focus:outline-none"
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
              {searchMatches.length} matching stage{searchMatches.length === 1 ? '' : 's'}
            </div>
            {searchMatches.length === 0 ? (
              <p className="py-2 text-xs text-slate-500">
                No stages matched &ldquo;{searchQuery}&rdquo;. Try terms like RTL, UVM, Floorplan,
                Lithography, or Packaging.
              </p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {searchMatches.map((s) => {
                  const p = getVlsiPhaseByNumber(s.phaseNumber);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => openStageWindow(s)}
                      className="flex cursor-pointer items-start justify-between gap-2 rounded-lg border border-slate-800 bg-[#0E1420] p-3 text-left transition-colors hover:border-amber-500/50"
                    >
                      <div className="min-w-0">
                        <div className={`font-mono text-[10px] ${p.accentText}`}>
                          {p.shortTitle} · STAGE {s.code}
                        </div>
                        <div className="mt-0.5 truncate text-xs font-semibold text-white">
                          {s.title}
                        </div>
                        <div className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                          {s.tagline}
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

      {/* 7 Phase Subtopic Cards */}
      <section className="mt-6" aria-label="VLSI Journey Phases">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
            Select a Topic to Open in a New Window
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {VLSI_JOURNEY_PHASES.map((phase) => {
            const phaseStages = getVlsiStagesByPhase(phase.number);
            const doneCount = phaseStages.filter((s) => completedSet.has(s.id)).length;

            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => openPhaseWindow(phase.number)}
                className="group flex min-h-[196px] cursor-pointer flex-col justify-between rounded-2xl border border-slate-800 bg-[#0E1420] p-5 text-left transition-all hover:border-amber-500/50 hover:bg-[#111928] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <div>
                  <h3 className="text-lg font-bold text-white transition-colors group-hover:text-amber-300">
                    {phase.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{phase.summary}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3.5">
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] uppercase text-slate-500">
                      Deliverable
                    </div>
                    <div className="truncate text-xs font-medium text-slate-300">
                      {phase.keyDeliverable}
                    </div>
                  </div>
                  <div className="ml-3 flex shrink-0 items-center gap-2.5">
                    <span className="font-mono text-[11px] tabular-nums text-slate-400">
                      {doneCount}/{phaseStages.length}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300 transition-colors group-hover:bg-amber-500 group-hover:text-slate-950">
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
      {/* LEVEL 2: DEDICATED PHASE PORTAL WINDOW (z-[70])                     */}
      {/* =================================================================== */}
      {activePhase &&
        !activeStage &&
        createPortal(
          <div
            ref={phaseScrollRef}
            className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-[#0B0F17] text-slate-100"
            role="dialog"
            aria-modal="true"
            aria-label={`${activePhase.code} — ${activePhase.title}`}
          >
            <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#0B0F17]/95 backdrop-blur-md">
              <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActivePhaseNumber(null)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>VLSI Journey</span>
                  </button>
                  <div className="hidden h-4 w-px bg-slate-800 sm:block" />
                  <div className="flex min-w-0 items-center gap-2 truncate">
                    <span className="hidden font-mono text-xs font-bold text-amber-400 md:inline">
                      SILQORIX
                    </span>
                    <span className="hidden text-slate-600 md:inline">·</span>
                    <span className="truncate text-xs font-semibold text-white sm:text-sm">
                      {activePhase.title}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {activePhase.number > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhaseNumber((activePhase.number - 1) as VlsiPhaseNumber)
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Previous</span>
                    </button>
                  )}
                  {activePhase.number < 7 && (
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhaseNumber((activePhase.number + 1) as VlsiPhaseNumber)
                      }
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActivePhaseNumber(null)}
                    aria-label="Close phase window"
                    className="ml-1 rounded-lg border border-slate-800 bg-[#0E1420] p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </header>

          <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 sm:py-8">
            {/* Phase Hero */}
            <section className="rounded-2xl border border-slate-800 bg-[#0E1420] p-5 sm:p-7">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {activePhase.title}
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {activePhase.summary}
                  </p>
                </div>

                <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#0B0F17] p-4 sm:min-w-[290px]">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                      Key Deliverable
                    </div>
                    <div className="mt-0.5 text-xs font-semibold text-white">
                      {activePhase.keyDeliverable}
                    </div>
                  </div>
                  {activePhaseStages[0] && (
                    <button
                      type="button"
                      onClick={() => openStageWindow(activePhaseStages[0])}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                    >
                      <span>Start Stage {activePhaseStages[0].code}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Stage Cards inside this Phase */}
            <section className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                  Stages
                </h2>
                <span className="font-mono text-xs text-slate-500">
                  {activePhaseStages.filter((s) => completedSet.has(s.id)).length} /{' '}
                  {activePhaseStages.length} Completed
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {activePhaseStages.map((stage) => {
                  const done = completedSet.has(stage.id);
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => openStageWindow(stage)}
                      className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-800 bg-[#0E1420] p-5 text-left transition-all hover:border-amber-500/50 hover:bg-[#111928]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-mono text-xs font-bold ${activePhase.accentText}`}>
                            STAGE {stage.code}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                              <Clock className="h-3 w-3" />
                              {stage.estimatedMinutes} min
                            </span>
                            {done && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                          </div>
                        </div>

                        <h3 className="mt-2 text-lg font-bold text-white transition-colors group-hover:text-amber-300">
                          {stage.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">
                          {stage.tagline}
                        </p>

                        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-800/80 pt-3 text-[11px]">
                          <div>
                            <span className="font-mono text-[10px] uppercase text-slate-500">
                              Input
                            </span>
                            <div className="mt-0.5 truncate text-slate-300">{stage.inputs[0]}</div>
                          </div>
                          <div>
                            <span className="font-mono text-[10px] uppercase text-slate-500">
                              Output
                            </span>
                            <div className="mt-0.5 truncate text-slate-300">{stage.outputs[0]}</div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3">
                        <span className="truncate font-mono text-[11px] text-slate-400">
                          Lab: {stage.labTitle}
                        </span>
                        <span className="ml-2 inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-amber-400 group-hover:translate-x-0.5 transition-transform">
                          Open Stage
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
      {/* LEVEL 3: DEDICATED STAGE LESSON PORTAL WINDOW (z-[80])              */}
      {/* =================================================================== */}
      {activePhase &&
        activeStage &&
        createPortal(
          <div
            ref={stageScrollRef}
            className="fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-[#0B0F17] text-slate-100"
            role="dialog"
            aria-modal="true"
            aria-label={`Stage ${activeStage.code}: ${activeStage.title}`}
          >
            <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#0B0F17]/95 backdrop-blur-md">
            <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveStageId(null)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span className="max-w-[140px] truncate">{activePhase.shortTitle}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveStageId(null);
                    setActivePhaseNumber(null);
                  }}
                  className="hidden shrink-0 cursor-pointer items-center rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-400 transition-colors hover:bg-slate-800 hover:text-white sm:inline-flex"
                >
                  All Topics
                </button>
                <div className="hidden h-4 w-px bg-slate-800 md:block" />
                <div className="flex min-w-0 items-center gap-1.5 truncate">
                  <span className={`font-mono text-xs font-bold ${activePhase.accentText}`}>
                    STAGE {activeStage.code}
                  </span>
                  <span className="text-slate-600">·</span>
                  <span className="truncate text-xs font-semibold text-white sm:text-sm">
                    {activeStage.title}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleCompleted(activeStage.id)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    completedSet.has(activeStage.id)
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : 'border-slate-700 bg-[#0E1420] text-slate-300 hover:border-amber-500/50 hover:text-white'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {completedSet.has(activeStage.id) ? 'Completed' : 'Mark Complete'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStageId(null)}
                  aria-label="Close stage window"
                  className="rounded-lg border border-slate-800 bg-[#0E1420] p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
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
                  <div className={`font-mono text-[11px] font-bold ${activePhase.accentText}`}>
                    STAGES
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-slate-300">
                    {activePhase.shortTitle}
                  </div>
                  <div className="mt-3 space-y-1">
                    {activePhaseStages.map((s) => {
                      const isCurrent = s.id === activeStage.id;
                      const done = completedSet.has(s.id);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => openStageWindow(s)}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                            isCurrent
                              ? 'border-amber-500/60 bg-amber-500/10 font-semibold text-white'
                              : 'border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                          }`}
                        >
                          <span className="truncate">
                            <span className="mr-1.5 font-mono text-[10px] text-slate-500">
                              {s.code}
                            </span>
                            {s.title}
                          </span>
                          {done && (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Topic Switcher */}
                <div className="rounded-xl border border-slate-800 bg-[#0E1420] p-3.5">
                  <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    Jump to Topic
                  </div>
                  <div className="space-y-1">
                    {VLSI_JOURNEY_PHASES.map((p) => (
                      <button
                        key={p.number}
                        type="button"
                        onClick={() => {
                          const first = getVlsiStagesByPhase(p.number)[0];
                          if (first) openStageWindow(first);
                        }}
                        title={p.title}
                        className={`w-full cursor-pointer truncate rounded border px-2 py-1.5 text-left text-[11px] font-medium transition-colors ${
                          p.number === activePhase.number
                            ? `${p.accentBg} ${p.accentBorder} ${p.accentText}`
                            : 'border-slate-800/80 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
                        }`}
                      >
                        {p.shortTitle}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </aside>

            {/* Main Lesson Content */}
            <main className="min-w-0 space-y-6 pb-10">
              {/* Mobile Stage Switcher */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
                {activePhaseStages.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => openStageWindow(s)}
                    className={`shrink-0 cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs ${
                      s.id === activeStage.id
                        ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                        : 'border-slate-800 bg-[#0E1420] text-slate-400'
                    }`}
                  >
                    {s.code}. {s.title}
                  </button>
                ))}
              </div>

              {/* Stage Hero */}
              <section className="rounded-2xl border border-slate-800 bg-[#0E1420] p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span className={`font-semibold ${activePhase.accentText}`}>
                    {activePhase.shortTitle}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className="text-slate-400">
                    Stage {activeStage.number} of {VLSI_JOURNEY_STAGES.length}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    {activeStage.estimatedMinutes} min
                  </span>
                </div>

                <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {activeStage.code}. {activeStage.title}
                </h1>
                <p className="mt-1.5 text-sm font-medium text-amber-300">{activeStage.tagline}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {activeStage.plainEnglishIntro}
                </p>

                {/* Analogy + Learning Objectives */}
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-amber-400">
                      <Lightbulb className="h-3.5 w-3.5" />
                      <span>Real-World Analogy · {activeStage.analogyTitle}</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-200">
                      {activeStage.analogyBody}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-sky-400">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>What You Will Master</span>
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                      {activeStage.learningObjectives.map((obj) => (
                        <li key={obj} className="flex items-start gap-2">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              {/* Engineering Handoff Bar: Inputs -> Tools -> Outputs */}
              <section className="grid gap-3 md:grid-cols-3">
                <div className="rounded-xl border border-slate-800 bg-[#0E1420] p-4">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-sky-400">
                    Stage Inputs
                  </div>
                  <ul className="mt-2 space-y-1 text-xs text-slate-300">
                    {activeStage.inputs.map((inp) => (
                      <li key={inp}>• {inp}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0E1420] p-4">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-amber-400">
                    <Wrench className="h-3 w-3" />
                    <span>Industry EDA &amp; Tools</span>
                  </div>
                  <ul className="mt-2 space-y-1 text-xs text-slate-300">
                    {activeStage.tools.map((tool) => (
                      <li key={tool}>• {tool}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0E1420] p-4">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                    Stage Outputs (Handoff)
                  </div>
                  <ul className="mt-2 space-y-1 text-xs text-slate-300">
                    {activeStage.outputs.map((out) => (
                      <li key={out}>• {out}</li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* Animated Step-by-Step Visual Flow */}
              <VlsiJourneyMotionVisual stage={activeStage} />

              {/* Core Engineering Concepts */}
              <section className="space-y-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-amber-400" />
                  <h2 className="text-base font-semibold text-white">Core Engineering Concepts</h2>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  {activeStage.coreConcepts.map((c) => (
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
                          <span className="font-mono font-semibold text-sky-400">
                            Engineering Note:{' '}
                          </span>
                          <span className="text-slate-300">{c.engineeringNote}</span>
                        </div>
                        <div>
                          <span className="font-mono font-semibold text-amber-400">
                            In Industry:{' '}
                          </span>
                          <span className="text-slate-400">{c.realWorldExample}</span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* Hands-On Interactive Micro-Lab */}
              <VlsiJourneyInteractiveLab stage={activeStage} />

              {/* Key Terminology */}
              <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Essential Vocabulary
                </span>
                <h3 className="text-base font-semibold text-white">Key Engineering Terms</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {activeStage.keyTerms.map((kt) => (
                    <div
                      key={kt.term}
                      className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3"
                    >
                      <div className="font-mono text-xs font-bold text-amber-300">{kt.term}</div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {kt.simpleMeaning}
                      </p>
                      <div className="mt-2 text-[11px] text-slate-500">Used in: {kt.whereUsed}</div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Quick Knowledge Check */}
              <StageQuickQuiz
                stage={activeStage}
                isCompleted={completedSet.has(activeStage.id)}
                onMarkCompleted={() => markCompleted(activeStage.id)}
              />

              {/* Prev / Next Stage Navigation across all 30 Stages */}
              <nav className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
                {prevStage ? (
                  <button
                    type="button"
                    onClick={() => openStageWindow(prevStage)}
                    className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-800 bg-[#0E1420] px-4 py-3 text-left transition-colors hover:border-amber-500/50"
                  >
                    <ChevronLeft className="h-4 w-4 text-slate-400" />
                    <div>
                      <div className="font-mono text-[10px] uppercase text-slate-500">
                        Previous · Stage {prevStage.code}
                      </div>
                      <div className="text-xs font-semibold text-white">{prevStage.title}</div>
                    </div>
                  </button>
                ) : (
                  <div />
                )}

                {nextStage ? (
                  <button
                    type="button"
                    onClick={() => openStageWindow(nextStage)}
                    className="flex cursor-pointer items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-right transition-colors hover:bg-amber-500/20"
                  >
                    <div>
                      <div className="font-mono text-[10px] uppercase text-amber-400">
                        Next · Stage {nextStage.code}
                      </div>
                      <div className="text-xs font-semibold text-white">{nextStage.title}</div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-amber-400" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveStageId(null);
                      setActivePhaseNumber(null);
                    }}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Finish VLSI Journey Overview</span>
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
