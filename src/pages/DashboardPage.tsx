import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Binary,
  BookOpen,
  Bot,
  Box,
  ChevronDown,
  ChevronRight,
  Code2,
  Cpu,
  FlaskConical,
  FolderKanban,
  Gauge,
  GitBranch,
  Grid,
  Layers,
  Play,
  Plus,
  ScanLine,
  ShieldCheck,
  Workflow,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import {
  DASHBOARD_CATEGORIES,
  RECOMMENDED_EXPERIMENTS,
} from '../config/navigation.ts';
import type { UserSummaryData } from '../types/app.ts';
import type {
  EdaCapabilitiesResponse,
  HealthStatusResponse,
  ProjectSummaryItem,
} from '../types/platform.ts';
import { SurfacePanel } from '../components/ui/SurfacePanel.tsx';
import { ProjectCard } from '../components/ui/ProjectCard.tsx';
import { ToolCard } from '../components/ui/ToolCard.tsx';
import { EmptyState } from '../components/ui/EmptyState.tsx';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';

const DASHBOARD_ICONS: Record<string, LucideIcon> = {
  Activity,
  BarChart3,
  Binary,
  BookOpen,
  Bot,
  Box,
  Code2,
  Cpu,
  FlaskConical,
  FolderKanban,
  Gauge,
  GitBranch,
  Grid,
  Layers,
  Play,
  ScanLine,
  ShieldCheck,
  Workflow,
  Zap,
};

