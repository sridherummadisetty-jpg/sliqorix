import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { SurfacePanel } from './SurfacePanel.tsx';
import { EmptyState } from './EmptyState.tsx';
import { LoadingState } from './LoadingState.tsx';

export const LoadingRowsSkeleton: React.FC<{ rows?: number }> = ({ rows = 4 }) => (
  <LoadingState rows={rows} />
);

export const EmptyStateBlock = EmptyState;

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export const ErrorStateBlock: React.FC<ErrorStateProps> = ({
  title = 'Unable to load workspace data',
  message,
  onRetry,
}) => {
  return (
    <SurfacePanel className="border-rose-500/30 bg-rose-950/20">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-rose-200">{title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-rose-300/90">{message}</p>
          </div>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-900/60 whitespace-nowrap shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        )}
      </div>
    </SurfacePanel>
  );
};
