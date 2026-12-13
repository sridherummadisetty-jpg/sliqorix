import React, { useState } from 'react';
import { CheckCircle2, Play, RotateCcw } from 'lucide-react';
import type { VlsiProjectTopic } from '../../data/vlsiProjects/types.ts';

/* ============================================================================
 * STUDIO 1: PROJECT FOUNDATIONS BLUEPRINT STUDIO (Projects 01-04)
 * ============================================================================ */
export const ProjectBlueprintStudio: React.FC<{ topic: VlsiProjectTopic }> = () => {
  const [scope, setScope] = useState<'ip' | 'subsys' | 'soc'>('subsys');
  const [checked, setChecked] = useState<string[]>([
    'spec',
    'ports',
    'lint',
    'tb',
  ]);

  const scopeProfiles = {
    ip: {
      name: 'Single RTL IP Block (e.g., ALU / FIFO)',
      folders: 'docs/  rtl/  tb/  synth/  Makefile  .gitignore',
      targetGates: '~450 – 2,000 Gates',
      timeline: '1 – 2 Weeks',
      risk: 'LOW',
    },
    subsys: {
      name: 'Bus-Connected Subsystem (e.g., UART + FIFO)',
      folders: 'docs/  rtl/  tb/  sva/  constraints/  scripts/  Makefile',
      targetGates: '~2,500 – 12,000 Gates',
      timeline: '3 – 5 Weeks',
      risk: 'MODERATE',
    },
    soc: {
      name: 'RISC-V Mini-SoC Tape-Out Project',
      folders: 'docs/  rtl/  fw/  tb/  sva/  constraints/  openlane/  Makefile',
      targetGates: '~20,000 – 60,000 Gates + SRAM Macro',
      timeline: '8 – 12 Weeks',
      risk: 'HIGH (MULTI-GATE)',
    },
  };

  const gates = [
    { id: 'spec', label: 'Architecture Spec & Timing Diagram' },
    { id: 'ports', label: 'Frozen Interface Port & Reset Table' },
    { id: 'lint', label: '0-Warning Verilator RTL Lint' },
    { id: 'tb', label: 'Self-Checking Scoreboard Testbench' },
    { id: 'sva', label: 'SVA Protocol Assertions & Coverage' },
    { id: 'synth', label: 'Yosys/OpenSTA Timing & PPA Report' },
  ];

  const toggleGate = (id: string) => {
    setChecked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const readinessPct = Math.round((checked.length / gates.length) * 100);
  const verdict =
    readinessPct === 100
      ? 'INDUSTRY PORTFOLIO READY'
      : readinessPct >= 66
      ? 'SOLID PROGRESS — ADD ASSERTIONS & PPA'
      : 'EARLY PROTOTYPE — COMPLETE GATES';
  const verdictColor =
    readinessPct === 100
      ? 'text-emerald-400'
      : readinessPct >= 66
      ? 'text-amber-300'
      : 'text-sky-300';

  const prof = scopeProfiles[scope];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {([
          ['ip', 'RTL IP Block'],
          ['subsys', 'UART/FIFO Subsystem'],
          ['soc', 'Mini-SoC Capstone'],
        ] as const).map(([id, lbl]) => (
          <button
            key={id}
            type="button"
            onClick={() => setScope(id)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
              scope === id
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 font-mono text-xs">
          <div className="text-[10px] uppercase text-slate-500">Project Profile</div>
          <div className="mt-1 font-semibold text-white">{prof.name}</div>
          <div className="mt-2 text-[11px] text-emerald-300">Complexity: {prof.targetGates}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 font-mono text-xs">
          <div className="text-[10px] uppercase text-slate-500">Recommended Repo Layout</div>
          <div className="mt-1 text-cyan-300">{prof.folders}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 font-mono text-xs">
          <div className="text-[10px] uppercase text-slate-500">Estimated Schedule &amp; Risk</div>
          <div className="mt-1 font-semibold text-amber-300">{prof.timeline}</div>
          <div className="mt-1 text-[11px] text-slate-400">Integration Risk: {prof.risk}</div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className="text-slate-300">Toggle Engineering Deliverables to Evaluate Portfolio Maturity</span>
          <span className={`font-bold tabular-nums ${verdictColor}`}>
            {readinessPct}% — {verdict}
          </span>
        </div>
        <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div className="h-full bg-emerald-400 transition-all" style={{ width: `${readinessPct}%` }} />
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {gates.map((g) => {
            const on = checked.includes(g.id);
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => toggleGate(g.id)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left font-mono text-xs transition-colors ${
                  on
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200'
                    : 'border-slate-800 bg-[#0E1420] text-slate-400 hover:border-slate-600'
                }`}
              >
                <span>{g.label}</span>
                {on && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * STUDIO 2: BEGINNER HARDWARE BUILDER (Projects 05-09)
 * ============================================================================ */
export const BeginnerHardwareBuilder: React.FC<{ topic: VlsiProjectTopic }> = ({ topic }) => {
  // Project 05: LED & Voltage Divider
  const [vcc, setVcc] = useState(5.0);
  const [vLed, setVLed] = useState(2.0);
  const [rLim, setRLim] = useState(220);

  // Project 06: Universal NAND Constructor
  const [nandTarget, setNandTarget] = useState<'NOT' | 'AND' | 'OR' | 'XOR'>('XOR');
  const [nA, setNA] = useState(1);
  const [nB, setNB] = useState(0);

  // Project 07: 4-Bit Binary Adder/Subtractor Calculator
  const [calcA, setCalcA] = useState(7);
  const [calcB, setCalcB] = useState(2);
  const [isSub, setIsSub] = useState(false);

  // Project 08: 7-Segment BCD Decoder
  const [bcdVal, setBcdVal] = useState(5);

  // Project 09: 2-FF Synchronizer & Edge Detector
  const [asyncBtn, setAsyncBtn] = useState(0);
  const [syncStage, setSyncStage] = useState({ s1: 0, s2: 0, prev: 0 });

  /* --- Project 05: LED Current-Limiter Builder --- */
  if (topic.id === 'basic-electrical-circuit-projects') {
    const vDrop = Math.max(0, vcc - vLed);
    const iMa = (vDrop / rLim) * 1000;
    const pMw = vDrop * iMa;
    const status =
      iMa > 25 ? 'OVERCURRENT RISK (>25mA)' : iMa < 3 ? 'DIM / TOO LOW (<3mA)' : 'SAFE OPERATING ZONE';
    const statusColor =
      iMa > 25 ? 'text-rose-400' : iMa < 3 ? 'text-amber-300' : 'text-emerald-400';

    return (
      <div className="space-y-4">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-400">Supply Voltage (V_CC)</span>
                <span className="font-semibold tabular-nums text-sky-300">{vcc.toFixed(1)} V</span>
              </div>
              <input type="range" min={3.3} max={12.0} step={0.1} value={vcc} onChange={(e) => setVcc(Number(e.target.value))} className="mt-1 w-full accent-sky-400" />
            </div>
            <div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-400">LED Forward Voltage (V_f)</span>
                <span className="font-semibold tabular-nums text-amber-300">{vLed.toFixed(1)} V</span>
              </div>
              <input type="range" min={1.6} max={3.3} step={0.1} value={vLed} onChange={(e) => setVLed(Number(e.target.value))} className="mt-1 w-full accent-amber-400" />
            </div>
            <div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-400">Series Resistor (R_lim)</span>
                <span className="font-semibold tabular-nums text-emerald-300">{rLim} Ω</span>
              </div>
              <input type="range" min={47} max={1000} step={10} value={rLim} onChange={(e) => setRLim(Number(e.target.value))} className="mt-1 w-full accent-emerald-400" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 font-mono text-xs">
            <div>
              <div className="text-[10px] uppercase text-slate-500">LED Current (I_f)</div>
              <div className="mt-1 text-lg font-bold tabular-nums text-sky-300">{iMa.toFixed(1)} mA</div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-slate-500">Resistor Heat (P = I²R)</div>
              <div className="mt-1 text-lg font-bold tabular-nums text-amber-300">{pMw.toFixed(1)} mW</div>
            </div>
            <div className="col-span-2 border-t border-slate-800 pt-2">
              <div className="text-[10px] uppercase text-slate-500">Circuit Safety Verdict</div>
              <div className={`mt-1 text-sm font-bold ${statusColor}`}>{status}</div>
              <div className="mt-0.5 text-[11px] text-slate-400">
                Recommended Resistor Rating: {pMw > 125 ? '0.5 W (1/2 Watt)' : '0.25 W (1/4 Watt) Standard'}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* --- Project 06: Universal NAND Gate Constructor --- */
  if (topic.id === 'digital-logic-gate-projects') {
    const out =
      nandTarget === 'NOT'
        ? nA ? 0 : 1
        : nandTarget === 'AND'
        ? nA & nB
        : nandTarget === 'OR'
        ? nA | nB
        : nA ^ nB;
    const gateCount =
      nandTarget === 'NOT' ? 1 : nandTarget === 'AND' ? 2 : nandTarget === 'OR' ? 3 : 4;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {(['NOT', 'AND', 'OR', 'XOR'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setNandTarget(g)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
                  nandTarget === g
                    ? 'border-sky-500 bg-sky-500/15 text-sky-300'
                    : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
                }`}
              >
                Build {g} from NAND2
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setNA((v) => (v ? 0 : 1))}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
                nA ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300' : 'border-slate-700 bg-[#0B0F17] text-slate-400'
              }`}
            >
              A = {nA}
            </button>
            {nandTarget !== 'NOT' && (
              <button
                type="button"
                onClick={() => setNB((v) => (v ? 0 : 1))}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
                  nB ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300' : 'border-slate-700 bg-[#0B0F17] text-slate-400'
                }`}
              >
                B = {nB}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-4 font-mono text-xs">
          <div>
            <div className="text-[10px] uppercase text-slate-500">Output Y</div>
            <div className={`mt-1 text-2xl font-bold tabular-nums ${out ? 'text-emerald-400' : 'text-slate-400'}`}>
              {out}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-slate-500">NAND2 Cells Used</div>
            <div className="mt-1 text-xl font-bold tabular-nums text-sky-300">{gateCount} NAND2</div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-slate-500">CMOS Transistors</div>
            <div className="mt-1 text-xl font-bold tabular-nums text-amber-300">{gateCount * 4} FETs</div>
          </div>
        </div>
      </div>
    );
  }

  /* --- Project 07: 4-Bit Binary Adder/Subtractor Calculator --- */
  if (topic.id === 'binary-arithmetic-calculator-projects') {
    const bMod = isSub ? (~calcB) & 0xf : calcB;
    const wide = calcA + bMod + (isSub ? 1 : 0);
    const res = wide & 0xf;
    const carry = (wide >> 4) & 1;
    const zero = res === 0 ? 1 : 0;
    const ovf = (((calcA >> 3) & 1) === ((bMod >> 3) & 1)) && (((res >> 3) & 1) !== ((calcA >> 3) & 1)) ? 1 : 0;
    const toSigned4 = (n: number) => (n >= 8 ? n - 16 : n);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsSub(false)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
              !isSub ? 'border-sky-500 bg-sky-500/15 text-sky-300' : 'border-slate-800 bg-[#0B0F17] text-slate-400'
            }`}
          >
            ADD (A + B)
          </button>
          <button
            type="button"
            onClick={() => setIsSub(true)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
              isSub ? 'border-amber-500 bg-amber-500/15 text-amber-300' : 'border-slate-800 bg-[#0B0F17] text-slate-400'
            }`}
          >
            SUB (A − B = A + ~B + 1)
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-400">Operand A[3:0]</span>
                <span className="font-bold tabular-nums text-sky-300">
                  4&apos;b{calcA.toString(2).padStart(4, '0')} (unsigned {calcA} / signed {toSigned4(calcA)})
                </span>
              </div>
              <input type="range" min={0} max={15} step={1} value={calcA} onChange={(e) => setCalcA(Number(e.target.value))} className="mt-1 w-full accent-sky-400" />
            </div>
            <div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-400">Operand B[3:0]</span>
                <span className="font-bold tabular-nums text-cyan-300">
                  4&apos;b{calcB.toString(2).padStart(4, '0')} (unsigned {calcB} / signed {toSigned4(calcB)})
                </span>
              </div>
              <input type="range" min={0} max={15} step={1} value={calcB} onChange={(e) => setCalcB(Number(e.target.value))} className="mt-1 w-full accent-cyan-400" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 font-mono text-xs">
            <div className="col-span-2">
              <div className="text-[10px] uppercase text-slate-500">4-Bit Result Bus</div>
              <div className="mt-1 text-xl font-bold tabular-nums text-emerald-400">
                4&apos;b{res.toString(2).padStart(4, '0')} (unsigned {res} / signed {toSigned4(res)})
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-slate-500">Carry / Zero</div>
              <div className="mt-1 font-bold text-slate-200">C={carry} · Z={zero}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-slate-500">Signed Overflow</div>
              <div className={`mt-1 font-bold ${ovf ? 'text-rose-400' : 'text-emerald-400'}`}>
                {ovf ? '1 (OVERFLOW!)' : '0 (VALID)'}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* --- Project 08: Interactive 7-Segment BCD Display Decoder --- */
  if (topic.id === 'combinational-circuit-projects') {
    const segMap: Record<number, string> = {
      0: '1111110',
      1: '0110000',
      2: '1101101',
      3: '1111001',
      4: '0110011',
      5: '1011011',
      6: '1011111',
      7: '1110000',
      8: '1111111',
      9: '1111011',
    };
    const bits = segMap[bcdVal] ?? '0000001';
    const on = (i: number) => bits[i] === '1';

    return (
      <div className="grid gap-4 md:grid-cols-[1.3fr_1fr]">
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="font-mono text-xs text-slate-400">Select 4-Bit BCD Input (0–9 or Invalid 10)</div>
          <div className="flex flex-wrap gap-1.5">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setBcdVal(d)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold tabular-nums ${
                  bcdVal === d
                    ? 'border-sky-500 bg-sky-500/20 text-sky-300'
                    : 'border-slate-800 bg-[#0E1420] text-slate-400 hover:text-white'
                }`}
              >
                {d === 10 ? '10 (Err)' : d}
              </button>
            ))}
          </div>
          <div className="pt-1 font-mono text-xs text-slate-300">
            BCD Input: <span className="text-sky-300">4&apos;b{bcdVal.toString(2).padStart(4, '0')}</span> ·
            Output <span className="text-emerald-300">seg[6:0] = 7&apos;b{bits}</span>
          </div>
        </div>

        <div className="flex items-center justify-center rounded-lg border border-slate-800 bg-[#080C14] p-4">
          <svg viewBox="0 0 120 170" className="h-36 w-auto" role="img" aria-label={`7-segment display showing ${bcdVal}`}>
            {/* a */}
            <rect x="25" y="12" width="70" height="12" rx="6" fill={on(0) ? '#34d399' : '#1e293b'} />
            {/* b */}
            <rect x="95" y="24" width="12" height="56" rx="6" fill={on(1) ? '#34d399' : '#1e293b'} />
            {/* c */}
            <rect x="95" y="90" width="12" height="56" rx="6" fill={on(2) ? '#34d399' : '#1e293b'} />
            {/* d */}
            <rect x="25" y="146" width="70" height="12" rx="6" fill={on(3) ? '#34d399' : '#1e293b'} />
            {/* e */}
            <rect x="13" y="90" width="12" height="56" rx="6" fill={on(4) ? '#34d399' : '#1e293b'} />
            {/* f */}
            <rect x="13" y="24" width="12" height="56" rx="6" fill={on(5) ? '#34d399' : '#1e293b'} />
            {/* g */}
            <rect x="25" y="79" width="70" height="12" rx="6" fill={on(6) ? '#34d399' : '#1e293b'} />
          </svg>
        </div>
      </div>
    );
  }

  /* --- Project 09: 2-FF Synchronizer & Rising-Edge Detector --- */
  const pulseSync = () => {
    setSyncStage((curr) => ({
      s1: asyncBtn,
      s2: curr.s1,
      prev: curr.s2,
    }));
  };
  const risePulse = syncStage.s2 === 1 && syncStage.prev === 0 ? 1 : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setAsyncBtn((v) => (v ? 0 : 1))}
          className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
            asyncBtn ? 'border-amber-500 bg-amber-500/20 text-amber-300' : 'border-slate-700 bg-[#0B0F17] text-slate-400'
          }`}
        >
          async_btn = {asyncBtn}
        </button>
        <button
          type="button"
          onClick={pulseSync}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-1.5 font-mono text-xs font-bold text-slate-950 hover:bg-sky-400"
        >
          <Play className="h-3.5 w-3.5" />
          Pulse Clock ↑
        </button>
        <button
          type="button"
          onClick={() => {
            setAsyncBtn(0);
            setSyncStage({ s1: 0, s2: 0, prev: 0 });
          }}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 font-mono text-xs text-slate-300 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 font-mono text-xs">
        {[
          { lbl: 'FF1 (sync1_q)', val: syncStage.s1, accent: 'text-sky-300' },
          { lbl: 'FF2 (sync2_q)', val: syncStage.s2, accent: 'text-cyan-300' },
          { lbl: 'FF3 (prev_q)', val: syncStage.prev, accent: 'text-slate-300' },
          { lbl: 'rise_pulse (1-Cycle)', val: risePulse, accent: risePulse ? 'text-emerald-400' : 'text-slate-500' },
        ].map((box) => (
          <div key={box.lbl} className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
            <div className="text-[10px] uppercase text-slate-500">{box.lbl}</div>
            <div className={`mt-1 text-xl font-bold tabular-nums ${box.accent}`}>{box.val}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
