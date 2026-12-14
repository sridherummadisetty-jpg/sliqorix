import React from 'react';
import { ArrowRight, FileCode2, Trash2 } from 'lucide-react';
import type { ProjectSummaryItem } from '../../types/platform.ts';

interface ProjectCardProps {
  project: ProjectSummaryItem;
  onOpen: (project: ProjectSummaryItem) => void;
  onDelete?: (projectId: number) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onOpen, onDelete }) => {
  const fileCount = project.files?.length ?? (project.testbenchCode ? 2 : 1);

  return (
    <div className="flex min-w-0 flex-col justify-between rounded-xl border border-slate-800/80 bg-[#131720] p-4 transition-colors hover:border-blue-500/40">
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-[#0B0E14] text-sky-400">
              <FileCode2 className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate font-display text-sm font-semibold text-slate-100">
                {project.title}
              </h3>
              <p className="truncate font-mono text-[11px] text-slate-500 tabular-nums">
                Updated {new Date(project.updatedAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
            #{project.id}
          </span>
        </div>

        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
          {project.description || project.lastSimSummary || 'Verilog HDL project ready in workspace.'}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-800/70 pt-3">
        <span className="truncate text-[11px] text-slate-500 tabular-nums">
          {fileCount} {fileCount === 1 ? 'file' : 'files'}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(project.id)}
              title="Delete project"
              className="cursor-pointer rounded p-1 text-slate-500 hover:bg-rose-950/50 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpen(project)}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300 whitespace-nowrap"
          >
            <span>Open</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

