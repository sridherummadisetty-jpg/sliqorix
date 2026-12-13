import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lightbulb,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ALL_INTRO_TOPICS,
  FEATURED_INTRO_EXPLAINERS,
  INTRO_TRACKS,
  getIntroTopicsByTrack,
  getIntroTrackById,
  type IntroTopic,
  type IntroTrackId,
} from '../../data/introVlsi/curriculumIndex.ts';
import { IntroVlsiAnimations } from './IntroVlsiAnimations.tsx';
import { IntroVlsiSimulations } from './IntroVlsiSimulations.tsx';

const STORAGE_KEY = 'silqorix_intro_vlsi_completed_v2';

function loadCompleted(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const IntroVlsiWorkspace: React.FC = () => {
  const [completedIds, setCompletedIds] = useState<string[]>(loadCompleted);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTrackId, setActiveTrackId] = useState<IntroTrackId | null>(null);
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  const trackScrollRef = useRef<HTMLDivElement | null>(null);
  const topicScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedIds]);

  // Layered Escape handling: Lesson Window -> Track Window -> ModuleWorkspaceShell
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (activeTopicId !== null) {
        event.preventDefault();
        setActiveTopicId(null);
      } else if (activeTrackId !== null) {
        event.preventDefault();
        setActiveTrackId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [activeTrackId, activeTopicId]);

  useEffect(() => {
    setQuizAnswers({});
    if (topicScrollRef.current) {
      topicScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeTopicId]);

  useEffect(() => {
    if (trackScrollRef.current) {
      trackScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeTrackId]);

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const markCompleted = useCallback((topicId: string) => {
    setCompletedIds((prev) => (prev.includes(topicId) ? prev : [...prev, topicId]));
  }, []);

  const openTrackWindow = (trackId: IntroTrackId) => {
    setActiveTrackId(trackId);
    setActiveTopicId(null);
  };

  const openTopicWindow = (topic: IntroTopic) => {
    setActiveTrackId(topic.trackId);
    setActiveTopicId(topic.id);
  };

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return ALL_INTRO_TOPICS.filter((t) => {
      const tr = getIntroTrackById(t.trackId);
      return (
        t.title.toLowerCase().includes(q) ||
        (t.questionLabel?.toLowerCase().includes(q) ?? false) ||
        t.tagline.toLowerCase().includes(q) ||
        tr.title.toLowerCase().includes(q) ||
        t.keyTerms.some((kt) => kt.term.toLowerCase().includes(q))
      );
    });
  }, [searchQuery]);

  const activeTrack = activeTrackId ? getIntroTrackById(activeTrackId) : null;
  const activeTrackIndex = activeTrack
    ? INTRO_TRACKS.findIndex((t) => t.id === activeTrack.id)
    : -1;
  const prevTrack = activeTrackIndex > 0 ? INTRO_TRACKS[activeTrackIndex - 1] : null;
  const nextTrack =
    activeTrackIndex >= 0 && activeTrackIndex < INTRO_TRACKS.length - 1
      ? INTRO_TRACKS[activeTrackIndex + 1]
      : null;

  const activeTrackTopics = activeTrackId ? getIntroTopicsByTrack(activeTrackId) : [];
  const activeTopic = activeTopicId
    ? ALL_INTRO_TOPICS.find((t) => t.id === activeTopicId) ?? null
    : null;
  const activeTopicIndex = activeTopic
    ? ALL_INTRO_TOPICS.findIndex((t) => t.id === activeTopic.id)
    : -1;
  const prevTopic = activeTopicIndex > 0 ? ALL_INTRO_TOPICS[activeTopicIndex - 1] : null;
  const nextTopic =
    activeTopicIndex >= 0 && activeTopicIndex < ALL_INTRO_TOPICS.length - 1
      ? ALL_INTRO_TOPICS[activeTopicIndex + 1]
      : null;

  const overallPct = Math.round((completedSet.size / ALL_INTRO_TOPICS.length) * 100);

  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 sm:py-8">
      {/* =================================================================== */}
      {/* LEVEL 1: MAIN SCREEN — ANIMATED EXPLAINERS + 3 FOUNDATION TRACKS    */}
      {/* =================================================================== */}
      <section className="rounded-2xl border border-slate-800 bg-[#0E1420] p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-amber-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Original Foundation · Additional Foundation · Practical Learning</span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Introduction to VLSI
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Learn electronics, semiconductors, transistors, logic gates, analog and digital
              signals, chip architecture, packaging, manufacturing, and evolution with interactive
              animations, live simulations, mini-projects, and a graded chapter assessment.
            </p>
          </div>

          <div className="w-full max-w-sm rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-300">Foundation Progress</span>
              <span className="font-mono font-semibold tabular-nums text-amber-400">
                {completedSet.size} / {ALL_INTRO_TOPICS.length} Completed ({overallPct}%)
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-amber-400 transition-all duration-300"
                style={{ width: `${overallPct}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
              <span>Tap any explainer or track to launch</span>
              <button
                type="button"
                onClick={() => openTopicWindow(ALL_INTRO_TOPICS[0])}
                className="cursor-pointer font-mono font-semibold text-amber-400 hover:text-amber-300"
              >
                Start Lesson 01 →
              </button>
            </div>
          </div>
        </div>

        {/* Search across all 25 topics */}
        <div className="relative mt-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search animated topics & labs (e.g., transistor, logic gates, Analog vs Digital, packaging, evolution, assessment)..."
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
              {searchMatches.length} matching topic{searchMatches.length === 1 ? '' : 's'}
            </div>
            {searchMatches.length === 0 ? (
              <p className="py-2 text-xs text-slate-500">
                No topics matched &ldquo;{searchQuery}&rdquo;. Try electronics, semiconductor,
                MOSFET, gates, signals, memory, packaging, or assessment.
              </p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {searchMatches.map((t) => {
                  const tr = getIntroTrackById(t.trackId);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => openTopicWindow(t)}
                      className="flex cursor-pointer items-start justify-between gap-2 rounded-lg border border-slate-800 bg-[#0E1420] p-3 text-left transition-colors hover:border-amber-500/50"
                    >
                      <div className="min-w-0">
                        <div className={`font-mono text-[10px] ${tr.accentText}`}>
                          {tr.shortTitle}
                        </div>
                        <div className="mt-0.5 truncate text-xs font-semibold text-white">
                          {t.questionLabel ?? t.title}
                        </div>
                        <div className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                          {t.title}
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

      {/* Featured 12 Animated Visual Questions & Interactive Explorers */}
      <section className="mt-6" aria-label="Animated Visual Explainers">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
            Interactive Animated Explainers &amp; Visual Explorers
          </h2>
          <span className="font-mono text-xs text-slate-500">
            Click any card to launch animation &amp; simulation
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {FEATURED_INTRO_EXPLAINERS.map((topic) => {
            const done = completedSet.has(topic.id);
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => openTopicWindow(topic)}
                className="group flex cursor-pointer flex-col justify-between rounded-xl border border-slate-800 bg-[#0E1420] p-4 text-left transition-all hover:border-amber-500/50 hover:bg-[#111928] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-amber-400">
                      <Play className="h-3 w-3" />
                      Animated
                    </span>
                    {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                  </div>
                  <h3 className="mt-2 text-sm font-bold leading-snug text-white transition-colors group-hover:text-amber-300">
                    {topic.questionLabel ?? topic.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                    {topic.tagline}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2.5 text-[11px]">
                  <span className="truncate font-mono text-slate-500">{topic.title}</span>
                  <ArrowRight className="ml-2 h-3.5 w-3.5 shrink-0 text-amber-400 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3 Structured Learning Tracks — zero static pill badges or count labels */}
      <section className="mt-7" aria-label="Introduction to VLSI Learning Tracks">
        <div className="mb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
            Browse Complete Curriculum Tracks
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {INTRO_TRACKS.map((track) => {
            const trackTopics = getIntroTopicsByTrack(track.id);
            const doneCount = trackTopics.filter((t) => completedSet.has(t.id)).length;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => openTrackWindow(track.id)}
                className="group flex min-h-[210px] cursor-pointer flex-col justify-between rounded-2xl border border-slate-800 bg-[#0E1420] p-5 text-left transition-all hover:border-amber-500/50 hover:bg-[#111928] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <div>
                  <h3 className="font-display text-lg font-bold text-white transition-colors group-hover:text-amber-300">
                    {track.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{track.summary}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3.5">
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] uppercase text-slate-500">Focus</div>
                    <div className="truncate text-xs font-medium text-slate-300">
                      {track.keyFocus}
                    </div>
                  </div>
                  <div className="ml-3 flex shrink-0 items-center gap-2.5">
                    <span className="font-mono text-[11px] tabular-nums text-slate-400">
                      {doneCount}/{trackTopics.length}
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
      {/* LEVEL 2: DEDICATED TRACK PORTAL WINDOW (z-[70])                     */}
      {/* =================================================================== */}
      {activeTrack &&
        !activeTopic &&
        createPortal(
          <div
            ref={trackScrollRef}
            className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-[#0B0F17] text-slate-100"
            role="dialog"
            aria-modal="true"
            aria-label={activeTrack.title}
          >
            <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#0B0F17]/95 backdrop-blur-md">
              <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveTrackId(null)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Introduction to VLSI</span>
                  </button>
                  <div className="hidden h-4 w-px bg-slate-800 sm:block" />
                  <span className="truncate text-xs font-semibold text-white sm:text-sm">
                    {activeTrack.title}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {prevTrack && (
                    <button
                      type="button"
                      onClick={() => setActiveTrackId(prevTrack.id)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Previous</span>
                    </button>
                  )}
                  {nextTrack && (
                    <button
                      type="button"
                      onClick={() => setActiveTrackId(nextTrack.id)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveTrackId(null)}
                    aria-label="Close track window"
                    className="ml-1 cursor-pointer rounded-lg border border-slate-800 bg-[#0E1420] p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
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
                    <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                      {activeTrack.title}
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {activeTrack.summary}
                    </p>
                  </div>
                  {activeTrackTopics[0] && (
                    <button
                      type="button"
                      onClick={() => openTopicWindow(activeTrackTopics[0])}
                      className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400"
                    >
                      <span>Start First Topic</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </section>

              <section className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                    Animated Lessons &amp; Interactive Labs
                  </h2>
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {activeTrackTopics.filter((t) => completedSet.has(t.id)).length} /{' '}
                    {activeTrackTopics.length} Completed
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {activeTrackTopics.map((topic) => {
                    const done = completedSet.has(topic.id);
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => openTopicWindow(topic)}
                        className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-800 bg-[#0E1420] p-5 text-left transition-all hover:border-amber-500/50 hover:bg-[#111928]"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-mono text-xs font-bold tabular-nums ${activeTrack.accentText}`}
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

                          {topic.questionLabel && (
                            <div className="mt-2 font-mono text-[11px] font-semibold text-amber-300">
                              {topic.questionLabel}
                            </div>
                          )}
                          <h3 className="mt-1 text-base font-bold text-white transition-colors group-hover:text-amber-300">
                            {topic.title}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                            {topic.tagline}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
                          <span className="font-mono text-[11px] text-slate-500">
                            Animation · Interactive Sim
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-400 transition-transform group-hover:translate-x-0.5">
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
      {/* LEVEL 3: DEDICATED ANIMATED LESSON PORTAL WINDOW (z-[80])           */}
      {/* =================================================================== */}
      {activeTrack &&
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
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span className="max-w-[150px] truncate">{activeTrack.shortTitle}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTopicId(null);
                      setActiveTrackId(null);
                    }}
                    className="hidden shrink-0 cursor-pointer items-center rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-400 hover:bg-slate-800 hover:text-white sm:inline-flex"
                  >
                    All Tracks
                  </button>
                  <div className="hidden h-4 w-px bg-slate-800 md:block" />
                  <div className="flex min-w-0 items-center gap-1.5 truncate">
                    <span className={`font-mono text-xs font-bold ${activeTrack.accentText}`}>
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
                    onClick={() => markCompleted(activeTopic.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      completedSet.has(activeTopic.id)
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                        : 'border-slate-800 bg-[#0E1420] text-slate-300 hover:border-amber-500/50 hover:text-white'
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
                    aria-label="Close lesson window"
                    className="cursor-pointer rounded-lg border border-slate-800 bg-[#0E1420] p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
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
                    <div className={`font-mono text-[11px] font-bold ${activeTrack.accentText}`}>
                      {activeTrack.shortTitle.toUpperCase()}
                    </div>
                    <div className="mt-3 max-h-[52vh] space-y-1 overflow-y-auto pr-1">
                      {activeTrackTopics.map((t) => {
                        const isCurr = t.id === activeTopic.id;
                        const done = completedSet.has(t.id);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => openTopicWindow(t)}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                              isCurr
                                ? 'border-amber-500/60 bg-amber-500/10 font-semibold text-white'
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

                  {/* Quick Track Switcher */}
                  <div className="rounded-xl border border-slate-800 bg-[#0E1420] p-3.5">
                    <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                      Switch Curriculum Track
                    </div>
                    <div className="space-y-1">
                      {INTRO_TRACKS.map((tr) => (
                        <button
                          key={tr.id}
                          type="button"
                          onClick={() => {
                            const first = getIntroTopicsByTrack(tr.id)[0];
                            if (first) openTopicWindow(first);
                          }}
                          className={`w-full cursor-pointer truncate rounded border px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors ${
                            tr.id === activeTrack.id
                              ? `${tr.accentBg} ${tr.accentBorder} ${tr.accentText}`
                              : 'border-slate-800/80 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
                          }`}
                        >
                          {tr.title}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </aside>

              {/* Main Lesson Content */}
              <main className="min-w-0 space-y-6 pb-10">
                {/* Mobile Topic Strip */}
                <div className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
                  {activeTrackTopics.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => openTopicWindow(t)}
                      className={`shrink-0 cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs ${
                        t.id === activeTopic.id
                          ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                          : 'border-slate-800 bg-[#0E1420] text-slate-400'
                      }`}
                    >
                      {t.code}. {t.title}
                    </button>
                  ))}
                </div>

                {/* Lesson Hero */}
                <section className="rounded-2xl border border-slate-800 bg-[#0E1420] p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                    <span className={`font-semibold ${activeTrack.accentText}`}>
                      {activeTrack.title}
                    </span>
                    <span className="text-slate-500">·</span>
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Clock className="h-3.5 w-3.5" />
                      {activeTopic.estimatedMinutes} min
                    </span>
                  </div>

                  {activeTopic.questionLabel && (
                    <div className="mt-2 font-mono text-xs font-bold text-amber-400">
                      {activeTopic.questionLabel}
                    </div>
                  )}
                  <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {activeTopic.code}. {activeTopic.title}
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {activeTopic.plainEnglishIntro}
                  </p>

                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
                      <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-amber-400">
                        <Lightbulb className="h-3.5 w-3.5" />
                        <span>Everyday Analogy · {activeTopic.analogyTitle}</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-200">
                        {activeTopic.analogyBody}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
                      <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-sky-400">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Key Takeaways</span>
                      </div>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                        {activeTopic.takeaways.map((obj) => (
                          <li key={obj} className="flex items-start gap-2">
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </section>

                {/* Primary Animated Visual Demonstration (skip duplicate if cinema sim is shown below) */}
                {activeTopic.simulationKind !== 'visual-demo-cinema' && (
                  <IntroVlsiAnimations
                    kind={activeTopic.animationKind}
                    title={activeTopic.animationTitle}
                    steps={activeTopic.animationSteps}
                  />
                )}

                {/* Interactive Hands-On Simulation / Explorer / Assessment */}
                <IntroVlsiSimulations
                  kind={activeTopic.simulationKind}
                  title={activeTopic.simulationTitle}
                  prompt={activeTopic.simulationPrompt}
                  onAssessmentPassed={() => markCompleted(activeTopic.id)}
                />

                {/* Core Concepts */}
                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-amber-400" />
                    <h2 className="text-base font-semibold text-white">Core Concepts Explained</h2>
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    {activeTopic.concepts.map((c) => (
                      <article
                        key={c.title}
                        className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0E1420] p-4"
                      >
                        <div>
                          <h3 className="text-sm font-bold text-white">{c.title}</h3>
                          <p className="mt-2 text-xs leading-relaxed text-slate-300">
                            {c.explanation}
                          </p>
                        </div>
                        <div className="mt-3 border-t border-slate-800/80 pt-2.5 text-[11px] text-slate-400">
                          <span className="font-mono font-semibold text-emerald-400">
                            Real World:{' '}
                          </span>
                          {c.realWorldExample}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                {/* Key Vocabulary */}
                <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Key Terms to Remember
                  </span>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {activeTopic.keyTerms.map((item) => (
                      <div
                        key={item.term}
                        className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3"
                      >
                        <div className="font-mono text-xs font-bold text-amber-300">
                          {item.term}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">
                          {item.meaning}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Quick Knowledge Check (for non-exam topics) */}
                {activeTopic.simulationKind !== 'chapter-assessment-exam' && (
                  <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-white">Quick Knowledge Check</h3>
                        <p className="text-xs text-slate-400">
                          Answer accurately to mark this lesson completed automatically.
                        </p>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-amber-300">
                        {activeTopic.quiz.reduce(
                          (s, q, i) => s + (quizAnswers[i] === q.correctIndex ? 1 : 0),
                          0
                        )}{' '}
                        / {activeTopic.quiz.length}
                      </span>
                    </div>

                    <div className="mt-3 space-y-3">
                      {activeTopic.quiz.map((q, qIdx) => {
                        const picked = quizAnswers[qIdx];
                        const isPicked = picked !== undefined;
                        return (
                          <div
                            key={q.question}
                            className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5"
                          >
                            <p className="text-xs font-semibold text-white sm:text-sm">
                              <span className="mr-1.5 font-mono text-amber-400">Q{qIdx + 1}.</span>
                              {q.question}
                            </p>
                            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                              {q.options.map((opt, oIdx) => {
                                const isCorrect = oIdx === q.correctIndex;
                                const isChosen = picked === oIdx;
                                let cls =
                                  'border-slate-800 bg-[#0E1420] text-slate-300 hover:border-amber-500/50';
                                if (isPicked) {
                                  if (isCorrect) {
                                    cls = 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200';
                                  } else if (isChosen && !isCorrect) {
                                    cls = 'border-rose-500/60 bg-rose-500/15 text-rose-200';
                                  }
                                }
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => {
                                      const next = { ...quizAnswers, [qIdx]: oIdx };
                                      setQuizAnswers(next);
                                      const allRight = activeTopic.quiz.every(
                                        (item, idx) => next[idx] === item.correctIndex
                                      );
                                      if (allRight) markCompleted(activeTopic.id);
                                    }}
                                    className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-xs transition-colors ${cls}`}
                                  >
                                    <span className="mr-1.5 font-mono font-bold">
                                      {String.fromCharCode(65 + oIdx)}.
                                    </span>
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                            {isPicked && (
                              <p className="mt-2 text-xs text-slate-300">
                                <span
                                  className={`mr-1 font-mono font-bold ${
                                    picked === q.correctIndex ? 'text-emerald-400' : 'text-amber-300'
                                  }`}
                                >
                                  {picked === q.correctIndex ? 'Correct —' : 'Explanation —'}
                                </span>
                                {q.explanation}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* Prev / Next Topic Footer */}
                <nav
                  className="flex flex-col gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:items-center sm:justify-between"
                  aria-label="Lesson navigation"
                >
                  {prevTopic ? (
                    <button
                      type="button"
                      onClick={() => openTopicWindow(prevTopic)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-800 bg-[#0E1420] px-4 py-3 text-left transition-colors hover:border-amber-500/50 hover:bg-[#111928]"
                    >
                      <ChevronLeft className="h-4 w-4 shrink-0 text-amber-400" />
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] uppercase text-slate-500">
                          Previous Lesson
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
                      className="inline-flex cursor-pointer items-center justify-end gap-2 rounded-xl border border-slate-800 bg-[#0E1420] px-4 py-3 text-right transition-colors hover:border-amber-500/50 hover:bg-[#111928]"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] uppercase text-slate-500">
                          Next Lesson
                        </div>
                        <div className="truncate text-xs font-semibold text-white">
                          {nextTopic.code}. {nextTopic.title}
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-amber-400" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTopicId(null);
                        setActiveTrackId(null);
                      }}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400"
                    >
                      <span>Finish &amp; Return to Introduction to VLSI</span>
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
