import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  Award,
  BookOpen,
  Briefcase,
  CircuitBoard,
  Code2,
  Compass,
  Cpu,
  FlaskConical,
  Hammer,
  Layers,
  Map,
  Wrench,
  X,
} from 'lucide-react';
import {
  ACADEMY_CATEGORY_TABS,
  ACADEMY_MODULES,
  getCategoryTabById,
  type AcademyCategoryId,
  type AcademyModuleIconKey,
} from '../data/academyDashboard.ts';
import { ModuleWorkspaceShell } from './ModuleWorkspaceShell.tsx';
import { SilqorixLogo } from './SilqorixLogo.tsx';

const MODULE_ICONS: Record<AcademyModuleIconKey, React.ComponentType<{ className?: string }>> = {
  cpu: Cpu,
  atom: Atom,
  circuit: CircuitBoard,
  map: Map,
  layers: Layers,
  code: Code2,
  wrench: Wrench,
  briefcase: Briefcase,
  flask: FlaskConical,
  hammer: Hammer,
  award: Award,
  book: BookOpen,
};

const CATEGORY_ICONS: Record<AcademyCategoryId, React.ComponentType<{ className?: string }>> = {
  'core-foundation': Cpu,
  'skills-careers': Compass,
  'practical-projects': FlaskConical,
  'assessment-reference': BookOpen,
};

export default function AcademyView() {
  const [openCategoryId, setOpenCategoryId] = useState<AcademyCategoryId | null>(null);
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);

  const openCategory = useMemo(
    () => (openCategoryId ? getCategoryTabById(openCategoryId) : null),
    [openCategoryId],
  );

  const openCategoryModules = useMemo(
    () =>
      openCategoryId
        ? ACADEMY_MODULES.filter((mod) => mod.categoryId === openCategoryId)
        : [],
    [openCategoryId],
  );

  const activeModule = useMemo(
    () => ACADEMY_MODULES.find((item) => item.id === activeModuleId) ?? null,
    [activeModuleId],
  );

  // Close the Category Window with Escape when no inner module workspace is open
  useEffect(() => {
    if (!openCategoryId || activeModuleId) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenCategoryId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openCategoryId, activeModuleId]);

  // Level 2: Opened Module Empty Workspace Window
  if (activeModule) {
    return (
      <ModuleWorkspaceShell
        module={activeModule}
        onBackToCategory={() => setActiveModuleId(null)}
        onExitToHome={() => {
          setActiveModuleId(null);
          setOpenCategoryId(null);
        }}
      />
    );
  }

  // Level 1: Opened Section Full-Screen Window showing its modules
  if (openCategory) {
    const CategoryIcon = CATEGORY_ICONS[openCategory.id];
    return (
      <div
        className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-[#0B0F17] text-slate-100"
        role="dialog"
        aria-modal="true"
        aria-label={openCategory.title}
      >
        <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#0B0F17]/95 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setOpenCategoryId(null)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-800 bg-[#0E1420] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Academy Home
              </button>
              <div className="hidden h-4 w-px bg-slate-800 sm:block" />
              <div className="flex min-w-0 items-center gap-2 truncate">
                <SilqorixLogo className="h-7 w-7 rounded-md" />
                <span className="font-mono text-xs font-bold text-amber-400">SILQORIX</span>
                <span className="text-slate-600">·</span>
                <span className="truncate text-xs font-semibold text-white sm:text-sm">
                  {openCategory.title}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpenCategoryId(null)}
              aria-label="Close window"
              className="rounded-lg border border-slate-800 bg-[#0E1420] p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 sm:px-6">
          <div className="mb-6 flex items-center gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${openCategory.accentBg} ${openCategory.accentText}`}
            >
              <CategoryIcon className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50">
                {openCategory.title}
              </h1>
            </div>
          </div>

          <div
            className={`grid gap-4 ${
              openCategoryModules.length <= 2
                ? 'grid-cols-1 md:grid-cols-2'
                : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4'
            }`}
          >
            {openCategoryModules.map((mod) => {
              const Icon = MODULE_ICONS[mod.icon];
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveModuleId(mod.id)}
                  className={`group flex min-h-[176px] cursor-pointer flex-col justify-between rounded-xl border border-slate-800/90 bg-[#0E1420] p-5 text-left transition-colors hover:bg-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${openCategory.accentHoverBorder}`}
                >
                  <div>
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${openCategory.accentBg} ${openCategory.accentText}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>

                    <h2
                      className={`mt-4 font-display text-base font-bold leading-snug text-slate-100 transition-colors ${openCategory.accentHoverText}`}
                    >
                      {mod.title}
                    </h2>
                  </div>

                  <div className="mt-6 flex items-center justify-end border-t border-slate-800/80 pt-3.5 text-xs">
                    <span
                      className={`inline-flex items-center gap-1 font-semibold transition-transform group-hover:translate-x-0.5 ${openCategory.accentText}`}
                    >
                      Open
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </main>
      </div>
    );
  }

  // Level 0: Main Screen — 4 Section Cards
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
          Learning Academy
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Select a track to open its modules in a dedicated workspace window.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {ACADEMY_CATEGORY_TABS.map((tab) => {
          const CategoryIcon = CATEGORY_ICONS[tab.id];
          const modules = ACADEMY_MODULES.filter((m) => m.categoryId === tab.id);

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setOpenCategoryId(tab.id)}
              className={`group flex min-h-[190px] cursor-pointer flex-col justify-between rounded-xl border border-slate-800/90 bg-[#0E1420] p-6 text-left transition-colors hover:bg-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${tab.accentHoverBorder}`}
            >
              <div>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${tab.accentBg} ${tab.accentText}`}
                >
                  <CategoryIcon className="h-5 w-5" />
                </div>

                <h2
                  className={`mt-5 font-display text-xl font-bold leading-snug text-slate-50 transition-colors ${tab.accentHoverText}`}
                >
                  {tab.title}
                </h2>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-4 text-xs">
                <span className="truncate text-slate-400">
                  {modules.map((m) => m.title).join(' · ')}
                </span>
                <span
                  className={`ml-4 inline-flex shrink-0 items-center gap-1 font-semibold transition-transform group-hover:translate-x-0.5 ${tab.accentText}`}
                >
                  Open
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
