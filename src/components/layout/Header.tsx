import React, { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { Bell, Bot, LogIn, Menu, Search, UserCheck } from 'lucide-react';
import { APP_ROUTES } from '../../config/navigation.ts';
import type { UserSummaryData } from '../../types/app.ts';
import type { EdaCapabilitiesResponse, HealthStatusResponse } from '../../types/platform.ts';
import { VlsiStudioLogo } from '../VlsiStudioLogo.tsx';
import { Modal } from '../ui/Modal.tsx';
import { StatusIndicator } from '../ui/StatusIndicator.tsx';

interface HeaderProps {
  currentPath: string;
  onOpenMobileMenu: () => void;
  onNavigate: (path: string) => void;
  onReplayOpening: () => void;
  fbUser: User | null;
  userSummary: UserSummaryData | null;
  healthStatus: HealthStatusResponse | null;
  edaCapabilities: EdaCapabilitiesResponse | null;
  onSignIn: () => void;
  onOpenAiDrawer?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPath,
  onOpenMobileMenu,
  onNavigate,
  onReplayOpening,
  fbUser,
  userSummary,
  healthStatus,
  edaCapabilities,
  onSignIn,
  onOpenAiDrawer,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const activeRoute =
    APP_ROUTES.find((r) => r.path === currentPath) ?? APP_ROUTES[0];

  const searchResults = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return APP_ROUTES.slice(0, 8);
    return APP_ROUTES.filter(
      (r) =>
        r.label.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        r.edaToolchain.some((t) => t.toLowerCase().includes(q)),
    );
  }, [searchTerm]);

  const installedTools =
    edaCapabilities?.tools.filter((t) => t.installed).length ?? 0;

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-slate-800/80 bg-[#0B0E14]/95 px-4 backdrop-blur-md lg:px-6">
        {/* Left: Breadcrumb & Mobile Menu Trigger */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="cursor-pointer rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 lg:hidden shrink-0"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onReplayOpening}
            title="Play VLSI Studio opening animation"
            className="flex cursor-pointer items-center gap-2 text-sm text-slate-200 hover:text-sky-300 lg:hidden shrink-0"
          >
            <VlsiStudioLogo className="h-6 w-6 rounded-md" />
          </button>

          <div className="flex min-w-0 items-center gap-2 text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="hidden cursor-pointer font-semibold text-slate-300 hover:text-white sm:inline whitespace-nowrap shrink-0"
            >
              VLSI Studio
            </button>
            <span className="hidden text-slate-600 sm:inline" aria-hidden="true">
              /
            </span>
            <span className="truncate font-semibold text-slate-100">
              {activeRoute.label}
            </span>
          </div>
        </div>

        {/* Right: Search, Notifications, Workspace Status, Profile */}
        <div className="flex shrink-0 items-center gap-2">
          {onOpenAiDrawer && (
            <button
              type="button"
              onClick={onOpenAiDrawer}
              aria-label="Open contextual AI assistant drawer"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-medium text-cyan-200 transition-colors hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
            >
              <Bot className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
              <span className="hidden sm:inline">AI Assistant</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search modules and tools"
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-800 bg-[#131720] px-2.5 py-1.5 text-xs text-slate-400 transition-colors hover:border-slate-700 hover:text-slate-200 whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden md:inline">Search modules...</span>
          </button>

          <button
            type="button"
            onClick={() => setNotificationsOpen(true)}
            aria-label="Workspace notifications"
            className="relative cursor-pointer rounded-lg border border-slate-800 bg-[#131720] p-1.5 text-slate-300 transition-colors hover:border-slate-700 hover:text-white shrink-0"
          >
            <Bell className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/settings')}
            className="hidden cursor-pointer items-center rounded-lg border border-slate-800 bg-[#131720] px-2.5 py-1.5 transition-colors hover:border-slate-700 md:inline-flex shrink-0"
          >
            <StatusIndicator
              kind={healthStatus?.status === 'ok' ? 'ready' : 'warning'}
              label={healthStatus?.status === 'ok' ? 'API Ready' : 'Checking'}
            />
          </button>

          {fbUser ? (
            <button
              type="button"
              onClick={() => onNavigate('/dashboard')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-800 bg-[#131720] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-700 whitespace-nowrap shrink-0"
            >
              <UserCheck className="h-3.5 w-3.5 text-sky-400 shrink-0" />
              <span className="hidden max-w-[110px] truncate sm:inline">
                {userSummary?.user.displayName ?? fbUser.displayName ?? 'Profile'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0" />
              <span>Sign in</span>
            </button>
          )}
        </div>
      </header>

      {/* Search Modal */}
      <Modal
        isOpen={searchOpen}
        title="Quick Navigation"
        subtitle="Jump directly to any VLSI Studio lab, tool, or workspace view."
        onClose={() => setSearchOpen(false)}
      >
        <div className="space-y-3">
          <input
            type="search"
            autoFocus
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Type module name (e.g. HDL Coding, Synthesis, Waveform)..."
            className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          />

          <div className="max-h-72 space-y-1 overflow-y-auto">
            {searchResults.map((route) => (
              <button
                key={route.id}
                type="button"
                onClick={() => {
                  onNavigate(route.path);
                  setSearchOpen(false);
                  setSearchTerm('');
                }}
                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs transition-colors hover:bg-slate-800/70"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-100">{route.label}</p>
                  <p className="truncate text-[11px] text-slate-400">{route.summary}</p>
                </div>
                <span className="font-mono text-[11px] text-slate-500 shrink-0">
                  {route.readiness}
                </span>
              </button>
            ))}
          </div>
        </div>
      </Modal>

      {/* Real Diagnostics Notifications Modal */}
      <Modal
        isOpen={notificationsOpen}
        title="Workspace Status & Notices"
        subtitle="Real runtime diagnostics from the VLSI Studio server."
        onClose={() => setNotificationsOpen(false)}
      >
        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
            <span className="text-slate-300">PostgreSQL Storage</span>
            <StatusIndicator
              kind={healthStatus?.database.connected ? 'ready' : 'unavailable'}
              label={healthStatus?.database.connected ? 'Connected' : 'Disconnected'}
            />
          </div>
          <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
            <span className="text-slate-300">External EDA Binaries</span>
            <span className="font-mono text-slate-300 tabular-nums">
              {edaCapabilities ? `${installedTools}/${edaCapabilities.tools.length} installed` : 'Checking'}
            </span>
          </div>
          <p className="text-slate-400 leading-relaxed">
            Future modules without backend EDA binaries remain clearly marked as Planned until
            isolated execution workers are configured.
          </p>
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen(false);
                onNavigate('/settings');
              }}
              className="cursor-pointer rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              View Settings &amp; EDA Audit
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};
