import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  CloudUpload,
  RefreshCw,
} from 'lucide-react';
import { FaultAnalysisSubnavHeader } from '../components/faultAnalysis/FaultAnalysisSubnavHeader.tsx';
import { authFetch } from '../lib/firebase.ts';
import type { FaultSimulationRunRecord } from '../types/faultAnalysis.ts';

interface FaultHistoryPageProps {
  onNavigate: (path: string) => void;
  faultRuns: FaultSimulationRunRecord[];
  activeFaultRun: FaultSimulationRunRecord | null;
  onSelectFaultRun: (run: FaultSimulationRunRecord) => void;
  onRecordFaultRun: (run: FaultSimulationRunRecord) => void;
  isAuthenticated: boolean;
}

export function FaultHistoryPage({
  onNavigate,
  faultRuns,
  activeFaultRun,
  onSelectFaultRun,
  onRecordFaultRun,
  isAuthenticated,
}: FaultHistoryPageProps) {
  const [modelFilter, setModelFilter] = useState<string>('all');
  const [modeFilter, setModeFilter] = useState<string>('all');
  const [compareAId, setCompareAId] = useState<string>(faultRuns[0]?.runId ?? '');
  const [compareBId, setCompareBId] = useState<string>(faultRuns[1]?.runId ?? '');
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [loadingCloud, setLoadingCloud] = useState(false);

  const loadCloudHistory = async () => {
    if (!isAuthenticated) {
      setSyncError('Sign in to load or save fault simulation runs in PostgreSQL.');
      return;
    }
    setLoadingCloud(true);
    setSyncError(null);
    try {
      const res = await authFetch('/api/fault-analysis/history');
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Failed to load history' }));
        throw new Error(err.error || 'Failed to load history');
      }
      const data = await res.json();
      const loaded: FaultSimulationRunRecord[] = (data.runs ?? [])
        .map((item: { record?: FaultSimulationRunRecord }) => item.record)
        .filter((r: FaultSimulationRunRecord | undefined): r is FaultSimulationRunRecord =>
          Boolean(r && r.runId),
        );
      let added = 0;
      const existingIds = new Set(faultRuns.map((r) => r.runId));
      for (const r of loaded) {
        if (!existingIds.has(r.runId)) {
          onRecordFaultRun(r);
          added += 1;
        }
      }
      setSyncMessage(`Loaded ${loaded.length} saved run(s) from database (${added} new).`);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to load history');
    } finally {
      setLoadingCloud(false);
    }
  };

  const saveRunToCloud = async (run: FaultSimulationRunRecord) => {
    if (!isAuthenticated) {
      setSyncError('Sign in to persist fault simulation runs to PostgreSQL.');
      return;
    }
    setSyncError(null);
    setSyncMessage(null);
    try {
      const res = await authFetch('/api/fault-analysis/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: run.lineage.projectId,
          runRecord: run,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Save failed' }));
        throw new Error(err.error || 'Save failed');
      }
      setSyncMessage(`Saved run ${run.runId} to PostgreSQL history.`);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Unable to save run');
    }
  };

  useEffect(() => {
    if (!compareAId && faultRuns[0]) setCompareAId(faultRuns[0].runId);
    if (!compareBId && faultRuns[1]) setCompareBId(faultRuns[1].runId);
  }, [faultRuns, compareAId, compareBId]);

  const filteredRuns = useMemo(() => {
    return faultRuns.filter((r) => {
      if (modelFilter !== 'all' && r.faultCategory !== modelFilter) return false;
      if (modeFilter !== 'all' && r.executionMode !== modeFilter) return false;
      return true;
    });
  }, [faultRuns, modelFilter, modeFilter]);

  const runA = faultRuns.find((r) => r.runId === compareAId) ?? null;
  const runB = faultRuns.find((r) => r.runId === compareBId) ?? null;

  const isComparisonCompatible =
    Boolean(runA && runB) &&
    runA!.runId !== runB!.runId &&
    runA!.lineage.designId === runB!.lineage.designId &&
    runA!.faultCategory === runB!.faultCategory;

  const coverageDelta =
    isComparisonCompatible &&
    runA!.coverage.faultCoveragePercent !== null &&
    runB!.coverage.faultCoveragePercent !== null
      ? Number((runA!.coverage.faultCoveragePercent - runB!.coverage.faultCoveragePercent).toFixed(2))
      : null;

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <FaultAnalysisSubnavHeader
        currentPath="/dft/fault-history"
        onNavigate={onNavigate}
        title="Fault Simulation History & Version-Safe Comparison"
        subtitle="Audit full project/design/synthesis/scan/ATPG/BIST lineage, sync runs with PostgreSQL, and compare compatible runs without cross-design distortion."
        mode={activeFaultRun?.executionMode ?? 'educational_simulation'}
        rightSlot={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadCloudHistory}
              disabled={loadingCloud}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingCloud ? 'animate-spin' : ''}`} />
              <span>Sync DB History</span>
            </button>
            {activeFaultRun && (
              <button
                type="button"
                onClick={() => saveRunToCloud(activeFaultRun)}
                className="flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
              >
                <CloudUpload className="h-3.5 w-3.5" />
                <span>Save Active Run</span>
              </button>
            )}
          </div>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {syncMessage && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/20 px-4 py-2.5 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{syncMessage}</span>
          </div>
        )}
        {syncError && (
          <div className="flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-950/20 px-4 py-2.5 text-xs text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{syncError}</span>
          </div>
        )}

        {/* Version-Safe Comparison Panel */}
        <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <ArrowLeftRight className="h-4 w-4 text-cyan-400" />
            <span>Version-Safe Run Comparison</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Delta coverage is computed only when both runs target the exact same design ID and
            fault model category.
          </p>

          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-slate-400">
                Run A (Target)
              </label>
              <select
                value={compareAId}
                onChange={(e) => setCompareAId(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-700 bg-[#0D1119] px-3 py-1.5 font-mono text-xs text-slate-200"
              >
                <option value="">Select Run A</option>
                {faultRuns.map((r) => (
                  <option key={r.runId} value={r.runId}>
                    {r.runId} · {r.lineage.designId} · {r.faultCategory} (
                    {r.coverage.faultCoveragePercent !== null
                      ? `${r.coverage.faultCoveragePercent}%`
                      : 'N/A'}
                    )
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-slate-400">
                Run B (Baseline)
              </label>
              <select
                value={compareBId}
                onChange={(e) => setCompareBId(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-700 bg-[#0D1119] px-3 py-1.5 font-mono text-xs text-slate-200"
              >
                <option value="">Select Run B</option>
                {faultRuns.map((r) => (
                  <option key={r.runId} value={r.runId}>
                    {r.runId} · {r.lineage.designId} · {r.faultCategory} (
                    {r.coverage.faultCoveragePercent !== null
                      ? `${r.coverage.faultCoveragePercent}%`
                      : 'N/A'}
                    )
                  </option>
                ))}
              </select>
            </div>
          </div>

          {runA && runB && (
            <div className="mt-3 rounded-md border border-slate-800 bg-[#0D1119] p-3.5 text-xs">
              {runA.runId === runB.runId ? (
                <div className="text-slate-400">
                  Select two different runs to compare coverage progression.
                </div>
              ) : !isComparisonCompatible ? (
                <div className="flex items-start gap-2 text-amber-300">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <strong>Incompatible Comparison Blocked:</strong> Run A ({runA.lineage.designId}{' '}
                    / {runA.faultCategory}) and Run B ({runB.lineage.designId} /{' '}
                    {runB.faultCategory}) operate on different designs or fault models. Computing a
                    coverage delta would be misleading.
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 font-mono sm:grid-cols-4">
                  <div>
                    <div className="text-[10px] uppercase text-slate-400">Design / Model</div>
                    <div className="mt-0.5 text-slate-100">
                      {runA.lineage.designId} · {runA.faultCategory}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-slate-400">Fault Cov Delta (A − B)</div>
                    <div
                      className={`mt-0.5 font-semibold ${
                        coverageDelta !== null && coverageDelta >= 0
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {coverageDelta !== null
                        ? `${coverageDelta >= 0 ? '+' : ''}${coverageDelta.toFixed(2)}%`
                        : 'N/A'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-slate-400">Detected Delta</div>
                    <div className="mt-0.5 text-slate-200">
                      {runA.coverage.detectedFaults - runB.coverage.detectedFaults >= 0 ? '+' : ''}
                      {runA.coverage.detectedFaults - runB.coverage.detectedFaults} fault(s)
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-slate-400">Pattern Count Delta</div>
                    <div className="mt-0.5 text-slate-200">
                      {runA.patterns.length - runB.patterns.length >= 0 ? '+' : ''}
                      {runA.patterns.length - runB.patterns.length} pattern(s)
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* History Table */}
        <div className="rounded-lg border border-slate-800 bg-[#11151E]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-400" />
              <h2 className="text-sm font-semibold text-slate-100">
                Recorded Fault Simulation Runs ({filteredRuns.length})
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={modelFilter}
                onChange={(e) => setModelFilter(e.target.value)}
                className="rounded-md border border-slate-700 bg-[#0D1119] px-2.5 py-1 text-xs text-slate-200"
              >
                <option value="all">All Fault Models</option>
                <option value="stuck-at">Stuck-At</option>
                <option value="transition">Transition</option>
                <option value="bridging">Bridging</option>
                <option value="open">Open</option>
                <option value="memory">Memory</option>
              </select>
              <select
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value)}
                className="rounded-md border border-slate-700 bg-[#0D1119] px-2.5 py-1 text-xs text-slate-200"
              >
                <option value="all">All Modes</option>
                <option value="educational_simulation">Educational Simulation</option>
                <option value="eda_tool_backed">EDA Tool-Backed</option>
              </select>
            </div>
          </div>

          {filteredRuns.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No fault simulation runs recorded yet. Run a simulation in the Fault Simulator or sync
              saved records from PostgreSQL.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 bg-[#0D1119] text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-3.5 py-2.5">Run ID &amp; Timestamp</th>
                    <th className="px-3.5 py-2.5">Design / Version Hash</th>
                    <th className="px-3.5 py-2.5">Lineage IDs</th>
                    <th className="px-3.5 py-2.5">Model / Mode</th>
                    <th className="px-3.5 py-2.5 text-right">Fault Cov</th>
                    <th className="px-3.5 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 font-mono">
                  {filteredRuns.map((r) => {
                    const isActive = activeFaultRun?.runId === r.runId;
                    return (
                      <tr
                        key={r.runId}
                        className={isActive ? 'bg-blue-950/20' : 'hover:bg-slate-800/30'}
                      >
                        <td className="px-3.5 py-2.5">
                          <div className="font-semibold text-slate-100">{r.runId}</div>
                          <div className="text-[11px] text-slate-500">
                            {new Date(r.createdAt).toLocaleString()}
                          </div>
                        </td>
                        <td className="px-3.5 py-2.5">
                          <div className="text-slate-200">{r.lineage.designTitle}</div>
                          <div className="text-[11px] text-slate-500">
                            {r.lineage.designId} · {r.lineage.designVersionHash}
                          </div>
                        </td>
                        <td className="px-3.5 py-2.5 text-[11px] text-slate-400">
                          <div>Synth: {r.lineage.synthesisRunId ?? 'None'}</div>
                          <div>
                            Scan: {r.lineage.scanInsertionRunId ?? 'None'} · ATPG:{' '}
                            {r.lineage.atpgRunId ?? 'None'} · BIST: {r.lineage.bistRunId ?? 'None'}
                          </div>
                        </td>
                        <td className="px-3.5 py-2.5">
                          <div className="uppercase text-slate-200">{r.faultCategory}</div>
                          <div
                            className={`text-[11px] ${
                              r.isEducationalSimulation ? 'text-cyan-300' : 'text-amber-300'
                            }`}
                          >
                            {r.isEducationalSimulation ? 'Educational' : 'EDA Tool'}
                          </div>
                        </td>
                        <td className="px-3.5 py-2.5 text-right tabular-nums">
                          <div className="font-semibold text-emerald-400">
                            {r.coverage.faultCoveragePercent !== null
                              ? `${r.coverage.faultCoveragePercent.toFixed(2)}%`
                              : 'N/A'}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {r.coverage.detectedFaults}/{r.coverage.totalSimulatedFaults}
                          </div>
                        </td>
                        <td className="px-3.5 py-2.5 uppercase text-slate-300">{r.status}</td>
                        <td className="px-3.5 py-2.5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => onSelectFaultRun(r)}
                              className="cursor-pointer rounded border border-slate-700 bg-slate-800 px-2 py-1 font-sans text-[11px] text-slate-200 hover:bg-slate-700"
                            >
                              {isActive ? 'Active' : 'Inspect'}
                            </button>
                            <button
                              type="button"
                              onClick={() => saveRunToCloud(r)}
                              className="cursor-pointer rounded border border-cyan-500/35 bg-cyan-500/10 px-2 py-1 font-sans text-[11px] text-cyan-200 hover:bg-cyan-500/20"
                            >
                              Save DB
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
