import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import type { VlsiLabTopic } from '../../data/vlsiLabs/types.ts';

/* ============================================================================
 * SUITE 1: VIRTUAL LAB BENCH & SIGNAL PROBE WORKBENCH (Labs 01-04)
 * ============================================================================ */
export const LabBenchSetupSim: React.FC<{ topic: VlsiLabTopic }> = ({ topic }) => {
  const [abstraction, setAbstraction] = useState<'analog' | 'digital'>('analog');
  const [stimulus, setStimulus] = useState<'clock' | 'pulse' | 'step'>('clock');
  const [slewNs, setSlewNs] = useState(1.2);
  const [cursorNs, setCursorNs] = useState(6.4);
  const [checkedTools, setCheckedTools] = useState<string[]>([
    'ngspice',
    'verilator',
    'gtkwave',
  ]);

  const isSetupLab = topic.id === 'setting-up-virtual-vlsi-lab';
  const VDD = 1.2;

  const evalVoltage = (t: number): number => {
    const clamp = (x: number) => Math.max(0, Math.min(1, x));
    if (stimulus === 'step') {
      if (t < 3) return 0;
      const tau = Math.max(0.25, slewNs * 1.1);
      return VDD * (1 - Math.exp(-(t - 3) / tau));
    }
    if (stimulus === 'pulse') {
      if (t < 4) return 0;
      if (t < 4 + slewNs) return VDD * clamp((t - 4) / slewNs);
      if (t < 12) return VDD;
      if (t < 12 + slewNs) return VDD * (1 - clamp((t - 12) / slewNs));
      return 0;
    }
    // 10 ns period clock
    const phase = t % 10;
    const half = 5;
    if (phase < slewNs) return VDD * clamp(phase / slewNs);
    if (phase < half) return VDD;
    if (phase < half + slewNs) return VDD * (1 - clamp((phase - half) / slewNs));
    return 0;
  };

  const analogPoints = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 160; i++) {
      const t = (i / 160) * 20;
      const v = evalVoltage(t);
      const x = 44 + (t / 20) * 580;
      const y = 132 - (v / VDD) * 94;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [stimulus, slewNs]);

  const digitalPoints = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 160; i++) {
      const t = (i / 160) * 20;
      const v = evalVoltage(t);
      const bit = v >= VDD * 0.5 ? 1 : 0;
      const x = 44 + (t / 20) * 580;
      const y = bit === 1 ? 38 : 132;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [stimulus, slewNs]);

  const probeV = evalVoltage(cursorNs);
  const logicState =
    probeV >= VDD * 0.7 ? 'LOGIC 1 (HIGH)' : probeV <= VDD * 0.3 ? 'LOGIC 0 (LOW)' : 'X (TRANSITION)';
  const logicColor =
    probeV >= VDD * 0.7
      ? 'text-emerald-400'
      : probeV <= VDD * 0.3
      ? 'text-sky-400'
      : 'text-amber-400';

  const cursorX = 44 + (cursorNs / 20) * 580;
  const cursorY = 132 - (probeV / VDD) * 94;

  const toolItems = [
    { id: 'ngspice', name: 'ngspice', role: 'SPICE Analog & MOSFET Solver' },
    { id: 'verilator', name: 'Verilator / Icarus', role: 'SystemVerilog RTL Simulator' },
    { id: 'gtkwave', name: 'GTKWave', role: 'VCD / FST Waveform Viewer' },
    { id: 'yosys', name: 'Yosys', role: 'RTL-to-Gate Logic Synthesis' },
    { id: 'openroad', name: 'OpenROAD / Magic', role: 'Floorplan, P&R & DRC Sign-Off' },
  ];

  const toggleTool = (id: string) => {
    setCheckedTools((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {(['analog', 'digital'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setAbstraction(mode)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
                abstraction === mode
                  ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
              }`}
            >
              {mode === 'analog' ? 'Analog SPICE Voltage' : 'Digital Event-Driven'}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['clock', 'pulse', 'step'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStimulus(s)}
              className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-[11px] uppercase transition-colors ${
                stimulus === s
                  ? 'border-sky-500 bg-sky-500/15 text-sky-300'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
              }`}
            >
              {s === 'clock' ? 'Square Clock' : s === 'pulse' ? 'Single Pulse' : 'RC Step'}
            </button>
          ))}
        </div>
      </div>

      {/* Dual-trace oscilloscope SVG */}
      <div className="rounded-lg border border-slate-800 bg-[#080C14] p-3">
        <svg viewBox="0 0 650 166" className="h-auto w-full" role="img" aria-label="Virtual oscilloscope waveform">
          {/* Threshold guide bands */}
          <rect x="44" y="38" width="580" height="28" fill="#10b981" opacity="0.06" />
          <rect x="44" y="66" width="580" height="38" fill="#f59e0b" opacity="0.06" />
          <rect x="44" y="104" width="580" height="28" fill="#38bdf8" opacity="0.06" />

          {/* Horizontal lines */}
          {[
            { y: 38, lbl: '1.2V' },
            { y: 66, lbl: 'V_IH' },
            { y: 104, lbl: 'V_IL' },
            { y: 132, lbl: '0.0V' },
          ].map((row) => (
            <g key={row.lbl}>
              <line x1="44" y1={row.y} x2="624" y2={row.y} stroke="#1e293b" strokeDasharray="3 3" />
              <text x="6" y={row.y + 4} fill="#64748b" fontSize="9.5" fontFamily="ui-monospace, monospace">
                {row.lbl}
              </text>
            </g>
          ))}

          {/* Time axis ticks */}
          {[0, 5, 10, 15, 20].map((t) => {
            const x = 44 + (t / 20) * 580;
            return (
              <g key={t}>
                <line x1={x} y1="32" x2={x} y2="136" stroke="#1e293b" strokeWidth="0.75" />
                <text x={x - 10} y="152" fill="#64748b" fontSize="9.5" fontFamily="ui-monospace, monospace">
                  {t}ns
                </text>
              </g>
            );
          })}

          {/* Waveforms */}
          <polyline
            fill="none"
            stroke="#22d3ee"
            strokeWidth={abstraction === 'analog' ? 2.5 : 1.2}
            opacity={abstraction === 'analog' ? 1 : 0.35}
            points={analogPoints}
          />
          <polyline
            fill="none"
            stroke="#34d399"
            strokeWidth={abstraction === 'digital' ? 2.5 : 1.2}
            strokeDasharray={abstraction === 'digital' ? undefined : '4 3'}
            opacity={abstraction === 'digital' ? 1 : 0.55}
            points={digitalPoints}
          />

          {/* Interactive probe cursor */}
          <line x1={cursorX} y1="24" x2={cursorX} y2="138" stroke="#fbbf24" strokeWidth="1.5" />
          <circle cx={cursorX} cy={cursorY} r="4.5" fill="#fbbf24" stroke="#080C14" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Sliders & Live Probe Telemetry */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div>
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-slate-400">Cursor Probe Time (t)</span>
              <span className="font-semibold tabular-nums text-amber-300">{cursorNs.toFixed(1)} ns</span>
            </div>
            <input
              type="range"
              min={0}
              max={20}
              step={0.2}
              value={cursorNs}
              onChange={(e) => setCursorNs(Number(e.target.value))}
              className="mt-1.5 w-full accent-amber-400"
            />
          </div>
          <div>
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-slate-400">Rise / Fall Edge Slew</span>
              <span className="font-semibold tabular-nums text-cyan-300">{slewNs.toFixed(1)} ns</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={3.8}
              step={0.2}
              value={slewNs}
              onChange={(e) => setSlewNs(Number(e.target.value))}
              className="mt-1.5 w-full accent-cyan-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div>
            <div className="font-mono text-[10px] uppercase text-slate-500">Analog Voltage</div>
            <div className="mt-1 font-mono text-lg font-bold tabular-nums text-cyan-300">
              {probeV.toFixed(2)} V
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-slate-500">Digital Interpretation</div>
            <div className={`mt-1 font-mono text-xs font-bold ${logicColor}`}>{logicState}</div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-slate-500">Active Solver</div>
            <div className="mt-1 font-mono text-xs text-slate-200">
              {abstraction === 'analog' ? 'SPICE Transient (dt=10ps)' : 'Event Queue (1ps tick)'}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-slate-500">Noise Margin Band</div>
            <div className="mt-1 font-mono text-xs tabular-nums text-slate-200">
              V_IL=0.36V · V_IH=0.84V
            </div>
          </div>
        </div>
      </div>

      {isSetupLab && (
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-cyan-300">
              Virtual Open-Source VLSI Workbench Readiness Checklist
            </span>
            <span className="font-mono text-xs tabular-nums text-emerald-400">
              {checkedTools.length} / {toolItems.length} Installed
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {toolItems.map((tool) => {
              const on = checkedTools.includes(tool.id);
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => toggleTool(tool.id)}
                  className={`cursor-pointer rounded-lg border p-2.5 text-left transition-colors ${
                    on
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200'
                      : 'border-slate-800 bg-[#0E1420] text-slate-400 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-xs font-semibold">
                    <span>{tool.name}</span>
                    {on && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">{tool.role}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * SUITE 2: SEMICONDUCTOR PHYSICS & CMOS LABS (Labs 05-08)
 * ============================================================================ */
export const SemiconductorSimSuite: React.FC<{ topic: VlsiLabTopic }> = ({ topic }) => {
  // Lab 05: Energy Band state
  const [dopingType, setDopingType] = useState<'n' | 'intrinsic' | 'p'>('n');
  const [dopingExp, setDopingExp] = useState(16); // 10^14 to 10^18 cm^-3
  const [tempK, setTempK] = useState(300);

  // Lab 06: PN Junction state
  const [biasV, setBiasV] = useState(0.55);

  // Lab 07: MOSFET Curve Tracer state
  const [vgs, setVgs] = useState(0.9);
  const [vds, setVds] = useState(0.75);
  const [wlRatio, setWlRatio] = useState(4);

  // Lab 08: CMOS Inverter VTC state
  const [vin, setVin] = useState(0.6);
  const [betaRatio, setBetaRatio] = useState(1.0); // beta_p / beta_n

  /* --- Lab 05: Energy Band & Fermi Level Simulator --- */
  if (topic.id === 'semiconductor-physics-atomic-simulator') {
    const kT = (8.617e-5) * tempK; // eV
    const ni = 1.0e10 * Math.pow(tempK / 300, 1.5) * Math.exp((-1.12 / 2) * (1 / kT - 1 / 0.02585));
    const Nd = Math.pow(10, dopingExp);
    let nConc = ni;
    let pConc = ni;
    let efShift = 0; // E_F - E_i in eV
    if (dopingType === 'n') {
      nConc = Nd;
      pConc = (ni * ni) / Nd;
      efShift = Math.min(0.54, kT * Math.log(Math.max(1, Nd / ni)));
    } else if (dopingType === 'p') {
      pConc = Nd;
      nConc = (ni * ni) / Nd;
      efShift = -Math.min(0.54, kT * Math.log(Math.max(1, Nd / ni)));
    }

    const fmtSci = (val: number) => {
      if (!Number.isFinite(val) || val <= 0) return '0';
      const exp = Math.floor(Math.log10(val));
      const mant = val / Math.pow(10, exp);
      return `${mant.toFixed(1)}e${exp}`;
    };

    // Map energy (-0.56 to +0.56 eV) to SVG y (136 to 34)
    const yEc = 34;
    const yEi = 85;
    const yEv = 136;
    const yEf = yEi - (efShift / 0.56) * 51;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {([
            ['n', 'N-Type (Phosphorus Donors)'],
            ['intrinsic', 'Intrinsic Silicon'],
            ['p', 'P-Type (Boron Acceptors)'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setDopingType(key)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
                dopingType === key
                  ? 'border-violet-500 bg-violet-500/15 text-violet-300'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#080C14] p-3">
          <svg viewBox="0 0 640 172" className="h-auto w-full" role="img" aria-label="Silicon energy band diagram">
            {/* Conduction band shaded */}
            <rect x="60" y="10" width="460" height="24" fill="#38bdf8" opacity="0.16" />
            <line x1="60" y1={yEc} x2="520" y2={yEc} stroke="#38bdf8" strokeWidth="2.5" />
            <text x="530" y={yEc + 4} fill="#38bdf8" fontSize="11" fontFamily="ui-monospace, monospace">
              E_C (+0.56 eV)
            </text>

            {/* Intrinsic mid-gap */}
            <line x1="60" y1={yEi} x2="520" y2={yEi} stroke="#64748b" strokeWidth="1.2" strokeDasharray="4 4" />
            <text x="530" y={yEi + 4} fill="#94a3b8" fontSize="10.5" fontFamily="ui-monospace, monospace">
              E_i (Mid-gap)
            </text>

            {/* Valence band shaded */}
            <rect x="60" y={yEv} width="460" height="24" fill="#a78bfa" opacity="0.16" />
            <line x1="60" y1={yEv} x2="520" y2={yEv} stroke="#a78bfa" strokeWidth="2.5" />
            <text x="530" y={yEv + 4} fill="#a78bfa" fontSize="11" fontFamily="ui-monospace, monospace">
              E_V (-0.56 eV)
            </text>

            {/* Fermi Level E_F */}
            <line x1="60" y1={yEf} x2="520" y2={yEf} stroke="#fbbf24" strokeWidth="2.2" strokeDasharray="7 3" />
            <text x="10" y={yEf + 4} fill="#fbbf24" fontSize="11.5" fontWeight="700" fontFamily="ui-monospace, monospace">
              E_F
            </text>

            {/* Majority carrier dots */}
            {Array.from({ length: dopingType === 'n' ? 8 : 2 }).map((_, i) => (
              <circle
                key={`e-${i}`}
                cx={95 + i * 52}
                cy={22}
                r="4"
                fill="#38bdf8"
              />
            ))}
            {Array.from({ length: dopingType === 'p' ? 8 : 2 }).map((_, i) => (
              <circle
                key={`h-${i}`}
                cx={95 + i * 52}
                cy={148}
                r="4"
                fill="none"
                stroke="#c084fc"
                strokeWidth="2"
              />
            ))}

            {/* Bandgap arrow */}
            <text x="245" y={yEi - 4} fill="#64748b" fontSize="10" fontFamily="ui-monospace, monospace">
              Silicon Bandgap E_g = 1.12 eV
            </text>
          </svg>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-400">Doping Concentration (log10)</span>
                <span className="font-semibold tabular-nums text-violet-300">
                  {dopingType === 'intrinsic' ? 'Undoped' : `10^${dopingExp.toFixed(1)} cm⁻³`}
                </span>
              </div>
              <input
                type="range"
                min={14}
                max={18}
                step={0.2}
                disabled={dopingType === 'intrinsic'}
                value={dopingExp}
                onChange={(e) => setDopingExp(Number(e.target.value))}
                className="mt-1.5 w-full accent-violet-400 disabled:opacity-40"
              />
            </div>
            <div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-400">Lattice Temperature (T)</span>
                <span className="font-semibold tabular-nums text-amber-300">{tempK} K</span>
              </div>
              <input
                type="range"
                min={250}
                max={450}
                step={10}
                value={tempK}
                onChange={(e) => setTempK(Number(e.target.value))}
                className="mt-1.5 w-full accent-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div>
              <div className="font-mono text-[10px] uppercase text-slate-500">Electrons (n)</div>
              <div className="mt-1 font-mono text-sm font-bold tabular-nums text-sky-300">
                {fmtSci(nConc)} cm⁻³
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-slate-500">Holes (p)</div>
              <div className="mt-1 font-mono text-sm font-bold tabular-nums text-violet-300">
                {fmtSci(pConc)} cm⁻³
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-slate-500">Fermi Shift (E_F − E_i)</div>
              <div className="mt-1 font-mono text-sm font-bold tabular-nums text-amber-300">
                {efShift >= 0 ? '+' : ''}
                {efShift.toFixed(3)} eV
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-slate-500">Intrinsic n_i(T)</div>
              <div className="mt-1 font-mono text-sm font-bold tabular-nums text-slate-200">
                {fmtSci(ni)} cm⁻³
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* --- Lab 06: PN Junction & Shockley Diode I-V Lab --- */
  if (topic.id === 'pn-junction-diode-sim-lab') {
    const Vbi = 0.72;
    const Vt = 0.02585;
    const Is = 1e-12; // A
    const depNorm = Math.sqrt(Math.max(0.05, (Vbi - Math.min(0.68, biasV)) / Vbi));
    const depHalfPx = Math.min(92, Math.max(12, depNorm * 42));
    const idMa = Math.min(120, Math.max(-0.001, Is * (Math.exp(biasV / (1.3 * Vt)) - 1) * 1000));
    const regime =
      biasV > 0.5
        ? 'FORWARD CONDUCTING'
        : biasV > 0.05
        ? 'FORWARD (BELOW KNEE)'
        : biasV < -0.05
        ? 'REVERSE BIAS (BLOCKING)'
        : 'THERMAL EQUILIBRIUM';
    const regimeColor =
      biasV > 0.5 ? 'text-emerald-400' : biasV < -0.05 ? 'text-amber-400' : 'text-sky-300';

    // Build I-V curve points (-5V to +0.82V)
    const ivPts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const v = -5.0 + (i / 120) * 5.82;
      const cur = Math.min(120, Math.max(0, Is * (Math.exp(v / (1.3 * Vt)) - 1) * 1000));
      const x = 28 + ((v + 5.0) / 5.82) * 250;
      const y = 132 - (cur / 120) * 104;
      ivPts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    const opX = 28 + ((biasV + 5.0) / 5.82) * 250;
    const opY = 132 - (Math.max(0, idMa) / 120) * 104;
    const zeroX = 28 + (5.0 / 5.82) * 250;

    return (
      <div className="space-y-4">
        <div className="grid gap-3 lg:grid-cols-2">
          {/* Cross-section SVG */}
          <div className="rounded-lg border border-slate-800 bg-[#080C14] p-3">
            <div className="mb-1.5 font-mono text-[11px] text-slate-400">
              PN Junction Depletion Width Cross-Section
            </div>
            <svg viewBox="0 0 320 148" className="h-auto w-full" role="img" aria-label="PN junction depletion region">
              <rect x="20" y="26" width="140" height="86" fill="#7c3aed" opacity="0.22" stroke="#8b5cf6" />
              <rect x="160" y="26" width="140" height="86" fill="#0284c7" opacity="0.22" stroke="#38bdf8" />
              {/* Depletion zone */}
              <rect
                x={160 - depHalfPx}
                y="26"
                width={depHalfPx * 2}
                height="86"
                fill="#f59e0b"
                opacity="0.28"
                stroke="#fbbf24"
                strokeWidth="1.5"
              />
              <line x1="160" y1="20" x2="160" y2="118" stroke="#94a3b8" strokeDasharray="3 3" />
              <text x="34" y="48" fill="#c4b5fd" fontSize="12" fontWeight="700" fontFamily="ui-monospace, monospace">
                P-Type
              </text>
              <text x="242" y="48" fill="#7dd3fc" fontSize="12" fontWeight="700" fontFamily="ui-monospace, monospace">
                N-Type
              </text>
              <text x="108" y="136" fill="#fbbf24" fontSize="10.5" fontFamily="ui-monospace, monospace">
                W_dep ≈ {(depNorm * 0.42).toFixed(2)} µm
              </text>
            </svg>
          </div>

          {/* Shockley I-V SVG */}
          <div className="rounded-lg border border-slate-800 bg-[#080C14] p-3">
            <div className="mb-1.5 font-mono text-[11px] text-slate-400">
              Shockley Diode I–V Characteristic
            </div>
            <svg viewBox="0 0 300 148" className="h-auto w-full" role="img" aria-label="Diode I-V curve">
              <line x1="28" y1="132" x2="282" y2="132" stroke="#334155" />
              <line x1={zeroX} y1="20" x2={zeroX} y2="136" stroke="#334155" />
              <polyline fill="none" stroke="#22d3ee" strokeWidth="2.2" points={ivPts.join(' ')} />
              <circle cx={opX} cy={opY} r="5" fill="#fbbf24" stroke="#080C14" strokeWidth="1.5" />
              <text x="30" y="144" fill="#64748b" fontSize="9.5" fontFamily="ui-monospace, monospace">
                -5V (Reverse)
              </text>
              <text x="220" y="144" fill="#64748b" fontSize="9.5" fontFamily="ui-monospace, monospace">
                +0.8V (Fwd)
              </text>
              <text x={zeroX - 24} y="24" fill="#64748b" fontSize="9.5" fontFamily="ui-monospace, monospace">
                I_D
              </text>
            </svg>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-slate-400">Applied Diode Bias (V_D)</span>
              <span className="font-semibold tabular-nums text-amber-300">
                {biasV >= 0 ? '+' : ''}
                {biasV.toFixed(2)} V
              </span>
            </div>
            <input
              type="range"
              min={-5.0}
              max={0.82}
              step={0.02}
              value={biasV}
              onChange={(e) => setBiasV(Number(e.target.value))}
              className="mt-2 w-full accent-amber-400"
            />
            <div className="mt-2 flex gap-2">
              {[
                { label: 'Reverse (-3V)', val: -3.0 },
                { label: 'Zero (0V)', val: 0 },
                { label: 'Knee (+0.70V)', val: 0.7 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setBiasV(preset.val)}
                  className="cursor-pointer rounded border border-slate-700 bg-[#0E1420] px-2 py-1 font-mono text-[10px] text-slate-300 hover:border-cyan-500/60 hover:text-white"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div>
              <div className="font-mono text-[10px] uppercase text-slate-500">Operating Regime</div>
              <div className={`mt-1 font-mono text-xs font-bold ${regimeColor}`}>{regime}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-slate-500">Diode Current (I_D)</div>
              <div className="mt-1 font-mono text-base font-bold tabular-nums text-cyan-300">
                {idMa >= 0.01 ? `${idMa.toFixed(2)} mA` : idMa < 0 ? '~ -1 pA' : `${(idMa * 1000).toFixed(1)} µA`}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* --- Lab 07: MOSFET I_D - V_DS Curve Tracer --- */
  if (topic.id === 'mosfet-transistor-sim-lab') {
    const Vth = 0.35;
    const kn = 0.28 * wlRatio; // mA/V^2
    const lambda = 0.08;

    const calcId = (vg: number, vd: number) => {
      const vov = vg - Vth;
      if (vov <= 0) return 0;
      if (vd < vov) {
        return kn * (vov * vd - 0.5 * vd * vd) * (1 + lambda * vd);
      }
      return 0.5 * kn * vov * vov * (1 + lambda * vd);
    };

    const maxId = Math.max(0.5, calcId(1.2, 1.2) * 1.1);
    const idNow = calcId(vgs, vds);
    const vovNow = Math.max(0, vgs - Vth);
    const region =
      vgs <= Vth
        ? 'CUTOFF (OFF)'
        : vds < vovNow
        ? 'LINEAR / TRIODE'
        : 'SATURATION (ACTIVE)';
    const regionColor =
      vgs <= Vth ? 'text-slate-400' : vds < vovNow ? 'text-amber-300' : 'text-emerald-400';

    const familyVgs = [0.5, 0.7, 0.9, 1.1, 1.2];
    const opX = 48 + (vds / 1.2) * 560;
    const opY = 148 - (idNow / maxId) * 124;

    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-slate-800 bg-[#080C14] p-3">
          <svg viewBox="0 0 640 172" className="h-auto w-full" role="img" aria-label="MOSFET ID vs VDS family curves">
            <line x1="48" y1="148" x2="612" y2="148" stroke="#334155" />
            <line x1="48" y1="20" x2="48" y2="148" stroke="#334155" />
            {familyVgs.map((vg) => {
              const pts: string[] = [];
              for (let i = 0; i <= 60; i++) {
                const vd = (i / 60) * 1.2;
                const x = 48 + (vd / 1.2) * 560;
                const y = 148 - (calcId(vg, vd) / maxId) * 124;
                pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
              }
              const isNear = Math.abs(vg - vgs) < 0.06;
              return (
                <g key={vg}>
                  <polyline
                    fill="none"
                    stroke={isNear ? '#22d3ee' : '#38bdf8'}
                    strokeWidth={isNear ? 2.6 : 1.3}
                    opacity={isNear ? 1 : 0.45}
                    points={pts.join(' ')}
                  />
                  <text
                    x="612"
                    y={Math.max(24, 148 - (calcId(vg, 1.2) / maxId) * 124 + 3)}
                    fill={isNear ? '#67e8f9' : '#64748b'}
                    fontSize="9"
                    fontFamily="ui-monospace, monospace"
                  >
                    {vg.toFixed(1)}V
                  </text>
                </g>
              );
            })}
            {/* Pinch-off parabola */}
            <polyline
              fill="none"
              stroke="#fbbf24"
              strokeWidth="1.2"
              strokeDasharray="4 4"
              points={Array.from({ length: 40 }, (_, i) => {
                const vd = (i / 39) * (1.2 - Vth);
                const x = 48 + (vd / 1.2) * 560;
                const y = 148 - ((0.5 * kn * vd * vd * (1 + lambda * vd)) / maxId) * 124;
                return `${x.toFixed(1)},${y.toFixed(1)}`;
              }).join(' ')}
            />
            <circle cx={opX} cy={opY} r="5.5" fill="#fbbf24" stroke="#080C14" strokeWidth="1.5" />
            <text x="52" y="164" fill="#64748b" fontSize="9.5" fontFamily="ui-monospace, monospace">
              V_DS = 0 V
            </text>
            <text x="546" y="164" fill="#64748b" fontSize="9.5" fontFamily="ui-monospace, monospace">
              V_DS = 1.2 V
            </text>
            <text x="6" y="28" fill="#64748b" fontSize="9.5" fontFamily="ui-monospace, monospace">
              I_D
            </text>
          </svg>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-400">Gate-Source Voltage (V_GS)</span>
                <span className="font-semibold tabular-nums text-cyan-300">{vgs.toFixed(2)} V</span>
              </div>
              <input
                type="range"
                min={0}
                max={1.2}
                step={0.05}
                value={vgs}
                onChange={(e) => setVgs(Number(e.target.value))}
                className="mt-1 w-full accent-cyan-400"
              />
            </div>
            <div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-400">Drain-Source Voltage (V_DS)</span>
                <span className="font-semibold tabular-nums text-amber-300">{vds.toFixed(2)} V</span>
              </div>
              <input
                type="range"
                min={0}
                max={1.2}
                step={0.05}
                value={vds}
                onChange={(e) => setVds(Number(e.target.value))}
                className="mt-1 w-full accent-amber-400"
              />
            </div>
            <div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-400">Transistor Sizing (W / L)</span>
                <span className="font-semibold tabular-nums text-violet-300">{wlRatio}x</span>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                step={1}
                value={wlRatio}
                onChange={(e) => setWlRatio(Number(e.target.value))}
                className="mt-1 w-full accent-violet-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div>
              <div className="font-mono text-[10px] uppercase text-slate-500">MOSFET Region</div>
              <div className={`mt-1 font-mono text-xs font-bold ${regionColor}`}>{region}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-slate-500">Drain Current (I_D)</div>
              <div className="mt-1 font-mono text-base font-bold tabular-nums text-cyan-300">
                {idNow.toFixed(3)} mA
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-slate-500">Overdrive (V_GS − V_th)</div>
              <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-200">
                {vovNow.toFixed(2)} V
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-slate-500">Threshold V_th</div>
              <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-200">
                {Vth.toFixed(2)} V
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* --- Lab 08: CMOS Inverter VTC & Noise Margin Lab --- */
  const VDD = 1.2;
  const Vtn = 0.35;
  const Vtp = 0.35;
  const r = Math.sqrt(betaRatio);
  const Vm = (Vtn + r * (VDD - Vtp)) / (1 + r);
  const evalVout = (vi: number) => {
    const steep = 14;
    return VDD / (1 + Math.exp(steep * (vi - Vm)));
  };
  const voutNow = evalVout(vin);
  const vil = Math.max(0.05, Vm - 0.16);
  const vih = Math.min(VDD - 0.05, Vm + 0.16);
  const nml = vil;
  const nmh = VDD - vih;

  const pmosState = vin < VDD - Vtp ? 'ON (Pull-Up)' : 'OFF';
  const nmosState = vin > Vtn ? 'ON (Pull-Down)' : 'OFF';

  const vtcPts = Array.from({ length: 80 }, (_, i) => {
    const vi = (i / 79) * VDD;
    const vo = evalVout(vi);
    const x = 48 + (vi / VDD) * 556;
    const y = 148 - (vo / VDD) * 124;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  const ptX = 48 + (vin / VDD) * 556;
  const ptY = 148 - (voutNow / VDD) * 124;

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-slate-800 bg-[#080C14] p-3">
        <svg viewBox="0 0 640 172" className="h-auto w-full" role="img" aria-label="CMOS Inverter Voltage Transfer Characteristic">
          <line x1="48" y1="148" x2="604" y2="148" stroke="#334155" />
          <line x1="48" y1="24" x2="48" y2="148" stroke="#334155" />
          {/* Unity line Vout = Vin */}
          <line x1="48" y1="148" x2="604" y2="24" stroke="#475569" strokeDasharray="4 4" />
          {/* VTC Curve */}
          <polyline fill="none" stroke="#a78bfa" strokeWidth="2.6" points={vtcPts} />
          {/* Operating point */}
          <line x1={ptX} y1={ptY} x2={ptX} y2="148" stroke="#fbbf24" strokeDasharray="2 2" />
          <line x1="48" y1={ptY} x2={ptX} y2={ptY} stroke="#fbbf24" strokeDasharray="2 2" />
          <circle cx={ptX} cy={ptY} r="5.5" fill="#fbbf24" stroke="#080C14" strokeWidth="1.5" />
          <text x="50" y="164" fill="#64748b" fontSize="9.5" fontFamily="ui-monospace, monospace">
            V_IN = 0.0 V
          </text>
          <text x="540" y="164" fill="#64748b" fontSize="9.5" fontFamily="ui-monospace, monospace">
            V_IN = 1.2 V
          </text>
          <text x="6" y="30" fill="#64748b" fontSize="9.5" fontFamily="ui-monospace, monospace">
            1.2V
          </text>
        </svg>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div>
            <div className="flex justify-between font-mono text-xs">
              <span className="text-slate-400">Input Voltage (V_IN)</span>
              <span className="font-semibold tabular-nums text-amber-300">{vin.toFixed(2)} V</span>
            </div>
            <input
              type="range"
              min={0}
              max={1.2}
              step={0.02}
              value={vin}
              onChange={(e) => setVin(Number(e.target.value))}
              className="mt-1.5 w-full accent-amber-400"
            />
          </div>
          <div>
            <div className="flex justify-between font-mono text-xs">
              <span className="text-slate-400">PMOS / NMOS Strength Ratio (β_p / β_n)</span>
              <span className="font-semibold tabular-nums text-violet-300">{betaRatio.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.25}
              max={4.0}
              step={0.15}
              value={betaRatio}
              onChange={(e) => setBetaRatio(Number(e.target.value))}
              className="mt-1.5 w-full accent-violet-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div>
            <div className="font-mono text-[10px] uppercase text-slate-500">Output Voltage (V_OUT)</div>
            <div className="mt-1 font-mono text-base font-bold tabular-nums text-violet-300">
              {voutNow.toFixed(2)} V
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-slate-500">Switching Point (V_M)</div>
            <div className="mt-1 font-mono text-base font-bold tabular-nums text-cyan-300">
              {Vm.toFixed(2)} V
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-slate-500">Noise Margins</div>
            <div className="mt-1 font-mono text-xs tabular-nums text-emerald-300">
              NM_L={nml.toFixed(2)}V · NM_H={nmh.toFixed(2)}V
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase text-slate-500">Transistor States</div>
            <div className="mt-1 font-mono text-[11px] text-slate-200">
              P: {pmosState} · N: {nmosState}
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setVin(0.6);
          setBetaRatio(1.0);
        }}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 font-mono text-xs text-slate-300 hover:border-slate-500 hover:text-white"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reset Balanced Inverter
      </button>
    </div>
  );
};
