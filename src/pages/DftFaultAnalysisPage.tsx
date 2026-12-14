import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Info,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { DftSubnavHeader } from '../components/dft/DftSubnavHeader.tsx';
import type { AtpgRunResult, FaultRecordItem } from '../types/dft.ts';

interface DftFaultAnalysisPageProps {
  activeAtpgRun: AtpgRunResult | null;
  onNavigate: (path: string) => void;
}

export function DftFaultAnalysisPage({
  activeAtpgRun,
  onNavigate,
}: DftFaultAnalysisPageProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | FaultRecordItem['status']>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const cov = activeAtpgRun?.coverage ?? null;

  const filteredRecords = useMemo(() => {
    if (!cov) return [];
    return cov.faultRecords.filter((rec) => {
      if (statusFilter !== 'all' && rec.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          rec.faultSite.toLowerCase().includes(q) ||
          rec.hierarchy.toLowerCase().includes(q) ||
          rec.faultType.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [cov, statusFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <DftSubnavHeader
        currentPath="/dft/fault-analysis"
        onNavigate={onNavigate}
        title="Fault Simulation & Coverage Analysis"
        subtitle="Audit tool-reported fault counts with strict separation between Fault Coverage and Test Coverage denominators."
        mode="implementation"
        rightSlot={
          <button
            type="button"
            onClick={() => onNavigate('/dft/reports')}
            className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <span>Open Consolidated DFT Report</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {/* Explicit Engineering Formula Banner (Never conflate Fault Coverage and Test Coverage) */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-cyan-500/30 bg-[#11151E] p-4">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase text-cyan-300">
              <Info className="h-3.5 w-3.5" />
              <span>Fault Coverage Definition</span>
            </div>
            <div className="mt-1.5 font-mono text-xs text-slate-100">
              Fault Coverage = Detected Faults / Total Modeled Faults
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Includes untestable/redundant faults in the denominator. Always less than or equal to Test Coverage.
            </p>
          </div>
          <div className="rounded-lg border border-emerald-500/30 bg-[#11151E] p-4">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase text-emerald-300">
              <Info className="h-3.5 w-3.5" />
              <span>Test Coverage Definition</span>
            </div>
            <div className="mt-1.5 font-mono text-xs text-slate-100">
              Test Coverage = Detected Faults / (Total Modeled Faults − Untestable Faults)
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Excludes proven untestable/redundant faults. Reported only when the fault simulator explicitly supplies the untestable count.
            </p>
          </div>
        </section>

        {!cov || !cov.available ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-700 bg-[#11151E] px-6 py-14 text-center">
            <AlertTriangle className="h-8 w-8 text-amber-400" />
            <h2 className="mt-3 text-sm font-semibold text-slate-100">
              No Real Fault Simulation Data Loaded
            </h2>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-400">
              VLSI Studio never fabricates fault counts or coverage percentages. Run a real ATPG/fault-simulation tool (Fault / Atalanta / HOPE) or import an externally generated report on the ATPG page to populate authentic fault counts and coverage metrics.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/dft/atpg')}
              className="mt-4 cursor-pointer rounded bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Go to ATPG &amp; Import Report
            </button>
          </div>
        ) : (
          <>
            {/* KPI Summary Row */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
              {[
                {
                  label: 'Total Modeled',
                  value: cov.totalModeledFaults.toLocaleString(),
                  accent: 'text-slate-100',
                },
                {
                  label: 'Detected',
                  value: cov.detectedFaults.toLocaleString(),
                  accent: 'text-emerald-300',
                },
                {
                  label: 'Undetected',
                  value: cov.undetectedFaults.toLocaleString(),
                  accent: 'text-rose-300',
                },
                {
                  label: 'Aborted',
                  value: cov.abortedFaults.toLocaleString(),
                  accent: 'text-amber-300',
                },
                {
                  label: 'Untestable',
                  value: cov.untestableFaults !== null ? cov.untestableFaults.toLocaleString() : 'Not Reported',
                  accent: 'text-slate-300',
                },
                {
                  label: 'Fault Coverage',
                  value:
                    cov.faultCoveragePercent !== null
                      ? `${cov.faultCoveragePercent.toFixed(2)}%`
                      : 'N/A',
                  accent: 'text-cyan-300',
                  sub: cov.faultCoverageFormula,
                },
                {
                  label: 'Test Coverage',
                  value:
                    cov.testCoveragePercent !== null
                      ? `${cov.testCoveragePercent.toFixed(2)}%`
                      : 'N/A',
                  accent: 'text-emerald-300',
                  sub: cov.testCoverageFormula ?? 'Requires untestable count',
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-lg border border-slate-800 bg-[#11151E] p-3.5"
                >
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    {kpi.label}
                  </div>
                  <div className={`mt-1 font-mono text-lg font-bold tabular-nums ${kpi.accent}`}>
                    {kpi.value}
                  </div>
                  {kpi.sub && (
                    <div className="mt-1 font-mono text-[10px] text-slate-500 truncate" title={kpi.sub}>
                      {kpi.sub}
                    </div>
                  )}
                </div>
              ))}
            </section>

            {/* Stacked Visual Distribution Bar */}
            <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-slate-100">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  Fault Classification Breakdown ({cov.toolName} · {cov.faultModel})
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  Status: {cov.faultSimulationStatus.toUpperCase()}
                </span>
              </div>
              <div className="mt-3 flex h-4 w-full overflow-hidden rounded bg-[#0B0E14]">
                {cov.totalModeledFaults > 0 && (
                  <>
                    <div
                      style={{ width: `${(cov.detectedFaults / cov.totalModeledFaults) * 100}%` }}
                      className="bg-emerald-500"
                      title={`Detected: ${cov.detectedFaults}`}
                    />
                    <div
                      style={{ width: `${(cov.undetectedFaults / cov.totalModeledFaults) * 100}%` }}
                      className="bg-rose-500"
                      title={`Undetected: ${cov.undetectedFaults}`}
                    />
                    <div
                      style={{ width: `${(cov.abortedFaults / cov.totalModeledFaults) * 100}%` }}
                      className="bg-amber-500"
                      title={`Aborted: ${cov.abortedFaults}`}
                    />
                    {cov.untestableFaults !== null && cov.untestableFaults > 0 && (
                      <div
                        style={{
                          width: `${(cov.untestableFaults / cov.totalModeledFaults) * 100}%`,
                        }}
                        className="bg-slate-500"
                        title={`Untestable: ${cov.untestableFaults}`}
                      />
                    )}
                  </>
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-4 font-mono text-[11px] text-slate-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
                  Detected ({cov.detectedFaults})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" />
                  Undetected ({cov.undetectedFaults})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" />
                  Aborted ({cov.abortedFaults})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-slate-500" />
                  Untestable ({cov.untestableFaults ?? 'N/A'})
                </span>
              </div>
            </section>

            {/* Individual Fault Records Explorer */}
            <section className="rounded-lg border border-slate-800 bg-[#11151E]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
                <h2 className="text-sm font-semibold text-slate-100">
                  Individual Fault Site Records ({filteredRecords.length} shown)
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1">
                    {(['all', 'detected', 'undetected', 'aborted', 'untestable'] as const).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatusFilter(st)}
                          className={`cursor-pointer rounded border px-2 py-1 font-mono text-[11px] capitalize ${
                            statusFilter === st
                              ? 'border-blue-500/50 bg-blue-600/20 text-blue-200'
                              : 'border-slate-800 bg-[#0B0E14] text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {st}
                        </button>
                      ),
                    )}
                  </div>
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-500" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search fault site..."
                      className="rounded border border-slate-700 bg-[#0B0E14] py-1.5 pr-3 pl-8 font-mono text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {filteredRecords.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  {cov.faultRecords.length === 0
                    ? 'The loaded tool report supplied aggregate coverage totals without per-fault site listings.'
                    : 'No fault records match the active filter.'}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="border-b border-slate-800 bg-[#0E121B] text-[11px] text-slate-400">
                      <tr>
                        <th className="px-4 py-2">Fault Site</th>
                        <th className="px-4 py-2">Type</th>
                        <th className="px-4 py-2">Status</th>
                        <th className="px-4 py-2">Detecting Pattern</th>
                        <th className="px-4 py-2">Hierarchy</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 text-slate-300">
                      {filteredRecords.slice(0, 100).map((rec) => (
                        <tr key={rec.id} className="hover:bg-slate-800/30">
                          <td className="px-4 py-2 font-semibold text-slate-100">
                            {rec.faultSite}
                          </td>
                          <td className="px-4 py-2 uppercase text-cyan-300">{rec.faultType}</td>
                          <td className="px-4 py-2">
                            <span
                              className={`rounded border px-2 py-0.5 text-[10px] uppercase ${
                                rec.status === 'detected'
                                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                                  : rec.status === 'undetected'
                                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                                    : rec.status === 'aborted'
                                      ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                                      : 'border-slate-700 bg-slate-800/60 text-slate-400'
                              }`}
                            >
                              {rec.status}
                            </span>
                          </td>
                          <td className="px-4 py-2 tabular-nums">
                            {rec.detectingPattern !== null ? `#${rec.detectingPattern}` : '—'}
                          </td>
                          <td className="px-4 py-2 text-slate-400">{rec.hierarchy}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
