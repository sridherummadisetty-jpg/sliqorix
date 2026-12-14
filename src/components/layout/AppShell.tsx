import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import type { UserSummaryData } from '../../types/app.ts';
import type { EdaCapabilitiesResponse, HealthStatusResponse } from '../../types/platform.ts';
import { Sidebar } from './Sidebar.tsx';
import { Header } from './Header.tsx';

interface AppShellProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onReplayOpening: () => void;
  fbUser: User | null;
  userSummary: UserSummaryData | null;
  healthStatus: HealthStatusResponse | null;
  edaCapabilities: EdaCapabilitiesResponse | null;
  authError: string | null;
  onDismissAuthError: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenAiDrawer?: () => void;
  fullBleed?: boolean;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentPath,
  onNavigate,
  onReplayOpening,
  fbUser,
  userSummary,
  healthStatus,
  edaCapabilities,
  authError,
  onDismissAuthError,
  onSignIn,
  onSignOut,
  onOpenAiDrawer,
  fullBleed = false,
  children,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full max-w-full overflow-x-hidden bg-[#0B0E14] text-slate-100">
      <Sidebar
        currentPath={currentPath}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onNavigate={onNavigate}
        onReplayOpening={onReplayOpening}
        fbUser={fbUser}
        userSummary={userSummary}
        onSignIn={onSignIn}
        onSignOut={onSignOut}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          currentPath={currentPath}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={onNavigate}
          onReplayOpening={onReplayOpening}
          fbUser={fbUser}
          userSummary={userSummary}
          healthStatus={healthStatus}
          edaCapabilities={edaCapabilities}
          onSignIn={onSignIn}
          onOpenAiDrawer={onOpenAiDrawer}
        />

        {authError && (
          <div className="mx-4 mt-3 flex items-center justify-between gap-4 rounded-lg border border-rose-500/40 bg-rose-950/30 px-4 py-2 text-xs text-rose-200 lg:mx-6">
            <span className="min-w-0 truncate">{authError}</span>
            <button
              type="button"
              onClick={onDismissAuthError}
              className="cursor-pointer underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        <main
          className={
            fullBleed
              ? 'min-w-0 flex-1 p-3 lg:p-4'
              : 'mx-auto w-full max-w-6xl min-w-0 flex-1 px-4 py-6 lg:px-8'
          }
        >
          {children}
        </main>
      </div>
    </div>
  );
};
