import { useMemo } from 'react';
import { AlertTriangle, CheckCircle2, Layers, Play, ShieldAlert } from 'lucide-react';
import { FaultAnalysisSubnavHeader } from '../components/faultAnalysis/FaultAnalysisSubnavHeader.tsx';
import { buildUnifiedTestAnalysis } from '../utils/faultSimulationEngine.ts';
import type { AtpgRunResult, ScanInsertionRunResult } from '../types/dft.ts';
import type { BistRunRecord } from '../types/bist.ts';
import type { FaultSimulationRunRecord } from '../types/faultAnalysis.ts';

interface UnifiedTestAnalysisPageProps {
  onNavigate: (path: string) => void;
  scanRuns: ScanInsertionRunResult[];
  atpgRuns: AtpgRunResult[];
  bistRuns: BistRunRecord[];
  faultRuns: FaultSimulationRunRecord[];
  onQuickCreateSampleRun: () => void;
}

export function UnifiedTestAnalysisPage({
  onNavigate,
  scanRuns,
  atpgRuns,
  bistRuns,
  faultRuns,
  onQuickCreateSampleRun,
}: UnifiedTestAnalysisPageProps) {
  const analysis = useMemo(
    () =>
      buildUnifiedTestAnalysis({
        scanRuns,
        atpgRuns,
        bistRuns,
        faultRuns,
      }),
    [scanRuns, atpgRuns, bistRuns, faultRuns],
  );

  const hasToolBacked = analysis.rows.some((r) => r.executionMode === 'eda_tool_backed');

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <FaultAnalysisSubnavHeader
        currentPath="/dft/unified-test-analysis"
        onNavigate={onNavigate}
        title="Unified Scan, ATPG, LBIST, MBIST & Fault Simulation Analysis"
        subtitle="Compare structural scan, ATPG, BIST signatures, March MBIST results, and fault simulation runs with strict design and fault-universe compatibility checks."
        mode={hasToolBacked ? 'eda_tool_backed' : 'educational_simulation'}
        rightSlot={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onQuickCreateSampleRun}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Add Educational Fault Run</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/dft/bist-dashboard')}
              className="cursor-pointer rounded-md border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Open BIST Suite
            </button>
          </div>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {/* Strict Policy Notice */}
        <div className="flex items-start gap-3 rounded-lg border border-blue-500/30 bg-blue-950/20 px-4 py-3 text-xs text-slate-300">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
          <div>
            <span className="font-semibold text-blue-200">No-Merged-Percentage Policy: </span>
            {analysis.noMergedPercentagePolicy}
          </div>
        </div>

        {/* Incompatibility Warnings */}
        {analysis.incompatibilityWarnings.length > 0 && (
          <div className="space-y-2 rounded-lg border border-amber-500/40 bg-amber-950/20 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>Incompatible Fault Universes / Design Revisions Detected</span>
            </div>
            <ul className="list-disc space-y-1 pl-5 text-xs text-amber-200/90">
              {analysis.incompatibilityWarnings.map((warn) => (
                <li key={warn}>{warn}</li>
              ))}
            </ul>
          </div>
        )}

        {analysis.rows.length === 0 ? (
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-8 text-center">
            <Layers className="mx-auto h-7 w-7 text-slate-500" />
            <h2 className="mt-3 text-sm font-semibold text-slate-100">
              No Test Runs Recorded Yet Across Scan, ATPG, BIST, or Fault Simulation
            </h2>
            <p className="mx-auto mt-1.5 max-w-xl text-xs text-slate-400">
              Run a fault simulation, execute an LBIST/MBIST session in Stage 6.15, or import a
              scan/ATPG run from Stage 6.14 to populate the unified comparison matrix.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={onQuickCreateSampleRun}
                className="cursor-pointer rounded-md border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25"
              >
                Create Sample Fault Simulation Run
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/dft/mbist')}
                className="cursor-pointer rounded-md border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                Run MBIST Lab
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Compatibility Matrix Cards */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {analysis.compatibilityMatrix.map((group) => (
                <div
                  key={group.groupKey}
                  className="rounded-lg border border-slate-800 bg-[#11151E] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-100">
                      {group.designId}
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        group.canCompareDirectly ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {group.canCompareDirectly ? 'Comparable Group' : 'Isolated Metric'}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-cyan-300">
                    Model: {group.faultModel} · Sources: {group.comparableSources.join(', ')}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-400">{group.explanation}</p>
                </div>
              ))}
            </div>

            {/* Unified Test Table */}
            <div className="rounded-lg border border-slate-800 bg-[#11151E]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                  <h2 className="text-sm font-semibold text-slate-100">
                    Unified Test Execution Matrix ({analysis.rows.length} record(s))
                  </h2>
                </div>
                <span className="font-mono text-xs text-slate-400">
                  Scan={scanRuns.length} · ATPG={atpgRuns.length} · BIST={bistRuns.length} · FaultSim={faultRuns.length}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 bg-[#0D1119] text-[11px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-3.5 py-2.5">Test Source</th>
                      <th className="px-3.5 py-2.5">Mode</th>
                      <th className="px-3.5 py-2.5">Design ID</th>
                      <th className="px-3.5 py-2.5">Test Run ID</th>
                      <th className="px-3.5 py-2.5">Fault Model</th>
                      <th className="px-3.5 py-2.5 text-right">Patterns/Cycles</th>
                      <th className="px-3.5 py-2.5 text-right">Detected</th>
                      <th className="px-3.5 py-2.5 text-right">Undetected</th>
                      <th className="px-3.5 py-2.5">Result / Coverage</th>
                      <th className="px-3.5 py-2.5">Metric Definition</th>
                      <th className="px-3.5 py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 font-mono">
                    {analysis.rows.map((row) => (
                      <tr key={row.rowId} className="hover:bg-slate-800/30">
                        <td className="px-3.5 py-2 font-sans font-semibold text-slate-100 whitespace-nowrap">
                          {row.testSource}
                        </td>
                        <td
                          className={`px-3.5 py-2 whitespace-nowrap ${
                            row.executionMode === 'educational_simulation'
                              ? 'text-cyan-300'
                              : 'text-amber-300'
                          }`}
                        >
                          {row.executionMode === 'educational_simulation'
                            ? 'Educational'
                            : 'EDA Tool'}
                        </td>
                        <td className="px-3.5 py-2 text-slate-200">{row.designId}</td>
                        <td className="px-3.5 py-2 text-slate-400">{row.testRunId}</td>
                        <td className="px-3.5 py-2 text-slate-300">{row.faultModel}</td>
                        <td className="px-3.5 py-2 text-right tabular-nums text-slate-200">
                          {row.patternOrCycleCount}
                        </td>
                        <td className="px-3.5 py-2 text-right tabular-nums text-emerald-400">
                          {row.detectedCount !== null ? row.detectedCount : '—'}
                        </td>
                        <td className="px-3.5 py-2 text-right tabular-nums text-rose-400">
                          {row.undetectedCount !== null ? row.undetectedCount : '—'}
                        </td>
                        <td className="px-3.5 py-2 text-slate-100 whitespace-nowrap">
                          {row.coverageSummary}
                        </td>
                        <td className="max-w-xs truncate px-3.5 py-2 font-sans text-slate-400" title={row.metricDefinition}>
                          {row.metricDefinition}
                        </td>
                        <td className="px-3.5 py-2 uppercase text-slate-300">{row.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
