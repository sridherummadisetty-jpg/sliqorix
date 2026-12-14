import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Download,
  Play,
  Upload,
  XCircle,
} from 'lucide-react';
import { FaultAnalysisSubnavHeader } from '../components/faultAnalysis/FaultAnalysisSubnavHeader.tsx';
import { EDUCATIONAL_CIRCUITS } from '../data/faultModelsCatalog.ts';
import type {
  EducationalCircuitId,
  FaultAnalysisCapabilitiesResponse,
  FaultModelCategory,
  FaultSimulationRunRecord,
} from '../types/faultAnalysis.ts';

interface FaultSimulatorPageProps {
  onNavigate: (path: string) => void;
  onRecordFaultRun: (run: FaultSimulationRunRecord) => void;
  activeFaultRun: FaultSimulationRunRecord | null;
}

export function FaultSimulatorPage({
  onNavigate,
  onRecordFaultRun,
  activeFaultRun,
}: FaultSimulatorPageProps) {
  const [engineTab, setEngineTab] = useState<'educational' | 'eda'>('educational');
  const [circuitId, setCircuitId] = useState<EducationalCircuitId | 'edu_memory_8x8'>('full_adder');
  const [faultCategory, setFaultCategory] = useState<FaultModelCategory>('stuck-at');
  const [maxVectors, setMaxVectors] = useState<number>(8);
  const [abortLimit, setAbortLimit] = useState<string>('');
  const [running, setRunning] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [latestRun, setLatestRun] = useState<FaultSimulationRunRecord | null>(activeFaultRun);

  // Real EDA tab state
  const [capabilities, setCapabilities] = useState<FaultAnalysisCapabilitiesResponse | null>(null);
  const [edaTopModule, setEdaTopModule] = useState<string>('design_top');
  const [edaFaultModel, setEdaFaultModel] = useState<FaultModelCategory>('stuck-at');
  const [edaNetlist, setEdaNetlist] = useState<string>(
    'module design_top (input wire a, input wire b, output wire y);\n  assign y = a & b;\nendmodule\n',
  );
  const [importedReport, setImportedReport] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/fault-analysis/capabilities')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: FaultAnalysisCapabilitiesResponse | null) => {
        if (!cancelled && data) setCapabilities(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRunEducational = async () => {
    setRunning(true);
    setErrorMsg(null);
    try {
      const abortVal = abortLimit.trim() === '' ? null : Number.parseInt(abortLimit, 10);
      const res = await fetch('/api/fault-analysis/simulate/educational', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          circuitId,
          faultCategory,
          maxVectors,
          abortAfterFaults: Number.isFinite(abortVal ?? NaN) ? abortVal : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? 'Educational fault simulation failed.');
      } else if (data.run) {
        setLatestRun(data.run);
        onRecordFaultRun(data.run);
      }
    } catch {
      setErrorMsg('Network error invoking educational fault simulation engine.');
    } finally {
      setRunning(false);
    }
  };

  const handleRunEdaJob = async () => {
    setRunning(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/fault-analysis/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topModule: edaTopModule,
          designTitle: `${edaTopModule} (EDA Job)`,
          faultModel: edaFaultModel,
          netlistVerilog: edaNetlist,
          importedReportText: importedReport,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? 'EDA fault simulation job submission failed.');
      } else if (data.run) {
        setLatestRun(data.run);
        onRecordFaultRun(data.run);
      }
    } catch {
      setErrorMsg('Network error submitting EDA fault simulation job.');
    } finally {
      setRunning(false);
    }
  };

  const handleExportRunJson = () => {
    if (!latestRun) return;
    const blob = new Blob([JSON.stringify(latestRun, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${latestRun.runId}-fault-sim.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <FaultAnalysisSubnavHeader
        currentPath="/dft/fault-simulator"
        onNavigate={onNavigate}
        title="Modular Fault Simulation Engine"
        subtitle="Execute fault-free vs faulted model comparisons, track 6-way fault statuses (Detected, Undetected, Untestable, Aborted, Not Simulated, Unsupported), and run real EDA jobs or report imports."
        mode={engineTab === 'educational' ? 'educational_simulation' : 'eda_tool_backed'}
        rightSlot={
          <button
            type="button"
            disabled={!latestRun}
            onClick={handleExportRunJson}
            className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-[#171C28] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" />
            <span>Export Results JSON</span>
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg border border-slate-800 bg-[#11151E] p-1">
            <button
              type="button"
              onClick={() => setEngineTab('educational')}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                engineTab === 'educational'
                  ? 'bg-cyan-500/20 text-cyan-200'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Educational Fault Simulator
            </button>
            <button
              type="button"
              onClick={() => setEngineTab('eda')}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                engineTab === 'eda'
                  ? 'bg-amber-500/20 text-amber-200'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Real EDA Fault Simulation / Report Import
            </button>
          </div>
          <div className="font-mono text-xs text-slate-400">
            Host EDA Fault Sim:{' '}
            <strong className={capabilities?.edaFaultSimAvailable ? 'text-emerald-400' : 'text-amber-300'}>
              {capabilities?.edaFaultSimAvailable ? 'AVAILABLE' : 'NOT INSTALLED ON HOST'}
            </strong>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-200">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Left: Configuration Form */}
          <section className="space-y-4 rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-5">
            {engineTab === 'educational' ? (
              <>
                <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
                  <Cpu className="h-4 w-4 text-cyan-400" />
                  <h2 className="text-sm font-semibold text-slate-100">
                    Educational Fault Simulation Configuration
                  </h2>
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-400">Design Under Test</label>
                  <select
                    value={circuitId}
                    onChange={(e) => {
                      const val = e.target.value as EducationalCircuitId | 'edu_memory_8x8';
                      setCircuitId(val);
                      if (val === 'edu_memory_8x8') setFaultCategory('memory');
                      else if (faultCategory === 'memory') setFaultCategory('stuck-at');
                    }}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                  >
                    {EDUCATIONAL_CIRCUITS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.signals.length} signals)
                      </option>
                    ))}
                    <option value="edu_memory_8x8">Educational 8×8 Memory Array (MBIST)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-400">Fault Model Category</label>
                  <select
                    value={faultCategory}
                    onChange={(e) => {
                      const next = e.target.value as FaultModelCategory;
                      setFaultCategory(next);
                      if (next === 'memory') setCircuitId('edu_memory_8x8');
                      else if (circuitId === 'edu_memory_8x8') setCircuitId('full_adder');
                    }}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                  >
                    <option value="stuck-at">Stuck-At (SA0 / SA1)</option>
                    <option value="transition">Transition (STR / STF Educational)</option>
                    <option value="bridging">Bridging (Wired-AND / Wired-OR Educational)</option>
                    <option value="open">Open Interconnect (Retains Previous State)</option>
                    <option value="memory">Memory Fault Suite (SAF, TF, AF, CFin, R/W)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      Applied Vector Count
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={16}
                      value={maxVectors}
                      onChange={(e) =>
                        setMaxVectors(Math.max(1, Math.min(16, Number(e.target.value) || 1)))
                      }
                      className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">
                      Optional Abort Limit (Faults)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={64}
                      placeholder="None (run all)"
                      value={abortLimit}
                      onChange={(e) => setAbortLimit(e.target.value)}
                      className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100 tabular-nums"
                    />
                  </div>
                </div>

                <p className="text-[11px] text-slate-400">
                  Setting an Abort Limit demonstrates how unsimulated/aborted faults are classified strictly as <strong>ABORTED</strong>—never misclassified as <strong>UNDETECTED</strong>.
                </p>

                <button
                  type="button"
                  disabled={running}
                  onClick={() => void handleRunEducational()}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{running ? 'Running Simulation...' : 'Run Educational Fault Simulation'}</span>
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
                  <Upload className="h-4 w-4 text-amber-400" />
                  <h2 className="text-sm font-semibold text-slate-100">
                    Real EDA Fault Simulation Job / Report Import
                  </h2>
                </div>

                <div className="rounded border border-amber-500/35 bg-amber-500/5 p-3 text-xs text-amber-100">
                  <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Honest Tool Availability Policy</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed">
                    When Fault / HOPE / Atalanta binaries are absent on the worker host, direct EDA execution fails closed with status <strong>UNAVAILABLE</strong> and marks candidate faults <strong>NOT_SIMULATED</strong> (never UNDETECTED). You may paste a genuine external Fault/Atalanta/HOPE JSON or text report below to import real results.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">Top Module</label>
                    <input
                      type="text"
                      value={edaTopModule}
                      onChange={(e) => setEdaTopModule(e.target.value)}
                      className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">Fault Model</label>
                    <select
                      value={edaFaultModel}
                      onChange={(e) => setEdaFaultModel(e.target.value as FaultModelCategory)}
                      className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                    >
                      <option value="stuck-at">Stuck-At</option>
                      <option value="transition">Transition</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    Gate-Level Netlist (for Host Sandbox Probe)
                  </label>
                  <textarea
                    rows={3}
                    value={edaNetlist}
                    onChange={(e) => setEdaNetlist(e.target.value)}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] p-2 font-mono text-[11px] text-slate-200"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-400">
                    Optional: Paste Genuine External Fault Simulator Report (JSON / Text)
                  </label>
                  <textarea
                    rows={4}
                    placeholder='e.g. {"total_faults": 120, "detected_faults": 114, "undetected_faults": 4, "untestable_faults": 2, "aborted_faults": 0}'
                    value={importedReport}
                    onChange={(e) => setImportedReport(e.target.value)}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] p-2 font-mono text-[11px] text-slate-200"
                  />
                </div>

                <button
                  type="button"
                  disabled={running}
                  onClick={() => void handleRunEdaJob()}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-500 disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>
                    {importedReport.trim()
                      ? 'Parse & Import Real EDA Report'
                      : 'Submit Sandboxed EDA Fault Job'}
                  </span>
                </button>
              </>
            )}
          </section>

          {/* Right: 6-Way Fault Classification, Logs & Results */}
          <section className="space-y-4 rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Fault Simulation Output &amp; 6-Way Classification
                </h2>
                <p className="font-mono text-[11px] text-slate-400">
                  {latestRun
                    ? `Run ${latestRun.runId} · ${latestRun.toolName} · Status: ${latestRun.status.toUpperCase()}`
                    : 'Run a simulation on the left to inspect fault classification and logs.'}
                </p>
              </div>
              {latestRun && (
                <button
                  type="button"
                  onClick={() => onNavigate('/dft/fault-coverage-viewer')}
                  className="cursor-pointer rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap"
                >
                  Open Coverage Charts →
                </button>
              )}
            </div>

            {latestRun ? (
              <>
                <div className="grid grid-cols-2 gap-2.5 font-mono text-xs sm:grid-cols-3 lg:grid-cols-6">
                  {[
                    { label: 'Detected', val: latestRun.coverage.detectedFaults, cls: 'text-emerald-400' },
                    { label: 'Undetected', val: latestRun.coverage.undetectedFaults, cls: 'text-rose-400' },
                    {
                      label: 'Untestable',
                      val: latestRun.coverage.untestableFaults ?? 'N/A',
                      cls: 'text-slate-300',
                    },
                    { label: 'Aborted', val: latestRun.coverage.abortedFaults, cls: 'text-amber-300' },
                    {
                      label: 'Not Simulated',
                      val: latestRun.coverage.notSimulatedFaults,
                      cls: 'text-slate-400',
                    },
                    {
                      label: 'Unsupported',
                      val: latestRun.coverage.unsupportedFaults,
                      cls: 'text-orange-300',
                    },
                  ].map((s) => (
                    <div key={s.label} className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                      <div className="text-[10px] text-slate-500">{s.label}</div>
                      <div className={`mt-1 text-base font-bold tabular-nums ${s.cls}`}>
                        {s.val}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Coverage Equations */}
                <div className="grid grid-cols-1 gap-3 font-mono text-xs sm:grid-cols-2">
                  <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                    <div className="text-[10px] text-slate-500">Fault Coverage</div>
                    <div className="mt-1 flex items-center gap-1.5 text-lg font-bold text-cyan-300 tabular-nums">
                      {latestRun.coverage.faultCoveragePercent !== null ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                          {latestRun.coverage.faultCoveragePercent.toFixed(2)}%
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-amber-400" />
                          N/A (0 simulated)
                        </>
                      )}
                    </div>
                    <div className="mt-1 text-[10px] text-slate-400">
                      {latestRun.coverage.faultCoverageFormula}
                    </div>
                  </div>
                  <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                    <div className="text-[10px] text-slate-500">Test Coverage</div>
                    <div className="mt-1 text-lg font-bold text-emerald-300 tabular-nums">
                      {latestRun.coverage.testCoveragePercent !== null
                        ? `${latestRun.coverage.testCoveragePercent.toFixed(2)}%`
                        : 'N/A'}
                    </div>
                    <div className="mt-1 text-[10px] text-slate-400">
                      {latestRun.coverage.testCoverageFormula ?? 'Untestable count not reported'}
                    </div>
                  </div>
                </div>

                {/* Execution Logs */}
                <div>
                  <div className="mb-1.5 text-xs font-semibold text-slate-300">Simulation Logs</div>
                  <pre className="max-h-36 overflow-auto rounded border border-slate-800 bg-[#0B0E14] p-3 font-mono text-[11px] text-slate-300">
                    {latestRun.logs.join('\n')}
                  </pre>
                </div>

                {/* Fault Status Table */}
                {latestRun.faults.length > 0 && (
                  <div className="max-h-60 overflow-auto rounded border border-slate-800">
                    <table className="w-full text-left font-mono text-xs">
                      <thead className="sticky top-0 border-b border-slate-800 bg-[#0E121B] text-[11px] text-slate-400">
                        <tr>
                          <th className="px-3 py-1.5">ID</th>
                          <th className="px-3 py-1.5">Signal</th>
                          <th className="px-3 py-1.5">Model</th>
                          <th className="px-3 py-1.5">Classification</th>
                          <th className="px-3 py-1.5">Pattern</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {latestRun.faults.map((f) => (
                          <tr key={f.faultId} className="text-slate-300">
                            <td className="px-3 py-1.5 text-slate-400">{f.faultId}</td>
                            <td className="px-3 py-1.5 text-cyan-300">{f.signal}</td>
                            <td className="px-3 py-1.5 uppercase">{f.faultType}</td>
                            <td className="px-3 py-1.5 font-semibold uppercase">
                              {f.status.replace('_', ' ')}
                            </td>
                            <td className="px-3 py-1.5 text-slate-400">
                              {f.detectingPatternId ?? '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            ) : (
              <div className="py-12 text-center text-xs text-slate-400">
                No fault simulation output yet. Configure and execute a run on the left.
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
