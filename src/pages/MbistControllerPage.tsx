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
  MbistControllerState,
} from '../types/bist.ts';

interface MbistControllerPageProps {
  onNavigate: (path: string) => void;
  onLoadVerilogInStudio: (example: BistVerilogExample) => void;
}

const MBIST_FSM_STATES: {
  id: MbistControllerState;
  label: string;
  x: number;
  y: number;
  desc: string;
}[] = [
  { id: 'IDLE', label: 'IDLE', x: 74, y: 74, desc: 'Waits for mbist_start = 1 with memory controls inactive.' },
  { id: 'INITIALIZE', label: 'INITIALIZE', x: 240, y: 74, desc: 'Loads starting address (0) and selects initial data pattern background.' },
  { id: 'ADDRESS_GENERATION', label: 'ADDR_GEN', x: 420, y: 74, desc: 'Drives mem_addr onto the memory address bus for the current word.' },
  { id: 'WRITE', label: 'WRITE', x: 600, y: 74, desc: 'Asserts mem_we = 1 to write the generated data pattern into mem[addr].' },
  { id: 'READ', label: 'READ', x: 770, y: 74, desc: 'Asserts mem_re = 1 to read back stored word from mem[addr].' },
  { id: 'COMPARE', label: 'COMPARE', x: 770, y: 196, desc: 'Asserts cmp_en = 1 to compare rdata against expected pattern (cmp_ok).' },
  { id: 'NEXT_ADDRESS', label: 'NEXT_ADDR', x: 540, y: 196, desc: 'Increments address counter; loops to ADDR_GEN or finishes at max address.' },
  { id: 'COMPLETE', label: 'COMPLETE', x: 300, y: 196, desc: 'Asserts mbist_done = 1 and mbist_fail = 0 (all addresses verified).' },
  { id: 'FAIL', label: 'FAIL', x: 110, y: 196, desc: 'Asserts mbist_done = 1 and mbist_fail = 1, latching failing address in FAR.' },
];

