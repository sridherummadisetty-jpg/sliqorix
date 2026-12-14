import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Info,
  Search,
  Terminal,
  Trash2,
  Wrench,
} from 'lucide-react';
import type { HdlDiagnostic } from '../../utils/hdlAnalyzer.ts';
import type { HdlExecutionPhase, HdlStructuredDiagnostic } from '../../types/platform.ts';

export type ConsoleSubTab =
  | 'compile'
  | 'simulation'
  | 'errors'
  | 'warnings'
  | 'system';

export interface ExecutionHistoryRecord {
  id: string;
  timestamp: string;
  action: 'compile' | 'simulate';
  status: 'success' | 'error' | 'unavailable';
  phase: HdlExecutionPhase;
  durationMs: number;
  compilerEngine: string;
  compileOutput: string;
  simulationOutput: string;
  errors: HdlStructuredDiagnostic[];
  warnings: HdlStructuredDiagnostic[];
  systemMessage: string;
  missingTools: string[];
  setupInstructions: string[];
}

interface ErrorConsoleProps {
  editorDiagnostics: HdlDiagnostic[];
  history: ExecutionHistoryRecord[];
  onClearHistory: () => void;
  onJumpToLocation: (fileName: string | undefined, line: number) => void;
}

export const ErrorConsole: React.FC<ErrorConsoleProps> = ({
  editorDiagnostics,
  history,
  onClearHistory,
  onJumpToLocation,
}) => {
  const [subTab, setSubTab] = useState<ConsoleSubTab>('compile');
  const [searchTerm, setSearchTerm] = useState('');
  const [copied, setCopied] = useState(false);

  const latestRecord = history[0] ?? null;

  const editorErrors = useMemo(
    () => editorDiagnostics.filter((d) => d.severity === 'error'),
    [editorDiagnostics],
  );
  const editorWarnings = useMemo(
    () => editorDiagnostics.filter((d) => d.severity === 'warning'),
    [editorDiagnostics],
  );

  const backendErrors = latestRecord?.errors ?? [];
  const backendWarnings = latestRecord?.warnings ?? [];

  const totalErrorCount = editorErrors.length + backendErrors.length;
  const totalWarningCount = editorWarnings.length + backendWarnings.length;

  const normalizedQuery = searchTerm.trim().toLowerCase();

  const copyPayloadText = useMemo(() => {
    if (subTab === 'compile') {
      return history
        .map(
          (r) =>
            `[${new Date(r.timestamp).toLocaleTimeString()}] (${r.compilerEngine} · ${r.status} · ${r.durationMs}ms)\n${r.compileOutput || r.systemMessage}`,
        )
        .join('\n\n');
    }
    if (subTab === 'simulation') {
      return history
        .filter((r) => r.action === 'simulate')
        .map(
          (r) =>
            `[${new Date(r.timestamp).toLocaleTimeString()}] Simulation (${r.status} · ${r.durationMs}ms)\n${r.simulationOutput || r.systemMessage}`,
        )
        .join('\n\n');
    }
    if (subTab === 'errors') {
      return [
        ...backendErrors.map((e) => `[${e.phase}] ${e.fileName}:${e.line ?? '?'}: ${e.message}`),
        ...editorErrors.map((e) => `[lint] ${e.fileName ?? 'editor'}:${e.line}: ${e.message}`),
      ].join('\n');
    }
    if (subTab === 'warnings') {
      return [
        ...backendWarnings.map((w) => `[${w.phase}] ${w.fileName}:${w.line ?? '?'}: ${w.message}`),
        ...editorWarnings.map((w) => `[lint] ${w.fileName ?? 'editor'}:${w.line}: ${w.message}`),
      ].join('\n');
    }
    return history
      .map(
        (r) =>
          `[${new Date(r.timestamp).toLocaleTimeString()}] [${r.phase}] ${r.systemMessage}`,
      )
      .join('\n');
  }, [subTab, history, backendErrors, editorErrors, backendWarnings, editorWarnings]);

  const handleCopy = async () => {
    if (!copyPayloadText) return;
    try {
      await navigator.clipboard.writeText(copyPayloadText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const tabs: { id: ConsoleSubTab; label: string }[] = [
    { id: 'compile', label: 'Compile Output' },
    { id: 'simulation', label: 'Simulation Output' },
    { id: 'errors', label: `Errors (${totalErrorCount})` },
    { id: 'warnings', label: `Warnings (${totalWarningCount})` },
    { id: 'system', label: `System Messages (${history.length})` },
  ];

  const filterLines = (text: string) => {
    if (!normalizedQuery) return text;
    return text
      .split('\n')
      .filter((line) => line.toLowerCase().includes(normalizedQuery))
      .join('\n');
  };

  return (
    <div className="flex h-full flex-col gap-2.5 text-xs">
      {/* 5-Tab Console Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1" role="tablist">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                subTab === tab.id
                  ? 'border-blue-500/50 bg-blue-600/20 text-sky-300'
                  : 'border-slate-800 bg-[#0B0E14] text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2 top-1.5 h-3 w-3 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search console..."
              className="w-36 rounded-md border border-slate-800 bg-[#0B0E14] py-1 pl-7 pr-2 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none sm:w-44"
            />
          </div>

          <button
            type="button"
            onClick={() => void handleCopy()}
            disabled={!copyPayloadText}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-800 bg-[#0B0E14] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-700 disabled:opacity-40 whitespace-nowrap"
          >
            <Copy className="h-3 w-3" />
            <span>{copied ? 'Copied' : 'Copy Output'}</span>
          </button>

          <button
            type="button"
            onClick={onClearHistory}
            disabled={history.length === 0}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-800 bg-[#0B0E14] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-700 disabled:opacity-40 whitespace-nowrap"
          >
            <Trash2 className="h-3 w-3" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Tab Content Area */}
      <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-slate-800/80 bg-[#0B0E14] p-2.5">
        {subTab === 'compile' && (
          <div className="space-y-2">
            {history.length === 0 ? (
              <div className="flex items-center gap-2 text-slate-400">
                <Terminal className="h-4 w-4 shrink-0 text-slate-500" />
                <span>
                  Click <strong className="text-slate-200">Compile</strong> to validate Verilog
                  syntax and elaboration via the backend HDL service.
                </span>
              </div>
            ) : (
              history.map((rec) => {
                const body = filterLines(rec.compileOutput || rec.systemMessage);
                if (normalizedQuery && !body) return null;
                return (
                  <div
                    key={rec.id}
                    className="rounded-lg border border-slate-800 bg-[#131720] p-2.5 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                            rec.status === 'success'
                              ? 'bg-emerald-950/60 text-emerald-300'
                              : rec.status === 'unavailable'
                                ? 'bg-amber-950/60 text-amber-300'
                                : 'bg-rose-950/60 text-rose-300'
                          }`}
                        >
                          {rec.status} · {rec.phase}
                        </span>
                        <span className="font-mono text-slate-300">{rec.compilerEngine}</span>
                      </div>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {new Date(rec.timestamp).toLocaleTimeString()} · {rec.durationMs}ms
                      </span>
                    </div>
                    <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-slate-200">
                      {body}
                    </pre>
                    {rec.status === 'unavailable' && rec.setupInstructions.length > 0 && (
                      <div className="rounded border border-amber-500/20 bg-amber-950/15 p-2 text-[11px] text-amber-200/90 space-y-1">
                        <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                          <Wrench className="h-3.5 w-3.5" />
                          <span>Host Setup Required ({rec.missingTools.join(', ')})</span>
                        </div>
                        <ul className="list-disc space-y-0.5 pl-4 text-slate-300">
                          {rec.setupInstructions.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {subTab === 'simulation' && (
          <div className="space-y-2">
            {history.filter((r) => r.action === 'simulate').length === 0 ? (
              <div className="flex items-center gap-2 text-slate-400">
                <Terminal className="h-4 w-4 shrink-0 text-slate-500" />
                <span>
                  Click <strong className="text-slate-200">Simulate</strong> to compile and execute
                  your testbench via isolated Icarus Verilog (iverilog + vvp).
                </span>
              </div>
            ) : (
              history
                .filter((r) => r.action === 'simulate')
                .map((rec) => {
                  const text = filterLines(
                    rec.simulationOutput ||
                      rec.systemMessage ||
                      'No $display / $monitor output was emitted by the simulation.',
                  );
                  if (normalizedQuery && !text) return null;
                  return (
                    <div
                      key={rec.id}
                      className="rounded-lg border border-slate-800 bg-[#131720] p-2.5 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="font-mono font-semibold text-sky-300">
                          Simulation ({rec.status} · {rec.phase})
                        </span>
                        <span className="font-mono text-slate-500 tabular-nums">
                          {new Date(rec.timestamp).toLocaleTimeString()} · {rec.durationMs}ms
                        </span>
                      </div>
                      <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-slate-200">
                        {text}
                      </pre>
                    </div>
                  );
                })
            )}
          </div>
        )}

        {subTab === 'errors' && (
          <div className="space-y-2">
            {totalErrorCount === 0 ? (
              <div className="flex items-center gap-2 text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>0 syntax or elaboration errors detected.</span>
              </div>
            ) : (
              <>
                {backendErrors
                  .filter(
                    (e) =>
                      !normalizedQuery ||
                      e.message.toLowerCase().includes(normalizedQuery) ||
                      e.fileName.toLowerCase().includes(normalizedQuery),
                  )
                  .map((err, idx) => (
                    <button
                      key={`be-err-${idx}`}
                      type="button"
                      onClick={() => onJumpToLocation(err.fileName, err.line ?? 1)}
                      className="flex w-full cursor-pointer items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-950/20 p-2.5 text-left hover:bg-rose-950/35"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold uppercase text-rose-300">
                            {err.phase} Error
                          </span>
                          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                            {err.fileName}:{err.line ?? '?'}
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-200">{err.message}</p>
                      </div>
                    </button>
                  ))}

                {editorErrors
                  .filter(
                    (e) =>
                      !normalizedQuery ||
                      e.message.toLowerCase().includes(normalizedQuery) ||
                      (e.fileName ?? '').toLowerCase().includes(normalizedQuery),
                  )
                  .map((diag) => (
                    <button
                      key={diag.id}
                      type="button"
                      onClick={() => onJumpToLocation(diag.fileName, diag.line)}
                      className="flex w-full cursor-pointer items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-950/20 p-2.5 text-left hover:bg-rose-950/35"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-rose-300">Editor Lint</span>
                          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                            {diag.fileName ?? 'active'}:{diag.line}
                          </span>
                        </div>
                        <p className="mt-0.5 text-slate-200">{diag.message}</p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          Suggestion: {diag.suggestion}
                        </p>
                      </div>
                    </button>
                  ))}
              </>
            )}
          </div>
        )}

        {subTab === 'warnings' && (
          <div className="space-y-2">
            {totalWarningCount === 0 ? (
              <div className="flex items-center gap-2 text-slate-400">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-slate-500" />
                <span>0 warnings reported.</span>
              </div>
            ) : (
              <>
                {backendWarnings
                  .filter(
                    (w) =>
                      !normalizedQuery ||
                      w.message.toLowerCase().includes(normalizedQuery) ||
                      w.fileName.toLowerCase().includes(normalizedQuery),
                  )
                  .map((warn, idx) => (
                    <button
                      key={`be-warn-${idx}`}
                      type="button"
                      onClick={() => onJumpToLocation(warn.fileName, warn.line ?? 1)}
                      className="flex w-full cursor-pointer items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-950/20 p-2.5 text-left hover:bg-amber-950/35"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold uppercase text-amber-300">
                            {warn.phase} Warning
                          </span>
                          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                            {warn.fileName}:{warn.line ?? '?'}
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-200">{warn.message}</p>
                      </div>
                    </button>
                  ))}

                {editorWarnings
                  .filter(
                    (w) =>
                      !normalizedQuery ||
                      w.message.toLowerCase().includes(normalizedQuery) ||
                      (w.fileName ?? '').toLowerCase().includes(normalizedQuery),
                  )
                  .map((diag) => (
                    <button
                      key={diag.id}
                      type="button"
                      onClick={() => onJumpToLocation(diag.fileName, diag.line)}
                      className="flex w-full cursor-pointer items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-950/20 p-2.5 text-left hover:bg-amber-950/35"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-amber-300">Editor Lint Warning</span>
                          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                            {diag.fileName ?? 'active'}:{diag.line}
                          </span>
                        </div>
                        <p className="mt-0.5 text-slate-200">{diag.message}</p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          Suggestion: {diag.suggestion}
                        </p>
                      </div>
                    </button>
                  ))}
              </>
            )}
          </div>
        )}

        {subTab === 'system' && (
          <div className="space-y-2">
            {history.length === 0 ? (
              <div className="flex items-center gap-2 text-slate-400">
                <Info className="h-4 w-4 shrink-0 text-slate-500" />
                <span>No backend HDL jobs recorded yet in this session.</span>
              </div>
            ) : (
              history
                .filter(
                  (rec) =>
                    !normalizedQuery ||
                    rec.systemMessage.toLowerCase().includes(normalizedQuery) ||
                    rec.compilerEngine.toLowerCase().includes(normalizedQuery),
                )
                .map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-slate-800 bg-[#131720] px-3 py-2"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-sky-300 uppercase">
                          {rec.action} · {rec.phase}
                        </span>
                        <span className="text-[11px] text-slate-500">{rec.compilerEngine}</span>
                      </div>
                      <p className="text-slate-200">{rec.systemMessage}</p>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-slate-500 tabular-nums">
                      {new Date(rec.timestamp).toLocaleTimeString()} · {rec.durationMs}ms
                    </span>
                  </div>
                ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
