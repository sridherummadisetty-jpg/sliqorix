import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Code2,
  GitBranch,
  Play,
  Search,
  Waves,
} from 'lucide-react';
import { FaultAnalysisSubnavHeader } from '../components/faultAnalysis/FaultAnalysisSubnavHeader.tsx';
import { SILICON_DEFECT_DISCLAIMER } from '../data/faultModelsCatalog.ts';
import type { AtpgRunResult, ScanInsertionRunResult } from '../types/dft.ts';
import type { BistRunRecord } from '../types/bist.ts';
import type {
  FaultClassificationStatus,
  FaultSimulationRunRecord,
  SimulatedFaultEntry,
} from '../types/faultAnalysis.ts';

interface FaultAnalysisDashboardPageProps {
  onNavigate: (path: string) => void;
  faultRuns: FaultSimulationRunRecord[];
  activeFaultRun: FaultSimulationRunRecord | null;
  onSelectFaultRun: (run: FaultSimulationRunRecord) => void;
  onQuickCreateSampleRun: () => void;
  activeScanRun: ScanInsertionRunResult | null;
  activeAtpgRun: AtpgRunResult | null;
  activeBistRun: BistRunRecord | null;
  projectTitle: string;
}

const STATUS_STYLE: Record<FaultClassificationStatus, string> = {
  detected: 'text-emerald-400',
  undetected: 'text-rose-400',
  untestable: 'text-slate-300',
  aborted: 'text-amber-300',
  not_simulated: 'text-slate-400',
  unsupported: 'text-orange-300',
};

