import { useMemo } from 'react';
import { AlertTriangle, Gauge, Info, Play } from 'lucide-react';
import { FaultAnalysisSubnavHeader } from '../components/faultAnalysis/FaultAnalysisSubnavHeader.tsx';
import { evaluateTestQuality } from '../utils/faultSimulationEngine.ts';
import type { FaultSimulationRunRecord } from '../types/faultAnalysis.ts';

interface TestQualityPageProps {
  onNavigate: (path: string) => void;
  activeFaultRun: FaultSimulationRunRecord | null;
  onQuickCreateSampleRun: () => void;
}

export function TestQualityPage({
  onNavigate,
  activeFaultRun,
  onQuickCreateSampleRun,
}: TestQualityPageProps) {
  const quality = useMemo(
    () => (activeFaultRun ? evaluateTestQuality(activeFaultRun) : null),
    [activeFaultRun],
  );

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <FaultAnalysisSubnavHeader
        currentPath="/dft/test-quality"
        onNavigate={onNavigate}
        title="Test Quality & SCOAP Testability Analysis"
        subtitle="Evaluate fault coverage, test coverage, pattern efficiency, execution consistency, and educational SCOAP controllability/observability measures."
        mode={activeFaultRun?.executionMode ?? 'educational_simulation'}
        rightSlot={
          <button
            type="button"
            onClick={onQuickCreateSampleRun}
            className="flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Run Sample Quality Evaluation</span>
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {!activeFaultRun || !quality ? (
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-8 text-center">
            <Gauge className="mx-auto h-7 w-7 text-slate-500" />
            <h2 className="mt-3 text-sm font-semibold text-slate-100">
              No Active Fault Simulation Run for Quality Evaluation
            </h2>
            <p className="mx-auto mt-1.5 max-w-xl text-xs text-slate-400">
              Test quality metrics are computed strictly from an executed fault simulation run.
              Run a sample simulation or open the Fault Simulator to evaluate quality and
              testability.
            </p>
            <button
              type="button"
              onClick={onQuickCreateSampleRun}
              className="mt-4 cursor-pointer rounded-md border border-cyan-500/40 bg-cyan-500/15 px-4 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25"
            >
              Run Educational Full-Adder Fault Simulation
            </button>
          </div>
        ) : (
          <>
            {/* Primary Quality Metrics */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
              <div className="rounded-lg border border-slate-800 bg-[#11151E] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  Fault Coverage
                </div>
                <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-emerald-400">
                  {quality.faultCoveragePercent !== null
                    ? `${quality.faultCoveragePercent.toFixed(2)}%`
                    : 'N/A'}
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                  {activeFaultRun.coverage.detectedFaults}/{activeFaultRun.coverage.totalSimulatedFaults}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#11151E] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  Test Coverage
                </div>
                <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-cyan-300">
                  {quality.testCoveragePercent !== null
                    ? `${quality.testCoveragePercent.toFixed(2)}%`
                    : 'N/A'}
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                  Excl. untestable
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#11151E] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  Effective / Total Patterns
                </div>
                <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-100">
                  {quality.effectivePatternCount} / {quality.patternCount}
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                  Avg {quality.averageNewFaultsPerPattern ?? 'N/A'} faults/pat
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#11151E] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  First-3-Pattern Share
                </div>
                <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-blue-300">
                  {quality.firstThreePatternSharePercent !== null
                    ? `${quality.firstThreePatternSharePercent.toFixed(1)}%`
                    : 'N/A'}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                  Early detection ramp
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#11151E] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  Execution Duration
                </div>
                <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-100">
                  {quality.executionDurationMs} ms
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                  Run {quality.runId.slice(0, 14)}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#11151E] p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  Consistency Status
                </div>
                <div
                  className={`mt-1 font-mono text-sm font-semibold uppercase ${
                    quality.consistencyStatus === 'deterministic_verified'
                      ? 'text-emerald-400'
                      : quality.consistencyStatus === 'partial'
                        ? 'text-amber-300'
                        : 'text-rose-400'
                  }`}
                >
                  {quality.consistencyStatus.replace('_', ' ')}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Status: {activeFaultRun.status}
                </div>
              </div>
            </div>

            {/* Educational Quality Index — Explicitly Non-Standard */}
            <div className="rounded-lg border border-amber-500/35 bg-[#11151E] p-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{quality.educationalQualityIndex.label}</span>
                  </div>
                  <div className="font-mono text-xs text-slate-300">
                    Formula: {quality.educationalQualityIndex.formula}
                  </div>
                  <p className="text-xs text-slate-400">
                    {quality.educationalQualityIndex.disclaimer}
                  </p>
                </div>
                <div className="rounded-md border border-slate-800 bg-[#0D1119] px-4 py-2.5 text-right">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">
                    Educational Index
                  </div>
                  <div className="font-mono text-2xl font-semibold tabular-nums text-amber-300">
                    {quality.educationalQualityIndex.value !== null
                      ? `${quality.educationalQualityIndex.value.toFixed(1)} / 100`
                      : 'N/A'}
                  </div>
                </div>
              </div>
            </div>

            {/* SCOAP-Style Controllability & Observability Table */}
            <div className="rounded-lg border border-slate-800 bg-[#11151E]">
              <div className="border-b border-slate-800 px-4 py-3">
                <h2 className="text-sm font-semibold text-slate-100">
                  {quality.testabilityMeasures.method}
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  {quality.testabilityMeasures.limitations}
                </p>
              </div>

              {!quality.testabilityMeasures.available ? (
                <div className="px-4 py-6 text-xs text-slate-400">
                  SCOAP signal-level heuristics are available for the 8 controlled educational
                  circuits. For external gate-level netlists, inspect tool-specific testability
                  reports directly.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 bg-[#0D1119] text-[11px] uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-4 py-2.5">Signal</th>
                        <th className="px-4 py-2.5 text-right">CC0 (Control to 0)</th>
                        <th className="px-4 py-2.5 text-right">CC1 (Control to 1)</th>
                        <th className="px-4 py-2.5 text-right">CO (Observe Cost)</th>
                        <th className="px-4 py-2.5 text-right">Total Effort</th>
                        <th className="px-4 py-2.5">Testability Assessment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 font-mono">
                      {quality.testabilityMeasures.signals.map((sig) => {
                        const totalEffort = sig.cc0 + sig.cc1 + sig.co;
                        return (
                          <tr key={sig.signal} className="hover:bg-slate-800/30">
                            <td className="px-4 py-2 font-semibold text-cyan-300">{sig.signal}</td>
                            <td className="px-4 py-2 text-right tabular-nums text-slate-200">
                              {sig.cc0}
                            </td>
                            <td className="px-4 py-2 text-right tabular-nums text-slate-200">
                              {sig.cc1}
                            </td>
                            <td className="px-4 py-2 text-right tabular-nums text-slate-200">
                              {sig.co}
                            </td>
                            <td
                              className={`px-4 py-2 text-right font-semibold tabular-nums ${
                                totalEffort >= 10 ? 'text-amber-300' : 'text-emerald-400'
                              }`}
                            >
                              {totalEffort}
                            </td>
                            <td className="px-4 py-2 font-sans text-slate-400">
                              {sig.difficultyNote}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Limitations */}
            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <Info className="h-4 w-4 text-cyan-400" />
                <span>Documented Test Quality Limitations</span>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-400">
                {quality.limitations.map((lim) => (
                  <li key={lim}>{lim}</li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
