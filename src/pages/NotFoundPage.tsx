import React from 'react';
import { AlertTriangle, ArrowLeft, Home } from 'lucide-react';
import { SurfacePanel } from '../components/ui/SurfacePanel.tsx';

interface NotFoundPageProps {
  requestedPath: string;
  onNavigate: (path: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ requestedPath, onNavigate }) => {
  return (
    <div className="mx-auto max-w-2xl py-8">
      <SurfacePanel className="space-y-4 p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-950/30 text-amber-300">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wide text-amber-300">
              HTTP 404 · Route Not Found
            </p>
            <h1 className="font-display text-xl font-bold text-slate-50">
              Page Not Found
            </h1>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-slate-300">
          The requested path{' '}
          <code className="rounded border border-slate-800 bg-[#0B0E14] px-2 py-0.5 font-mono text-xs text-sky-300">
            {requestedPath}
          </code>{' '}
          does not match any active or planned module in VLSI Studio.
        </p>

        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('/dashboard')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Dashboard</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0E14] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-slate-600 whitespace-nowrap"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Home</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/learn/digital-logic')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0E14] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-blue-500/50 hover:text-sky-300 whitespace-nowrap"
          >
            <span>Digital Logic</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/learn/boolean-algebra')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0E14] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-blue-500/50 hover:text-sky-300 whitespace-nowrap"
          >
            <span>Boolean Algebra</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/learn/k-map')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0E14] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-blue-500/50 hover:text-sky-300 whitespace-nowrap"
          >
            <span>Karnaugh Map (K-Map)</span>
          </button>
        </div>
      </SurfacePanel>
    </div>
  );
};
