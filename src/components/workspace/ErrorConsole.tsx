import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { HdlDiagnostic } from '../../utils/hdlAnalyzer.ts';

interface ErrorConsoleProps {
  diagnostics: HdlDiagnostic[];
  onJumpToLine: (line: number) => void;
  edaNotice?: string | null;
}

export const ErrorConsole: React.FC<ErrorConsoleProps> = ({
  diagnostics,
  onJumpToLine,
  edaNotice,
}) => {
  return (
    <div className="space-y-2.5 text-xs">
      {edaNotice && (
        <div className="rounded-lg border border-blue-500/30 bg-blue-950/20 px-3 py-2 text-slate-300">
          {edaNotice}
        </div>
      )}

      {diagnostics.length === 0 ? (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-950/15 px-3 py-2.5 text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            No editor syntax issues detected. Note: full simulation and logical verification
            require a testbench and backend HDL compiler.
          </span>
        </div>
      ) : (
        <div className="space-y-2">
          {diagnostics.map((diag) => {
            const isError = diag.severity === 'error';
            return (
              <button
                key={diag.id}
                type="button"
                onClick={() => onJumpToLine(diag.line)}
                className={`flex w-full cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 text-left transition-colors ${
                  isError
                    ? 'border-rose-500/30 bg-rose-950/20 hover:bg-rose-950/35'
                    : 'border-amber-500/30 bg-amber-950/20 hover:bg-amber-950/35'
                }`}
              >
                {isError ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`font-semibold ${
                        isError ? 'text-rose-300' : 'text-amber-300'
                      }`}
                    >
                      {diag.category}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                      Line {diag.line}
                    </span>
                  </div>
                  <p className="mt-0.5 text-slate-200">{diag.message}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Suggestion: {diag.suggestion}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
