import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FlaskConical,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { FaultAnalysisSubnavHeader } from '../components/faultAnalysis/FaultAnalysisSubnavHeader.tsx';
import {
  EDUCATIONAL_CIRCUITS,
  getEducationalCircuit,
} from '../data/faultModelsCatalog.ts';
import type {
  EducationalCircuitId,
  FaultInjectionResult,
  SpecificFaultType,
} from '../types/faultAnalysis.ts';
import { runEducationalFaultInjection } from '../utils/faultSimulationEngine.ts';

interface FaultInjectionLabPageProps {
  onNavigate: (path: string) => void;
}

const FAULT_LABELS: Record<SpecificFaultType, string> = {
  sa0: 'Stuck-At-0 (SA0)',
  sa1: 'Stuck-At-1 (SA1)',
  str: 'Slow-to-Rise Transition (STR)',
  stf: 'Slow-to-Fall Transition (STF)',
  bridge_and: 'Wired-AND Bridging Fault',
  bridge_or: 'Wired-OR Bridging Fault',
  open_stuck_prev: 'Open Interconnect (Retains Prev)',
  mem_saf0: 'Memory SAF0',
  mem_saf1: 'Memory SAF1',
  mem_tf_up: 'Memory TF 0→1',
  mem_tf_down: 'Memory TF 1→0',
  mem_af: 'Memory Address Fault',
  mem_cf_inv: 'Memory Coupling Fault',
  mem_rw_fault: 'Memory R/W Fault',
};

