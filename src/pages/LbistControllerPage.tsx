import { useState } from 'react';
import {
  Play,
  RotateCcw,
  StepForward,
  Terminal,
} from 'lucide-react';
import { BistSubnavHeader } from '../components/bist/BistSubnavHeader.tsx';
import { BIST_VERILOG_EXAMPLES } from '../data/bistEducationalContent.ts';
import type {
  BistVerilogExample,
  LbistControllerState,
} from '../types/bist.ts';

interface LbistControllerPageProps {
  onNavigate: (path: string) => void;
  onLoadVerilogInStudio: (example: BistVerilogExample) => void;
}

const LBIST_FSM_STATES: {
  id: LbistControllerState;
  x: number;
  y: number;
  desc: string;
}[] = [
  { id: 'IDLE', x: 70, y: 120, desc: 'Waits for bist_start = 1 while keeping LFSR/MISR idle.' },
  { id: 'INITIALIZE', x: 225, y: 120, desc: 'Loads LFSR seed, clears MISR signature, resets test cycle counter.' },
  { id: 'TEST', x: 395, y: 120, desc: 'Enables LFSR & MISR for N clock cycles, compacting CUT responses.' },
  { id: 'SIGNATURE_ANALYSIS', x: 575, y: 120, desc: 'Asserts cmp_en to evaluate actual MISR signature against golden value.' },
  { id: 'PASS', x: 755, y: 66, desc: 'Asserts bist_done = 1 and bist_pass = 1 (signature matched).' },
  { id: 'FAIL', x: 755, y: 174, desc: 'Asserts bist_done = 1 and bist_fail = 1 (signature mismatch).' },
];

