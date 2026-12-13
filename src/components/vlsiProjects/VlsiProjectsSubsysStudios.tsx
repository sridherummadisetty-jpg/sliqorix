import React, { useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import type { VlsiProjectTopic } from '../../data/vlsiProjects/types.ts';

/* ============================================================================
 * STUDIO 3: INTERMEDIATE SUBSYSTEM STUDIO (Projects 10-14)
 * ============================================================================ */
export const IntermediateSubsystemStudio: React.FC<{ topic: VlsiProjectTopic }> = ({ topic }) => {
  // Project 10: 8-bit Universal Shift Register
  const [srMode, setSrMode] = useState<'HOLD' | 'SHR' | 'SHL' | 'LOAD'>('SHR');
  const [serIn, setSerIn] = useState(1);
  const [srVal, setSrVal] = useState(0b10110010);

  // Project 11: Traffic Intersection FSM
  const [tlState, setTlState] = useState<'NS_GREEN' | 'NS_YELLOW' | 'EW_GREEN' | 'EW_YELLOW'>('NS_GREEN');
  const [tlEmerg, setTlEmerg] = useState(false);

  // Project 12: 8-Bit RISC ALU
  const [aluOp, setAluOp] = useState<'ADD' | 'SUB' | 'AND' | 'OR' | 'XOR' | 'SLT' | 'SLL' | 'SRL'>('ADD');
  const [aluA, setAluA] = useState(45);
  const [aluB, setAluB] = useState(19);

  // Project 13: UART Frame Serializer
  const [uartByte, setUartByte] = useState(0x41); // 'A'
  const [baud, setBaud] = useState(115200);
  const [parityMode, setParityMode] = useState<'NONE' | 'EVEN' | 'ODD'>('NONE');

  // Project 14: 8-Deep Ring-Buffer FIFO
  const [fifoMem, setFifoMem] = useState<Array<number | null>>([0xa1, 0xb2, null, null, null, null, null, null]);
  const [wrPtr, setWrPtr] = useState(2);
  const [rdPtr, setRdPtr] = useState(0);
  const [nextByte, setNextByte] = useState(0xc3);

  /* --- Project 10: 8-Bit Universal Shift Register --- */
  if (topic.id === 'counters-registers-shift-projects') {
    const pulseSr = () => {
      setSrVal((curr) => {
        if (srMode === 'HOLD') return curr;
        if (srMode === 'SHR') return ((serIn << 7) | (curr >> 1)) & 0xff;
        if (srMode === 'SHL') return ((curr << 1) | serIn) & 0xff;
        return 0xa5;
      });
    };

    const bits = srVal.toString(2).padStart(8, '0').split('');

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['HOLD', 'SHR', 'SHL', 'LOAD'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setSrMode(m)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
                srMode === m
                  ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
              }`}
            >
              {m === 'LOAD' ? 'LOAD (0xA5)' : m}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSerIn((v) => (v ? 0 : 1))}
            className="cursor-pointer rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 font-mono text-xs text-amber-300"
          >
            ser_in = {serIn}
          </button>
          <button
            type="button"
            onClick={pulseSr}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-1.5 font-mono text-xs font-bold text-slate-950 hover:bg-cyan-400"
          >
            <Play className="h-3.5 w-3.5" />
            Pulse Clock ↑
          </button>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="mb-2 flex justify-between font-mono text-xs">
            <span className="text-slate-400">8-Bit Register Bus q[7:0]</span>
            <span className="font-bold tabular-nums text-cyan-300">
              0x{srVal.toString(16).toUpperCase().padStart(2, '0')} (dec {srVal})
            </span>
          </div>
          <div className="grid grid-cols-8 gap-2">
            {bits.map((b, idx) => (
              <div
                key={idx}
                className={`flex flex-col items-center rounded-lg border py-2 font-mono ${
                  b === '1'
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-800 bg-[#080C14] text-slate-500'
                }`}
              >
                <span className="text-[10px] text-slate-500">b{7 - idx}</span>
                <span className="text-base font-bold">{b}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* --- Project 11: Traffic Intersection FSM Studio --- */
  if (topic.id === 'fsm-design-projects') {
    const stepTl = () => {
      setTlState((curr) => {
        if (tlEmerg) return 'NS_YELLOW';
        if (curr === 'NS_GREEN') return 'NS_YELLOW';
        if (curr === 'NS_YELLOW') return 'EW_GREEN';
        if (curr === 'EW_GREEN') return 'EW_YELLOW';
        return 'NS_GREEN';
      });
    };

    const nsColor = tlState === 'NS_GREEN' ? 'GREEN' : tlState === 'NS_YELLOW' ? 'YELLOW' : 'RED';
    const ewColor = tlState === 'EW_GREEN' ? 'GREEN' : tlState === 'EW_YELLOW' ? 'YELLOW' : 'RED';

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTlEmerg((v) => !v)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
              tlEmerg ? 'border-rose-500 bg-rose-500/20 text-rose-300' : 'border-slate-700 bg-[#0B0F17] text-slate-400'
            }`}
          >
            emergency_override = {tlEmerg ? 1 : 0}
          </button>
          <button
            type="button"
            onClick={stepTl}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-1.5 font-mono text-xs font-bold text-slate-950 hover:bg-cyan-400"
          >
            <Play className="h-3.5 w-3.5" />
            Next Timer Tick ↑
          </button>
          <button
            type="button"
            onClick={() => {
              setTlEmerg(false);
              setTlState('NS_GREEN');
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 font-mono text-xs text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <span className="ml-auto font-mono text-xs font-bold text-emerald-400">
            SVA !(NS_G &amp;&amp; EW_G): PASS
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4 text-center font-mono">
            <div className="text-[10px] uppercase text-slate-500">North-South Signal</div>
            <div className="mt-2 flex justify-center gap-2">
              {(['RED', 'YELLOW', 'GREEN'] as const).map((c) => (
                <span
                  key={c}
                  className={`h-6 w-6 rounded-full border ${
                    nsColor === c
                      ? c === 'GREEN'
                        ? 'border-emerald-300 bg-emerald-400'
                        : c === 'YELLOW'
                        ? 'border-amber-200 bg-amber-400'
                        : 'border-rose-300 bg-rose-500'
                      : 'border-slate-700 bg-slate-900'
                  }`}
                />
              ))}
            </div>
            <div className="mt-2 text-xs font-bold text-white">{nsColor}</div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-lg border border-slate-800 bg-[#0B0F17] p-4 font-mono">
            <div className="text-[10px] uppercase text-slate-500">Current FSM State</div>
            <div className="mt-1 text-base font-bold text-cyan-300">{tlState}</div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4 text-center font-mono">
            <div className="text-[10px] uppercase text-slate-500">East-West Signal</div>
            <div className="mt-2 flex justify-center gap-2">
              {(['RED', 'YELLOW', 'GREEN'] as const).map((c) => (
                <span
                  key={c}
                  className={`h-6 w-6 rounded-full border ${
                    ewColor === c
                      ? c === 'GREEN'
                        ? 'border-emerald-300 bg-emerald-400'
                        : c === 'YELLOW'
                        ? 'border-amber-200 bg-amber-400'
                        : 'border-rose-300 bg-rose-500'
                      : 'border-slate-700 bg-slate-900'
                  }`}
                />
              ))}
            </div>
            <div className="mt-2 text-xs font-bold text-white">{ewColor}</div>
          </div>
        </div>
      </div>
    );
  }

  /* --- Project 12: 8-Bit RISC ALU Workbench --- */
  if (topic.id === 'alu-design-implementation') {
    const s8 = (n: number) => (n >= 128 ? n - 256 : n);
    let y = 0;
    let carry = 0;
    let ovf = 0;
    if (aluOp === 'ADD') {
      const w = aluA + aluB;
      y = w & 0xff;
      carry = (w >> 8) & 1;
      ovf = (((aluA >> 7) & 1) === ((aluB >> 7) & 1)) && (((y >> 7) & 1) !== ((aluA >> 7) & 1)) ? 1 : 0;
    } else if (aluOp === 'SUB') {
      const bEff = (~aluB) & 0xff;
      const w = aluA + bEff + 1;
      y = w & 0xff;
      carry = (w >> 8) & 1;
      ovf = (((aluA >> 7) & 1) === ((bEff >> 7) & 1)) && (((y >> 7) & 1) !== ((aluA >> 7) & 1)) ? 1 : 0;
    } else if (aluOp === 'AND') y = aluA & aluB;
    else if (aluOp === 'OR') y = aluA | aluB;
    else if (aluOp === 'XOR') y = aluA ^ aluB;
    else if (aluOp === 'SLT') y = s8(aluA) < s8(aluB) ? 1 : 0;
    else if (aluOp === 'SLL') y = (aluA << (aluB & 7)) & 0xff;
    else y = (aluA >>> (aluB & 7)) & 0xff;

    const zero = y === 0 ? 1 : 0;
    const neg = (y >> 7) & 1;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {(['ADD', 'SUB', 'AND', 'OR', 'XOR', 'SLT', 'SLL', 'SRL'] as const).map((op) => (
            <button
              key={op}
              type="button"
              onClick={() => setAluOp(op)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
                aluOp === op
                  ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
              }`}
            >
              {op}
            </button>
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-400">Operand A[7:0]</span>
                <span className="font-bold tabular-nums text-sky-300">
                  0x{aluA.toString(16).toUpperCase().padStart(2, '0')} (dec {aluA} / s8 {s8(aluA)})
                </span>
              </div>
              <input type="range" min={0} max={255} step={1} value={aluA} onChange={(e) => setAluA(Number(e.target.value))} className="mt-1 w-full accent-sky-400" />
            </div>
            <div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-400">Operand B[7:0]</span>
                <span className="font-bold tabular-nums text-amber-300">
                  0x{aluB.toString(16).toUpperCase().padStart(2, '0')} (dec {aluB} / s8 {s8(aluB)})
                </span>
              </div>
              <input type="range" min={0} max={255} step={1} value={aluB} onChange={(e) => setAluB(Number(e.target.value))} className="mt-1 w-full accent-amber-400" />
            </div>
          </div>

          <div className="space-y-2 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 font-mono text-xs">
            <div className="text-[10px] uppercase text-slate-500">ALU Result Y[7:0] ({aluOp})</div>
            <div className="text-lg font-bold tabular-nums text-emerald-400">
              0x{y.toString(16).toUpperCase().padStart(2, '0')} · 8&apos;b{y.toString(2).padStart(8, '0')}
            </div>
            <div className="grid grid-cols-4 gap-2 pt-2">
              {[
                ['Z (Zero)', zero],
                ['C (Carry)', carry],
                ['N (Neg)', neg],
                ['V (Ovf)', ovf],
              ].map(([lbl, val]) => (
                <div key={String(lbl)} className="rounded border border-slate-800 bg-[#080C14] p-2 text-center">
                  <div className="text-[9px] text-slate-500">{lbl}</div>
                  <div className={`mt-0.5 text-sm font-bold ${val ? 'text-amber-300' : 'text-slate-400'}`}>{val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* --- Project 13: Interactive UART Frame Serializer --- */
  if (topic.id === 'uart-communication-system-design') {
    const dataBits = Array.from({ length: 8 }, (_, i) => (uartByte >> i) & 1); // LSB first
    const ones = dataBits.reduce((a, b) => a + b, 0);
    const parityBit = parityMode === 'EVEN' ? ones % 2 : parityMode === 'ODD' ? (ones + 1) % 2 : null;
    const frame: Array<{ lbl: string; bit: number; col: string }> = [
      { lbl: 'IDLE', bit: 1, col: '#64748b' },
      { lbl: 'START', bit: 0, col: '#fbbf24' },
      ...dataBits.map((b, i) => ({ lbl: `D${i}`, bit: b, col: '#22d3ee' })),
      ...(parityBit !== null ? [{ lbl: 'PAR', bit: parityBit, col: '#a78bfa' }] : []),
      { lbl: 'STOP', bit: 1, col: '#34d399' },
    ];
    const clksPerBit = Math.round(50_000_000 / baud);
    const stepW = 580 / frame.length;
    const pts: string[] = [];
    frame.forEach((f, i) => {
      const x0 = 30 + i * stepW;
      const x1 = x0 + stepW;
      const y = f.bit ? 34 : 94;
      pts.push(`${x0.toFixed(1)},${y}`, `${x1.toFixed(1)},${y}`);
    });

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              { lbl: "'A' (0x41)", val: 0x41 },
              { lbl: "'Z' (0x5A)", val: 0x5a },
              { lbl: '0xA5', val: 0xa5 },
              { lbl: '0x3C', val: 0x3c },
            ].map((p) => (
              <button
                key={p.lbl}
                type="button"
                onClick={() => setUartByte(p.val)}
                className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-xs ${
                  uartByte === p.val
                    ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
                    : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
                }`}
              >
                {p.lbl}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {([9600, 57600, 115200] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBaud(b)}
                className={`cursor-pointer rounded-md border px-2 py-1 font-mono text-[11px] tabular-nums ${
                  baud === b ? 'border-amber-500 bg-amber-500/15 text-amber-300' : 'border-slate-800 bg-[#0B0F17] text-slate-400'
                }`}
              >
                {b} bps
              </button>
            ))}
            {(['NONE', 'EVEN', 'ODD'] as const).map((pm) => (
              <button
                key={pm}
                type="button"
                onClick={() => setParityMode(pm)}
                className={`cursor-pointer rounded-md border px-2 py-1 font-mono text-[11px] ${
                  parityMode === pm ? 'border-violet-500 bg-violet-500/15 text-violet-300' : 'border-slate-800 bg-[#0B0F17] text-slate-400'
                }`}
              >
                {pm}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#080C14] p-3">
          <svg viewBox="0 0 640 132" className="h-auto w-full" role="img" aria-label="UART serial frame waveform">
            {frame.map((f, i) => {
              const x = 30 + i * stepW;
              return (
                <g key={i}>
                  <line x1={x} y1="22" x2={x} y2="104" stroke="#1e293b" strokeDasharray="3 3" />
                  <text x={x + stepW / 2} y="118" textAnchor="middle" fill={f.col} fontSize="9.5" fontWeight="700" fontFamily="ui-monospace, monospace">
                    {f.lbl}
                  </text>
                  <text x={x + stepW / 2} y="20" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="ui-monospace, monospace">
                    {f.bit}
                  </text>
                </g>
              );
            })}
            <polyline fill="none" stroke="#22d3ee" strokeWidth="2.5" points={pts.join(' ')} />
          </svg>
        </div>

        <div className="grid grid-cols-3 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3 font-mono text-xs">
          <div>
            <div className="text-[10px] text-slate-500">CLKS_PER_BIT @ 50 MHz</div>
            <div className="mt-0.5 font-bold tabular-nums text-amber-300">{clksPerBit} clocks</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500">Bit Duration</div>
            <div className="mt-0.5 font-bold tabular-nums text-cyan-300">{(1e6 / baud).toFixed(2)} µs</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500">Frame Format</div>
            <div className="mt-0.5 font-bold text-emerald-400">
              8{parityMode[0]}1 ({frame.length - 1} bits/byte)
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* --- Project 14: 8-Deep Ring-Buffer Gray-Code FIFO --- */
  const isEmpty = wrPtr === rdPtr;
  const isFull = ((wrPtr >> 3) !== (rdPtr >> 3)) && ((wrPtr & 7) === (rdPtr & 7));
  const occ = (wrPtr - rdPtr + 16) & 0xf;
  const toGray4 = (n: number) => (n ^ (n >> 1)).toString(2).padStart(4, '0');

  const doPush = () => {
    if (isFull) return;
    const slot = wrPtr & 7;
    setFifoMem((prev) => prev.map((v, i) => (i === slot ? nextByte : v)));
    setWrPtr((p) => (p + 1) & 0xf);
    setNextByte((b) => (b + 0x11) & 0xff);
  };

  const doPop = () => {
    if (isEmpty) return;
    const slot = rdPtr & 7;
    setFifoMem((prev) => prev.map((v, i) => (i === slot ? null : v)));
    setRdPtr((p) => (p + 1) & 0xf);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={isFull}
          onClick={doPush}
          className="cursor-pointer rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-3 py-1.5 font-mono text-xs font-bold text-emerald-300 hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Write 0x{nextByte.toString(16).toUpperCase().padStart(2, '0')}
        </button>
        <button
          type="button"
          disabled={isEmpty}
          onClick={doPop}
          className="cursor-pointer rounded-lg border border-sky-500/50 bg-sky-500/15 px-3 py-1.5 font-mono text-xs font-bold text-sky-300 hover:bg-sky-500/25 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Read Oldest Byte
        </button>
        <button
          type="button"
          onClick={() => {
            setFifoMem([null, null, null, null, null, null, null, null]);
            setWrPtr(0);
            setRdPtr(0);
          }}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 font-mono text-xs text-slate-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
        <span className="ml-auto font-mono text-xs font-bold">
          {isFull ? (
            <span className="text-amber-300">FULL (8/8)</span>
          ) : isEmpty ? (
            <span className="text-sky-300">EMPTY (0/8)</span>
          ) : (
            <span className="text-emerald-400">ACTIVE ({occ}/8)</span>
          )}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {fifoMem.map((val, idx) => {
          const isWr = (wrPtr & 7) === idx;
          const isRd = (rdPtr & 7) === idx;
          return (
            <div
              key={idx}
              className={`rounded-lg border p-2.5 text-center font-mono ${
                val !== null
                  ? 'border-cyan-500/50 bg-cyan-500/10 text-white'
                  : 'border-slate-800 bg-[#080C14] text-slate-600'
              }`}
            >
              <div className="text-[10px] text-slate-500">[{idx}]</div>
              <div className="mt-1 text-xs font-bold">
                {val !== null ? `0x${val.toString(16).toUpperCase().padStart(2, '0')}` : '—'}
              </div>
              <div className="mt-1 text-[9px] font-bold">
                {isWr && <span className="text-emerald-400">WR </span>}
                {isRd && <span className="text-amber-300">RD</span>}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3 font-mono text-xs">
        <div>
          <span className="text-slate-500">wr_ptr (Bin / Gray): </span>
          <span className="font-bold text-emerald-300">
            {wrPtr.toString(2).padStart(4, '0')} / {toGray4(wrPtr)}
          </span>
        </div>
        <div>
          <span className="text-slate-500">rd_ptr (Bin / Gray): </span>
          <span className="font-bold text-amber-300">
            {rdPtr.toString(2).padStart(4, '0')} / {toGray4(rdPtr)}
          </span>
        </div>
      </div>
    </div>
  );
};
