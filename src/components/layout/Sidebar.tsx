import React from 'react';
import type { User } from 'firebase/auth';
import {
  Activity,
  Award,
  BarChart3,
  Binary,
  BookOpen,
  Bot,
  Box,
  ClipboardCheck,
  Code2,
  Cpu,
  FlaskConical,
  FolderKanban,
  Gauge,
  GitBranch,
  Grid,
  Home,
  Layers,
  LayoutDashboard,
  LogIn,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  ScanLine,
  Settings,
  ShieldAlert,
  Sigma,
  Workflow,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { APP_ROUTES, NAV_GROUPS } from '../../config/navigation.ts';
import type { UserSummaryData } from '../../types/app.ts';
import { VlsiStudioLogo } from '../VlsiStudioLogo.tsx';
import { Tooltip } from '../ui/Tooltip.tsx';

export const ROUTE_ICON_MAP: Record<string, LucideIcon> = {
  Home,
  Layers,
  LayoutDashboard,
  BookOpen,
  Binary,
  Sigma,
  Workflow,
  Code2,
  GitBranch,
  Play,
  Activity,
  BarChart3,
  FlaskConical,
  Cpu,
  Gauge,
  Zap,
  Grid,
  Box,
  ScanLine,
  Bot,
  FolderKanban,
  Settings,
  ClipboardCheck,
  Award,
  ShieldAlert,
};

interface SidebarProps {
  currentPath: string;
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onNavigate: (path: string) => void;
  onReplayOpening: () => void;
  fbUser: User | null;
  userSummary: UserSummaryData | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPath,
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
  onNavigate,
  onReplayOpening,
  fbUser,
  userSummary,
  onSignIn,
  onSignOut,
}) => {
  const sidebarRoutes = APP_ROUTES.filter((r) => r.showInSidebar !== false);

  const handleSelect = (path: string) => {
    onNavigate(path);
    onCloseMobile();
  };

  const renderLinks = (isCollapsed: boolean) => (
    <div className="space-y-4">
      {NAV_GROUPS.map((group) => {
        const items = sidebarRoutes.filter((r) => r.group === group.id);
        if (items.length === 0) return null;
        return (
          <div key={group.id}>
            {!isCollapsed && (
              <p className="mb-1 px-2.5 text-[11px] font-semibold tracking-wide text-slate-500">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {items.map((item) => {
                const Icon = ROUTE_ICON_MAP[item.iconName] ?? Home;
                const isActive = currentPath === item.path;
                return (
                  <Tooltip key={item.id} content={item.label} enabled={isCollapsed}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item.path)}
                      aria-label={item.label}
                      className={`flex w-full cursor-pointer items-center rounded-lg py-2 text-[13px] font-medium transition-colors whitespace-nowrap ${
                        isCollapsed ? 'justify-center px-2' : 'justify-between gap-2 px-2.5'
                      } ${
                        isActive
                          ? 'bg-blue-600/15 text-sky-300'
                          : 'text-slate-300 hover:bg-slate-800/60 hover:text-slate-100'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-sky-400' : 'text-slate-400'
                          }`}
                        />
                        {!isCollapsed && <span className="truncate">{item.label}</span>}
                      </span>
                    </button>
                  </Tooltip>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderFooter = (isCollapsed: boolean) => (
    <div className="border-t border-slate-800/80 p-2.5">
      {fbUser ? (
        isCollapsed ? (
          <Tooltip content="Sign out" enabled>
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              className="flex w-full cursor-pointer items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </Tooltip>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#0B0E14] px-2.5 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-100">
                {userSummary?.user.displayName ?? fbUser.displayName ?? 'Engineer'}
              </p>
              <p className="truncate font-mono text-[11px] text-amber-400 tabular-nums">
                {userSummary?.user.xp ?? 0} XP
              </p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              title="Sign out"
              aria-label="Sign out"
              className="cursor-pointer rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 shrink-0"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )
      ) : (
        <Tooltip content="Sign in with Google" enabled={isCollapsed}>
          <button
            type="button"
            onClick={onSignIn}
            aria-label="Sign in with Google"
            className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap ${
              isCollapsed ? 'px-2' : 'px-3'
            }`}
          >
            <LogIn className="h-3.5 w-3.5 shrink-0" />
            {!isCollapsed && <span>Sign in</span>}
          </button>
        </Tooltip>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-slate-800/80 bg-[#10141D] transition-[width] duration-200 lg:flex ${
          collapsed ? 'w-[68px]' : 'w-[244px]'
        }`}
      >
        <div
          className={`flex h-14 items-center border-b border-slate-800/80 ${
            collapsed ? 'justify-center px-2' : 'justify-between px-3.5'
          }`}
        >
          <button
            type="button"
            onClick={onReplayOpening}
            title="Play VLSI Studio opening animation"
            className="flex min-w-0 cursor-pointer items-center gap-2.5 rounded-md py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <VlsiStudioLogo className="h-7 w-7 rounded-md" />
            {!collapsed && (
              <span className="font-display text-[15px] font-bold tracking-tight text-slate-50 whitespace-nowrap">
                VLSI Studio
              </span>
            )}
          </button>

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="cursor-pointer rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 shrink-0"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center border-b border-slate-800/60 py-2">
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="cursor-pointer rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto px-2.5 py-3" aria-label="Primary navigation">
          {renderLinks(collapsed)}
        </nav>

        {renderFooter(collapsed)}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="flex w-72 max-w-[85vw] flex-col border-r border-slate-800 bg-[#10141D]">
            <div className="flex h-14 items-center justify-between border-b border-slate-800 px-4">
              <button
                type="button"
                onClick={() => {
                  onCloseMobile();
                  onReplayOpening();
                }}
                className="flex cursor-pointer items-center gap-2.5 text-left"
              >
                <VlsiStudioLogo className="h-7 w-7 rounded-md" />
                <span className="font-display text-base font-bold text-slate-50 whitespace-nowrap">
                  VLSI Studio
                </span>
              </button>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="cursor-pointer rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-3" aria-label="Mobile navigation">
              {renderLinks(false)}
            </nav>

            {renderFooter(false)}
          </div>
          <div
            className="flex-1 bg-black/65 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
        </div>
      )}
    </>
  );
};
