import { useState } from 'react';
import {
  FastForward,
  Play,
  RotateCcw,
  StepForward,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { DftSubnavHeader } from '../components/dft/DftSubnavHeader.tsx';
import { stepMuxedDScanChain } from '../utils/scanChainSim.ts';

interface DftScanChainLabPageProps {
  onNavigate: (path: string) => void;
}

interface CycleLogEntry {
  cycle: number;
  mode: 'scan-shift' | 'functional-capture';
  se: 0 | 1;
  si: 0 | 1;
  before: string;
  after: string;
  soOut: 0 | 1;
}

export function DftScanChainLabPage({ onNavigate }: DftScanChainLabPageProps) {
  const [regCount, setRegCount] = useState<number>(4);
  const [registers, setRegisters] = useState<(0 | 1)[]>([0, 0, 0, 0]);
  const [prevRegisters, setPrevRegisters] = useState<(0 | 1)[] | null>(null);
  const [functionalD, setFunctionalD] = useState<(0 | 1)[]>([1, 0, 1, 1]);
  const [scanEnable, setScanEnable] = useState<0 | 1>(1);
  const [scanIn, setScanIn] = useState<0 | 1>(1);
  const [shiftVectorInput, setShiftVectorInput] = useState<string>('1011');
  const [cycleCount, setCycleCount] = useState<number>(0);
  const [lastMode, setLastMode] = useState<'scan-shift' | 'functional-capture' | null>(null);
  const [shiftedOutHistory, setShiftedOutHistory] = useState<(0 | 1)[]>([]);
  const [cycleLog, setCycleLog] = useState<CycleLogEntry[]>([]);

  const handleResize = (nextCount: number) => {
    setRegCount(nextCount);
    setRegisters(Array.from({ length: nextCount }, () => 0 as 0 | 1));
    setPrevRegisters(null);
    setFunctionalD(Array.from({ length: nextCount }, (_, i) => ((i % 2 === 0 ? 1 : 0) as 0 | 1)));
    setShiftVectorInput(Array.from({ length: nextCount }, (_, i) => (i % 2 === 0 ? '1' : '0')).join(''));
    setCycleCount(0);
    setLastMode(null);
    setShiftedOutHistory([]);
    setCycleLog([]);
  };

  const applyClockPulse = (overrideSe?: 0 | 1, overrideSi?: 0 | 1) => {
    const se = overrideSe ?? scanEnable;
    const si = overrideSi ?? scanIn;
    const res = stepMuxedDScanChain({
      registers,
      functionalD,
      scanIn: si,
      scanEnable: se,
    });
    const nextCycle = cycleCount + 1;
    setPrevRegisters(res.previousRegisters);
    setRegisters(res.nextRegisters);
    setCycleCount(nextCycle);
    setLastMode(res.mode);
    if (se === 1) {
      setShiftedOutHistory((prev) => [...prev, res.scanOutBefore]);
    }
    setCycleLog((prev) => [
      {
        cycle: nextCycle,
        mode: res.mode,
        se,
        si,
        before: res.previousRegisters.join(''),
        after: res.nextRegisters.join(''),
        soOut: res.scanOutAfter,
      },
      ...prev.slice(0, 29),
    ]);
  };

  const handleAutoShiftVector = () => {
    const cleaned = shiftVectorInput.replace(/[^01]/g, '');
    if (!cleaned) return;
    let cur = [...registers];
    let cyc = cycleCount;
    const newLogs: CycleLogEntry[] = [];
    const outBits: (0 | 1)[] = [];
    // Shift right-most bit first so the resulting register array [FF0..FFn-1] matches visual order
    const bits = cleaned
      .slice(0, regCount)
      .split('')
      .reverse()
      .map((ch) => (ch === '1' ? 1 : 0) as 0 | 1);

    let lastPrev = cur;
    for (const bit of bits) {
      const res = stepMuxedDScanChain({
        registers: cur,
        functionalD,
        scanIn: bit,
        scanEnable: 1,
      });
      cyc += 1;
      lastPrev = res.previousRegisters;
      cur = res.nextRegisters;
      outBits.push(res.scanOutBefore);
      newLogs.unshift({
        cycle: cyc,
        mode: 'scan-shift',
        se: 1,
        si: bit,
        before: res.previousRegisters.join(''),
        after: res.nextRegisters.join(''),
        soOut: res.scanOutAfter,
      });
    }
    setScanEnable(1);
    setPrevRegisters(lastPrev);
    setRegisters(cur);
    setCycleCount(cyc);
    setLastMode('scan-shift');
    setShiftedOutHistory((prev) => [...prev, ...outBits]);
    setCycleLog((prev) => [...newLogs, ...prev].slice(0, 30));
  };

  const handleReset = () => {
    setRegisters(Array.from({ length: regCount }, () => 0 as 0 | 1));
    setPrevRegisters(null);
    setCycleCount(0);
    setLastMode(null);
    setShiftedOutHistory([]);
    setCycleLog([]);
  };

  const scanOutCurrent = registers[registers.length - 1] ?? 0;

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <DftSubnavHeader
        currentPath="/dft/scan-chain-lab"
        onNavigate={onNavigate}
        title="Interactive Scan-Chain Simulator (Educational Lab)"
        subtitle="Hands-on Muxed-D scan-chain sandbox: toggle Scan Enable (SE), feed SI stimulus, apply Capture vs Shift clock edges, and observe register transitions."
        mode="educational"
        rightSlot={
          <button
            type="button"
            onClick={handleReset}
            className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-[#171C28] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Chain</span>
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {/* Controls Row */}
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          {/* Chain Configuration & Signal Controls */}
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-5">
            <h2 className="border-b border-slate-800 pb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              Test Pin &amp; Mode Controls
            </h2>

            <div className="mt-3 space-y-4">
              {/* Register count */}
              <div className="flex items-center justify-between gap-3">
                <label className="text-xs text-slate-300">Scan Chain Length (Flip-Flops)</label>
                <div className="flex items-center gap-1">
                  {[2, 3, 4, 6, 8].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => handleResize(n)}
                      className={`cursor-pointer rounded border px-2.5 py-1 font-mono text-xs ${
                        regCount === n
                          ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                          : 'border-slate-800 bg-[#0B0E14] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scan Enable (SE) */}
              <div className="flex items-center justify-between gap-3 rounded border border-slate-800 bg-[#0B0E14] p-3">
                <div>
                  <div className="font-mono text-xs font-semibold text-amber-300">
                    Scan Enable (SE = {scanEnable})
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {scanEnable === 1
                      ? 'Scan Shift Mode: FF[0] <= SI, FF[i] <= FF[i-1]'
                      : 'Functional Capture Mode: FF[i] <= Functional D[i]'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setScanEnable((prev) => (prev === 1 ? 0 : 1))}
                  className={`flex cursor-pointer items-center gap-1.5 rounded border px-3 py-1.5 font-mono text-xs font-semibold whitespace-nowrap shrink-0 ${
                    scanEnable === 1
                      ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                      : 'border-blue-500/50 bg-blue-500/15 text-blue-200'
                  }`}
                >
                  {scanEnable === 1 ? (
                    <ToggleRight className="h-4 w-4" />
                  ) : (
                    <ToggleLeft className="h-4 w-4" />
                  )}
                  <span>{scanEnable === 1 ? 'SHIFT (1)' : 'CAPTURE (0)'}</span>
                </button>
              </div>

              {/* Scan-In (SI) single bit */}
              <div className="flex items-center justify-between gap-3 rounded border border-slate-800 bg-[#0B0E14] p-3">
                <div>
                  <div className="font-mono text-xs font-semibold text-cyan-300">
                    Scan-In Bit (SI = {scanIn})
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Serial bit shifted into FF_0 on the next Shift clock edge
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {([0, 1] as const).map((bit) => (
                    <button
                      key={bit}
                      type="button"
                      onClick={() => setScanIn(bit)}
                      className={`cursor-pointer rounded border px-3 py-1 font-mono text-xs font-bold ${
                        scanIn === bit
                          ? 'border-cyan-500 bg-cyan-500/20 text-cyan-200'
                          : 'border-slate-700 bg-[#11151E] text-slate-400'
                      }`}
                    >
                      {bit}
                    </button>
                  ))}
                </div>
              </div>

              {/* Functional D input toggles */}
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-blue-300">
                    Functional D Inputs (Used when SE = 0)
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    D = {functionalD.join('')}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {functionalD.map((bit, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setFunctionalD((prev) =>
                          prev.map((v, i) => (i === idx ? (v === 1 ? 0 : 1) : v)),
                        )
                      }
                      className={`cursor-pointer rounded border px-2.5 py-1 font-mono text-xs ${
                        bit === 1
                          ? 'border-blue-500/60 bg-blue-500/20 text-blue-200'
                          : 'border-slate-700 bg-[#11151E] text-slate-400'
                      }`}
                    >
                      D{idx}={bit}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clock Action Buttons */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => applyClockPulse()}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Pulse CLK (SE={scanEnable})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setScanEnable(1);
                    applyClockPulse(1, scanIn);
                  }}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap"
                >
                  <StepForward className="h-3.5 w-3.5" />
                  <span>Shift 1 Cycle</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setScanEnable(0);
                    applyClockPulse(0, scanIn);
                  }}
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-blue-500/40 bg-blue-500/10 px-3 py-2 text-xs font-medium text-blue-200 hover:bg-blue-500/20 whitespace-nowrap"
                >
                  <StepForward className="h-3.5 w-3.5" />
                  <span>Capture 1 Cycle</span>
                </button>
              </div>

              {/* Quick Serial Vector Loader */}
              <div className="flex items-center gap-2 border-t border-slate-800 pt-3">
                <input
                  type="text"
                  value={shiftVectorInput}
                  onChange={(e) => setShiftVectorInput(e.target.value.replace(/[^01]/g, '').slice(0, regCount))}
                  placeholder={`e.g. ${'10101010'.slice(0, regCount)}`}
                  className="flex-1 rounded border border-slate-700 bg-[#0B0E14] px-3 py-1.5 font-mono text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAutoShiftVector}
                  className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-[#171C28] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <FastForward className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Auto Shift-In Vector</span>
                </button>
              </div>
            </div>
          </div>

          {/* Live Interactive SVG Scan-Chain Visualization */}
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Live Muxed-D Scan Chain Topology
                </h2>
                <p className="text-[11px] text-slate-400">
                  Highlighted path shows which MUX leg ({scanEnable === 1 ? 'Cyan: Scan SI' : 'Blue: Functional D'}) feeds each flip-flop on the next rising clock edge.
                </p>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                <span className="text-slate-400">
                  CLK Cycles: <strong className="text-slate-100">{cycleCount}</strong>
                </span>
                <span className="text-cyan-300">
                  SO = <strong>{scanOutCurrent}</strong>
                </span>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto rounded border border-slate-800 bg-[#0B0E14] p-3">
              <svg
                viewBox={`0 0 ${Math.max(660, 140 + regCount * 145)} 220`}
                className="h-auto w-full"
                role="img"
                aria-label="Live Scan Chain Register Diagram"
              >
                <defs>
                  <marker id="lab-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#22D3EE" />
                  </marker>
                  <marker id="lab-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#60A5FA" />
                  </marker>
                </defs>

                {/* SI Pin Box */}
                <rect
                  x={12}
                  y={96}
                  width={62}
                  height={38}
                  rx={5}
                  fill="#0F1C26"
                  stroke={scanEnable === 1 ? '#22D3EE' : '#334155'}
                  strokeWidth={scanEnable === 1 ? 2 : 1}
                />
                <text x={43} y={112} textAnchor="middle" fill="#67E8F9" fontSize="9.5" fontFamily="monospace">
                  SI
                </text>
                <text x={43} y={127} textAnchor="middle" fill="#FFFFFF" fontSize="12" fontFamily="monospace" fontWeight="700">
                  {scanIn}
                </text>

                {registers.map((val, idx) => {
                  const x = 104 + idx * 142;
                  const changed = prevRegisters !== null && prevRegisters[idx] !== val;
                  return (
                    <g key={idx}>
                      {/* Scan wire into MUX */}
                      <line
                        x1={idx === 0 ? 74 : x - 34}
                        y1={115}
                        x2={x - 3}
                        y2={115}
                        stroke={scanEnable === 1 ? '#22D3EE' : '#334155'}
                        strokeWidth={scanEnable === 1 ? 2.2 : 1.2}
                        markerEnd={scanEnable === 1 ? 'url(#lab-cyan)' : undefined}
                      />

                      {/* Functional D input wire from top */}
                      <rect
                        x={x + 12}
                        y={16}
                        width={42}
                        height={24}
                        rx={4}
                        fill="#101827"
                        stroke={scanEnable === 0 ? '#60A5FA' : '#334155'}
                        strokeWidth={scanEnable === 0 ? 1.8 : 1}
                      />
                      <text
                        x={x + 33}
                        y={32}
                        textAnchor="middle"
                        fill={scanEnable === 0 ? '#93C5FD' : '#64748B'}
                        fontSize="10"
                        fontFamily="monospace"
                        fontWeight="600"
                      >
                        D{idx}={functionalD[idx]}
                      </text>
                      <line
                        x1={x + 33}
                        y1={40}
                        x2={x + 33}
                        y2={74}
                        stroke={scanEnable === 0 ? '#60A5FA' : '#334155'}
                        strokeWidth={scanEnable === 0 ? 2 : 1.1}
                        markerEnd={scanEnable === 0 ? 'url(#lab-blue)' : undefined}
                      />

                      {/* Scan FF Container */}
                      <rect
                        x={x}
                        y={78}
                        width={108}
                        height={76}
                        rx={6}
                        fill={changed ? '#16253A' : '#121824'}
                        stroke={changed ? '#38BDF8' : '#334155'}
                        strokeWidth={changed ? 2 : 1.2}
                      />
                      {/* MUX indicator */}
                      <rect
                        x={x + 8}
                        y={88}
                        width={28}
                        height={54}
                        rx={3}
                        fill="#0B0E14"
                        stroke="#FBBF24"
                        strokeWidth={1}
                      />
                      <text
                        x={x + 22}
                        y={104}
                        textAnchor="middle"
                        fill={scanEnable === 0 ? '#60A5FA' : '#475569'}
                        fontSize="8.5"
                        fontFamily="monospace"
                      >
                        0:D
                      </text>
                      <text
                        x={x + 22}
                        y={121}
                        textAnchor="middle"
                        fill={scanEnable === 1 ? '#22D3EE' : '#475569'}
                        fontSize="8.5"
                        fontFamily="monospace"
                      >
                        1:SI
                      </text>
                      <text x={x + 22} y={136} textAnchor="middle" fill="#FBBF24" fontSize="7.5" fontFamily="monospace">
                        SE={scanEnable}
                      </text>

                      {/* FF Bit Value */}
                      <rect
                        x={x + 44}
                        y={88}
                        width={56}
                        height={54}
                        rx={4}
                        fill={val === 1 ? '#0C2D3D' : '#0B0E14'}
                        stroke={val === 1 ? '#22D3EE' : '#475569'}
                        strokeWidth={1.3}
                      />
                      <text x={x + 72} y={104} textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">
                        FF_{idx}
                      </text>
                      <text
                        x={x + 72}
                        y={130}
                        textAnchor="middle"
                        fill={val === 1 ? '#67E8F9' : '#CBD5E1'}
                        fontSize="20"
                        fontFamily="monospace"
                        fontWeight="700"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Final wire to SO */}
                <line
                  x1={104 + (regCount - 1) * 142 + 108}
                  y1={115}
                  x2={104 + regCount * 142 - 10}
                  y2={115}
                  stroke="#22D3EE"
                  strokeWidth={2}
                  markerEnd="url(#lab-cyan)"
                />
                <rect
                  x={104 + regCount * 142 - 6}
                  y={96}
                  width={56}
                  height={38}
                  rx={5}
                  fill="#0F1C26"
                  stroke="#22D3EE"
                  strokeWidth={1.8}
                />
                <text
                  x={104 + regCount * 142 + 22}
                  y={112}
                  textAnchor="middle"
                  fill="#67E8F9"
                  fontSize="9.5"
                  fontFamily="monospace"
                >
                  SO
                </text>
                <text
                  x={104 + regCount * 142 + 22}
                  y={127}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="12"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {scanOutCurrent}
                </text>

                {/* SE Bus line */}
                <text x={16} y={186} fill="#FBBF24" fontSize="10" fontFamily="monospace">
                  SE Bus ({scanEnable})
                </text>
                <line
                  x1={92}
                  y1={182}
                  x2={104 + (regCount - 1) * 142 + 22}
                  y2={182}
                  stroke="#FBBF24"
                  strokeWidth={1.4}
                />
                {registers.map((_, idx) => (
                  <line
                    key={idx}
                    x1={104 + idx * 142 + 22}
                    y1={182}
                    x2={104 + idx * 142 + 22}
                    y2={155}
                    stroke="#FBBF24"
                    strokeWidth={1.2}
                  />
                ))}
              </svg>
            </div>

            {/* Before & After Register State Comparison */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                <div className="font-mono text-[10px] uppercase text-slate-500">
                  Before Last Edge
                </div>
                <div className="mt-1 font-mono text-base font-semibold tracking-widest text-slate-300 tabular-nums">
                  {prevRegisters ? prevRegisters.join(' ') : '—'}
                </div>
              </div>
              <div className="rounded border border-cyan-500/30 bg-[#0B0E14] p-3">
                <div className="font-mono text-[10px] uppercase text-cyan-400">
                  Current Register State [FF0..FF{regCount - 1}]
                </div>
                <div className="mt-1 font-mono text-base font-semibold tracking-widest text-cyan-200 tabular-nums">
                  {registers.join(' ')}
                </div>
              </div>
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                <div className="font-mono text-[10px] uppercase text-slate-500">
                  Shifted-Out Bit Stream (SO)
                </div>
                <div className="mt-1 font-mono text-sm font-semibold text-emerald-300 tabular-nums truncate">
                  {shiftedOutHistory.length > 0 ? shiftedOutHistory.join('') : 'None yet'}
                </div>
                {lastMode && (
                  <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                    Last op: {lastMode}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Cycle-by-Cycle Execution Trace Table */}
        <section className="rounded-lg border border-slate-800 bg-[#11151E]">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Cycle-by-Cycle Register Transition Log
            </h2>
            <span className="font-mono text-[11px] text-slate-400">
              Showing latest {cycleLog.length} clock edge(s)
            </span>
          </div>
          {cycleLog.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              Press <strong className="text-slate-300">Pulse CLK</strong>,{' '}
              <strong className="text-cyan-300">Shift 1 Cycle</strong>, or{' '}
              <strong className="text-blue-300">Capture 1 Cycle</strong> above to record shift-in, capture, and shift-out register transitions.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead className="border-b border-slate-800 bg-[#0E121B] text-[11px] text-slate-400">
                  <tr>
                    <th className="px-4 py-2">Cycle</th>
                    <th className="px-4 py-2">Operation</th>
                    <th className="px-4 py-2">SE</th>
                    <th className="px-4 py-2">SI</th>
                    <th className="px-4 py-2">Before [FF0..N-1]</th>
                    <th className="px-4 py-2">After [FF0..N-1]</th>
                    <th className="px-4 py-2">SO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-300">
                  {cycleLog.map((entry) => (
                    <tr key={entry.cycle} className="hover:bg-slate-800/30">
                      <td className="px-4 py-2 tabular-nums text-slate-400">#{entry.cycle}</td>
                      <td className="px-4 py-2">
                        <span
                          className={`rounded border px-2 py-0.5 text-[10px] uppercase ${
                            entry.mode === 'scan-shift'
                              ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300'
                              : 'border-blue-500/40 bg-blue-500/10 text-blue-300'
                          }`}
                        >
                          {entry.mode === 'scan-shift' ? 'Scan Shift' : 'Functional Capture'}
                        </span>
                      </td>
                      <td className="px-4 py-2 tabular-nums">{entry.se}</td>
                      <td className="px-4 py-2 tabular-nums">{entry.si}</td>
                      <td className="px-4 py-2 tabular-nums text-slate-400">{entry.before}</td>
                      <td className="px-4 py-2 tabular-nums font-semibold text-slate-100">
                        {entry.after}
                      </td>
                      <td className="px-4 py-2 tabular-nums text-cyan-300">{entry.soOut}</td>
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