export function FaultAnalysisDashboardPage({
  onNavigate,
  faultRuns,
  activeFaultRun,
  onSelectFaultRun,
  onQuickCreateSampleRun,
  activeScanRun,
  activeAtpgRun,
  activeBistRun,
  projectTitle,
}: FaultAnalysisDashboardPageProps) {
  const [modelFilter, setModelFilter] = useState<string>('all');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [blockFilter, setBlockFilter] = useState<string>('all');
  const [signalQuery, setSignalQuery] = useState<string>('');
  const [patternFilter, setPatternFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [selectedFaultId, setSelectedFaultId] = useState<string | null>(null);

  const run = activeFaultRun ?? faultRuns[0] ?? null;

  const filterOptions = useMemo(() => {
    const faults = run?.faults ?? [];
    return {
      models: Array.from(new Set(faults.map((f) => f.faultType))),
      modules: Array.from(new Set(faults.map((f) => f.moduleName))),
      blocks: Array.from(new Set(faults.map((f) => f.logicBlock))),
      patterns: Array.from(
        new Set(faults.map((f) => f.detectingPatternId).filter((v): v is string => Boolean(v))),
      ),
      sources: Array.from(new Set(faults.map((f) => f.testSource))),
    };
  }, [run]);

  const filteredFaults = useMemo(() => {
    const faults = run?.faults ?? [];
    const q = signalQuery.trim().toLowerCase();
    return faults.filter((f) => {
      if (modelFilter !== 'all' && f.faultType !== modelFilter) return false;
      if (moduleFilter !== 'all' && f.moduleName !== moduleFilter) return false;
      if (blockFilter !== 'all' && f.logicBlock !== blockFilter) return false;
      if (patternFilter !== 'all' && f.detectingPatternId !== patternFilter) return false;
      if (sourceFilter !== 'all' && f.testSource !== sourceFilter) return false;
      if (
        q &&
        !f.signal.toLowerCase().includes(q) &&
        !f.faultId.toLowerCase().includes(q) &&
        !f.logicBlock.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [run, modelFilter, moduleFilter, blockFilter, signalQuery, patternFilter, sourceFilter]);

  const selectedFault: SimulatedFaultEntry | null =
    filteredFaults.find((f) => f.faultId === selectedFaultId) ?? filteredFaults[0] ?? null;

  const cov = run?.coverage ?? null;

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <FaultAnalysisSubnavHeader
        currentPath="/dft/fault-analysis-dashboard"
        onNavigate={onNavigate}
        title="Advanced Fault Analysis Dashboard"
        subtitle="Inspect end-to-end DFT/BIST run lineage, modeled fault coverage vs test coverage, multi-axis filters, and source cross-navigation."
        mode={run?.executionMode ?? 'educational_simulation'}
        rightSlot={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onQuickCreateSampleRun}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Run Educational Full-Adder Sim</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/dft/fault-simulator')}
              className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              <span>Open Fault Simulator</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {/* Silicon vs Modeled Fault Disclaimer */}
        <div className="flex items-start gap-2.5 rounded border border-amber-500/30 bg-amber-500/5 px-4 py-2.5 text-xs text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <span>{SILICON_DEFECT_DISCLAIMER}</span>
        </div>

        {/* Run Selector & Cross-Stage Lineage Strip */}
        <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Design &amp; Cross-Stage Run Lineage
              </h2>
              <p className="text-xs text-slate-400">
                Project: <strong className="text-slate-200">{run?.lineage.projectTitle ?? projectTitle}</strong>
                {run ? ` · Design: ${run.lineage.designTitle} (${run.lineage.designId})` : ' · No fault simulation run loaded yet'}
              </p>
            </div>
            {faultRuns.length > 0 && (
              <div className="flex items-center gap-2">
                <label className="text-xs text-slate-400 whitespace-nowrap">Active Fault Run:</label>
                <select
                  value={run?.runId ?? ''}
                  onChange={(e) => {
                    const target = faultRuns.find((r) => r.runId === e.target.value);
                    if (target) onSelectFaultRun(target);
                  }}
                  className="rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                >
                  {faultRuns.map((r) => (
                    <option key={r.runId} value={r.runId}>
                      {r.runId} ({r.lineage.designId} · {r.faultCategory})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5 font-mono text-xs sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Source Synthesis Run', value: run?.lineage.synthesisRunId ?? 'Not linked' },
              {
                label: 'Scan Insertion Run',
                value: activeScanRun?.lineage.scanInsertionRunId ?? run?.lineage.scanInsertionRunId ?? 'Not run',
              },
              {
                label: 'ATPG Run',
                value: activeAtpgRun?.lineage.atpgRunId ?? run?.lineage.atpgRunId ?? 'Not run',
              },
              {
                label: 'BIST / MBIST Run',
                value: activeBistRun?.bistRunId ?? run?.lineage.bistRunId ?? 'Not run',
              },
              { label: 'Fault Simulation Run', value: run?.runId ?? 'None' },
              {
                label: 'Fault Model & Status',
                value: run ? `${run.faultCategory} · ${run.status.toUpperCase()}` : 'Not started',
              },
            ].map((item) => (
              <div key={item.label} className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                <div className="text-[10px] text-slate-500">{item.label}</div>
                <div className="mt-1 truncate font-semibold text-slate-200" title={item.value}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </section>

        {!run || !cov ? (
          <section className="rounded-lg border border-dashed border-slate-700 bg-[#11151E] p-10 text-center">
            <h2 className="text-sm font-semibold text-slate-100">
              No Fault Simulation Run Selected
            </h2>
            <p className="mx-auto mt-1.5 max-w-xl text-xs text-slate-400">
              VLSI Studio displays only genuine execution records or clearly labeled educational simulations. Launch an educational fault simulation or import an external EDA fault report to populate coverage metrics.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={onQuickCreateSampleRun}
                className="cursor-pointer rounded bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Run Educational Full-Adder Fault Simulation
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/dft/fault-simulator')}
                className="cursor-pointer rounded border border-slate-700 bg-[#171C28] px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
              >
                Configure Custom / EDA Run
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* KPI Metrics Row */}
            <section className="grid grid-cols-2 gap-3 font-mono text-xs sm:grid-cols-4 xl:grid-cols-8">
              {[
                { label: 'Total Modeled', val: String(cov.totalModeledFaults), cls: 'text-slate-100' },
                { label: 'Simulated', val: String(cov.totalSimulatedFaults), cls: 'text-slate-200' },
                { label: 'Detected', val: String(cov.detectedFaults), cls: 'text-emerald-400' },
                { label: 'Undetected', val: String(cov.undetectedFaults), cls: 'text-rose-400' },
                { label: 'Aborted', val: String(cov.abortedFaults), cls: 'text-amber-300' },
                {
                  label: 'Untestable',
                  val: cov.untestableFaults !== null ? String(cov.untestableFaults) : 'N/A',
                  cls: 'text-slate-300',
                },
                {
                  label: 'Fault Coverage',
                  val: cov.faultCoveragePercent !== null ? `${cov.faultCoveragePercent.toFixed(2)}%` : 'N/A',
                  sub: `${cov.detectedFaults}/${cov.faultCoverageDenominator}`,
                  cls: 'text-cyan-300',
                },
                {
                  label: 'Test Coverage',
                  val: cov.testCoveragePercent !== null ? `${cov.testCoveragePercent.toFixed(2)}%` : 'N/A',
                  sub:
                    cov.testCoverageDenominator !== null
                      ? `${cov.detectedFaults}/${cov.testCoverageDenominator}`
                      : 'Not defined',
                  cls: 'text-emerald-300',
                },
              ].map((kpi) => (
                <div key={kpi.label} className="rounded-lg border border-slate-800 bg-[#11151E] p-3">
                  <div className="text-[10px] text-slate-500">{kpi.label}</div>
                  <div className={`mt-1 text-lg font-bold tabular-nums ${kpi.cls}`}>{kpi.val}</div>
                  {kpi.sub && <div className="mt-0.5 text-[10px] text-slate-400 tabular-nums">{kpi.sub}</div>}
                </div>
              ))}
            </section>

            {/* 6-Axis Filter Bar */}
            <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Fault Model</label>
                  <select
                    value={modelFilter}
                    onChange={(e) => setModelFilter(e.target.value)}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
                  >
                    <option value="all">All Models</option>
                    {filterOptions.models.map((m) => (
                      <option key={m} value={m}>
                        {m.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Circuit Module</label>
                  <select
                    value={moduleFilter}
                    onChange={(e) => setModuleFilter(e.target.value)}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
                  >
                    <option value="all">All Modules</option>
                    {filterOptions.modules.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Logic Block</label>
                  <select
                    value={blockFilter}
                    onChange={(e) => setBlockFilter(e.target.value)}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
                  >
                    <option value="all">All Blocks</option>
                    {filterOptions.blocks.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Signal / Net</label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-2 left-2 h-3.5 w-3.5 text-slate-500" />
                    <input
                      type="text"
                      value={signalQuery}
                      onChange={(e) => setSignalQuery(e.target.value)}
                      placeholder="Filter signal..."
                      className="w-full rounded border border-slate-700 bg-[#0B0E14] py-1.5 pr-2 pl-7 font-mono text-xs text-slate-100"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Detecting Pattern</label>
                  <select
                    value={patternFilter}
                    onChange={(e) => setPatternFilter(e.target.value)}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
                  >
                    <option value="all">All Patterns</option>
                    {filterOptions.patterns.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Test Source</label>
                  <select
                    value={sourceFilter}
                    onChange={(e) => setSourceFilter(e.target.value)}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
                  >
                    <option value="all">All Sources</option>
                    {filterOptions.sources.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* Fault Table + Detail & Cross-Module Navigation Panel */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
              <section className="rounded-lg border border-slate-800 bg-[#11151E] xl:col-span-8">
                <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
                  <h2 className="text-sm font-semibold text-slate-100">
                    Modeled Fault Records ({filteredFaults.length} of {run.faults.length})
                  </h2>
                  <span className="font-mono text-[11px] text-slate-400">
                    {run.isEducationalSimulation ? 'Educational Model' : 'EDA Tool Output'}
                  </span>
                </div>
                <div className="max-h-[420px] overflow-auto">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="sticky top-0 border-b border-slate-800 bg-[#0E121B] text-[11px] text-slate-400">
                      <tr>
                        <th className="px-3 py-2">Fault ID</th>
                        <th className="px-3 py-2">Module / Block</th>
                        <th className="px-3 py-2">Signal</th>
                        <th className="px-3 py-2">Fault</th>
                        <th className="px-3 py-2">Status</th>
                        <th className="px-3 py-2">Pattern</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {filteredFaults.map((f) => (
                        <tr
                          key={f.faultId}
                          onClick={() => setSelectedFaultId(f.faultId)}
                          className={`cursor-pointer transition-colors ${
                            selectedFault?.faultId === f.faultId
                              ? 'bg-blue-600/20 text-blue-100'
                              : 'text-slate-300 hover:bg-slate-800/40'
                          }`}
                        >
                          <td className="px-3 py-1.5 text-slate-400">{f.faultId}</td>
                          <td className="px-3 py-1.5">
                            {f.moduleName} / {f.logicBlock}
                          </td>
                          <td className="px-3 py-1.5 font-semibold text-cyan-300">{f.signal}</td>
                          <td className="px-3 py-1.5 uppercase">{f.faultType}</td>
                          <td className={`px-3 py-1.5 font-semibold uppercase ${STATUS_STYLE[f.status]}`}>
                            {f.status.replace('_', ' ')}
                          </td>
                          <td className="px-3 py-1.5 text-slate-400">{f.detectingPatternId ?? '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <aside className="space-y-4 rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-4">
                <h2 className="border-b border-slate-800 pb-2.5 text-sm font-semibold text-slate-100">
                  Fault Record Inspector &amp; Studio Navigation
                </h2>
                {selectedFault ? (
                  <div className="space-y-3 font-mono text-xs">
                    <div className="rounded border border-slate-800 bg-[#0B0E14] p-3 space-y-1">
                      <div className="text-slate-400">
                        ID: <strong className="text-slate-100">{selectedFault.faultId}</strong> · Type:{' '}
                        <strong className="text-cyan-300">{selectedFault.faultType.toUpperCase()}</strong>
                      </div>
                      <div className="text-slate-400">
                        Signal: <strong className="text-slate-100">{selectedFault.signal}</strong>
                      </div>
                      <div className="text-slate-400">
                        Module / Block: {selectedFault.moduleName} · {selectedFault.logicBlock}
                      </div>
                      <div className="text-slate-400">
                        Status:{' '}
                        <strong className={`uppercase ${STATUS_STYLE[selectedFault.status]}`}>
                          {selectedFault.status.replace('_', ' ')}
                        </strong>
                      </div>
                      <div className="text-slate-400">
                        Detecting Pattern: {selectedFault.detectingPatternId ?? 'None'} · Source:{' '}
                        {selectedFault.testSource}
                      </div>
                      {selectedFault.reason && (
                        <div className="pt-1 text-amber-200">Note: {selectedFault.reason}</div>
                      )}
                    </div>

                    <div className="space-y-2 border-t border-slate-800 pt-3 font-sans">
                      <div className="text-xs font-semibold text-slate-200">
                        Cross-Module Navigation
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {selectedFault.rtlLineRef !== null
                          ? `Verified RTL source mapping: ${selectedFault.moduleName}.v line ${selectedFault.rtlLineRef}.`
                          : 'No verified line-level RTL mapping present for this fault record (VLSI Studio does not fabricate line numbers).'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onNavigate('/hdl-studio')}
                          className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                        >
                          <Code2 className="h-3.5 w-3.5 text-cyan-400" />
                          <span>HDL Studio</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('/rtl-visualization')}
                          className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                        >
                          <GitBranch className="h-3.5 w-3.5 text-cyan-400" />
                          <span>RTL Viewer</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('/simulation/waveform')}
                          className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                        >
                          <Waves className="h-3.5 w-3.5 text-cyan-400" />
                          <span>Waveform Viewer</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('/debug/synchronized-view')}
                          className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                        >
                          <span>Synchronized Debug →</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    Select any fault record in the table to inspect details.
                  </p>
                )}
              </aside>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
