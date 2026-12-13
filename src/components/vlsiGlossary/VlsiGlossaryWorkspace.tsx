import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  FileText,
  HelpCircle,
  Lightbulb,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  VLSI_GLOSSARY_SECTIONS,
  VLSI_GLOSSARY_TOPICS,
  getAllIndexedGlossaryTerms,
  getVlsiGlossarySectionById,
  getVlsiGlossaryTopicsBySection,
  type VlsiGlossarySectionId,
  type VlsiGlossaryTopic,
} from '../../data/vlsiGlossary/index.ts';
import { VlsiGlossaryMotionVisual } from './VlsiGlossaryMotionVisual.tsx';
import { VlsiGlossaryTools } from './VlsiGlossaryTools.tsx';

const STORAGE_KEY = 'silqorix_vlsi_glossary_state_v1';

interface GlossarySavedState {
  reviewedIds: string[];
  bookmarkedTerms: string[];
}

function loadSavedState(): GlossarySavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { reviewedIds: [], bookmarkedTerms: [] };
    const parsed = JSON.parse(raw);
    return {
      reviewedIds: Array.isArray(parsed?.reviewedIds)
        ? parsed.reviewedIds.filter((x: unknown): x is string => typeof x === 'string')
        : [],
      bookmarkedTerms: Array.isArray(parsed?.bookmarkedTerms)
        ? parsed.bookmarkedTerms.filter((x: unknown): x is string => typeof x === 'string')
        : [],
    };
  } catch {
    return { reviewedIds: [], bookmarkedTerms: [] };
  }
}

