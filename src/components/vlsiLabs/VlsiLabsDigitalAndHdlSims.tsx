import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Play, RotateCcw } from 'lucide-react';
import type { VlsiLabTopic } from '../../data/vlsiLabs/types.ts';

/* ============================================================================
 * SUITE 3: DIGITAL ELECTRONICS & CIRCUIT LABS (Labs 09-13)
 * ============================================================================ */
export const DigitalCircuitSimSuite: React.FC<{ topic: VlsiLabTopic }> = ({ topic }) => {
  // Lab 09: RC Transient state
  const [vs, setVs] = useState(3.3);
  const [rOhm, setROhm] = useState(1000);
  const [cPf, setCPf] = useState(200);

  // Lab 10: Logic Gates state
  const [gateType, setGateType] = useState<'AND' | 'OR' | 'NAND' | 'NOR' | 'XOR' | 'XNOR'>('NAND');
  const [inA, setInA] = useState(1);
  const [inB, setInB] = useState(0);

  // Lab 11: Combinational Adder / 4:1 MUX state
  const [combMode, setCombMode] = useState<'adder' | 'mux'>('adder');
  const [faA, setFaA] = useState(1);
  const [faB, setFaB] = useState(1);
  const [faCin, setFaCin] = useState(0);
  const [muxSel, setMuxSel] = useState(2);
  const [muxData, setMuxData] = useState([0, 1, 1, 0]);

  // Lab 12: D-Flip-Flop Recorder state
  const [dffD, setDffD] = useState(1);
  const [dffEn, setDffEn] = useState(1);
  const [dffRstN, setDffRstN] = useState(1);
  const [dffHistory, setDffHistory] = useState<Array<{ d: number; en: number; rstN: number; q: number }>>([
    { d: 0, en: 1, rstN: 0, q: 0 },
    { d: 1, en: 1, rstN: 1, q: 1 },
    { d: 0, en: 1, rstN: 1, q: 0 },
    { d: 1, en: 0, rstN: 1, q: 0 },
  ]);

  // Lab 13: 4-Bit Counter & Moore FSM state
  const [fsmState, setFsmState] = useState<'IDLE' | 'LOAD' | 'EXEC' | 'DONE'>('IDLE');
  const [counterVal, setCounterVal] = useState(0);
  const [fsmStart, setFsmStart] = useState(true);
  const [fsmAbort, setFsmAbort] = useState(false);

  /* --- Lab 09: Ohm's Law & RC Transient Simulator --- */
  if (topic.id === 'basic-electrical-circuit-simulator') {
    const tauNs = (rOhm * cPf) / 1000; // R(ohm)*C(pF) = ps -> /1000 = ns
    const t50Ns = 0.693 * tauNs;
    const iPeakMa = (vs / rOhm) * 1000;
    const energyPj = 0.5 * cPf * vs * vs; // pF * V^2 = pJ
    const tMax = Math.max(500, tauNs * 5.2);

    const pts = Array.from({ length: 80 }, (_, i) => {
      const t = (i / 79) * tMax;
      const vc = vs * (1 - Math.exp(-t / Math.max(1, tauNs)));
      const x = 48 + (t / tMax) * 560;
      const y = 148 - (vc / 5.0) * 124;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');

    const tauX = 48 + (tauNs / tMax) * 560;
    const tauY = 148 - ((vs * 0.632) / 5.0) * 124;

    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-slate-800 bg-[#080C14] p-3">
          <svg viewBox="0 0 640 170" className="h-auto w-full" role="img" aria-label="RC capacitor charging curve">
            <line x1="48" y1="148" x2="608" y2="148" stroke="#334155" />
            <line x1="48" y1="20" x2="48" y2="148" stroke="#334155" />
            <line
              x1="48"
              y1={148 - (vs / 5.0) * 124}
              x2="608"
              y2={148 - (vs / 5.0) * 124}
              stroke="#475569"
              strokeDasharray="4 4"
            />
            <polyline fill="none" stroke="#38bdf8" strokeWidth="2.6" points={pts} />
            <line x1={tauX} y1={tauY} x2={tauX} y2="148" stroke="#fbbf24" strokeDasharray="3 3" />
            <circle cx={tauX} cy={tauY} r="5" fill="#fbbf24" stroke="#080C14" strokeWidth="1.5" />
            <text x={Math.min(510, tauX + 8)} y={tauY + 4} fill="#fbbf24" fontSize="10" fontFamily="ui-monospace, monospace">
              1τ ({tauNs.toFixed(0)}ns · 63.2%)
            </text>
            <text x="52" y="164" fill="#64748b" fontSize="9.5" fontFamily="ui-monospace, monospace">
              t = 0 ns
            </text>
            <text x="530" y="164" fill="#64748b" fontSize="9.5" fontFamily="ui-monospace, monospace">
              t = {tMax.toFixed(0)} ns
            </text>
          </svg>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-400">Source Step Voltage (V_S)</span>
                <span className="font-semibold tabular-nums text-sky-300">{vs.toFixed(1)} V</span>
              </div>
              <input type="range" min={1.0} max={5.0} step={0.1} value={vs} onChange={(e) => setVs(Number(e.target.value))} className="mt-1 w-full accent-sky-400" />
            </div>
            <div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-400">Series Resistance (R)</span>
                <span className="font-semibold tabular-nums text-amber-300">{rOhm} Ω</span>
              </div>
              <input type="range" min={100} max={5000} step={100} value={rOhm} onChange={(e) => setROhm(Number(e.target.value))} className="mt-1 w-full accent-amber-400" />
            </div>
            <div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-400">Load Capacitance (C)</span>
                <span className="font-semibold tabular-nums text-cyan-300">{cPf} pF</span>
              </div>
              <input type="range" min={20} max={1000} step={20} value={cPf} onChange={(e) => setCPf(Number(e.target.value))} className="mt-1 w-full accent-cyan-400" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div>
              <div className="font-mono text-[10px] uppercase text-slate-500">Time Constant (τ = RC)</div>
              <div className="mt-1 font-mono text-base font-bold tabular-nums text-amber-300">{tauNs.toFixed(1)} ns</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-slate-500">50% Delay (0.69·RC)</div>
              <div className="mt-1 font-mono text-base font-bold tabular-nums text-sky-300">{t50Ns.toFixed(1)} ns</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-slate-500">Peak Inrush Current</div>
              <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-emerald-300">{iPeakMa.toFixed(2)} mA</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-slate-500">Stored Energy (½CV²)</div>
              <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-200">{energyPj.toFixed(0)} pJ</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* --- Lab 10: Logic Gates & Boolean Algebra Simulator --- */
  if (topic.id === 'logic-gates-boolean-algebra-simulator') {
    const evalGate = (g: typeof gateType, a: number, b: number): number => {
      switch (g) {
        case 'AND': return a & b;
        case 'OR': return a | b;
        case 'NAND': return (a & b) ? 0 : 1;
        case 'NOR': return (a | b) ? 0 : 1;
        case 'XOR': return a ^ b;
        case 'XNOR': return (a ^ b) ? 0 : 1;
      }
    };
    const outY = evalGate(gateType, inA, inB);
    const exprMap: Record<typeof gateType, string> = {
      AND: 'Y = A · B',
      OR: 'Y = A + B',
      NAND: 'Y = ¬(A · B)',
      NOR: 'Y = ¬(A + B)',
      XOR: 'Y = A ⊕ B',
      XNOR: 'Y = ¬(A ⊕ B)',
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {(['AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGateType(g)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                gateType === g
                  ? 'border-sky-500 bg-sky-500/15 text-sky-300'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-lg border border-slate-800 bg-[#080C14] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setInA((v) => (v ? 0 : 1))}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
                    inA ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300' : 'border-slate-700 bg-[#0E1420] text-slate-400'
                  }`}
                >
                  A = {inA}
                </button>
                <button
                  type="button"
                  onClick={() => setInB((v) => (v ? 0 : 1))}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
                    inB ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300' : 'border-slate-700 bg-[#0E1420] text-slate-400'
                  }`}
                >
                  B = {inB}
                </button>
              </div>
              <span className="font-mono text-xs font-semibold text-sky-300">{exprMap[gateType]}</span>
            </div>

            <svg viewBox="0 0 360 120" className="h-auto w-full" role="img" aria-label={`${gateType} logic gate simulator`}>
              <line x1="20" y1="40" x2="120" y2="40" stroke={inA ? '#34d399' : '#475569'} strokeWidth="3" />
              <line x1="20" y1="80" x2="120" y2="80" stroke={inB ? '#34d399' : '#475569'} strokeWidth="3" />
              <line x1="230" y1="60" x2="335" y2="60" stroke={outY ? '#34d399' : '#475569'} strokeWidth="3" />
              <rect x="120" y="24" width="110" height="72" rx="16" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.2" />
              {(gateType === 'NAND' || gateType === 'NOR' || gateType === 'XNOR') && (
                <circle cx="236" cy="60" r="6" fill="#080C14" stroke="#38bdf8" strokeWidth="2.2" />
              )}
              <text x="175" y="65" textAnchor="middle" fill="#ffffff" fontSize="15" fontWeight="700" fontFamily="ui-monospace, monospace">
                {gateType}
              </text>
              <text x="26" y="32" fill={inA ? '#34d399' : '#94a3b8'} fontSize="11" fontFamily="ui-monospace, monospace">
                A={inA}
              </text>
              <text x="26" y="72" fill={inB ? '#34d399' : '#94a3b8'} fontSize="11" fontFamily="ui-monospace, monospace">
                B={inB}
              </text>
              <text x="292" y="50" fill={outY ? '#34d399' : '#94a3b8'} fontSize="12" fontWeight="700" fontFamily="ui-monospace, monospace">
                Y={outY}
              </text>
            </svg>
          </div>

          {/* Truth Table */}
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div className="mb-2 font-mono text-[11px] uppercase text-slate-400">
              Live Truth Table ({gateType})
            </div>
            <table className="w-full font-mono text-xs tabular-nums">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500">
                  <th className="py-1.5 text-left">A</th>
                  <th className="py-1.5 text-left">B</th>
                  <th className="py-1.5 text-left">Y</th>
                  <th className="py-1.5 text-right">State</th>
                </tr>
              </thead>
              <tbody>
                {[
                  [0, 0],
                  [0, 1],
                  [1, 0],
                  [1, 1],
                ].map(([a, b]) => {
                  const y = evalGate(gateType, a, b);
                  const active = a === inA && b === inB;
                  return (
                    <tr
                      key={`${a}-${b}`}
                      onClick={() => {
                        setInA(a);
                        setInB(b);
                      }}
                      className={`cursor-pointer border-b border-slate-800/60 ${
                        active ? 'bg-sky-500/15 text-white' : 'text-slate-400 hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-1.5">{a}</td>
                      <td className="py-1.5">{b}</td>
                      <td className={`py-1.5 font-bold ${y ? 'text-emerald-400' : 'text-slate-400'}`}>{y}</td>
                      <td className="py-1.5 text-right text-[10px]">{active ? 'ACTIVE' : ''}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  /* --- Lab 11: Combinational Logic (Full Adder & 4:1 MUX) --- */
  if (topic.id === 'combinational-logic-design-lab') {
    const pBit = faA ^ faB;
    const gBit = faA & faB;
    const sumBit = pBit ^ faCin;
    const coutBit = gBit | (pBit & faCin);

    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          {([
            ['adder', '1-Bit Full Adder'],
            ['mux', '4:1 Multiplexer'],
          ] as const).map(([m, lbl]) => (
            <button
              key={m}
              type="button"
              onClick={() => setCombMode(m)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs ${
                combMode === m
                  ? 'border-sky-500 bg-sky-500/15 text-sky-300'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        {combMode === 'adder' ? (
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
              <div className="mb-3 font-mono text-xs text-slate-400">Toggle Binary Inputs</div>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'A', val: faA, toggle: () => setFaA((v) => (v ? 0 : 1)) },
                  { label: 'B', val: faB, toggle: () => setFaB((v) => (v ? 0 : 1)) },
                  { label: 'C_in', val: faCin, toggle: () => setFaCin((v) => (v ? 0 : 1)) },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={btn.toggle}
                    className={`cursor-pointer rounded-lg border px-3.5 py-2 font-mono text-xs font-bold ${
                      btn.val
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                        : 'border-slate-700 bg-[#0E1420] text-slate-400'
                    }`}
                  >
                    {btn.label} = {btn.val}
                  </button>
                ))}
              </div>
              <div className="mt-3 font-mono text-xs text-slate-400">
                Decimal check: {faA} + {faB} + {faCin} ={' '}
                <span className="font-bold text-amber-300">{faA + faB + faCin}</span> (binary{' '}
                <span className="text-emerald-300">
                  {coutBit}
                  {sumBit}
                </span>
                )
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
              <div>
                <div className="font-mono text-[10px] uppercase text-slate-500">Propagate (P = A⊕B)</div>
                <div className="mt-1 font-mono text-lg font-bold tabular-nums text-sky-300">{pBit}</div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-slate-500">Generate (G = A·B)</div>
                <div className="mt-1 font-mono text-lg font-bold tabular-nums text-violet-300">{gBit}</div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-slate-500">Sum (P ⊕ C_in)</div>
                <div className="mt-1 font-mono text-lg font-bold tabular-nums text-emerald-400">{sumBit}</div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-slate-500">Carry Out (C_out)</div>
                <div className="mt-1 font-mono text-lg font-bold tabular-nums text-amber-300">{coutBit}</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
              <div className="font-mono text-xs text-slate-400">Select Channel S[1:0]</div>
              <div className="flex gap-2">
                {[0, 1, 2, 3].map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setMuxSel(idx)}
                    className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
                      muxSel === idx
                        ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                        : 'border-slate-700 bg-[#0E1420] text-slate-400'
                    }`}
                  >
                    {idx.toString(2).padStart(2, '0')} (D{idx})
                  </button>
                ))}
              </div>
              <div className="font-mono text-xs text-slate-400">Toggle Data Inputs D0..D3</div>
              <div className="flex gap-2">
                {muxData.map((val, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setMuxData((prev) => prev.map((v, i) => (i === idx ? (v ? 0 : 1) : v)))
                    }
                    className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
                      val
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                        : 'border-slate-700 bg-[#0E1420] text-slate-400'
                    }`}
                  >
                    D{idx}={val}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-center rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
              <div className="font-mono text-[10px] uppercase text-slate-500">
                Selected Routed Channel
              </div>
              <div className="mt-1 font-mono text-sm text-amber-300">
                S[1:0] = 2&apos;b{muxSel.toString(2).padStart(2, '0')} → Routing D{muxSel}
              </div>
              <div className="mt-3 font-mono text-2xl font-bold tabular-nums text-emerald-400">
                Y = {muxData[muxSel]}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* --- Lab 12: Sequential D-Flip-Flop Live Waveform Recorder --- */
  if (topic.id === 'sequential-logic-flipflop-sim-lab') {
    const pulseClock = () => {
      setDffHistory((prev) => {
        const lastQ = prev[prev.length - 1]?.q ?? 0;
        const nextQ = dffRstN === 0 ? 0 : dffEn === 1 ? dffD : lastQ;
        return [...prev.slice(-7), { d: dffD, en: dffEn, rstN: dffRstN, q: nextQ }];
      });
    };

    const currentQ = dffHistory[dffHistory.length - 1]?.q ?? 0;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDffD((v) => (v ? 0 : 1))}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
              dffD ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300' : 'border-slate-700 bg-[#0B0F17] text-slate-400'
            }`}
          >
            D = {dffD}
          </button>
          <button
            type="button"
            onClick={() => setDffEn((v) => (v ? 0 : 1))}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
              dffEn ? 'border-sky-500 bg-sky-500/15 text-sky-300' : 'border-slate-700 bg-[#0B0F17] text-slate-400'
            }`}
          >
            EN = {dffEn}
          </button>
          <button
            type="button"
            onClick={() => setDffRstN((v) => (v ? 0 : 1))}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
              dffRstN === 0
                ? 'border-rose-500 bg-rose-500/20 text-rose-300'
                : 'border-slate-700 bg-[#0B0F17] text-slate-300'
            }`}
          >
            RST_N = {dffRstN} {dffRstN === 0 ? '(ASSERTED)' : '(INACTIVE)'}
          </button>
          <button
            type="button"
            onClick={pulseClock}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-1.5 font-mono text-xs font-bold text-slate-950 transition-colors hover:bg-sky-400"
          >
            <Play className="h-3.5 w-3.5" />
            Pulse Clock ↑
          </button>
          <button
            type="button"
            onClick={() => setDffHistory([{ d: 0, en: 1, rstN: 0, q: 0 }])}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 font-mono text-xs text-slate-400 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            Clear
          </button>
          <span className="ml-auto font-mono text-sm font-bold tabular-nums text-emerald-400">
            Stored Q = {currentQ}
          </span>
        </div>

        {/* Multi-cycle live SVG waveform */}
        <div className="rounded-lg border border-slate-800 bg-[#080C14] p-3">
          <svg viewBox="0 0 640 164" className="h-auto w-full" role="img" aria-label="D-Flip-Flop live waveform trace">
            {['CLK', 'RST_N', 'D', 'Q'].map((sig, rowIdx) => {
              const baseY = 34 + rowIdx * 36;
              const color =
                sig === 'CLK' ? '#94a3b8' : sig === 'RST_N' ? '#fb7185' : sig === 'D' ? '#22d3ee' : '#34d399';
              const stepW = 550 / Math.max(4, dffHistory.length);
              const pts: string[] = [];

              dffHistory.forEach((h, i) => {
                const x0 = 64 + i * stepW;
                const xm = x0 + stepW * 0.5;
                const x1 = x0 + stepW;
                if (sig === 'CLK') {
                  pts.push(`${x0},${baseY}`, `${x0},${baseY - 18}`, `${xm},${baseY - 18}`, `${xm},${baseY}`, `${x1},${baseY}`);
                } else {
                  const val = sig === 'RST_N' ? h.rstN : sig === 'D' ? h.d : h.q;
                  const y = val ? baseY - 18 : baseY;
                  pts.push(`${x0},${y}`, `${x1},${y}`);
                }
              });

              return (
                <g key={sig}>
                  <text x="10" y={baseY - 4} fill={color} fontSize="11" fontWeight="700" fontFamily="ui-monospace, monospace">
                    {sig}
                  </text>
                  <line x1="64" y1={baseY + 4} x2="618" y2={baseY + 4} stroke="#1e293b" strokeWidth="0.7" />
                  <polyline fill="none" stroke={color} strokeWidth="2.2" points={pts.join(' ')} />
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  }

  /* --- Lab 13: 4-Bit Counter & 4-State Moore FSM Lab --- */
  const stepFsm = () => {
    setCounterVal((c) => (c + 1) & 0xf);
    setFsmState((curr) => {
      if (fsmAbort) return 'IDLE';
      if (curr === 'IDLE') return fsmStart ? 'LOAD' : 'IDLE';
      if (curr === 'LOAD') return 'EXEC';
      if (curr === 'EXEC') return 'DONE';
      return 'IDLE';
    });
  };

  const resetFsm = () => {
    setFsmState('IDLE');
    setCounterVal(0);
  };

  const states: Array<{ id: 'IDLE' | 'LOAD' | 'EXEC' | 'DONE'; x: number; out: string }> = [
    { id: 'IDLE', x: 75, out: 'busy=0 done=0' },
    { id: 'LOAD', x: 225, out: 'busy=1 done=0' },
    { id: 'EXEC', x: 375, out: 'busy=1 done=0' },
    { id: 'DONE', x: 525, out: 'busy=0 done=1' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFsmStart((v) => !v)}
          className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
            fsmStart ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300' : 'border-slate-700 bg-[#0B0F17] text-slate-400'
          }`}
        >
          start = {fsmStart ? 1 : 0}
        </button>
        <button
          type="button"
          onClick={() => setFsmAbort((v) => !v)}
          className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
            fsmAbort ? 'border-rose-500 bg-rose-500/15 text-rose-300' : 'border-slate-700 bg-[#0B0F17] text-slate-400'
          }`}
        >
          abort = {fsmAbort ? 1 : 0}
        </button>
        <button
          type="button"
          onClick={stepFsm}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-1.5 font-mono text-xs font-bold text-slate-950 hover:bg-sky-400"
        >
          <Play className="h-3.5 w-3.5" />
          Pulse Clock ↑
        </button>
        <button
          type="button"
          onClick={resetFsm}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 font-mono text-xs text-slate-300 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#080C14] p-3">
        <svg viewBox="0 0 600 124" className="h-auto w-full" role="img" aria-label="4-State Moore FSM diagram">
          {[0, 1, 2].map((i) => (
            <line key={i} x1={115 + i * 150} y1="54" x2={185 + i * 150} y2="54" stroke="#475569" strokeWidth="2" />
          ))}
          <path d="M 525 88 Q 300 122 75 88" fill="none" stroke="#475569" strokeWidth="1.6" strokeDasharray="4 3" />
          {states.map((st) => {
            const active = st.id === fsmState;
            return (
              <g key={st.id}>
                <circle
                  cx={st.x}
                  cy="54"
                  r="34"
                  fill={active ? '#0c273b' : '#0f172a'}
                  stroke={active ? '#38bdf8' : '#334155'}
                  strokeWidth={active ? 2.6 : 1.5}
                />
                <text x={st.x} y="52" textAnchor="middle" fill={active ? '#ffffff' : '#94a3b8'} fontSize="12" fontWeight="700" fontFamily="ui-monospace, monospace">
                  {st.id}
                </text>
                <text x={st.x} y="67" textAnchor="middle" fill={active ? '#38bdf8' : '#64748b'} fontSize="8.5" fontFamily="ui-monospace, monospace">
                  {st.out}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 font-mono text-xs">
        <div>
          <div className="text-[10px] uppercase text-slate-500">Active Moore State</div>
          <div className="mt-1 text-base font-bold text-sky-300">{fsmState}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-slate-500">4-Bit Binary Counter</div>
          <div className="mt-1 text-base font-bold tabular-nums text-emerald-400">
            4&apos;b{counterVal.toString(2).padStart(4, '0')} (0x{counterVal.toString(16).toUpperCase()})
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-slate-500">Moore Output Flags</div>
          <div className="mt-1 text-sm font-semibold text-amber-300">
            busy={fsmState === 'LOAD' || fsmState === 'EXEC' ? 1 : 0} · done={fsmState === 'DONE' ? 1 : 0}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * SUITE 4: HDL CODING & VERIFICATION LABS (Labs 14-17)
 * ============================================================================ */
export const HdlVerifSimSuite: React.FC<{ topic: VlsiLabTopic }> = ({ topic }) => {
  // Lab 14: Live SystemVerilog Lint Lab
  const [rtlTemplate, setRtlTemplate] = useState<'adder' | 'enc' | 'shift'>('adder');
  const [bugLatch, setBugLatch] = useState(false);
  const [bugBlocking, setBugBlocking] = useState(false);
  const [bugWidth, setBugWidth] = useState(false);

  // Lab 15: 8-Cycle AXI-Stream Waveform Viewer
  const [cycle, setCycle] = useState(3);

  // Lab 16: Virtual FIFO Testbench + SVA + Coverage
  const [fifoDepth, setFifoDepth] = useState(1);
  const [injectBug, setInjectBug] = useState(false);
  const [svaFails, setSvaFails] = useState(0);
  const [lastEvent, setLastEvent] = useState('Initialized 4-entry FIFO (count=1).');
  const [covBins, setCovBins] = useState({ empty: false, full: false, simRW: false, wrap: false });

  // Lab 17: Synthesis Goal Switcher
  const [synthGoal, setSynthGoal] = useState<'area' | 'balanced' | 'speed'>('balanced');
  const [bitWidth, setBitWidth] = useState<4 | 8 | 16>(8);

  /* --- Lab 14: SystemVerilog Coding & Lint Lab --- */
  if (topic.id === 'verilog-systemverilog-coding-lab') {
    const warnings: Array<{ code: string; msg: string }> = [];
    if (bugLatch) {
      warnings.push({
        code: '%Warning-LATCH',
        msg: 'always_comb block misses default assignment for `next_val` — inferred transparent latch!',
      });
    }
    if (bugBlocking) {
      warnings.push({
        code: '%Error-BLKSEQ',
        msg: 'Blocking assignment `=` inside always_ff causes simulation-synthesis race condition. Use `<=`.',
      });
    }
    if (bugWidth) {
      warnings.push({
        code: '%Warning-WIDTH',
        msg: 'Operator ADD expects 9 bits on RHS but LHS `sum_q` is 8 bits — carry bit silently truncated.',
      });
    }

    const assignOp = bugBlocking ? '=' : '<=';
    const snippet =
      rtlTemplate === 'adder'
        ? `always_ff @(posedge clk or negedge rst_n) begin\n  if (!rst_n) sum_q ${assignOp} 8'd0;\n  else        sum_q ${assignOp} ${bugWidth ? 'a + b + carry_in; // 9b -> 8b!' : 'a[7:0] + b[7:0];'}\nend\n\nalways_comb begin\n${bugLatch ? '  if (en) next_val = sum_q + 8\'d1; // missing else!' : '  next_val = sum_q;\n  if (en) next_val = sum_q + 8\'d1;'}\nend`
        : rtlTemplate === 'enc'
        ? `always_comb begin\n${bugLatch ? '  if (req[3]) idx = 2\'d3;\n  else if (req[2]) idx = 2\'d2; // incomplete!' : '  idx = 2\'d0;\n  if (req[3]) idx = 2\'d3;\n  else if (req[2]) idx = 2\'d2;\n  else if (req[1]) idx = 2\'d1;'}\nend\nalways_ff @(posedge clk) idx_q ${assignOp} ${bugWidth ? '{1\'b0, idx}; // 3b -> 2b!' : 'idx;'}`
        : `always_ff @(posedge clk or negedge rst_n) begin\n  if (!rst_n) sr_q ${assignOp} 8'd0;\n  else        sr_q ${assignOp} ${bugWidth ? '{sr_q, serial_in}; // 9b -> 8b!' : '{sr_q[6:0], serial_in};'}\nend`;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {([
              ['adder', 'Registered Adder'],
              ['enc', 'Priority Encoder'],
              ['shift', 'Shift Register'],
            ] as const).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setRtlTemplate(id)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs ${
                  rtlTemplate === id
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Inject Latch', on: bugLatch, toggle: () => setBugLatch((v) => !v) },
              { label: 'Blocking in FF', on: bugBlocking, toggle: () => setBugBlocking((v) => !v) },
              { label: 'Width Mismatch', on: bugWidth, toggle: () => setBugWidth((v) => !v) },
            ].map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={b.toggle}
                className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
                  b.on
                    ? 'border-rose-500 bg-rose-500/15 text-rose-300'
                    : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-600'
                }`}
              >
                {b.on ? 'BUG ON: ' : '+ '}
                {b.label}
              </button>
            ))}
          </div>
        </div>

        <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#080C14] p-3.5 font-mono text-xs leading-relaxed text-emerald-200">
          {snippet}
        </pre>

        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div className="mb-2 flex items-center justify-between font-mono text-xs">
            <span className="text-slate-400">$ verilator --lint-only -Wall dut.sv</span>
            <span className={warnings.length === 0 ? 'font-bold text-emerald-400' : 'font-bold text-rose-400'}>
              {warnings.length === 0 ? 'LINT CLEAN (0 ISSUES)' : `${warnings.length} LINT VIOLATION${warnings.length > 1 ? 'S' : ''}`}
            </span>
          </div>
          {warnings.length === 0 ? (
            <div className="flex items-center gap-2 font-mono text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>All combinational outputs fully assigned, non-blocking FF updates verified, bit widths aligned.</span>
            </div>
          ) : (
            <div className="space-y-1.5">
              {warnings.map((w) => (
                <div key={w.code} className="flex items-start gap-2 font-mono text-xs text-rose-300">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    <strong>{w.code}:</strong> {w.msg}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  /* --- Lab 15: 8-Cycle AXI-Stream Interactive Waveform Viewer --- */
  if (topic.id === 'rtl-simulation-waveform-analysis-lab') {
    const trace = [
      { rstN: 0, valid: 0, ready: 0, data: '00', last: 0, phase: 'RESET' },
      { rstN: 1, valid: 0, ready: 1, data: '00', last: 0, phase: 'IDLE' },
      { rstN: 1, valid: 1, ready: 1, data: 'A1', last: 0, phase: 'TRANSFER BEAT 0' },
      { rstN: 1, valid: 1, ready: 0, data: 'B2', last: 0, phase: 'BACKPRESSURE STALL' },
      { rstN: 1, valid: 1, ready: 0, data: 'B2', last: 0, phase: 'HOLD DATA (STALL)' },
      { rstN: 1, valid: 1, ready: 1, data: 'B2', last: 0, phase: 'TRANSFER BEAT 1' },
      { rstN: 1, valid: 1, ready: 1, data: 'C3', last: 1, phase: 'PACKET LAST BEAT' },
      { rstN: 1, valid: 0, ready: 1, data: '00', last: 0, phase: 'IDLE' },
    ];
    const cur = trace[cycle];
    const handshake = cur.rstN === 1 && cur.valid === 1 && cur.ready === 1;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {trace.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setCycle(i)}
                className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs tabular-nums ${
                  cycle === i
                    ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
                    : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
                }`}
              >
                C{i}
              </button>
            ))}
          </div>
          <span
            className={`font-mono text-xs font-bold ${
              handshake ? 'text-emerald-400' : cur.phase.includes('STALL') ? 'text-amber-300' : 'text-slate-300'
            }`}
          >
            Cycle {cycle}: {cur.phase}
          </span>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#080C14] p-3">
          <svg viewBox="0 0 640 184" className="h-auto w-full" role="img" aria-label="AXI-Stream 8-cycle waveform">
            {/* Highlight active cycle */}
            <rect x={80 + cycle * 68} y="10" width="68" height="164" fill="#22d3ee" opacity="0.1" />
            {['clk', 'rst_n', 'tvalid', 'tready', 'tdata'].map((sig, row) => {
              const yBase = 34 + row * 34;
              const col =
                sig === 'clk'
                  ? '#94a3b8'
                  : sig === 'rst_n'
                  ? '#fb7185'
                  : sig === 'tvalid'
                  ? '#34d399'
                  : sig === 'tready'
                  ? '#fbbf24'
                  : '#38bdf8';

              if (sig === 'tdata') {
                return (
                  <g key={sig}>
                    <text x="10" y={yBase - 4} fill={col} fontSize="10.5" fontWeight="700" fontFamily="ui-monospace, monospace">
                      tdata[7:0]
                    </text>
                    {trace.map((c, i) => (
                      <g key={i} onClick={() => setCycle(i)} className="cursor-pointer">
                        <rect
                          x={80 + i * 68 + 2}
                          y={yBase - 18}
                          width="64"
                          height="20"
                          rx="4"
                          fill={i === cycle ? '#0c273b' : '#0f172a'}
                          stroke={c.valid && c.ready ? '#34d399' : '#334155'}
                        />
                        <text
                          x={80 + i * 68 + 34}
                          y={yBase - 4}
                          textAnchor="middle"
                          fill="#e2e8f0"
                          fontSize="10"
                          fontFamily="ui-monospace, monospace"
                        >
                          0x{c.data}
                        </text>
                      </g>
                    ))}
                  </g>
                );
              }

              const pts: string[] = [];
              trace.forEach((c, i) => {
                const x0 = 80 + i * 68;
                const xm = x0 + 34;
                const x1 = x0 + 68;
                if (sig === 'clk') {
                  pts.push(`${x0},${yBase}`, `${x0},${yBase - 16}`, `${xm},${yBase - 16}`, `${xm},${yBase}`, `${x1},${yBase}`);
                } else {
                  const v = sig === 'rst_n' ? c.rstN : sig === 'tvalid' ? c.valid : c.ready;
                  const y = v ? yBase - 16 : yBase;
                  pts.push(`${x0},${y}`, `${x1},${y}`);
                }
              });

              return (
                <g key={sig}>
                  <text x="10" y={yBase - 4} fill={col} fontSize="10.5" fontWeight="700" fontFamily="ui-monospace, monospace">
                    {sig}
                  </text>
                  <polyline fill="none" stroke={col} strokeWidth="2" points={pts.join(' ')} />
                </g>
              );
            })}
          </svg>
        </div>

        <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3 font-mono text-xs sm:grid-cols-4">
          <div>
            <span className="text-[10px] text-slate-500">tvalid / tready</span>
            <div className="mt-0.5 font-bold text-slate-100">
              {cur.valid} / {cur.ready}
            </div>
          </div>
          <div>
            <span className="text-[10px] text-slate-500">tdata (Hex)</span>
            <div className="mt-0.5 font-bold text-sky-300">0x{cur.data}</div>
          </div>
          <div>
            <span className="text-[10px] text-slate-500">tlast</span>
            <div className="mt-0.5 font-bold text-amber-300">{cur.last}</div>
          </div>
          <div>
            <span className="text-[10px] text-slate-500">Beat Committed</span>
            <div className={`mt-0.5 font-bold ${handshake ? 'text-emerald-400' : 'text-slate-400'}`}>
              {handshake ? 'YES (HANDSHAKE)' : 'NO'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* --- Lab 16: Virtual FIFO Testbench + SVA + Functional Coverage --- */
  if (topic.id === 'testbench-assertions-functional-verif-lab') {
    const runOp = (op: 'push' | 'pop' | 'both') => {
      if (op === 'push') {
        if (fifoDepth >= 4) {
          if (injectBug) {
            setSvaFails((f) => f + 1);
            setLastEvent('SVA ASSERTION FAILED: p_no_overflow triggered when writing full FIFO!');
          } else {
            setLastEvent('Blocked push on full FIFO (count=4). SVA p_no_overflow PASSED.');
          }
          setCovBins((b) => ({ ...b, full: true }));
        } else {
          const next = fifoDepth + 1;
          setFifoDepth(next);
          if (next === 4) setCovBins((b) => ({ ...b, full: true }));
          setLastEvent(`Pushed word -> FIFO occupancy = ${next}/4.`);
        }
      } else if (op === 'pop') {
        if (fifoDepth <= 0) {
          setCovBins((b) => ({ ...b, empty: true }));
          setLastEvent('Blocked pop on empty FIFO (count=0). SVA p_no_underflow PASSED.');
        } else {
          const next = fifoDepth - 1;
          setFifoDepth(next);
          if (next === 0) setCovBins((b) => ({ ...b, empty: true }));
          setLastEvent(`Popped word -> FIFO occupancy = ${next}/4.`);
        }
      } else {
        setCovBins((b) => ({ ...b, simRW: true, wrap: true }));
        setLastEvent(`Simultaneous Push+Pop executed -> occupancy held at ${fifoDepth}/4 (wrap-around hit).`);
      }
    };

    const covCount = Object.values(covBins).filter(Boolean).length;
    const covPct = Math.round((covCount / 4) * 100);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => runOp('push')} className="cursor-pointer rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25">
            Push Write
          </button>
          <button type="button" onClick={() => runOp('pop')} className="cursor-pointer rounded-lg border border-sky-500/50 bg-sky-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-sky-300 hover:bg-sky-500/25">
            Pop Read
          </button>
          <button type="button" onClick={() => runOp('both')} className="cursor-pointer rounded-lg border border-violet-500/50 bg-violet-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-violet-300 hover:bg-violet-500/25">
            Simultaneous R/W
          </button>
          <button
            type="button"
            onClick={() => setInjectBug((v) => !v)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs ${
              injectBug
                ? 'border-rose-500 bg-rose-500/20 text-rose-300'
                : 'border-slate-700 bg-[#0B0F17] text-slate-400 hover:text-white'
            }`}
          >
            {injectBug ? 'RTL Overflow Bug: ON' : 'Inject Overflow Bug'}
          </button>
          <button
            type="button"
            onClick={() => {
              setFifoDepth(1);
              setSvaFails(0);
              setCovBins({ empty: false, full: false, simRW: false, wrap: false });
              setLastEvent('Reset virtual FIFO testbench.');
            }}
            className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 font-mono text-xs text-slate-400 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>

        {/* 4-Slot FIFO Visual + Coverage */}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div className="mb-2 flex justify-between font-mono text-xs">
              <span className="text-slate-400">4-Deep FIFO Occupancy</span>
              <span className="font-bold tabular-nums text-cyan-300">{fifoDepth} / 4 Entries</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[0, 1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className={`flex h-12 items-center justify-center rounded-lg border font-mono text-xs font-bold ${
                    slot < fifoDepth
                      ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                      : 'border-slate-800 bg-[#080C14] text-slate-600'
                  }`}
                >
                  {slot < fifoDepth ? `DATA_${slot}` : 'EMPTY'}
                </div>
              ))}
            </div>
            <div className="mt-3 font-mono text-[11px] text-slate-300">{lastEvent}</div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div className="flex justify-between font-mono text-xs">
              <span className="text-slate-400">Functional Coverage &amp; SVA</span>
              <span className="font-bold tabular-nums text-emerald-400">{covPct}% Covered</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div className="h-full bg-emerald-400 transition-all" style={{ width: `${covPct}%` }} />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-1.5 font-mono text-[11px]">
              {[
                ['Empty Corner', covBins.empty],
                ['Full Corner', covBins.full],
                ['Simul. R/W', covBins.simRW],
                ['Ptr Wrap', covBins.wrap],
              ].map(([lbl, hit]) => (
                <div
                  key={String(lbl)}
                  className={`rounded border px-2 py-1 ${
                    hit ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' : 'border-slate-800 text-slate-500'
                  }`}
                >
                  {hit ? 'HIT: ' : 'OPEN: '}
                  {lbl}
                </div>
              ))}
            </div>
            <div className={`mt-2.5 font-mono text-xs font-bold ${svaFails > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              SVA Assertions: {svaFails === 0 ? 'ALL PASSING (0 Fails)' : `${svaFails} ASSERTION FAILURE(S)`}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* --- Lab 17: Synthesis & Gate-Level Netlist Explorer --- */
  const mult = bitWidth / 8;
  const stats =
    synthGoal === 'area'
      ? { area: Math.round(86 * mult), fmax: Math.round(520 / Math.sqrt(mult)), leak: (1.1 * mult).toFixed(1), cells: Math.round(24 * mult), arch: 'Ripple-Carry Adder (Min Area)' }
      : synthGoal === 'speed'
      ? { area: Math.round(168 * mult), fmax: Math.round(1140 / Math.sqrt(mult)), leak: (3.4 * mult).toFixed(1), cells: Math.round(48 * mult), arch: 'Kogge-Stone Parallel Prefix (Max Fmax)' }
      : { area: Math.round(118 * mult), fmax: Math.round(820 / Math.sqrt(mult)), leak: (1.9 * mult).toFixed(1), cells: Math.round(33 * mult), arch: 'Carry-Lookahead Balanced' };

  const netlistSnippet =
    synthGoal === 'speed'
      ? `// Mapped Standard-Cell Netlist (${bitWidth}-bit Speed-Optimized)\nXOR2_X4  u_p0 (.A(a[0]), .B(b[0]), .Y(p[0]));\nAND2_X4  u_g0 (.A(a[0]), .B(b[0]), .Y(g[0]));\nAOI21_X4 u_c1 (.A1(p[1]), .A2(g[0]), .B(g[1]), .ZN(c1_n));\nDFFR_X2  u_q0 (.D(sum[0]), .CK(clk), .RN(rst_n), .Q(sum_q[0]));`
      : `// Mapped Standard-Cell Netlist (${bitWidth}-bit ${synthGoal === 'area' ? 'Area-Min' : 'Balanced'})\nFA_X1    u_fa0 (.A(a[0]), .B(b[0]), .CI(1'b0), .S(sum[0]), .CO(c[0]));\nFA_X1    u_fa1 (.A(a[1]), .B(b[1]), .CI(c[0]), .S(sum[1]), .CO(c[1]));\nDFFR_X1  u_q0  (.D(sum[0]), .CK(clk), .RN(rst_n), .Q(sum_q[0]));`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {([
            ['area', 'Area-Optimized'],
            ['balanced', 'Balanced PPA'],
            ['speed', 'Speed-Optimized'],
          ] as const).map(([g, lbl]) => (
            <button
              key={g}
              type="button"
              onClick={() => setSynthGoal(g)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs ${
                synthGoal === g
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {([4, 8, 16] as const).map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setBitWidth(w)}
              className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs tabular-nums ${
                bitWidth === w
                  ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
              }`}
            >
              {w}-bit
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 font-mono text-xs sm:grid-cols-4">
        <div>
          <div className="text-[10px] uppercase text-slate-500">Synthesized Area</div>
          <div className="mt-1 text-base font-bold tabular-nums text-cyan-300">{stats.area} µm²</div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-slate-500">Max Clock (F_max)</div>
          <div className="mt-1 text-base font-bold tabular-nums text-emerald-400">{stats.fmax} MHz</div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-slate-500">Standard Cells</div>
          <div className="mt-1 text-base font-bold tabular-nums text-amber-300">{stats.cells} cells</div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-slate-500">Static Leakage</div>
          <div className="mt-1 text-base font-bold tabular-nums text-violet-300">{stats.leak} µW</div>
        </div>
      </div>

      <div className="text-xs text-slate-300">
        <span className="font-mono text-emerald-400">Selected Architecture: </span>
        {stats.arch}
      </div>

      <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#080C14] p-3.5 font-mono text-xs leading-relaxed text-sky-200">
        {netlistSnippet}
      </pre>
    </div>
  );
};
