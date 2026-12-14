import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CloudUpload,
  Database,
  Download,
  FileText,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { BistSubnavHeader } from '../components/bist/BistSubnavHeader.tsx';
import { authFetch } from '../lib/firebase.ts';
import type {
  BistCapabilitiesResponse,
  BistReportPayload,
  BistRunRecord,
} from '../types/bist.ts';
import {
  SIGNATURE_ALIASING_EXPLANATION,
  buildBistPdfBytes,
} from '../utils/bistEngine.ts';

interface BistResultsPageProps {
  onNavigate: (path: string) => void;
  bistRuns: BistRunRecord[];
  activeBistRun: BistRunRecord | null;
  onSelectBistRun: (run: BistRunRecord) => void;
  isAuthenticated: boolean;
}

interface PersistedBistRunItem {
  dbId: number;
  savedAt: string;
  run: BistRunRecord;
}

export function BistResultsPage({
  onNavigate,
  bistRuns,
  activeBistRun,
  onSelectBistRun,
  isAuthenticated,
}: BistResultsPageProps) {
  const [capabilities, setCapabilities] = useState<BistCapabilitiesResponse | null>(null);
  const [savedRuns, setSavedRuns] = useState<PersistedBistRunItem[]>([]);
  const [loadingSaved, setLoadingSaved] = useState<boolean>(false);
  const [savingToDb, setSavingToDb] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedRun = activeBistRun ?? bistRuns[0] ?? savedRuns[0]?.run ?? null;

  useEffect(() => {
    let cancelled = false;
    fetch('/api/bist/capabilities')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: BistCapabilitiesResponse | null) => {
        if (!cancelled && data) setCapabilities(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const loadPersistedRuns = async () => {
    if (!isAuthenticated) return;
    setLoadingSaved(true);
    setErrorMessage(null);
    try {
      const res = await authFetch('/api/bist/runs');
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error ?? 'Failed to load saved BIST runs.');
      } else if (Array.isArray(data.runs)) {
        setSavedRuns(data.runs);
      }
    } catch {
      setErrorMessage('Network error loading saved BIST runs.');
    } finally {
      setLoadingSaved(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      void loadPersistedRuns();
    }
  }, [isAuthenticated]);

  const handlePersistActiveRun = async () => {
    if (!selectedRun) return;
    if (!isAuthenticated) {
      setErrorMessage('Sign in to persist BIST run history to your PostgreSQL account.');
      return;
    }
    setSavingToDb(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const res = await authFetch('/api/bist/runs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ run: selectedRun }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error ?? 'Unable to persist BIST run.');
      } else {
        setStatusMessage(`Saved BIST run ${selectedRun.bistRunId} to PostgreSQL history.`);
        await loadPersistedRuns();
      }
    } catch {
      setErrorMessage('Network error saving BIST run.');
    } finally {
      setSavingToDb(false);
    }
  };

  const buildReport = (): BistReportPayload | null => {
    if (!selectedRun) return null;
    const unsupported = (capabilities?.capabilities ?? [])
      .filter((c) => !c.available)
      .map((c) => ({
        capability: c.label,
        reason: c.reasonIfUnavailable ?? 'Unavailable on current host environment.',
      }));
    return {
      reportId: `bist-rpt-${Date.now().toString(36)}`,
      generatedAt: new Date().toISOString(),
      run: selectedRun,
      aliasingLimitationNotice: SIGNATURE_ALIASING_EXPLANATION,
      postBistPhysicalNotice:
        'Adding BIST controllers, LFSRs, MISRs, or MBIST wrappers alters RTL structure, gate count, timing paths, and routing density. All pre-BIST synthesis, placement, CTS, routing, and verification runs are INVALIDATED and must be re-executed on the post-BIST RTL.',
      unsupportedEdaChecks: unsupported,
    };
  };

  const handleDownloadJson = () => {
    const payload = buildReport();
    if (!payload) return;
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${payload.run.bistRunId}-report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = () => {
    const payload = buildReport();
    if (!payload) return;
    const bytes = buildBistPdfBytes(payload);
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const blob = new Blob([copy.buffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${payload.run.bistRunId}-report.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const combinedRuns: BistRunRecord[] = [
    ...bistRuns,
    ...savedRuns
      .map((item) => item.run)
      .filter((r) => !bistRuns.some((local) => local.bistRunId === r.bistRunId)),
  ];

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <BistSubnavHeader
        currentPath="/dft/bist-results"
        onNavigate={onNavigate}
        title="BIST & MBIST Results Dashboard, Reports & Physical Handoff"
        subtitle="Inspect pass/fail signatures, failure addresses, signature aliasing notices, post-BIST physical invalidation, and export structured JSON/PDF reports."
        mode={selectedRun?.executionMode ?? 'educational_simulation'}
        rightSlot={
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!selectedRun}
              onClick={handleDownloadJson}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-[#171C28] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-cyan-400" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              disabled={!selectedRun}
              onClick={handleDownloadPdf}
              className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Export PDF</span>
            </button>
          </div>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {statusMessage && (
          <div className="rounded border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-200">
            {statusMessage}
          </div>
        )}
        {errorMessage && (
          <div className="rounded border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-200">
            {errorMessage}
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Left: Run History List */}
          <aside className="space-y-3 rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-1.5">
                <Database className="h-4 w-4 text-cyan-400" />
                <h2 className="text-sm font-semibold text-slate-100">
                  BIST Run History ({combinedRuns.length})
                </h2>
              </div>
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={() => void loadPersistedRuns()}
                  disabled={loadingSaved}
                  className="flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#171C28] px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
                >
                  <RefreshCw className={`h-3 w-3 ${loadingSaved ? 'animate-spin' : ''}`} />
                  <span>Sync DB</span>
                </button>
              )}
            </div>

            {combinedRuns.length === 0 ? (
              <div className="space-y-3 py-4 text-xs text-slate-400">
                <p>No BIST or MBIST runs recorded yet in this session.</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('/dft/lbist')}
                    className="cursor-pointer rounded border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                  >
                    Run LBIST →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/dft/mbist')}
                    className="cursor-pointer rounded border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                  >
                    Run MBIST →
                  </button>
                </div>
              </div>
            ) : (
              <div className="max-h-[460px] space-y-2 overflow-auto">
                {combinedRuns.map((run) => {
                  const active = selectedRun?.bistRunId === run.bistRunId;
                  return (
                    <button
                      key={run.bistRunId}
                      type="button"
                      onClick={() => onSelectBistRun(run)}
                      className={`w-full cursor-pointer rounded border p-3 text-left transition-colors ${
                        active
                          ? 'border-blue-500/60 bg-blue-600/15'
                          : 'border-slate-800 bg-[#0B0E14] hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-slate-100">
                          {run.designTitle}
                        </span>
                        <span
                          className={`font-mono text-[11px] font-bold shrink-0 ${
                            run.passed === true
                              ? 'text-emerald-400'
                              : run.passed === false
                                ? 'text-rose-400'
                                : 'text-amber-300'
                          }`}
                        >
                          {run.passed === true ? 'PASS' : run.passed === false ? 'FAIL' : 'N/A'}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-slate-400">
                        <span>
                          {run.bistType.toUpperCase()} · {run.bistRunId}
                        </span>
                        <span>
                          {run.executionMode === 'educational_simulation'
                            ? 'Edu Sim'
                            : 'EDA Tool'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </aside>

          {/* Right: Active Run Inspector + Integrity & Physical Design Handoff */}
          <div className="space-y-4 xl:col-span-8">
            {selectedRun ? (
              <section className="space-y-4 rounded-lg border border-slate-800 bg-[#11151E] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div>
                    <div className="font-mono text-[11px] text-slate-400">
                      Run ID: {selectedRun.bistRunId} · Type: {selectedRun.bistType.toUpperCase()} · Mode:{' '}
                      <strong
                        className={
                          selectedRun.executionMode === 'educational_simulation'
                            ? 'text-cyan-300'
                            : 'text-amber-300'
                        }
                      >
                        {selectedRun.executionMode === 'educational_simulation'
                          ? 'Educational Simulation'
                          : 'Real EDA Execution'}
                      </strong>
                    </div>
                    <h2 className="mt-0.5 text-base font-semibold text-slate-100">
                      {selectedRun.designTitle}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handlePersistActiveRun()}
                    disabled={savingToDb}
                    className="flex cursor-pointer items-center gap-1.5 rounded border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-50 whitespace-nowrap"
                  >
                    <CloudUpload className="h-3.5 w-3.5" />
                    <span>{savingToDb ? 'Saving...' : 'Save to PostgreSQL'}</span>
                  </button>
                </div>

                {/* KPI Grid */}
                <div className="grid grid-cols-2 gap-3 font-mono text-xs sm:grid-cols-4">
                  <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                    <div className="text-[10px] text-slate-500">Verdict</div>
                    <div
                      className={`mt-1 flex items-center gap-1.5 text-base font-bold ${
                        selectedRun.passed === true
                          ? 'text-emerald-400'
                          : selectedRun.passed === false
                            ? 'text-rose-400'
                            : 'text-amber-300'
                      }`}
                    >
                      {selectedRun.passed === true ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <XCircle className="h-4 w-4" />
                      )}
                      {selectedRun.passed === true
                        ? 'PASS'
                        : selectedRun.passed === false
                          ? 'FAIL'
                          : 'UNAVAILABLE'}
                    </div>
                  </div>
                  <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                    <div className="text-[10px] text-slate-500">Cycles / Ops</div>
                    <div className="mt-1 text-base font-bold text-slate-100 tabular-nums">
                      {selectedRun.cyclesExecuted}
                    </div>
                  </div>
                  <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                    <div className="text-[10px] text-slate-500">Expected / Actual Sig</div>
                    <div className="mt-1 text-sm font-bold text-cyan-300 tabular-nums">
                      {selectedRun.expectedSignature ?? 'N/A'} / {selectedRun.actualSignature ?? 'N/A'}
                    </div>
                  </div>
                  <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                    <div className="text-[10px] text-slate-500">Failures / FAR</div>
                    <div className="mt-1 text-sm font-bold text-amber-300 tabular-nums">
                      {selectedRun.detectedFailureCount} ({selectedRun.failureAddresses.length > 0 ? selectedRun.failureAddresses.join(', ') : 'None'})
                    </div>
                  </div>
                </div>

                {/* Metadata Details */}
                <div className="grid grid-cols-1 gap-3 font-mono text-xs sm:grid-cols-2">
                  <div className="rounded border border-slate-800 bg-[#0B0E14] p-3 space-y-1">
                    <div className="text-[11px] text-slate-500">Execution Engine &amp; Source</div>
                    <div className="text-slate-200">
                      Tool: {selectedRun.toolName} ({selectedRun.toolVersion})
                    </div>
                    <div className="text-slate-400">
                      Design ID: {selectedRun.designId} · Source RTL: {selectedRun.sourceRtlRunId}
                    </div>
                    <div className="text-slate-400">
                      Completion: {selectedRun.completionStatus.toUpperCase()} · {new Date(selectedRun.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                    <div className="text-[11px] text-slate-500">Configuration Snapshot</div>
                    <pre className="mt-1 max-h-24 overflow-auto text-[11px] text-slate-300">
                      {JSON.stringify(selectedRun.configuration, null, 2)}
                    </pre>
                  </div>
                </div>

                <div className="rounded border border-slate-800 bg-[#0B0E14] px-3 py-2 text-xs text-slate-300">
                  <strong>Notes:</strong> {selectedRun.notes}
                </div>
              </section>
            ) : (
              <section className="rounded-lg border border-slate-800 bg-[#11151E] p-6 text-center text-xs text-slate-400">
                Select or log an LBIST, LFSR, MISR, MBIST, or Memory Lab run to inspect its full diagnostic report.
              </section>
            )}

            {/* Signature Aliasing & Educational vs Silicon Honesty */}
            <section className="rounded-lg border border-amber-500/35 bg-amber-500/5 p-4 text-xs">
              <div className="flex items-center gap-2 font-semibold text-amber-300">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>Signature Aliasing &amp; Verification Boundary</span>
              </div>
              <p className="mt-1.5 leading-relaxed text-amber-100/90">
                {SIGNATURE_ALIASING_EXPLANATION}
              </p>
              <p className="mt-1.5 leading-relaxed text-slate-300">
                Distinction of Domains: (1) Educational BIST/MBIST simulations run deterministic TypeScript models; (2) Real HDL compilation/simulation requires host Icarus Verilog (`iverilog`/`vvp`); (3) Synthesized BIST hardware requires Yosys; and (4) Silicon-level SRAM/logic signoff requires foundry SRAM compilers, physical PnR, and ATE/silicon validation.
              </p>
            </section>

            {/* Post-BIST Physical Design Version Invalidation & Handoff */}
            <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-rose-400" />
                  <h2 className="text-sm font-semibold text-slate-100">
                    Post-BIST Physical Design Invalidation &amp; Downstream Handoff
                  </h2>
                </div>
                <span className="font-mono text-xs font-semibold text-rose-300">
                  PRE-BIST SYNTHESIS &amp; PNR: INVALIDATED
                </span>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                Inserting LBIST or MBIST logic (LFSR, MISR, test multiplexers, BIST controller FSM, and comparators) modifies the RTL netlist, increases standard-cell area, alters critical timing paths, and affects routing congestion. Any synthesis, floorplan, placement, CTS, detailed routing, or physical verification run generated prior to BIST insertion is invalidated and must be re-executed on the post-BIST RTL.
              </p>

              <div className="mt-3 grid grid-cols-1 gap-2.5 font-mono text-xs sm:grid-cols-2">
                {(capabilities?.capabilities ?? []).map((cap) => (
                  <div
                    key={cap.id}
                    className="flex items-center justify-between rounded border border-slate-800 bg-[#0B0E14] px-3 py-2"
                  >
                    <span className="text-slate-300">{cap.label}</span>
                    <span
                      className={
                        cap.available ? 'font-semibold text-emerald-400' : 'text-amber-300'
                      }
                    >
                      {cap.available ? 'READY' : 'HOST TOOL ABSENT'}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/synthesis/rtl-synthesis')}
                  className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-[#171C28] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                >
                  <span>Re-Run RTL Synthesis (Stage 6.7)</span>
                  <ArrowRight className="h-3.5 w-3.5 text-cyan-400" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/physical-design')}
                  className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-[#171C28] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                >
                  <span>Physical Design Flow (Stages 6.8–6.12)</span>
                  <ArrowRight className="h-3.5 w-3.5 text-cyan-400" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/dft/dashboard')}
                  className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-[#171C28] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                >
                  <span>Return to DFT Scan &amp; ATPG (Stage 6.14)</span>
                  <ArrowRight className="h-3.5 w-3.5 text-cyan-400" />
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
