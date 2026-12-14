import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FastForward,
  RotateCcw,
  StepForward,
  XCircle,
} from 'lucide-react';
import { BistSubnavHeader } from '../components/bist/BistSubnavHeader.tsx';
import type {
  DataBackgroundMode,
  MarchAlgorithmId,
  MemoryFaultKind,
} from '../types/bist.ts';
import {
  MARCH_ALGORITHMS,
  formatHex,
  runMemoryMarchTest,
} from '../utils/bistEngine.ts';

interface MemoryTestAlgorithmsPageProps {
  onNavigate: (path: string) => void;
}

export function MemoryTestAlgorithmsPage({ onNavigate }: MemoryTestAlgorithmsPageProps) {
  const [algorithmId, setAlgorithmId] = useState<MarchAlgorithmId>('march-c-minus');
  const [depth, setDepth] = useState<number>(4);
  const [wordWidth, setWordWidth] = useState<number>(8);
  const [dataBackground, setDataBackground] = useState<DataBackgroundMode>('solid_0_1');
  const [faultKind, setFaultKind] = useState<MemoryFaultKind>('none');
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);

  const selectedAlgo =
    MARCH_ALGORITHMS.find((a) => a.id === algorithmId) ?? MARCH_ALGORITHMS[0];

  const sim = useMemo(
    () =>
      runMemoryMarchTest({
        depth,
        wordWidth,
        algorithmId,
        dataBackground,
        initialFill: 0,
        faultInjection: {
          kind: faultKind,
          targetAddress: Math.min(2, depth - 1),
          bitIndex: 0,
          aggressorAddress: 0,
        },
        stopOnFirstFailure: false,
      }),
    [depth, wordWidth, algorithmId, dataBackground, faultKind],
  );

  const clampedIdx = Math.min(activeStepIdx, Math.max(0, sim.operations.length - 1));
  const currentOp = sim.operations[clampedIdx] ?? null;

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <BistSubnavHeader
        currentPath="/dft/memory-test-algorithms"
        onNavigate={onNavigate}
        title="Memory Test Algorithms (March C-, A, B, X, Y)"
        subtitle="Compare standard linear-time March algorithms, step through ascending and descending read/write elements, and review exact fault-class coverage limits."
        mode="educational_simulation"
        rightSlot={
          <button
            type="button"
            onClick={() => onNavigate('/dft/memory-test-lab')}
            className="cursor-pointer rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            Launch Side-by-Side Memory Lab →
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {/* Algorithm Selector Strip */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {MARCH_ALGORITHMS.map((algo) => {
            const active = algo.id === algorithmId;
            return (
              <button
                key={algo.id}
                type="button"
                onClick={() => {
                  setAlgorithmId(algo.id);
                  setActiveStepIdx(0);
                }}
                className={`cursor-pointer rounded-lg border p-3 text-left transition-colors ${
                  active
                    ? 'border-blue-500/60 bg-blue-600/15 text-slate-100'
                    : 'border-slate-800 bg-[#11151E] text-slate-300 hover:border-slate-700 hover:bg-[#151B27]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{algo.name}</span>
                  <span className="font-mono text-[11px] text-cyan-300">{algo.complexity}</span>
                </div>
                <div className="mt-1.5 truncate font-mono text-[11px] text-slate-400">
                  {algo.notation}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Algorithm Detail + Fault-Class Limits */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="space-y-4 rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-5">
            <div className="border-b border-slate-800 pb-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-100">{selectedAlgo.name}</h2>
                <span className="font-mono text-xs text-cyan-300">{selectedAlgo.complexity}</span>
              </div>
              <div className="mt-2 rounded border border-slate-800 bg-[#0B0E14] px-3 py-2 font-mono text-xs text-blue-200">
                {selectedAlgo.notation}
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-300">{selectedAlgo.purpose}</p>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                March Elements &amp; Traversal Order
              </h3>
              <div className="mt-2 space-y-2">
                {selectedAlgo.elements.map((el, idx) => {
                  const isCurrentElem = currentOp?.elementIndex === idx;
                  return (
                    <div
                      key={el.id}
                      className={`rounded border px-3 py-2 text-xs ${
                        isCurrentElem
                          ? 'border-cyan-400/60 bg-cyan-500/10 text-cyan-100'
                          : 'border-slate-800 bg-[#0B0E14] text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono">
                        <span className="font-semibold">
                          M{idx}: {el.notation}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {el.direction === 'down' ? 'Descending (N-1 → 0)' : 'Ascending (0 → N-1)'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">{el.purpose}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-slate-800 pt-3 sm:grid-cols-2">
              <div>
                <h3 className="text-xs font-semibold text-emerald-300">Targeted Fault Classes</h3>
                <ul className="mt-1.5 space-y-1 text-[11px] text-slate-300">
                  {selectedAlgo.detectedFaultClasses.map((fc) => (
                    <li key={fc}>• {fc}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded border border-amber-500/30 bg-amber-500/5 p-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>Coverage Limitations</span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-amber-100/90">
                  {selectedAlgo.limitations} No single March sequence guarantees universal detection of all physical memory defects.
                </p>
              </div>
            </div>
          </div>

          {/* Step-by-Step Execution Panel */}
          <div className="space-y-4 rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Step-by-Step March Execution Engine
                </h2>
                <p className="text-xs text-slate-400">
                  {sim.totalOperations} total operations ({sim.writeCount} writes · {sim.readCount} reads) on {depth}×{wordWidth}-bit educational array
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveStepIdx(0)}
                  className="flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  disabled={clampedIdx >= sim.operations.length - 1}
                  onClick={() =>
                    setActiveStepIdx((i) => Math.min(sim.operations.length - 1, i + 1))
                  }
                  className="flex cursor-pointer items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-40 whitespace-nowrap"
                >
                  <StepForward className="h-3.5 w-3.5" />
                  <span>Step +1</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStepIdx(Math.max(0, sim.operations.length - 1))}
                  className="flex cursor-pointer items-center gap-1 rounded bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
                >
                  <FastForward className="h-3.5 w-3.5" />
                  <span>Run All</span>
                </button>
              </div>
            </div>

            {/* Compact Controls Row */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-[11px] text-slate-400">Depth (N)</label>
                <select
                  value={depth}
                  onChange={(e) => {
                    setDepth(Number(e.target.value));
                    setActiveStepIdx(0);
                  }}
                  className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
                >
                  {[4, 8, 16].map((d) => (
                    <option key={d} value={d}>
                      {d} words
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-slate-400">Word Width</label>
                <select
                  value={wordWidth}
                  onChange={(e) => {
                    setWordWidth(Number(e.target.value));
                    setActiveStepIdx(0);
                  }}
                  className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
                >
                  {[4, 8].map((w) => (
                    <option key={w} value={w}>
                      {w}-bit
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-slate-400">Data Background</label>
                <select
                  value={dataBackground}
                  onChange={(e) => {
                    setDataBackground(e.target.value as DataBackgroundMode);
                    setActiveStepIdx(0);
                  }}
                  className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
                >
                  <option value="solid_0_1">Solid 0/1</option>
                  <option value="checkerboard_5_a">Checkerboard</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-slate-400">Educational Fault</label>
                <select
                  value={faultKind}
                  onChange={(e) => {
                    setFaultKind(e.target.value as MemoryFaultKind);
                    setActiveStepIdx(0);
                  }}
                  className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
                >
                  <option value="none">None (Fault-Free)</option>
                  <option value="saf0">SAF0 @ addr 2, b0</option>
                  <option value="saf1">SAF1 @ addr 2, b0</option>
                  <option value="tf_up">TF 0→1 @ addr 2, b0</option>
                  <option value="tf_down">TF 1→0 @ addr 2, b0</option>
                  <option value="cf_inv">CFin (0→2) b0</option>
                </select>
              </div>
            </div>

            {/* Active Operation Highlight */}
            <div className="grid grid-cols-2 gap-3 font-mono text-xs sm:grid-cols-4">
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                <div className="text-[10px] text-slate-500">Active Step / Element</div>
                <div className="mt-1 font-bold text-cyan-300 tabular-nums">
                  #{currentOp?.stepIndex ?? 0} · {currentOp?.elementNotation ?? '—'}
                </div>
              </div>
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                <div className="text-[10px] text-slate-500">Address &amp; Op</div>
                <div className="mt-1 font-bold text-slate-100 tabular-nums">
                  Addr {currentOp?.address ?? 0} · {currentOp?.op === 'W' ? 'WRITE' : 'READ'}
                </div>
              </div>
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                <div className="text-[10px] text-slate-500">Expected vs Actual</div>
                <div className="mt-1 font-bold text-slate-100 tabular-nums">
                  {currentOp?.op === 'W'
                    ? `Write ${formatHex(currentOp.writeValue ?? 0, wordWidth)}`
                    : `${formatHex(currentOp?.expectedValue ?? 0, wordWidth)} / ${formatHex(currentOp?.actualValue ?? 0, wordWidth)}`}
                </div>
              </div>
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                <div className="text-[10px] text-slate-500">Run Status</div>
                <div
                  className={`mt-1 flex items-center gap-1 font-bold ${
                    sim.passed ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {sim.passed ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" />
                  )}
                  {sim.passed ? 'PASS' : `FAIL (${sim.failures.length})`}
                </div>
              </div>
            </div>

            {/* Operation History Table */}
            <div className="max-h-[420px] overflow-auto rounded border border-slate-800">
              <table className="w-full text-left font-mono text-xs">
                <thead className="sticky top-0 border-b border-slate-800 bg-[#0E121B] text-[11px] text-slate-400">
                  <tr>
                    <th className="px-3 py-2">Step</th>
                    <th className="px-3 py-2">Element</th>
                    <th className="px-3 py-2">Addr</th>
                    <th className="px-3 py-2">Op</th>
                    <th className="px-3 py-2">Write / Exp</th>
                    <th className="px-3 py-2">Read Actual</th>
                    <th className="px-3 py-2">Compare</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {sim.operations.map((op, idx) => (
                    <tr
                      key={op.stepIndex}
                      onClick={() => setActiveStepIdx(idx)}
                      className={`cursor-pointer transition-colors ${
                        idx === clampedIdx
                          ? 'bg-blue-600/20 text-blue-100'
                          : op.comparatorPass === false
                            ? 'bg-rose-500/10 text-rose-200 hover:bg-rose-500/15'
                            : 'text-slate-300 hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="px-3 py-1.5 tabular-nums text-slate-400">#{op.stepIndex}</td>
                      <td className="px-3 py-1.5 text-cyan-300">{op.elementNotation}</td>
                      <td className="px-3 py-1.5 tabular-nums">{op.address}</td>
                      <td className="px-3 py-1.5 font-semibold">
                        {op.op === 'W' ? 'WRITE' : 'READ'}
                      </td>
                      <td className="px-3 py-1.5 tabular-nums">
                        {op.op === 'W'
                          ? formatHex(op.writeValue ?? 0, wordWidth)
                          : formatHex(op.expectedValue ?? 0, wordWidth)}
                      </td>
                      <td className="px-3 py-1.5 tabular-nums">
                        {op.actualValue !== null ? formatHex(op.actualValue, wordWidth) : '—'}
                      </td>
                      <td className="px-3 py-1.5">
                        {op.comparatorPass === null ? (
                          <span className="text-slate-500">—</span>
                        ) : op.comparatorPass ? (
                          <span className="font-semibold text-emerald-400">MATCH</span>
                        ) : (
                          <span className="font-semibold text-rose-400">MISMATCH</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