export const VlsiGlossaryWorkspace: React.FC = () => {
  const [savedState, setSavedState] = useState<GlossarySavedState>(loadSavedState);
  const [searchQuery, setSearchQuery] = useState('');
  const [showBookmarksPanel, setShowBookmarksPanel] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<VlsiGlossarySectionId | null>(null);
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedQuickAnswer, setSelectedQuickAnswer] = useState<number | null>(null);

  const sectionScrollRef = useRef<HTMLDivElement | null>(null);
  const topicScrollRef = useRef<HTMLDivElement | null>(null);

  const allIndexedTerms = useMemo(() => getAllIndexedGlossaryTerms(), []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedState));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedState]);

  // Layered Escape key handling: Reference Chapter -> Section Window -> ModuleWorkspaceShell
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
    setSelectedQuickAnswer(null);
    if (topicScrollRef.current) {
      topicScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeTopicId]);

  useEffect(() => {
    if (sectionScrollRef.current) {
      sectionScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activeSectionId]);

  const toggleReviewed = useCallback((topicId: string) => {
    setSavedState((prev) => {
      const exists = prev.reviewedIds.includes(topicId);
      return {
        ...prev,
        reviewedIds: exists
          ? prev.reviewedIds.filter((id) => id !== topicId)
          : [...prev.reviewedIds, topicId],
      };
    });
  }, []);

  const toggleBookmarkTerm = useCallback((termKey: string) => {
    setSavedState((prev) => {
      const exists = prev.bookmarkedTerms.includes(termKey);
      return {
        ...prev,
        bookmarkedTerms: exists
          ? prev.bookmarkedTerms.filter((k) => k !== termKey)
          : [...prev.bookmarkedTerms, termKey],
      };
    });
  }, []);

  const reviewedSet = useMemo(() => new Set(savedState.reviewedIds), [savedState.reviewedIds]);

  const openSectionWindow = (sectionId: VlsiGlossarySectionId) => {
    setActiveSectionId(sectionId);
    setActiveTopicId(null);
  };

  const openTopicWindow = (topic: VlsiGlossaryTopic) => {
    setActiveSectionId(topic.sectionId);
    setActiveTopicId(topic.id);
  };

  const handleCopyCheatSheet = async (topic: VlsiGlossaryTopic) => {
    try {
      await navigator.clipboard.writeText(topic.cheatSheetContent);
      setCopiedId(topic.id);
      window.setTimeout(() => setCopiedId((curr) => (curr === topic.id ? null : curr)), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { chapters: [], terms: [] };
    const chapters = VLSI_GLOSSARY_TOPICS.filter((t) => {
      const sec = getVlsiGlossarySectionById(t.sectionId);
      return (
        t.title.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        sec.title.toLowerCase().includes(q) ||
        t.primaryStandards.some((s) => s.toLowerCase().includes(q))
      );
    });
    const terms = allIndexedTerms
      .filter(
        (entry) =>
          entry.term.toLowerCase().includes(q) ||
          entry.fullName.toLowerCase().includes(q) ||
          entry.definition.toLowerCase().includes(q)
      )
      .slice(0, 9);
    return { chapters, terms };
  }, [allIndexedTerms, searchQuery]);

  const activeSection = activeSectionId ? getVlsiGlossarySectionById(activeSectionId) : null;
  const activeSectionIndex = activeSection
    ? VLSI_GLOSSARY_SECTIONS.findIndex((s) => s.id === activeSection.id)
    : -1;
  const prevSection =
    activeSectionIndex > 0 ? VLSI_GLOSSARY_SECTIONS[activeSectionIndex - 1] : null;
  const nextSection =
    activeSectionIndex >= 0 && activeSectionIndex < VLSI_GLOSSARY_SECTIONS.length - 1
      ? VLSI_GLOSSARY_SECTIONS[activeSectionIndex + 1]
      : null;

  const activeSectionTopics = activeSectionId
    ? getVlsiGlossaryTopicsBySection(activeSectionId)
    : [];
  const activeTopic = activeTopicId
    ? VLSI_GLOSSARY_TOPICS.find((t) => t.id === activeTopicId) ?? null
    : null;
  const activeTopicIndex = activeTopic
    ? VLSI_GLOSSARY_TOPICS.findIndex((t) => t.id === activeTopic.id)
    : -1;
  const prevTopic = activeTopicIndex > 0 ? VLSI_GLOSSARY_TOPICS[activeTopicIndex - 1] : null;
  const nextTopic =
    activeTopicIndex >= 0 && activeTopicIndex < VLSI_GLOSSARY_TOPICS.length - 1
      ? VLSI_GLOSSARY_TOPICS[activeTopicIndex + 1]
      : null;

  const overallPct = Math.round((reviewedSet.size / VLSI_GLOSSARY_TOPICS.length) * 100);

  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 sm:py-8">
      {/* =================================================================== */}
      {/* LEVEL 1: MAIN SCREEN — 5 CLEAN REFERENCE SECTION CARDS              */}
      {/* =================================================================== */}
      <section className="rounded-2xl border border-slate-800 bg-[#0E1420] p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-violet-400">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Glossary · Acronyms · Datasheets · IEEE Standards · EDA Formats · Library</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              VLSI Glossary, Standards and Technical Resources
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Your engineering reference handbook spanning semiconductor physics, analog and digital
              terminology, RTL/UVM/Formal/CDC/STA definitions, physical sign-off, fabrication,
              IEEE/AMBA standards, EDA file formats, and curated open-silicon learning libraries.
            </p>
          </div>

          <div className="w-full max-w-sm rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-300">Reference Mastery</span>
              <span className="font-mono font-semibold tabular-nums text-violet-400">
                {reviewedSet.size} / {VLSI_GLOSSARY_TOPICS.length} Reviewed ({overallPct}%)
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-violet-400 transition-all duration-300"
                style={{ width: `${overallPct}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
              <button
                type="button"
                onClick={() => setShowBookmarksPanel((p) => !p)}
                className="inline-flex cursor-pointer items-center gap-1 font-mono text-amber-300 hover:text-amber-200"
              >
                <Bookmark className="h-3 w-3" />
                <span>{savedState.bookmarkedTerms.length} Saved</span>
              </button>
              <button
                type="button"
                onClick={() => openSectionWindow('intro-technical-references')}
                className="cursor-pointer font-mono font-semibold text-violet-400 hover:text-violet-300"
              >
                Open Handbook →
              </button>
            </div>
          </div>
        </div>

        {/* Saved Bookmarks Panel (toggled on demand) */}
        {showBookmarksPanel && (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-[#0B0F17] p-4">
            <div className="flex items-center justify-between">
              <div className="font-mono text-xs font-semibold text-amber-300">
                Saved Glossary Terms &amp; Resources ({savedState.bookmarkedTerms.length})
              </div>
              <button
                type="button"
                onClick={() => setShowBookmarksPanel(false)}
                className="cursor-pointer text-xs text-slate-400 hover:text-white"
              >
                Close
              </button>
            </div>
            {savedState.bookmarkedTerms.length === 0 ? (
              <p className="mt-2 text-xs text-slate-400">
                No saved terms yet. Click the bookmark icon next to any glossary definition or
                curated resource inside a chapter to pin it here.
              </p>
            ) : (
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {savedState.bookmarkedTerms.map((key) => {
                  const [prefix, label] = key.split('::');
                  const matchedTopic = VLSI_GLOSSARY_TOPICS.find((t) => t.id === prefix);
                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#0E1420] px-3 py-2 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (matchedTopic) openTopicWindow(matchedTopic);
                          else {
                            const libTopic = VLSI_GLOSSARY_TOPICS[VLSI_GLOSSARY_TOPICS.length - 1];
                            if (libTopic) openTopicWindow(libTopic);
                          }
                        }}
                        className="min-w-0 flex-1 cursor-pointer text-left"
                      >
                        <div className="truncate font-mono font-semibold text-violet-300">
                          {label ?? key}
                        </div>
                        <div className="truncate text-[11px] text-slate-400">
                          {matchedTopic ? matchedTopic.title : 'Curated Technical Library'}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleBookmarkTerm(key)}
                        aria-label={`Remove bookmark ${label ?? key}`}
                        className="cursor-pointer text-slate-500 hover:text-rose-400"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Instant Cross-Glossary Search across all 20 chapters & 160 terms */}
        <div className="relative mt-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Instant lookup across 160+ VLSI terms, acronyms, standards, and file formats (e.g., WNS, UPF, FinFET, AXI4, SPEF, LVS, EUV)..."
            className="w-full rounded-xl border border-slate-800 bg-[#0B0F17] py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-violet-500/60 focus:outline-none"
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
          <div className="mt-3 space-y-4 rounded-xl border border-slate-800 bg-[#0B0F17] p-3.5">
            {searchResults.terms.length === 0 && searchResults.chapters.length === 0 ? (
              <p className="py-2 text-xs text-slate-500">
                No terms or chapters matched &ldquo;{searchQuery}&rdquo;. Try searching WNS, PVT,
                FinFET, UVM, SVA, UPF, CRPR, NDR, DRC, SPEF, OASIS, AXI4, or OpenLane.
              </p>
            ) : (
              <>
                {searchResults.terms.length > 0 && (
                  <div>
                    <div className="mb-2 font-mono text-[11px] uppercase text-violet-400">
                      Matching Glossary Terms &amp; Acronyms ({searchResults.terms.length})
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {searchResults.terms.map((item) => {
                        const targetTopic = VLSI_GLOSSARY_TOPICS.find((t) => t.id === item.topicId);
                        return (
                          <button
                            key={`${item.topicId}-${item.term}`}
                            type="button"
                            onClick={() => targetTopic && openTopicWindow(targetTopic)}
                            className="flex cursor-pointer flex-col justify-between rounded-lg border border-slate-800 bg-[#0E1420] p-3 text-left transition-colors hover:border-violet-500/50"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-xs font-bold text-violet-300">
                                  {item.term}
                                </span>
                                <span className="font-mono text-[10px] text-slate-500">
                                  Ch {item.topicCode}
                                </span>
                              </div>
                              <div className="mt-0.5 text-[11px] font-medium text-slate-400">
                                {item.fullName}
                              </div>
                              <p className="mt-1 line-clamp-2 text-[11px] text-slate-300">
                                {item.definition}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {searchResults.chapters.length > 0 && (
                  <div>
                    <div className="mb-2 font-mono text-[11px] uppercase text-slate-400">
                      Matching Reference Chapters ({searchResults.chapters.length})
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {searchResults.chapters.map((t) => {
                        const sec = getVlsiGlossarySectionById(t.sectionId);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => openTopicWindow(t)}
                            className="flex cursor-pointer items-start justify-between gap-2 rounded-lg border border-slate-800 bg-[#0E1420] p-3 text-left transition-colors hover:border-violet-500/50"
                          >
                            <div className="min-w-0">
                              <div className={`font-mono text-[10px] ${sec.accentText}`}>
                                {sec.shortTitle}
                              </div>
                              <div className="mt-0.5 truncate text-xs font-semibold text-white">
                                {t.title}
                              </div>
                              <div className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                                {t.primaryStandards[0]}
                              </div>
                            </div>
                            <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-500" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </section>

      {/* 5 Clean Section Cards — strictly zero static pill badges or count labels */}
      <section className="mt-6" aria-label="Technical Reference Sections">
        <div className="mb-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
            Select a Reference Category to Open in a New Window
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {VLSI_GLOSSARY_SECTIONS.map((section) => {
            const sectionTopics = getVlsiGlossaryTopicsBySection(section.id);
            const reviewedCount = sectionTopics.filter((t) => reviewedSet.has(t.id)).length;

            return (
              <button
                key={section.id}
                type="button"
                onClick={() => openSectionWindow(section.id)}
                className="group flex min-h-[196px] cursor-pointer flex-col justify-between rounded-2xl border border-slate-800 bg-[#0E1420] p-5 text-left transition-all hover:border-violet-500/50 hover:bg-[#111928] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <div>
                  <h3 className="text-lg font-bold text-white transition-colors group-hover:text-violet-300">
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
                      {reviewedCount}/{sectionTopics.length}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-lg border border-violet-500/40 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-300 transition-colors group-hover:bg-violet-500 group-hover:text-white">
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
                    <span>References</span>
                  </button>
                  <div className="hidden h-4 w-px bg-slate-800 sm:block" />
                  <div className="flex min-w-0 items-center gap-2 truncate">
                    <span className="hidden font-mono text-xs font-bold text-violet-400 md:inline">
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
                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-violet-500 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-400"
                      >
                        <span>Open First Reference</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </section>

              <section className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                    Reference Chapters &amp; Glossaries
                  </h2>
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {activeSectionTopics.filter((t) => reviewedSet.has(t.id)).length} /{' '}
                    {activeSectionTopics.length} Reviewed
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {activeSectionTopics.map((topic) => {
                    const reviewed = reviewedSet.has(topic.id);
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => openTopicWindow(topic)}
                        className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-800 bg-[#0E1420] p-5 text-left transition-all hover:border-violet-500/50 hover:bg-[#111928]"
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
                              {reviewed && (
                                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-emerald-400">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Reviewed
                                </span>
                              )}
                            </div>
                          </div>

                          <h3 className="mt-2 text-lg font-bold text-white transition-colors group-hover:text-violet-300">
                            {topic.title}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-slate-400">
                            {topic.tagline}
                          </p>

                          <div className="mt-4 border-t border-slate-800/80 pt-3 text-[11px]">
                            <span className="font-mono text-[10px] uppercase text-slate-500">
                              Key Standard / Anchor
                            </span>
                            <div className="mt-0.5 truncate text-slate-300">
                              {topic.primaryStandards[0]}
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3">
                          <span className="truncate font-mono text-[11px] text-slate-400">
                            Workbench: {topic.toolTitle}
                          </span>
                          <span className="ml-2 inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-violet-400 transition-transform group-hover:translate-x-0.5">
                            Open Reference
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
      {/* LEVEL 3: DEDICATED REFERENCE CHAPTER PORTAL WINDOW (z-[80])         */}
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
                    All Sections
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
                    onClick={() => toggleReviewed(activeTopic.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      reviewedSet.has(activeTopic.id)
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                        : 'border-slate-800 bg-[#0E1420] text-slate-300 hover:border-violet-500/50 hover:text-white'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">
                      {reviewedSet.has(activeTopic.id) ? 'Reviewed' : 'Mark Reviewed'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTopicId(null)}
                    aria-label="Close reference chapter window"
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
                      SECTION REFERENCES
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-slate-300">
                      {activeSection.shortTitle}
                    </div>
                    <div className="mt-3 space-y-1">
                      {activeSectionTopics.map((t) => {
                        const isCurrent = t.id === activeTopic.id;
                        const reviewed = reviewedSet.has(t.id);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => openTopicWindow(t)}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                              isCurrent
                                ? 'border-violet-500/60 bg-violet-500/10 font-semibold text-white'
                                : 'border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                            }`}
                          >
                            <span className="truncate">
                              <span className="mr-1.5 font-mono text-[10px] text-slate-500">
                                {t.code}
                              </span>
                              {t.title}
                            </span>
                            {reviewed && (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quick Section Switcher */}
                  <div className="rounded-xl border border-slate-800 bg-[#0E1420] p-3.5">
                    <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                      Switch Reference Category
                    </div>
                    <div className="space-y-1">
                      {VLSI_GLOSSARY_SECTIONS.map((sec) => (
                        <button
                          key={sec.id}
                          type="button"
                          onClick={() => {
                            const first = getVlsiGlossaryTopicsBySection(sec.id)[0];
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

              {/* Main Reference Content */}
              <main className="min-w-0 space-y-6 pb-10">
                {/* Mobile Chapter Switcher */}
                <div className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
                  {activeSectionTopics.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => openTopicWindow(t)}
                      className={`shrink-0 cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs ${
                        t.id === activeTopic.id
                          ? 'border-violet-500 bg-violet-500/15 text-violet-300'
                          : 'border-slate-800 bg-[#0E1420] text-slate-400'
                      }`}
                    >
                      {t.code}. {t.title}
                    </button>
                  ))}
                </div>

                {/* Chapter Hero */}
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
                  <p className="mt-1.5 text-sm font-medium text-violet-300">
                    {activeTopic.tagline}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {activeTopic.plainEnglishIntro}
                  </p>

                  {/* Analogy + Key Takeaways */}
                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-violet-500/25 bg-violet-500/5 p-4">
                      <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-violet-400">
                        <Lightbulb className="h-3.5 w-3.5" />
                        <span>Mental Model · {activeTopic.analogyTitle}</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-200">
                        {activeTopic.analogyBody}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
                      <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-sky-400">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Reference Outcomes</span>
                      </div>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                        {activeTopic.keyTakeaways.map((obj) => (
                          <li key={obj} className="flex items-start gap-2">
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </section>

                {/* Interactive Glossary / Unit Decoder / Datasheet / Standards / Library Workbench */}
                <VlsiGlossaryTools
                  topic={activeTopic}
                  bookmarkedTerms={savedState.bookmarkedTerms}
                  onToggleBookmarkTerm={toggleBookmarkTerm}
                />

                {/* Reference Standards & Artifacts Strip */}
                <section className="grid gap-3 md:grid-cols-3">
                  <div className="rounded-xl border border-slate-800 bg-[#0E1420] p-4">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-violet-400">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>Authoritative Standards</span>
                    </div>
                    <ul className="mt-2 space-y-1 text-xs text-slate-300">
                      {activeTopic.primaryStandards.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#0E1420] p-4">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-sky-400">
                      <FileText className="h-3.5 w-3.5" />
                      <span>Key Engineering Artifacts</span>
                    </div>
                    <ul className="mt-2 space-y-1 text-xs text-slate-300">
                      {activeTopic.referencedArtifacts.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#0E1420] p-4">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-amber-400">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>Common Misconceptions</span>
                    </div>
                    <ul className="mt-2 space-y-1 text-xs text-slate-300">
                      {activeTopic.commonConfusions.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </section>

                {/* Copyable Technical Cheat Sheet */}
                <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-violet-400">
                        {activeTopic.cheatSheetLabel}
                      </span>
                      <h3 className="text-base font-semibold text-white">
                        {activeTopic.cheatSheetTitle}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopyCheatSheet(activeTopic)}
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
                          <span>Copy Sheet</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-slate-800 bg-[#080C14] p-4 font-mono text-xs leading-relaxed text-slate-200">
                    {activeTopic.cheatSheetContent}
                  </pre>
                </section>

                {/* Animated Reference Flow */}
                <VlsiGlossaryMotionVisual topic={activeTopic} />

                {/* Practical Deep-Dive Highlights */}
                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-violet-400" />
                    <h2 className="text-base font-semibold text-white">
                      Practical Engineering Notes &amp; Reference Traps
                    </h2>
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    {activeTopic.highlights.map((h) => (
                      <article
                        key={h.title}
                        className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0E1420] p-4"
                      >
                        <div>
                          <h3 className="text-sm font-bold text-white">{h.title}</h3>
                          <p className="mt-2 text-xs leading-relaxed text-slate-300">
                            {h.explanation}
                          </p>
                        </div>
                        <div className="mt-3 space-y-2 border-t border-slate-800/80 pt-3 text-[11px]">
                          <div>
                            <span className="font-mono font-semibold text-sky-400">
                              On the Job:{' '}
                            </span>
                            <span className="text-slate-300">{h.practicalUse}</span>
                          </div>
                          <div>
                            <span className="font-mono font-semibold text-rose-400">
                              Watch Out:{' '}
                            </span>
                            <span className="text-slate-300">{h.pitfallToAvoid}</span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                {/* Quick Knowledge Check */}
                <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-violet-400">
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>Quick Reference Check</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-white">
                    {activeTopic.quickCheck.question}
                  </p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {activeTopic.quickCheck.options.map((opt, idx) => {
                      const isPicked = selectedQuickAnswer === idx;
                      const isCorrect = idx === activeTopic.quickCheck.correctIndex;
                      const answered = selectedQuickAnswer !== null;

                      let btnStyle =
                        'border-slate-800 bg-[#0B0F17] text-slate-200 hover:border-violet-500/50';
                      if (answered) {
                        if (isCorrect) {
                          btnStyle = 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200';
                        } else if (isPicked && !isCorrect) {
                          btnStyle = 'border-rose-500/60 bg-rose-500/15 text-rose-200';
                        } else {
                          btnStyle = 'border-slate-800 bg-[#0B0F17] text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setSelectedQuickAnswer(idx);
                            if (idx === activeTopic.quickCheck.correctIndex && !reviewedSet.has(activeTopic.id)) {
                              toggleReviewed(activeTopic.id);
                            }
                          }}
                          className={`cursor-pointer rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors ${btnStyle}`}
                        >
                          <span className="mr-2 font-mono font-bold">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                  {selectedQuickAnswer !== null && (
                    <div className="mt-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-3 text-xs leading-relaxed text-slate-300">
                      <span
                        className={`mr-1.5 font-mono font-bold ${
                          selectedQuickAnswer === activeTopic.quickCheck.correctIndex
                            ? 'text-emerald-400'
                            : 'text-amber-300'
                        }`}
                      >
                        {selectedQuickAnswer === activeTopic.quickCheck.correctIndex
                          ? 'CORRECT —'
                          : 'EXPLANATION —'}
                      </span>
                      {activeTopic.quickCheck.explanation}
                    </div>
                  )}
                </section>

                {/* Previous / Next Reference Chapter Navigation */}
                <nav
                  className="flex flex-col gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:items-center sm:justify-between"
                  aria-label="Reference chapter navigation"
                >
                  {prevTopic ? (
                    <button
                      type="button"
                      onClick={() => openTopicWindow(prevTopic)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-800 bg-[#0E1420] px-4 py-3 text-left transition-colors hover:border-violet-500/50 hover:bg-[#111928]"
                    >
                      <ChevronLeft className="h-4 w-4 shrink-0 text-violet-400" />
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] uppercase text-slate-500">
                          Previous Reference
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
                      className="inline-flex cursor-pointer items-center justify-end gap-2 rounded-xl border border-slate-800 bg-[#0E1420] px-4 py-3 text-right transition-colors hover:border-violet-500/50 hover:bg-[#111928]"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] uppercase text-slate-500">
                          Next Reference
                        </div>
                        <div className="truncate text-xs font-semibold text-white">
                          {nextTopic.code}. {nextTopic.title}
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-violet-400" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTopicId(null);
                        setActiveSectionId(null);
                      }}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-violet-400"
                    >
                      <span>Finish &amp; Return to Technical References</span>
                      <BookOpen className="h-4 w-4" />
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