export function LbistControllerPage({
  onNavigate,
  onLoadVerilogInStudio,
}: LbistControllerPageProps) {
  const [fsmState, setFsmState] = useState<LbistControllerState>('IDLE');
  const [targetCycles, setTargetCycles] = useState<number>(6);
  const [cycleCnt, setCycleCnt] = useState<number>(0);
  const [startSignal, setStartSignal] = useState<0 | 1>(1);
  const [sigMatch, setSigMatch] = useState<0 | 1>(1);
  const [history, setHistory] = useState<
    { step: number; from: LbistControllerState; to: LbistControllerState; cycleCnt: number }[]
  >([]);

  const lbistExample = BIST_VERILOG_EXAMPLES.find((e) => e.id === 'ex-lbist-ctrl')!;

  const controls = {
    lfsrEn: fsmState === 'TEST' ? 1 : 0,
    misrEn: fsmState === 'TEST' ? 1 : 0,
    cmpEn: fsmState === 'SIGNATURE_ANALYSIS' || fsmState === 'PASS' || fsmState === 'FAIL' ? 1 : 0,
    bistDone: fsmState === 'PASS' || fsmState === 'FAIL' ? 1 : 0,
    bistPass: fsmState === 'PASS' ? 1 : 0,
    bistFail: fsmState === 'FAIL' ? 1 : 0,
  };

  const stepController = () => {
    let nextState: LbistControllerState = fsmState;
    let nextCnt = cycleCnt;

    switch (fsmState) {
      case 'IDLE':
        if (startSignal === 1) nextState = 'INITIALIZE';
        break;
      case 'INITIALIZE':
        nextCnt = 0;
        nextState = 'TEST';
        break;
      case 'TEST':
        if (cycleCnt + 1 >= targetCycles) {
          nextCnt = targetCycles;
          nextState = 'SIGNATURE_ANALYSIS';
        } else {
          nextCnt = cycleCnt + 1;
          nextState = 'TEST';
        }
        break;
      case 'SIGNATURE_ANALYSIS':
        nextState = sigMatch === 1 ? 'PASS' : 'FAIL';
        break;
      case 'PASS':
      case 'FAIL':
        if (startSignal === 0) {
          nextState = 'IDLE';
          nextCnt = 0;
        }
        break;
    }

    setHistory((prev) => [
      { step: prev.length + 1, from: fsmState, to: nextState, cycleCnt: nextCnt },
      ...prev.slice(0, 29),
    ]);
    setFsmState(nextState);
    setCycleCnt(nextCnt);
  };

  const handleReset = () => {
    setFsmState('IDLE');
    setCycleCnt(0);
    setHistory([]);
  };

  const activeDesc = LBIST_FSM_STATES.find((s) => s.id === fsmState)?.desc ?? '';

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <BistSubnavHeader
        currentPath="/dft/lbist-controller"
        onNavigate={onNavigate}
        title="LBIST Controller Finite-State Machine Design"
        subtitle="Step through the 6-state LBIST controller FSM, inspect output control enables, and open its synthesizable Verilog implementation."
        mode="educational_simulation"
        rightSlot={
          <button
            type="button"
            onClick={() => onLoadVerilogInStudio(lbistExample)}
            className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>Open lbist_controller.v in HDL Studio</span>
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Interactive SVG State Diagram */}
          <div className="space-y-4 rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  6-State LBIST Controller State Diagram
                </h2>
                <p className="text-xs text-slate-400">{activeDesc}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset FSM</span>
                </button>
                <button
                  type="button"
                  onClick={stepController}
                  className="flex cursor-pointer items-center gap-1 rounded bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
                >
                  <StepForward className="h-3.5 w-3.5" />
                  <span>Step Clock Edge</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded border border-slate-800 bg-[#0B0E14] p-3">
              <svg viewBox="0 0 850 240" className="h-auto w-full min-w-[680px]" role="img" aria-label="LBIST Controller State Diagram">
                <defs>
                  <marker id="fsm-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#60A5FA" />
                  </marker>
                </defs>

                {/* Transition arrows */}
                <line x1={134} y1={120} x2={158} y2={120} stroke="#60A5FA" strokeWidth={1.6} markerEnd="url(#fsm-arr)" />
                <line x1={290} y1={120} x2={326} y2={120} stroke="#60A5FA" strokeWidth={1.6} markerEnd="url(#fsm-arr)" />
                <line x1={460} y1={120} x2={498} y2={120} stroke="#60A5FA" strokeWidth={1.6} markerEnd="url(#fsm-arr)" />
                <line x1={652} y1={105} x2={690} y2={76} stroke="#34D399" strokeWidth={1.6} markerEnd="url(#fsm-arr)" />
                <line x1={652} y1={135} x2={690} y2={164} stroke="#FB7185" strokeWidth={1.6} markerEnd="url(#fsm-arr)" />

                {/* Self-loop on TEST */}
                <path d="M 375 94 C 375 48, 415 48, 415 92" fill="none" stroke="#22D3EE" strokeWidth={1.4} markerEnd="url(#fsm-arr)" />
                <text x={395} y={44} textAnchor="middle" fill="#67E8F9" fontSize="9.5" fontFamily="monospace">
                  cnt &lt; {targetCycles}
                </text>

                {LBIST_FSM_STATES.map((st) => {
                  const active = st.id === fsmState;
                  const boxW = st.id === 'SIGNATURE_ANALYSIS' ? 148 : 126;
                  return (
                    <g key={st.id}>
                      <rect
                        x={st.x - boxW / 2}
                        y={st.y - 26}
                        width={boxW}
                        height={52}
                        rx={8}
                        fill={
                          active
                            ? st.id === 'PASS'
                              ? '#064E3B'
                              : st.id === 'FAIL'
                                ? '#4C0519'
                                : '#172554'
                            : '#121824'
                        }
                        stroke={
                          active
                            ? st.id === 'PASS'
                              ? '#34D399'
                              : st.id === 'FAIL'
                                ? '#FB7185'
                                : '#38BDF8'
                            : '#334155'
                        }
                        strokeWidth={active ? 2.4 : 1.2}
                      />
                      <text
                        x={st.x}
                        y={st.y + 4}
                        textAnchor="middle"
                        fill={active ? '#FFFFFF' : '#CBD5E1'}
                        fontSize="10.5"
                        fontFamily="monospace"
                        fontWeight={active ? '700' : '500'}
                      >
                        {st.id}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Live Control Signals Strip */}
            <div className="grid grid-cols-3 gap-2.5 font-mono text-xs sm:grid-cols-6">
              {[
                { name: 'lfsr_en', val: controls.lfsrEn },
                { name: 'misr_en', val: controls.misrEn },
                { name: 'cmp_en', val: controls.cmpEn },
                { name: 'bist_done', val: controls.bistDone },
                { name: 'bist_pass', val: controls.bistPass },
                { name: 'bist_fail', val: controls.bistFail },
              ].map((sig) => (
                <div
                  key={sig.name}
                  className={`rounded border p-2.5 text-center ${
                    sig.val === 1
                      ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-800 bg-[#0B0E14] text-slate-400'
                  }`}
                >
                  <div className="text-[10px]">{sig.name}</div>
                  <div className="mt-1 text-base font-bold tabular-nums">{sig.val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Stimulus Controls & Transition History */}
          <div className="space-y-4 rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-4">
            <h2 className="border-b border-slate-800 pb-2.5 text-sm font-semibold text-slate-100">
              Controller Inputs &amp; Progress
            </h2>

            <div className="space-y-3">
              <div className="flex items-center justify-between rounded border border-slate-800 bg-[#0B0E14] p-3">
                <span className="font-mono text-xs text-slate-300">bist_start</span>
                <button
                  type="button"
                  onClick={() => setStartSignal((s) => (s === 1 ? 0 : 1))}
                  className={`cursor-pointer rounded border px-3 py-1 font-mono text-xs font-bold ${
                    startSignal === 1
                      ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-700 bg-[#11151E] text-slate-400'
                  }`}
                >
                  {startSignal}
                </button>
              </div>

              <div className="flex items-center justify-between rounded border border-slate-800 bg-[#0B0E14] p-3">
                <span className="font-mono text-xs text-slate-300">sig_match (from Comparator)</span>
                <button
                  type="button"
                  onClick={() => setSigMatch((s) => (s === 1 ? 0 : 1))}
                  className={`cursor-pointer rounded border px-3 py-1 font-mono text-xs font-bold ${
                    sigMatch === 1
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                      : 'border-rose-500/50 bg-rose-500/15 text-rose-200'
                  }`}
                >
                  {sigMatch === 1 ? '1 (Match)' : '0 (Mismatch)'}
                </button>
              </div>

              <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                <div className="flex justify-between font-mono text-xs">
                  <span className="text-slate-400">Test Cycle Progress</span>
                  <span className="text-cyan-300 tabular-nums">
                    {cycleCnt} / {targetCycles}
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={16}
                  value={targetCycles}
                  onChange={(e) => setTargetCycles(Number(e.target.value))}
                  className="mt-2 w-full accent-blue-500"
                />
              </div>
            </div>

            <div className="border-t border-slate-800 pt-3">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <Play className="h-3.5 w-3.5 text-cyan-400" />
                <span>Recent State Transitions</span>
              </div>
              {history.length === 0 ? (
                <p className="text-xs text-slate-500">Press Step Clock Edge to advance the FSM.</p>
              ) : (
                <div className="max-h-48 space-y-1 overflow-auto font-mono text-[11px]">
                  {history.map((h) => (
                    <div
                      key={h.step}
                      className="flex justify-between rounded border border-slate-800 bg-[#0B0E14] px-2.5 py-1.5"
                    >
                      <span className="text-slate-400">
                        #{h.step}: {h.from} → <strong className="text-cyan-300">{h.to}</strong>
                      </span>
                      <span className="text-slate-500 tabular-nums">cnt={h.cycleCnt}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
