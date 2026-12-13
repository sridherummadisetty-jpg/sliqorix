import React from 'react';
import type { User } from 'firebase/auth';
import type { UserSummaryData } from '../types/app.ts';
import type { EdaCapabilitiesResponse, HealthStatusResponse } from '../types/platform.ts';
import { PageHeader } from '../components/ui/PageHeader.tsx';
import { SurfacePanel } from '../components/ui/SurfacePanel.tsx';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';
import { ErrorStateBlock } from '../components/ui/StateBlocks.tsx';
import { LoadingState } from '../components/ui/LoadingState.tsx';

interface SettingsPageProps {
  fbUser: User | null;
  userSummary: UserSummaryData | null;
  healthStatus: HealthStatusResponse | null;
  edaCapabilities: EdaCapabilitiesResponse | null;
  diagnosticsLoading: boolean;
  diagnosticsError: string | null;
  onRefreshDiagnostics: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  fbUser,
  userSummary,
  healthStatus,
  edaCapabilities,
  diagnosticsLoading,
  diagnosticsError,
  onRefreshDiagnostics,
  onSignIn,
  onSignOut,
}) => {
  const policy = edaCapabilities?.sandboxPolicy;

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Configuration & Diagnostics"
        title="Settings"
        description="Account profile, PostgreSQL connectivity, host EDA tool availability, and HDL worker sandbox limits."
        statusKind="ready"
        statusLabel="System Audit Active"
        actions={
          <button
            type="button"
            onClick={onRefreshDiagnostics}
            className="cursor-pointer rounded-lg border border-slate-700 bg-[#131720] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-blue-500/50 whitespace-nowrap shrink-0"
          >
            Re-check Server Tools
          </button>
        }
      />

      {diagnosticsError && (
        <ErrorStateBlock
          title="Unable to fetch server diagnostics"
          message={diagnosticsError}
          onRetry={onRefreshDiagnostics}
        />
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SurfacePanel className="space-y-4">
          <h2 className="font-display text-sm font-semibold text-slate-100">
            Account &amp; Database
          </h2>
          <div className="space-y-2.5 border-t border-slate-800/80 pt-3 text-xs">
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-400">Account Status</span>
              <StatusIndicator
                kind={fbUser ? 'ready' : 'planned'}
                label={fbUser ? 'Signed In' : 'Guest'}
              />
            </div>
            {fbUser ? (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-400">Name</span>
                  <span className="truncate font-medium text-slate-100">
                    {userSummary?.user.displayName ?? fbUser.displayName ?? 'Engineer'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-400">Email</span>
                  <span className="truncate font-mono text-slate-300">{fbUser.email}</span>
                </div>
              </>
            ) : null}

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-slate-400">PostgreSQL</span>
              <StatusIndicator
                kind={healthStatus?.database.connected ? 'ready' : 'unavailable'}
                label={healthStatus?.database.connected ? 'Connected' : 'Disconnected'}
              />
            </div>

            <div className="pt-2">
              {fbUser ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="cursor-pointer rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
                >
                  Sign Out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  Sign in with Google
                </button>
              )}
            </div>
          </div>
        </SurfacePanel>

        <SurfacePanel className="space-y-4">
          <h2 className="font-display text-sm font-semibold text-slate-100">
            HDL Worker Security Boundaries
          </h2>
          {diagnosticsLoading && !policy ? (
            <LoadingState rows={4} />
          ) : policy ? (
            <div className="space-y-2 border-t border-slate-800/80 pt-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-400">CPU / Memory Cap</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {policy.cpuLimit} · {policy.memoryLimitMb} MB
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-400">Timeout / Max Source</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {policy.timeoutSeconds}s · {policy.maxFileSizeKb} KB
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-400">Network Access</span>
                <span className="font-mono text-amber-300">{policy.networkAccess}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-400">Isolation</span>
                <span className="truncate font-mono text-slate-300">{policy.executionModel}</span>
              </div>
            </div>
          ) : null}
        </SurfacePanel>
      </div>

      {/* Host EDA Binary Audit Table */}
      <SurfacePanel className="space-y-3">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-100">
            Host EDA Binary Availability
          </h2>
          <p className="text-xs text-slate-400">
            Live check of installed tools on the server. Tools marked Not Installed are not faked.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 pr-4 font-medium">Tool</th>
                <th className="py-2 pr-4 font-medium">Stage</th>
                <th className="py-2 pr-4 font-medium">Binary</th>
                <th className="py-2 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {(edaCapabilities?.tools ?? []).map((tool) => (
                <tr key={tool.id} className="border-b border-slate-800/60 last:border-0">
                  <td className="py-2.5 pr-4 font-medium text-slate-200">{tool.name}</td>
                  <td className="py-2.5 pr-4 text-slate-400 whitespace-nowrap">{tool.plannedStage}</td>
                  <td className="py-2.5 pr-4 font-mono text-slate-300 whitespace-nowrap">{tool.binary}</td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex justify-end">
                      <StatusIndicator
                        kind={tool.installed ? 'ready' : 'unavailable'}
                        label={tool.installed ? 'Installed' : 'Not Installed'}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SurfacePanel>
    </div>
  );
};
