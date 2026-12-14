import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Save,
  XCircle,
} from 'lucide-react';
import { BistSubnavHeader } from '../components/bist/BistSubnavHeader.tsx';
import type {
  BistRunRecord,
  DataBackgroundMode,
  MarchAlgorithmId,
  MemoryFaultKind,
} from '../types/bist.ts';
import {
  EDUCATIONAL_MEMORY_DISCLAIMER,
  MARCH_ALGORITHMS,
  formatBin,
  formatHex,
  runMemoryMarchTest,
} from '../utils/bistEngine.ts';

interface MemoryTestLabPageProps {
  onNavigate: (path: string) => void;
  onRecordBistRun: (run: BistRunRecord) => void;
}

export function MemoryTestLabPage({ onNavigate, onRecordBistRun }: MemoryTestLabPageProps) {
  const [depth, setDepth] = useState<number>(8);
  const [wordWidth, setWordWidth] = useState<number>(8);
  const [initialFillHex, setInitialFillHex] = useState<string>('00');
  const [algorithmId, setAlgorithmId] = useState<MarchAlgorithmId>('march-c-minus');
  const [dataBackground, setDataBackground] = useState<DataBackgroundMode>('solid_0_1');
  const [faultKind, setFaultKind] = useState<MemoryFaultKind>('saf0');
  const [targetAddress, setTargetAddress] = useState<number>(3);
  const [bitIndex, setBitIndex] = useState<number>(1);
  const [aggressorAddress, setAggressorAddress] = useState<number>(1);
  const [stopOnFirstFailure, setStopOnFirstFailure] = useState<boolean>(false);
  const [stepCursor, setStepCursor] = useState<number>(0);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const mask = (1 << wordWidth) - 1;
  const parsedInit = Number.parseInt(initialFillHex.replace(/^0x/i, ''), 16);
  const initialFill = Number.isFinite(parsedInit) ? parsedInit & mask : 0;

  const safeTargetAddr = Math.min(Math.max(0, targetAddress), depth - 1);
  const safeBitIdx = Math.min(Math.max(0, bitIndex), wordWidth - 1);
  const safeAggAddr =
    aggressorAddress === safeTargetAddr
      ? (safeTargetAddr + 1) % depth
      : Math.min(Math.max(0, aggressorAddress), depth - 1);

  const goldenRun = useMemo(
    () =>
      runMemoryMarchTest({
        depth,
        wordWidth,
        algorithmId,
        dataBackground,
        initialFill,
        faultInjection: { kind: 'none', targetAddress: 0, bitIndex: 0 },
        stopOnFirstFailure: false,
      }),
    [depth, wordWidth, algorithmId, dataBackground, initialFill],
  );

  const faultyRun = useMemo(
    () =>
      runMemoryMarchTest({
        depth,
        wordWidth,
        algorithmId,
        dataBackground,
        initialFill,
        faultInjection: {
          kind: faultKind,
          targetAddress: safeTargetAddr,
          bitIndex: safeBitIdx,
          aggressorAddress: safeAggAddr,
        },
        stopOnFirstFailure,
      }),
    [
      depth,
      wordWidth,
      algorithmId,
      dataBackground,
      initialFill,
      faultKind,
      safeTargetAddr,
      safeBitIdx,
      safeAggAddr,
      stopOnFirstFailure,
    ],
  );

  const maxStep = Math.max(0, faultyRun.operations.length - 1);
  const clampedStep = Math.min(stepCursor, maxStep);
  const goldOp = goldenRun.operations[Math.min(clampedStep, Math.max(0, goldenRun.operations.length - 1))] ?? null;
  const faultOp = faultyRun.operations[clampedStep] ?? null;

  const handleRecordRun = () => {
    if (!faultyRun.valid) return;
    const record: BistRunRecord = {
      bistRunId: `memlab-${Date.now().toString(36)}`,
      projectId: null,
      designId: `edu-memlab-${depth}x${wordWidth}`,
      designTitle: `Educational Memory Lab ${depth}×${wordWidth} (${faultKind})`,
      sourceRtlRunId: 'edu-memory-lab',
      bistType: 'memory_algorithm',
      executionMode: 'educational_simulation',
      toolName: 'VLSI Studio Interactive Memory Testing Lab',
      toolVersion: 'stage-6.15',
      configuration: {
        depth,
        wordWidth,
        algorithmId,
        dataBackground,
        initialFill,
        faultKind,
        targetAddress: safeTargetAddr,
        bitIndex: safeBitIdx,
        aggressorAddress: faultKind === 'cf_inv' ? safeAggAddr : null,
        stopOnFirstFailure,
      },
      cyclesExecuted: faultyRun.totalOperations,
      completionStatus: 'completed',
      passed: faultyRun.passed,
      expectedSignature: null,
      actualSignature: null,
      detectedFailureCount: faultyRun.failures.length,
      failureAddresses: faultyRun.failureAddresses,
      preBistSynthesisInvalidated: true,
      artifactRefs: [],
      notes: faultyRun.passed
        ? `Memory Lab (${faultyRun.algorithm?.name}): 0 failures detected across ${faultyRun.totalOperations} ops.`
        : `Memory Lab (${faultyRun.algorithm?.name}): detected ${faultyRun.failures.length} failure(s) for ${faultKind} at addr ${faultyRun.failureAddresses.join(', ')}.`,
      createdAt: new Date().toISOString(),
    };
    onRecordBistRun(record);
    setSavedNotice(`Logged Memory Lab run ${record.bistRunId} to BIST Results.`);
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <BistSubnavHeader
        currentPath="/dft/memory-test-lab"
        onNavigate={onNavigate}
        title="Interactive Memory Testing & Fault Injection Lab"
        subtitle="Compare a fault-free reference memory array side-by-side against educational stuck-at, transition, and coupling fault injection."
        mode="educational_simulation"
        rightSlot={
          <button
            type="button"
            onClick={handleRecordRun}
            className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Record Lab Run</span>
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        <div className="flex items-start gap-2.5 rounded border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div>
            <strong>Educational Fault-Injection Boundary:</strong> {EDUCATIONAL_MEMORY_DISCLAIMER} Fault injection applies strictly inside this teaching simulator and never alters real RTL or hardware netlists.
          </div>
        </div>

        {savedNotice && (
          <div className="flex items-center justify-between rounded border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-200">
            <span>{savedNotice}</span>
            <button
              type="button"
              onClick={() => onNavigate('/dft/bist-results')}
              className="cursor-pointer font-semibold underline"
            >
              Open BIST Results →
            </button>
          </div>
        )}

        {/* Configuration Bar */}
        <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Depth (4..32)</label>
              <select
                value={depth}
                onChange={(e) => {
                  setDepth(Number(e.target.value));
                  setStepCursor(0);
                }}
                className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
              >
                {[4, 8, 16, 32].map((d) => (
                  <option key={d} value={d}>
                    {d} words
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Width (1..16)</label>
              <select
                value={wordWidth}
                onChange={(e) => {
                  setWordWidth(Number(e.target.value));
                  setStepCursor(0);
                }}
                className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
              >
                {[4, 8, 12, 16].map((w) => (
                  <option key={w} value={w}>
                    {w}-bit
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Init Fill (Hex)</label>
              <input
                type="text"
                value={initialFillHex}
                onChange={(e) => setInitialFillHex(e.target.value.slice(0, 6))}
                className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Algorithm</label>
              <select
                value={algorithmId}
                onChange={(e) => {
                  setAlgorithmId(e.target.value as MarchAlgorithmId);
                  setStepCursor(0);
                }}
                className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
              >
                {MARCH_ALGORITHMS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Pattern</label>
              <select
                value={dataBackground}
                onChange={(e) => {
                  setDataBackground(e.target.value as DataBackgroundMode);
                  setStepCursor(0);
                }}
                className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
              >
                <option value="solid_0_1">Solid 0/1</option>
                <option value="checkerboard_5_a">Checkerboard</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Fault Model</label>
              <select
                value={faultKind}
                onChange={(e) => {
                  setFaultKind(e.target.value as MemoryFaultKind);
                  setStepCursor(0);
                }}
                className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
              >
                <option value="none">Fault-Free</option>
                <option value="saf0">Stuck-At-0</option>
                <option value="saf1">Stuck-At-1</option>
                <option value="tf_up">Transition 0→1</option>
                <option value="tf_down">Transition 1→0</option>
                <option value="cf_inv">Coupling (CFin)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Victim Addr / Bit</label>
              <div className="flex gap-1">
                <input
                  type="number"
                  min={0}
                  max={depth - 1}
                  value={safeTargetAddr}
                  onChange={(e) => setTargetAddress(Number(e.target.value) || 0)}
                  aria-label="Victim Address"
                  className="w-1/2 rounded border border-slate-700 bg-[#0B0E14] px-1.5 py-1.5 font-mono text-xs text-slate-100 tabular-nums"
                />
                <input
                  type="number"
                  min={0}
                  max={wordWidth - 1}
                  value={safeBitIdx}
                  onChange={(e) => setBitIndex(Number(e.target.value) || 0)}
                  aria-label="Fault Bit Index"
                  className="w-1/2 rounded border border-slate-700 bg-[#0B0E14] px-1.5 py-1.5 font-mono text-xs text-slate-100 tabular-nums"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Execution Mode</label>
              <select
                value={stopOnFirstFailure ? 'stop' : 'full'}
                onChange={(e) => {
                  setStopOnFirstFailure(e.target.value === 'stop');
                  setStepCursor(0);
                }}
                className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
              >
                <option value="full">Full March Scan</option>
                <option value="stop">Stop on 1st Fail</option>
              </select>
            </div>
          </div>

          {faultKind === 'cf_inv' && (
            <div className="mt-3 flex items-center gap-3 border-t border-slate-800 pt-3 text-xs">
              <span className="text-slate-400">Coupling Aggressor Address (must differ from victim {safeTargetAddr}):</span>
              <input
                type="number"
                min={0}
                max={depth - 1}
                value={safeAggAddr}
                onChange={(e) => setAggressorAddress(Number(e.target.value) || 0)}
                className="w-20 rounded border border-slate-700 bg-[#0B0E14] px-2 py-1 font-mono text-xs text-slate-100 tabular-nums"
              />
            </div>
          )}

          {/* Step Scrubber */}
          <div className="mt-4 border-t border-slate-800 pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span className="text-slate-300">
                Timeline Step <strong className="text-cyan-300">#{faultOp?.stepIndex ?? 0}</strong> / {faultyRun.totalOperations} · Element {faultOp?.elementNotation ?? '—'} · Addr {faultOp?.address ?? 0} ({faultOp?.op === 'W' ? 'WRITE' : 'READ'})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStepCursor(0)}
                  className="cursor-pointer rounded border border-slate-700 bg-[#171C28] px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-800"
                >
                  Start
                </button>
                <button
                  type="button"
                  onClick={() => setStepCursor((s) => Math.max(0, s - 1))}
                  className="cursor-pointer rounded border border-slate-700 bg-[#171C28] px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-800"
                >
                  −1
                </button>
                <button
                  type="button"
                  onClick={() => setStepCursor((s) => Math.min(maxStep, s + 1))}
                  className="cursor-pointer rounded border border-cyan-500/40 bg-cyan-500/10 px-2 py-1 text-[11px] text-cyan-200 hover:bg-cyan-500/20"
                >
                  +1
                </button>
                <button
                  type="button"
                  onClick={() => setStepCursor(maxStep)}
                  className="cursor-pointer rounded bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-500"
                >
                  End
                </button>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={maxStep}
              value={clampedStep}
              onChange={(e) => setStepCursor(Number(e.target.value))}
              className="mt-2 w-full accent-cyan-400"
            />
          </div>
        </section>

        {/* Side-by-Side Comparison: Fault-Free Reference vs Fault-Injected Array */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Fault-Free Reference */}
          <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Fault-Free Reference Memory
                </h2>
                <p className="font-mono text-[11px] text-slate-400">
                  Expected comparator outcome: PASS ({goldenRun.totalOperations} ops)
                </p>
              </div>
              <span className="flex items-center gap-1 font-mono text-xs font-bold text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                PASS
              </span>
            </div>

            <div className="mt-3 max-h-72 overflow-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead className="sticky top-0 border-b border-slate-800 bg-[#0E121B] text-[11px] text-slate-400">
                  <tr>
                    <th className="px-2.5 py-1.5">Addr</th>
                    <th className="px-2.5 py-1.5">Stored Hex</th>
                    <th className="px-2.5 py-1.5">Binary</th>
                    <th className="px-2.5 py-1.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {(goldOp?.memoryAfter ?? goldenRun.initialMemory).map((val, addr) => (
                    <tr
                      key={addr}
                      className={
                        goldOp?.address === addr ? 'bg-cyan-500/10 text-white' : 'text-slate-300'
                      }
                    >
                      <td className="px-2.5 py-1.5 tabular-nums text-slate-400">
                        {addr} (0x{addr.toString(16).toUpperCase()})
                      </td>
                      <td className="px-2.5 py-1.5 font-semibold tabular-nums">
                        {formatHex(val, wordWidth)}
                      </td>
                      <td className="px-2.5 py-1.5 tabular-nums text-slate-400">
                        {formatBin(val, wordWidth)}
                      </td>
                      <td className="px-2.5 py-1.5 text-emerald-400">
                        {goldOp?.address === addr ? goldOp.op : 'OK'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Educational Fault-Injected Memory */}
          <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Test Memory ({faultKind === 'none' ? 'Fault-Free' : `Injected: ${faultKind}`})
                </h2>
                <p className="font-mono text-[11px] text-slate-400">
                  Ops executed: {faultyRun.totalOperations} · Failure Addresses:{' '}
                  {faultyRun.failureAddresses.length > 0
                    ? faultyRun.failureAddresses.join(', ')
                    : 'None'}
                </p>
              </div>
              <span
                className={`flex items-center gap-1 font-mono text-xs font-bold ${
                  faultyRun.passed ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {faultyRun.passed ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                {faultyRun.passed ? 'PASS' : `FAIL (${faultyRun.failures.length})`}
              </span>
            </div>

            <div className="mt-3 max-h-72 overflow-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead className="sticky top-0 border-b border-slate-800 bg-[#0E121B] text-[11px] text-slate-400">
                  <tr>
                    <th className="px-2.5 py-1.5">Addr</th>
                    <th className="px-2.5 py-1.5">Stored Hex</th>
                    <th className="px-2.5 py-1.5">Binary</th>
                    <th className="px-2.5 py-1.5">Diff vs Gold</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {(faultOp?.memoryAfter ?? faultyRun.initialMemory).map((val, addr) => {
                    const goldVal = (goldOp?.memoryAfter ?? goldenRun.initialMemory)[addr] ?? 0;
                    const differs = val !== goldVal;
                    return (
                      <tr
                        key={addr}
                        className={
                          differs
                            ? 'bg-rose-500/15 text-rose-100'
                            : faultOp?.address === addr
                              ? 'bg-cyan-500/10 text-white'
                              : 'text-slate-300'
                        }
                      >
                        <td className="px-2.5 py-1.5 tabular-nums text-slate-400">
                          {addr} (0x{addr.toString(16).toUpperCase()})
                        </td>
                        <td className="px-2.5 py-1.5 font-semibold tabular-nums">
                          {formatHex(val, wordWidth)}
                        </td>
                        <td className="px-2.5 py-1.5 tabular-nums text-slate-400">
                          {formatBin(val, wordWidth)}
                        </td>
                        <td className="px-2.5 py-1.5">
                          {differs ? (
                            <span className="font-bold text-rose-300">
                              XOR {formatHex(val ^ goldVal, wordWidth)}
                            </span>
                          ) : (
                            <span className="text-emerald-400">MATCH</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Detected Failures Log */}
        <section className="rounded-lg border border-slate-800 bg-[#11151E]">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
            <h2 className="text-sm font-semibold text-slate-100">
              Comparator Failure Address Register (FAR) &amp; Mismatch Log
            </h2>
            <span className="font-mono text-xs text-slate-400">
              {faultyRun.failures.length} mismatch event(s)
            </span>
          </div>
          {faultyRun.failures.length === 0 ? (
            <div className="px-4 py-5 text-xs text-slate-400">
              No read comparator mismatches detected under the selected algorithm and fault configuration.
            </div>
          ) : (
            <div className="max-h-56 overflow-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead className="sticky top-0 border-b border-slate-800 bg-[#0E121B] text-[11px] text-slate-400">
                  <tr>
                    <th className="px-3 py-2">Step</th>
                    <th className="px-3 py-2">March Element</th>
                    <th className="px-3 py-2">Failing Addr</th>
                    <th className="px-3 py-2">Expected</th>
                    <th className="px-3 py-2">Actual Read</th>
                    <th className="px-3 py-2">Differing Bit Mask</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {faultyRun.failures.map((f) => (
                    <tr
                      key={`${f.stepIndex}-${f.address}`}
                      onClick={() => setStepCursor(Math.max(0, f.stepIndex - 1))}
                      className="cursor-pointer text-rose-200 hover:bg-rose-500/10"
                    >
                      <td className="px-3 py-1.5 tabular-nums">#{f.stepIndex}</td>
                      <td className="px-3 py-1.5 text-cyan-300">{f.elementNotation}</td>
                      <td className="px-3 py-1.5 font-bold tabular-nums">
                        {f.address} (0x{f.address.toString(16).toUpperCase()})
                      </td>
                      <td className="px-3 py-1.5 tabular-nums">{f.expectedHex}</td>
                      <td className="px-3 py-1.5 tabular-nums text-rose-300">{f.actualHex}</td>
                      <td className="px-3 py-1.5 tabular-nums text-amber-300">
                        {f.differingBitsHex}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