export function MbistControllerPage({
  onNavigate,
  onLoadVerilogInStudio,
}: MbistControllerPageProps) {
  const [fsmState, setFsmState] = useState<MbistControllerState>('IDLE');
  const [maxAddr, setMaxAddr] = useState<number>(3);
  const [addrCounter, setAddrCounter] = useState<number>(0);
  const [patternHex, setPatternHex] = useState<string>('0x55');
  const [startSignal, setStartSignal] = useState<0 | 1>(1);
  const [cmpOk, setCmpOk] = useState<0 | 1>(1);
  const [farAddr, setFarAddr] = useState<number | null>(null);
  const [history, setHistory] = useState<
    { step: number; from: MbistControllerState; to: MbistControllerState; addr: number }[]
  >([]);

  const mbistExample = BIST_VERILOG_EXAMPLES.find((e) => e.id === 'ex-mbist-ctrl')!;

  const controls = {
    addrLoad: fsmState === 'INITIALIZE' ? 1 : 0,
    addrStep: fsmState === 'NEXT_ADDRESS' ? 1 : 0,
    memWe: fsmState === 'WRITE' ? 1 : 0,
    memRe: fsmState === 'READ' ? 1 : 0,
    cmpEn: fsmState === 'COMPARE' ? 1 : 0,
    mbistDone: fsmState === 'COMPLETE' || fsmState === 'FAIL' ? 1 : 0,
    mbistFail: fsmState === 'FAIL' ? 1 : 0,
  };

  const stepController = () => {
    let nextState: MbistControllerState = fsmState;
    let nextAddr = addrCounter;
    let nextFar = farAddr;

    switch (fsmState) {
      case 'IDLE':
        if (startSignal === 1) nextState = 'INITIALIZE';
        break;
      case 'INITIALIZE':
        nextAddr = 0;
        nextFar = null;
        nextState = 'ADDRESS_GENERATION';
        break;
      case 'ADDRESS_GENERATION':
        nextState = 'WRITE';
        break;
      case 'WRITE':
        nextState = 'READ';
        break;
      case 'READ':
        nextState = 'COMPARE';
        break;
      case 'COMPARE':
        if (cmpOk === 1) {
          nextState = 'NEXT_ADDRESS';
        } else {
          nextFar = addrCounter;
          nextState = 'FAIL';
        }
        break;
      case 'NEXT_ADDRESS':
        if (addrCounter >= maxAddr) {
          nextState = 'COMPLETE';
        } else {
          nextAddr = addrCounter + 1;
          nextState = 'ADDRESS_GENERATION';
        }
        break;
      case 'COMPLETE':
      case 'FAIL':
        if (startSignal === 0) {
          nextState = 'IDLE';
          nextAddr = 0;
        }
        break;
    }

    setHistory((prev) => [
      { step: prev.length + 1, from: fsmState, to: nextState, addr: nextAddr },
      ...prev.slice(0, 29),
    ]);
    setFsmState(nextState);
    setAddrCounter(nextAddr);
    setFarAddr(nextFar);
  };

  const handleReset = () => {
    setFsmState('IDLE');
    setAddrCounter(0);
    setFarAddr(null);
    setHistory([]);
  };

  const activeDesc = MBIST_FSM_STATES.find((s) => s.id === fsmState)?.desc ?? '';
  const progressPct =
    fsmState === 'COMPLETE'
      ? 100
      : fsmState === 'IDLE'
        ? 0
        : Math.round(((addrCounter + (fsmState === 'NEXT_ADDRESS' ? 1 : 0.4)) / (maxAddr + 1)) * 100);

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <BistSubnavHeader
        currentPath="/dft/mbist-controller"
        onNavigate={onNavigate}
        title="MBIST 9-State Controller FSM Simulation"
        subtitle="Step clock-by-clock through IDLE, INITIALIZE, ADDRESS_GENERATION, WRITE, READ, COMPARE, NEXT_ADDRESS, COMPLETE, and FAIL."
        mode="educational_simulation"
        rightSlot={
          <button
            type="button"
            onClick={() => onLoadVerilogInStudio(mbistExample)}
            className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>Open mbist_controller.v in HDL Studio</span>
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Interactive 9-State SVG Diagram */}
          <div className="space-y-4 rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  9-State MBIST Controller State Machine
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
              <svg
                viewBox="0 0 860 260"
                className="h-auto w-full min-w-[700px]"
                role="img"
                aria-label="MBIST 9-State Controller FSM Diagram"
              >
                <defs>
                  <marker
                    id="mb-fsm-arr"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#60A5FA" />
                  </marker>
                </defs>

                {/* Top row forward arrows */}
                <line x1={134} y1={74} x2={176} y2={74} stroke="#60A5FA" strokeWidth={1.6} markerEnd="url(#mb-fsm-arr)" />
                <line x1={304} y1={74} x2={354} y2={74} stroke="#60A5FA" strokeWidth={1.6} markerEnd="url(#mb-fsm-arr)" />
                <line x1={486} y1={74} x2={534} y2={74} stroke="#60A5FA" strokeWidth={1.6} markerEnd="url(#mb-fsm-arr)" />
                <line x1={666} y1={74} x2={704} y2={74} stroke="#60A5FA" strokeWidth={1.6} markerEnd="url(#mb-fsm-arr)" />

                {/* READ -> COMPARE */}
                <line x1={770} y1={100} x2={770} y2={166} stroke="#60A5FA" strokeWidth={1.6} markerEnd="url(#mb-fsm-arr)" />

                {/* COMPARE -> NEXT_ADDRESS (cmp_ok=1) */}
                <line x1={704} y1={196} x2={610} y2={196} stroke="#34D399" strokeWidth={1.6} markerEnd="url(#mb-fsm-arr)" />
                <text x={657} y={186} textAnchor="middle" fill="#6EE7B7" fontSize="9.5" fontFamily="monospace">
                  cmp_ok=1
                </text>

                {/* COMPARE -> FAIL (cmp_ok=0) curved bottom */}
                <path d="M 755 222 C 620 255, 250 255, 174 216" fill="none" stroke="#FB7185" strokeWidth={1.5} markerEnd="url(#mb-fsm-arr)" />
                <text x={450} y={248} textAnchor="middle" fill="#FDA4AF" fontSize="9.5" fontFamily="monospace">
                  cmp_ok=0 → FAIL (latch FAR)
                </text>

                {/* NEXT_ADDRESS -> COMPLETE (addr_done=1) */}
                <line x1={474} y1={196} x2={368} y2={196} stroke="#34D399" strokeWidth={1.6} markerEnd="url(#mb-fsm-arr)" />
                <text x={421} y={186} textAnchor="middle" fill="#6EE7B7" fontSize="9.5" fontFamily="monospace">
                  done=1
                </text>

                {/* NEXT_ADDRESS -> ADDR_GEN loop */}
                <path d="M 540 170 L 540 132 L 420 132 L 420 104" fill="none" stroke="#22D3EE" strokeWidth={1.5} markerEnd="url(#mb-fsm-arr)" />
                <text x={480} y={125} textAnchor="middle" fill="#67E8F9" fontSize="9.5" fontFamily="monospace">
                  next addr
                </text>

                {MBIST_FSM_STATES.map((st) => {
                  const active = st.id === fsmState;
                  const boxW = 124;
                  return (
                    <g key={st.id}>
                      <rect
                        x={st.x - boxW / 2}
                        y={st.y - 24}
                        width={boxW}
                        height={48}
                        rx={7}
                        fill={
                          active
                            ? st.id === 'COMPLETE'
                              ? '#064E3B'
                              : st.id === 'FAIL'
                                ? '#4C0519'
                                : '#172554'
                            : '#121824'
                        }
                        stroke={
                          active
                            ? st.id === 'COMPLETE'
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
                        {st.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Live Controller Outputs */}
            <div className="grid grid-cols-3 gap-2 font-mono text-xs sm:grid-cols-7">
              {[
                { name: 'addr_load', val: controls.addrLoad },
                { name: 'addr_step', val: controls.addrStep },
                { name: 'mem_we', val: controls.memWe },
                { name: 'mem_re', val: controls.memRe },
                { name: 'cmp_en', val: controls.cmpEn },
                { name: 'mbist_done', val: controls.mbistDone },
                { name: 'mbist_fail', val: controls.mbistFail },
              ].map((sig) => (
                <div
                  key={sig.name}
                  className={`rounded border p-2 text-center ${
                    sig.val === 1
                      ? sig.name === 'mbist_fail'
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                        : 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-800 bg-[#0B0E14] text-slate-400'
                  }`}
                >
                  <div className="text-[10px]">{sig.name}</div>
                  <div className="mt-1 text-base font-bold tabular-nums">{sig.val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Datapath Registers & Stimulus Controls */}
          <div className="space-y-4 rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-4">
            <h2 className="border-b border-slate-800 pb-2.5 text-sm font-semibold text-slate-100">
              Controller Registers &amp; Stimulus
            </h2>

            <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                <div className="text-[10px] text-slate-500">Address Counter</div>
                <div className="mt-1 text-base font-bold text-cyan-300 tabular-nums">
                  {addrCounter} / {maxAddr}
                </div>
              </div>
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                <div className="text-[10px] text-slate-500">Failure Addr Reg (FAR)</div>
                <div className="mt-1 text-base font-bold text-amber-300 tabular-nums">
                  {farAddr !== null ? `0x${farAddr.toString(16).toUpperCase()}` : 'NONE'}
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                <span className="font-mono text-xs text-slate-300">mbist_start</span>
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

              <div className="flex items-center justify-between rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                <span className="font-mono text-xs text-slate-300">cmp_ok (Comparator)</span>
                <button
                  type="button"
                  onClick={() => setCmpOk((s) => (s === 1 ? 0 : 1))}
                  className={`cursor-pointer rounded border px-3 py-1 font-mono text-xs font-bold ${
                    cmpOk === 1
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                      : 'border-rose-500/50 bg-rose-500/15 text-rose-200'
                  }`}
                >
                  {cmpOk === 1 ? '1 (Match)' : '0 (Fault)'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Max Address</label>
                  <select
                    value={maxAddr}
                    onChange={(e) => {
                      setMaxAddr(Number(e.target.value));
                      handleReset();
                    }}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
                  >
                    {[3, 7, 15].map((m) => (
                      <option key={m} value={m}>
                        0..{m} ({m + 1} words)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Data Pattern</label>
                  <select
                    value={patternHex}
                    onChange={(e) => setPatternHex(e.target.value)}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-xs text-slate-100"
                  >
                    <option value="0x00">0x00 (Solid 0)</option>
                    <option value="0xFF">0xFF (Solid 1)</option>
                    <option value="0x55">0x55 (Checker A)</option>
                    <option value="0xAA">0xAA (Checker B)</option>
                  </select>
                </div>
              </div>

              <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                <div className="flex justify-between font-mono text-[11px] text-slate-400">
                  <span>Address Sweep Progress ({patternHex})</span>
                  <span className="text-cyan-300 tabular-nums">{Math.min(100, progressPct)}%</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded bg-slate-800">
                  <div
                    className={`h-full transition-all ${
                      fsmState === 'FAIL' ? 'bg-rose-500' : 'bg-cyan-400'
                    }`}
                    style={{ width: `${Math.min(100, progressPct)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-3">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <Play className="h-3.5 w-3.5 text-cyan-400" />
                <span>State Transition Trace</span>
              </div>
              {history.length === 0 ? (
                <p className="text-xs text-slate-500">Press Step Clock Edge to run the MBIST FSM.</p>
              ) : (
                <div className="max-h-40 space-y-1 overflow-auto font-mono text-[11px]">
                  {history.map((h) => (
                    <div
                      key={h.step}
                      className="flex justify-between rounded border border-slate-800 bg-[#0B0E14] px-2.5 py-1.5"
                    >
                      <span className="text-slate-400">
                        #{h.step}: {h.from} → <strong className="text-cyan-300">{h.to}</strong>
                      </span>
                      <span className="text-slate-500 tabular-nums">A={h.addr}</span>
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
