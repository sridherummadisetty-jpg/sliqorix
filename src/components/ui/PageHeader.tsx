import React from 'react';
import { StatusIndicator, type StatusKind } from './StatusIndicator.tsx';

interface PageHeaderProps {
  kicker: string;
  title: string;
  description: string;
  statusKind?: StatusKind;
  statusLabel?: string;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  kicker,
  title,
  description,
  statusKind,
  statusLabel,
  actions,
}) => {
  return (
    <div className="flex min-w-0 flex-col gap-3 border-b border-slate-800/80 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 max-w-2xl space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="font-mono font-medium text-sky-400">{kicker}</span>
          {statusKind && statusLabel && (
            <>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <StatusIndicator kind={statusKind} label={statusLabel} />
            </>
          )}
        </div>
        <h1 className="font-display text-xl font-bold tracking-tight text-slate-50 sm:text-2xl [text-wrap:balance]">
          {title}
        </h1>
        <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">{description}</p>
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>
      )}
    </div>
  );
};