export function FaultInjectionLabPage({ onNavigate }: FaultInjectionLabPageProps) {
  const [circuitId, setCircuitId] = useState<EducationalCircuitId>('full_adder');
  const [signalId, setSignalId] = useState<string>('N_P');
  const [faultType, setFaultType] = useState<SpecificFaultType>('sa0');
  const [history, setHistory] = useState<FaultInjectionResult[]>([]);

  const circuit = getEducationalCircuit(circuitId) ?? EDUCATIONAL_CIRCUITS[0];
  const validSignal =
    circuit.signals.find((s) => s.id === signalId) ?? circuit.signals[0];
  const validFaultType = validSignal.supportedFaults.includes(faultType)
    ? faultType
    : validSignal.supportedFaults[0];

  const activeResult = useMemo(
    () =>
      runEducationalFaultInjection({
        circuitId: circuit.id,
        signalId: validSignal.id,
        faultType: validFaultType,
      }),
    [circuit.id, validSignal.id, validFaultType],
  );

  const handleCircuitChange = (nextId: EducationalCircuitId) => {
    setCircuitId(nextId);
    const nextCircuit = getEducationalCircuit(nextId);
    if (nextCircuit && nextCircuit.signals.length > 0) {
      setSignalId(nextCircuit.signals[0].id);
      setFaultType(nextCircuit.signals[0].supportedFaults[0]);
    }
  };

  const handleRecordScenario = () => {
    setHistory((prev) => [activeResult, ...prev.slice(0, 14)]);
  };

  const formatOutputs = (rec: Record<string, number>) =>
    Object.entries(rec)
      .map(([k, v]) => `${k}=${v}`)
      .join(' ');

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <FaultAnalysisSubnavHeader
        currentPath="/dft/fault-injection-lab"
        onNavigate={onNavigate}
        title="Interactive Educational Fault Injection Learning Lab"
        subtitle="Select from 8 controlled digital circuits, inject a supported logical fault on any internal or I/O signal, and compare Reference, Fault-Free, and Faulted truth/state tables."
        mode="educational_simulation"
        rightSlot={
          <button
            type="button"
            onClick={handleRecordScenario}
            className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Log Scenario to History</span>
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        <div className="rounded border border-cyan-500/30 bg-cyan-500/5 px-4 py-2.5 text-xs text-cyan-100">
          <strong>Controlled Educational Teaching Model:</strong> Fault injection operates strictly on curated educational logic models inside the simulator to teach excitation and propagation. It never executes arbitrary user code or modifies physical hardware.
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Left: Scenario Controls + Circuit HDL Preview */}
          <div className="space-y-4 xl:col-span-4">
            <section className="space-y-3 rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-1.5">
                  <FlaskConical className="h-4 w-4 text-cyan-400" />
                  <h2 className="text-sm font-semibold text-slate-100">
                    Fault Scenario Configuration
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => handleCircuitChange('full_adder')}
                  className="flex cursor-pointer items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Educational Circuit (8 Supported)
                </label>
                <select
                  value={circuit.id}
                  onChange={(e) => handleCircuitChange(e.target.value as EducationalCircuitId)}
                  className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                >
                  {EDUCATIONAL_CIRCUITS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.category})
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-slate-400">{circuit.summary}</p>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Target Signal / Node</label>
                <select
                  value={validSignal.id}
                  onChange={(e) => setSignalId(e.target.value)}
                  className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                >
                  {circuit.signals.map((sig) => (
                    <option key={sig.id} value={sig.id}>
                      {sig.label} [{sig.direction}]
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Supported Fault Model</label>
                <select
                  value={validFaultType}
                  onChange={(e) => setFaultType(e.target.value as SpecificFaultType)}
                  className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                >
                  {validSignal.supportedFaults.map((ft) => (
                    <option key={ft} value={ft}>
                      {FAULT_LABELS[ft]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Outcome Summary Card */}
              <div
                className={`rounded border p-3 font-mono text-xs ${
                  activeResult.status === 'detected'
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold uppercase">
                  {activeResult.status === 'detected' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-400" />
                  )}
                  <span>Status: {activeResult.status}</span>
                </div>
                <p className="mt-1 font-sans text-xs">{activeResult.summary}</p>
              </div>
            </section>

            {/* Reference Verilog Preview */}
            <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-xs font-semibold text-slate-200">
                  Reference Behavioral RTL ({circuit.moduleName}.v)
                </h2>
                <span className="font-mono text-[10px] text-slate-400">
                  SCOAP CC0={validSignal.cc0} · CC1={validSignal.cc1} · CO={validSignal.co}
                </span>
              </div>
              <pre className="overflow-x-auto rounded border border-slate-800 bg-[#0B0E14] p-3 font-mono text-[11px] leading-relaxed text-slate-300">
                {circuit.defaultVerilog}
              </pre>
            </section>
          </div>

          {/* Right: Truth / State Comparison Table + History */}
          <div className="space-y-4 xl:col-span-8">
            <section className="rounded-lg border border-slate-800 bg-[#11151E]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">
                    {circuit.category === 'sequential'
                      ? 'Cycle-by-Cycle State & Output Comparison Table'
                      : 'Truth Table Comparison: Reference vs Fault-Free vs Faulted'}
                  </h2>
                  <p className="text-xs text-slate-400">
                    First mismatching vector marks the fault DETECTED; rows with identical outputs fail to excite or propagate the fault.
                  </p>
                </div>
                <span className="font-mono text-xs text-cyan-300">
                  {activeResult.rows.filter((r) => r.mismatchDetected).length} /{' '}
                  {activeResult.rows.length} vectors detect fault
                </span>
              </div>

              <div className="max-h-[420px] overflow-auto">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="sticky top-0 border-b border-slate-800 bg-[#0E121B] text-[11px] text-slate-400">
                    <tr>
                      <th className="px-3 py-2">Pattern</th>
                      <th className="px-3 py-2">Input Vector</th>
                      <th className="px-3 py-2">Reference Model</th>
                      <th className="px-3 py-2">Fault-Free Model</th>
                      <th className="px-3 py-2">Faulted Model</th>
                      <th className="px-3 py-2">Detection</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {activeResult.rows.map((row) => (
                      <tr
                        key={row.patternId}
                        className={
                          row.mismatchDetected
                            ? 'bg-emerald-500/10 text-emerald-100'
                            : 'text-slate-300'
                        }
                      >
                        <td className="px-3 py-2 font-semibold text-cyan-300">{row.patternId}</td>
                        <td className="px-3 py-2 tabular-nums">{formatOutputs(row.inputs)}</td>
                        <td className="px-3 py-2 tabular-nums text-slate-400">
                          {formatOutputs(row.referenceOutputs)}
                        </td>
                        <td className="px-3 py-2 tabular-nums">
                          {formatOutputs(row.faultFreeOutputs)}
                        </td>
                        <td
                          className={`px-3 py-2 font-semibold tabular-nums ${
                            row.mismatchDetected ? 'text-rose-300' : 'text-slate-300'
                          }`}
                        >
                          {formatOutputs(row.faultedOutputs)}
                        </td>
                        <td className="px-3 py-2">
                          {row.mismatchDetected ? (
                            <span className="font-bold text-emerald-400">
                              DETECTED ({row.differingOutputs.join(', ')})
                            </span>
                          ) : (
                            <span className="text-slate-500">No mismatch</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Session Execution History */}
            <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <h2 className="text-sm font-semibold text-slate-100">
                  Logged Fault Injection History ({history.length})
                </h2>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHistory([])}
                    className="cursor-pointer text-xs text-slate-400 hover:text-slate-200"
                  >
                    Clear History
                  </button>
                )}
              </div>
              {history.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">
                  Press &ldquo;Log Scenario to History&rdquo; to record and compare multiple fault injection scenarios.
                </p>
              ) : (
                <div className="mt-3 max-h-48 space-y-1.5 overflow-auto font-mono text-xs">
                  {history.map((item, idx) => (
                    <div
                      key={`${item.timestamp}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-800 bg-[#0B0E14] px-3 py-2"
                    >
                      <span>
                        <strong className="text-slate-100">{item.circuitName}</strong> ·{' '}
                        <span className="text-cyan-300">{item.signalLabel}</span> ·{' '}
                        {item.scenario.faultType.toUpperCase()}
                      </span>
                      <span
                        className={
                          item.status === 'detected'
                            ? 'font-bold text-emerald-400'
                            : 'font-bold text-rose-400'
                        }
                      >
                        {item.status.toUpperCase()}
                        {item.detectingPatternId ? ` @ ${item.detectingPatternId}` : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