interface DashboardPageProps {
  onNavigate: (path: string) => void;
  fbUser: User | null;
  userSummary: UserSummaryData | null;
  projects: ProjectSummaryItem[];
  healthStatus: HealthStatusResponse | null;
  edaCapabilities: EdaCapabilitiesResponse | null;
  onOpenProjectInStudio: (project: ProjectSummaryItem) => void;
  onStartExperimentInStudio: (exp: (typeof RECOMMENDED_EXPERIMENTS)[number]) => void;
  onRequestNewProject: () => void;
  onSignIn: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  fbUser,
  userSummary,
  projects,
  healthStatus,
  edaCapabilities,
  onOpenProjectInStudio,
  onStartExperimentInStudio,
  onRequestNewProject,
  onSignIn,
}) => {
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    A: true,
    B: true,
    C: true,
    D: false,
    E: false,
    F: false,
  });

  const toggleGroup = (code: string) => {
    setExpandedGroups((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  const recentProject = projects[0] ?? null;
  const completedLessons = userSummary?.lessons.filter((l) => l.completed).length ?? 0;
  const displayName = userSummary?.user.displayName ?? fbUser?.displayName ?? 'Engineer';
  const installedTools =
    edaCapabilities?.tools.filter((t) => t.installed).length ?? 0;

  return (
    <div className="space-y-6">
      {/* Welcome & Primary Actions */}
      <section className="flex flex-col gap-4 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-xl font-bold tracking-tight text-slate-50 sm:text-2xl">
            {fbUser ? `Welcome back, ${displayName}` : 'Welcome to VLSI Studio'}
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Launch your RTL coding studio, continue a saved module, or browse VLSI labs by stage.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {recentProject && (
            <button
              type="button"
              onClick={() => onOpenProjectInStudio(recentProject)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-[#131720] px-3.5 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-blue-500/50 whitespace-nowrap shrink-0"
            >
              <span>Continue: {recentProject.title}</span>
              <ArrowRight className="h-3.5 w-3.5 text-sky-400" />
            </button>
          )}
          <button
            type="button"
            onClick={onRequestNewProject}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create New Project</span>
          </button>
        </div>
      </section>

      {/* Top Row: Learning Progress + Quick Access to Tools */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SurfacePanel className="space-y-3 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-slate-100">
              Learning Progress
            </h2>
            <StatusIndicator
              kind={healthStatus?.database.connected ? 'ready' : 'warning'}
              label={healthStatus?.database.connected ? 'DB Synced' : 'Local Session'}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-slate-800/80 pt-3 text-xs">
            <div>
              <p className="text-slate-400">Saved Projects</p>
              <p className="mt-1 font-mono text-lg font-bold text-slate-100 tabular-nums">
                {fbUser ? projects.length : 0}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Topics Completed</p>
              <p className="mt-1 font-mono text-lg font-bold text-sky-400 tabular-nums">
                {completedLessons}
              </p>
            </div>
            <div>
              <p className="text-slate-400">Host EDA Tools</p>
              <p className="mt-1 font-mono text-lg font-bold text-slate-200 tabular-nums">
                {edaCapabilities ? `${installedTools}/${edaCapabilities.tools.length}` : '—'}
              </p>
            </div>
          </div>

          {!fbUser && (
            <div className="border-t border-slate-800/80 pt-3">
              <button
                type="button"
                onClick={onSignIn}
                className="cursor-pointer text-xs font-medium text-sky-400 hover:text-sky-300"
              >
                Sign in with Google to save projects and progress →
              </button>
            </div>
          )}
        </SurfacePanel>

        <SurfacePanel className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-slate-100">
              Quick Access to Tools
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('/settings')}
              className="cursor-pointer text-xs font-medium text-slate-400 hover:text-sky-300 whitespace-nowrap"
            >
              Tool Diagnostics →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
            {[
              { label: 'Digital Logic', path: '/learn/digital-logic', icon: Binary, note: 'Gates & Logic' },
              { label: 'Boolean Algebra', path: '/learn/boolean-algebra', icon: BookOpen, note: 'Simplifier' },
              { label: 'K-Map Solver', path: '/learn/k-map', icon: Grid, note: '2–4 Vars' },
              { label: 'Circuit Studio', path: '/circuit-designer', icon: Workflow, note: 'Schematic IDE' },
              { label: 'HDL Coding', path: '/hdl-studio', icon: Code2, note: 'Monaco IDE' },
              { label: 'My Projects', path: '/projects', icon: FolderKanban, note: 'PostgreSQL' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => onNavigate(item.path)}
                  className="flex min-w-0 cursor-pointer flex-col items-start rounded-lg border border-slate-800 bg-[#0B0E14] p-3 text-left transition-colors hover:border-blue-500/45"
                >
                  <Icon className="h-4 w-4 text-sky-400" />
                  <span className="mt-2 truncate text-xs font-semibold text-slate-100">
                    {item.label}
                  </span>
                  <span className="mt-0.5 text-[11px] text-slate-500">{item.note}</span>
                </button>
              );
            })}
          </div>
        </SurfacePanel>
      </section>

      {/* Recent Projects */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-sm font-semibold text-slate-100">
            Recent Projects
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('/projects')}
            className="cursor-pointer text-xs font-medium text-sky-400 hover:text-sky-300"
          >
            View all →
          </button>
        </div>

        {!fbUser ? (
          <EmptyState
            title="Sign in to access saved cloud projects"
            description="Authenticate with Google to store Verilog modules in PostgreSQL, or open the HDL Coding workspace right away with starter templates."
            actionLabel="Open HDL Coding Workspace"
            onAction={() => onNavigate('/hdl-studio')}
          />
        ) : projects.length === 0 ? (
          <EmptyState
            title="No saved RTL projects yet"
            description="Create your first Verilog project to store modules and testbenches in your workspace."
            actionLabel="Create New Project"
            onAction={onRequestNewProject}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 3).map((proj) => (
              <ProjectCard
                key={proj.id}
                project={proj}
                onOpen={onOpenProjectInStudio}
              />
            ))}
          </div>
        )}
      </section>

      {/* Recommended Experiments */}
      <section className="space-y-3">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-100">
            Recommended Experiments
          </h2>
          <p className="text-xs text-slate-400">
            Load clean SystemVerilog starter designs directly into the HDL Coding Workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {RECOMMENDED_EXPERIMENTS.map((exp) => (
            <div
              key={exp.id}
              className="flex min-w-0 flex-col justify-between rounded-xl border border-slate-800/80 bg-[#131720] p-4"
            >
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-100">
                  {exp.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {exp.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onStartExperimentInStudio(exp)}
                className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300"
              >
                <span>Open in HDL Coding</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Grouped Platform Categories (A–F) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-100">
              Platform Modules by Stage
            </h2>
            <p className="text-xs text-slate-400">
              Organized into six progressive VLSI categories.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const allOpen = Object.values(expandedGroups).every(Boolean);
              setExpandedGroups({
                A: !allOpen,
                B: !allOpen,
                C: !allOpen,
                D: !allOpen,
                E: !allOpen,
                F: !allOpen,
              });
            }}
            className="cursor-pointer text-xs font-medium text-slate-400 hover:text-slate-200"
          >
            {Object.values(expandedGroups).every(Boolean) ? 'Collapse All' : 'Expand All'}
          </button>
        </div>

        <div className="space-y-3">
          {DASHBOARD_CATEGORIES.map((category) => {
            const isOpen = !!expandedGroups[category.code];
            return (
              <div
                key={category.code}
                className="overflow-hidden rounded-xl border border-slate-800/80 bg-[#131720]/70"
              >
                <button
                  type="button"
                  onClick={() => toggleGroup(category.code)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-800/40"
                >
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-100">
                    <span className="font-mono text-xs text-sky-400">{category.code}.</span>
                    <span>{category.title}</span>
                    <span className="text-xs font-normal text-slate-500 tabular-nums">
                      ({category.items.length})
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  )}
                </button>

                {isOpen && (
                  <div className="grid grid-cols-1 gap-3 border-t border-slate-800/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
                    {category.items.map((item) => {
                      const Icon = DASHBOARD_ICONS[item.iconName] ?? Code2;
                      return (
                        <ToolCard
                          key={item.id}
                          title={item.title}
                          description={item.description}
                          icon={<Icon className="h-4 w-4" />}
                          status={item.status}
                          onClick={() => onNavigate(item.routePath)}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
