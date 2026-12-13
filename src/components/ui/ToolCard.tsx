import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { ModuleReadiness } from '../../types/platform.ts';
import { StatusIndicator } from './StatusIndicator.tsx';

interface ToolCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  status: ModuleReadiness;
  actionLabel?: string;
  onClick: () => void;
}

export const ToolCard: React.FC<ToolCardProps> = ({
  title,
  description,
  icon,
  status,
  actionLabel = 'Open',
  onClick,
}) => {
  const statusKind = status === 'Planned' ? 'planned' : 'ready';

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-w-0 cursor-pointer flex-col justify-between rounded-xl border border-slate-800/80 bg-[#131720] p-4 text-left transition-colors hover:border-blue-500/45 hover:bg-[#161B26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-[#0B0E14] text-sky-400">
            {icon}
          </div>
          <StatusIndicator kind={statusKind} label={status} />
        </div>

        <h3 className="mt-3 truncate font-display text-sm font-semibold text-slate-100 group-hover:text-sky-300">
          {title}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
          {description}
        </p>
      </div>

      <div className="mt-3.5 flex items-center gap-1 text-xs font-medium text-sky-400 group-hover:text-sky-300">
        <span>{actionLabel}</span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </div>
    </button>
  );
};
