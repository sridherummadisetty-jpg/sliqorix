import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Cpu,
  Eye,
  FlaskConical,
  Layers,
  RotateCcw,
  Sliders,
  Zap,
} from 'lucide-react';
import {
  INTRO_CHAPTER_ASSESSMENT_BANK,
  type IntroAnimationKind,
  type IntroSimulationKind,
} from '../../data/introVlsi/curriculumIndex.ts';
import { IntroVlsiAnimations } from './IntroVlsiAnimations.tsx';

interface IntroVlsiSimulationsProps {
  kind: IntroSimulationKind;
  title: string;
  prompt: string;
  onAssessmentPassed?: () => void;
}

/* ============================================================================
 * 1. OHM'S LAW & CIRCUIT POWER SIMULATOR
 * ========================================================================== */
const CircuitOhmSim: React.FC = () => {
  const [voltage, setVoltage] = useState(5.0);
  const [resistance, setResistance] = useState(250);
  const currentMa = (voltage / resistance) * 1000;
  const powerMw = voltage * currentMa;
  const safeLed = currentMa >= 5 && currentMa <= 25;
  const overCurrent = currentMa > 25;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-3 rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
        <label className="block space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-300">Supply Voltage (V)</span>
            <span className="font-mono font-bold tabular-nums text-amber-300">
              {voltage.toFixed(1)} V
            </span>
          </div>
          <input
            type="range"
            min="1.0"
            max="12.0"
            step="0.5"
            value={voltage}
            onChange={(e) => setVoltage(Number(e.target.value))}
            className="w-full accent-amber-500"
          />
        </label>

        <label className="block space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-300">Resistance (R)</span>
            <span className="font-mono font-bold tabular-nums text-sky-300">
              {resistance} Ω
            </span>
          </div>
          <input
            type="range"
            min="50"
            max="1000"
            step="25"
            value={resistance}
            onChange={(e) => setResistance(Number(e.target.value))}
            className="w-full accent-sky-400"
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5 pt-2">
          <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
            <div className="font-mono text-[10px] text-slate-500">CURRENT (I = V / R)</div>
            <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-white">
              {currentMa.toFixed(1)} mA
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
            <div className="font-mono text-[10px] text-slate-500">POWER (P = V × I)</div>
            <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-amber-300">
              {powerMw.toFixed(0)} mW
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs text-slate-400">Live Load Status</span>
          <span
            className={`inline-flex items-center gap-1 font-mono text-xs font-bold ${
              overCurrent ? 'text-rose-400' : safeLed ? 'text-emerald-400' : 'text-amber-300'
            }`}
          >
            {overCurrent ? (
              <AlertTriangle className="h-3.5 w-3.5" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" />
            )}
            {overCurrent ? 'OVER-CURRENT' : safeLed ? 'OPTIMAL LED GLOW' : 'DIM / LOW CURRENT'}
          </span>
        </div>

        <div className="my-4 flex items-center justify-center">
          <div
            className="flex h-20 w-20 items-center justify-center rounded-full border-2 font-mono text-xs font-bold transition-all"
            style={{
              borderColor: overCurrent ? '#FB7185' : '#FBBF24',
              backgroundColor: overCurrent
                ? 'rgba(244,63,94,0.28)'
                : `rgba(251,191,36,${Math.min(0.45, currentMa / 45)})`,
              color: '#FEF3C7',
            }}
          >
            {Math.min(100, Math.round((currentMa / 25) * 100))}%
          </div>
        </div>

        <p className="text-xs text-slate-400">
          {overCurrent
            ? 'Current exceeds 25 mA—increase resistance R or lower voltage V to protect the LED.'
            : safeLed
              ? 'Ideal 5–25 mA operating window! Electrons flow steadily with safe heat dissipation.'
              : 'Increase voltage or reduce resistance so at least 5 mA lights the LED brightly.'}
        </p>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. ELECTRONIC COMPONENT WORKBENCH
 * ========================================================================== */
const COMPONENT_ITEMS = [
  {
    id: 'resistor',
    name: 'Resistor (R)',
    type: 'Passive',
    unit: 'Ohms (Ω)',
    role: 'Limits current flow and creates exact voltage dividers.',
    chipExample: 'Precision polysilicon resistors bias analog reference currents inside SoCs.',
  },
  {
    id: 'capacitor',
    name: 'Capacitor (C)',
    type: 'Passive',
    unit: 'Farads (fF / pF / µF)',
    role: 'Stores electrical charge between two plates separated by an insulator.',
    chipExample: 'Every DRAM memory bit is a tiny capacitor; decap cells stabilize CPU power grids.',
  },
  {
    id: 'inductor',
    name: 'Inductor (L)',
    type: 'Passive',
    unit: 'Henries (nH / µH)',
    role: 'Stores magnetic energy in a coil and resists sudden changes in current.',
    chipExample: 'On-chip spiral inductors tune 5G/Wi-Fi RF oscillators and switching power converters.',
  },
  {
    id: 'diode',
    name: 'Diode / LED',
    type: 'Active Semiconductor',
    unit: 'Forward Drop (~0.7 V)',
    role: 'Conducts current easily in one direction and blocks reverse flow.',
    chipExample: 'ESD protection diodes guard every chip pin against static electricity shocks.',
  },
  {
    id: 'transistor',
    name: 'MOSFET Transistor',
    type: 'Active Semiconductor',
    unit: 'Threshold Vth (~0.3–0.5 V)',
    role: 'Uses a tiny Gate voltage to switch Drain-Source current ON or OFF in picoseconds.',
    chipExample: 'Billions of MOSFETs build every logic gate, SRAM cell, CPU, and AI accelerator.',
  },
];

const ComponentExplorerSim: React.FC = () => {
  const [selected, setSelected] = useState(COMPONENT_ITEMS[0]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {COMPONENT_ITEMS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelected(c)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              selected.id === c.id
                ? 'border-amber-500/70 bg-amber-500/15 text-amber-200'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="grid gap-3 rounded-xl border border-slate-800 bg-[#0B0F17] p-4 sm:grid-cols-3">
        <div>
          <div className="font-mono text-[10px] uppercase text-slate-500">Category &amp; Unit</div>
          <div className="mt-1 text-sm font-bold text-white">{selected.name}</div>
          <div className="mt-0.5 font-mono text-xs text-amber-300">
            {selected.type} · {selected.unit}
          </div>
        </div>
        <div>
          <div className="font-mono text-[10px] uppercase text-slate-500">Circuit Function</div>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">{selected.role}</p>
        </div>
        <div>
          <div className="font-mono text-[10px] uppercase text-slate-500">Inside Modern VLSI</div>
          <p className="mt-1 text-xs leading-relaxed text-sky-200">{selected.chipExample}</p>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. SEMICONDUCTOR DOPING SIMULATOR
 * ========================================================================== */
const SemiconductorDopingSim: React.FC = () => {
  const [doping, setDoping] = useState<'intrinsic' | 'ntype' | 'ptype'>('ntype');
  const [tempC, setTempC] = useState(25);

  const conductivityPct =
    doping === 'intrinsic'
      ? Math.min(35, Math.round(5 + ((tempC - 25) / 100) * 28))
      : Math.min(100, Math.round((doping === 'ntype' ? 88 : 66) + ((tempC - 25) / 100) * 10));

  return (
    <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'intrinsic', label: 'Pure Silicon (Intrinsic)' },
            { id: 'ntype', label: 'N-Type (+Phosphorus)' },
            { id: 'ptype', label: 'P-Type (+Boron)' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDoping(opt.id as 'intrinsic' | 'ntype' | 'ptype')}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                doping === opt.id
                  ? 'border-amber-500/70 bg-amber-500/15 text-amber-200'
                  : 'border-slate-800 bg-[#0E1420] text-slate-400 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-300">
          <span>Temp:</span>
          <input
            type="range"
            min="0"
            max="125"
            step="5"
            value={tempC}
            onChange={(e) => setTempC(Number(e.target.value))}
            className="w-28 accent-sky-400"
          />
          <span className="font-mono font-bold tabular-nums text-sky-300">{tempC}°C</span>
        </label>
      </div>

      <div>
        <div className="flex justify-between text-xs">
          <span className="text-slate-400">Relative Silicon Conductivity</span>
          <span className="font-mono font-bold tabular-nums text-emerald-400">
            {conductivityPct}% ·{' '}
            {doping === 'intrinsic'
              ? 'Very High Resistance'
              : doping === 'ntype'
                ? 'Majority Electrons (High Mobility)'
                : 'Majority Holes (Balanced)'}
          </span>
        </div>
        <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full bg-emerald-400 transition-all duration-300"
            style={{ width: `${conductivityPct}%` }}
          />
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. MOSFET TRANSISTOR SWITCH SIMULATOR
 * ========================================================================== */
const TransistorSwitchSim: React.FC = () => {
  const [vgs, setVgs] = useState(0.75);
  const vth = 0.45;
  const isOn = vgs >= vth;
  const overdrive = Math.max(0, vgs - vth);
  const idsUa = isOn ? Math.round(overdrive * overdrive * 1800) : 0;

  return (
    <div className="grid gap-4 rounded-xl border border-slate-800 bg-[#0B0F17] p-4 sm:grid-cols-2">
      <div className="space-y-3">
        <label className="block space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-300">Gate Voltage (Vgs) · Vth = 0.45 V</span>
            <span className="font-mono font-bold tabular-nums text-amber-300">
              {vgs.toFixed(2)} V
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="1.0"
            step="0.05"
            value={vgs}
            onChange={(e) => setVgs(Number(e.target.value))}
            className="w-full accent-amber-500"
          />
        </label>
        <p className="text-xs leading-relaxed text-slate-400">
          {isOn
            ? 'Gate voltage exceeds Vth (0.45 V): an electron inversion channel bridges Source to Drain cleanly.'
            : 'Gate voltage is below Vth (0.45 V): channel stays cut off with only tiny subthreshold leakage.'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-500">SWITCH STATE</div>
          <div
            className={`mt-1 font-mono text-base font-bold ${
              isOn ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {isOn ? 'ON (CLOSED)' : 'OFF (OPEN)'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-500">DRAIN CURRENT</div>
          <div className="mt-1 font-mono text-base font-bold tabular-nums text-sky-300">
            {idsUa} µA
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. CMOS LOGIC GATE BUILDER (NOT / NAND / NOR)
 * ========================================================================== */
const CmosGateSim: React.FC = () => {
  const [gate, setGate] = useState<'NOT' | 'NAND' | 'NOR'>('NAND');
  const [inA, setInA] = useState(1);
  const [inB, setInB] = useState(0);

  const output =
    gate === 'NOT' ? (inA ? 0 : 1) : gate === 'NAND' ? (inA && inB ? 0 : 1) : inA || inB ? 0 : 1;

  const txCount = gate === 'NOT' ? 2 : 4;

  return (
    <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {(['NOT', 'NAND', 'NOR'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGate(g)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold ${
                gate === g
                  ? 'border-amber-500/70 bg-amber-500/15 text-amber-200'
                  : 'border-slate-800 bg-[#0E1420] text-slate-400 hover:text-white'
              }`}
            >
              CMOS {g} ({g === 'NOT' ? '2T' : '4T'})
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInA((v) => (v ? 0 : 1))}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
              inA
                ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-700 bg-[#0E1420] text-slate-300'
            }`}
          >
            Input A = {inA}
          </button>
          {gate !== 'NOT' && (
            <button
              type="button"
              onClick={() => setInB((v) => (v ? 0 : 1))}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
                inB
                  ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                  : 'border-slate-700 bg-[#0E1420] text-slate-300'
              }`}
            >
              Input B = {inB}
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-500">PMOS PULL-UP (TO VDD)</div>
          <div className={`mt-1 font-mono text-xs font-bold ${output === 1 ? 'text-emerald-400' : 'text-slate-500'}`}>
            {output === 1 ? 'CONDUCTING -> PULLS HIGH' : 'BLOCKED (OFF)'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-500">NMOS PULL-DOWN (TO GND)</div>
          <div className={`mt-1 font-mono text-xs font-bold ${output === 0 ? 'text-sky-400' : 'text-slate-500'}`}>
            {output === 0 ? 'CONDUCTING -> PULLS LOW' : 'BLOCKED (OFF)'}
          </div>
        </div>
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3">
          <div className="font-mono text-[10px] text-amber-300">OUTPUT Y ({txCount} Transistors)</div>
          <div className="mt-1 font-mono text-base font-bold text-white">
            LOGIC {output} ({output ? 'VDD' : '0 V'})
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. ANALOG VS DIGITAL SIGNAL EXPLORER
 * ========================================================================== */
const AnalogDigitalExplorerSim: React.FC = () => {
  const [freqHz, setFreqHz] = useState(2);
  const [sampleRate, setSampleRate] = useState(14);
  const [bits, setBits] = useState(3);
  const [addNoise, setAddNoise] = useState(false);

  const levels = Math.pow(2, bits);
  const nyquistOk = sampleRate > freqHz * 2;

  const { analogPath, digitalPath, sampleNodes, bitstream } = useMemo(() => {
    const aPts: string[] = [];
    for (let i = 0; i <= 160; i++) {
      const t = i / 160;
      const noise = addNoise ? Math.sin(i * 1.9) * 0.14 : 0;
      const val = Math.sin(t * Math.PI * 2 * freqHz) + noise;
      const x = 24 + t * 740;
      const y = 95 - val * 62;
      aPts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }

    const nodes: { x: number; y: number; code: string }[] = [];
    for (let k = 0; k <= sampleRate; k++) {
      const t = k / sampleRate;
      const raw = Math.sin(t * Math.PI * 2 * freqHz);
      const norm = Math.max(0, Math.min(1, (raw + 1) / 2));
      const qIdx = Math.round(norm * (levels - 1));
      const qVal = (qIdx / (levels - 1)) * 2 - 1;
      nodes.push({
        x: 24 + t * 740,
        y: 95 - qVal * 62,
        code: qIdx.toString(2).padStart(bits, '0'),
      });
    }

    const dPath = nodes
      .map((n, i) =>
        i === 0 ? `M ${n.x.toFixed(1)} ${n.y.toFixed(1)}` : `L ${n.x.toFixed(1)} ${nodes[i - 1].y.toFixed(1)} L ${n.x.toFixed(1)} ${n.y.toFixed(1)}`
      )
      .join(' ');

    return {
      analogPath: aPts.join(' '),
      digitalPath: dPath,
      sampleNodes: nodes,
      bitstream: nodes.slice(0, 8).map((n) => n.code).join(' '),
    };
  }, [freqHz, sampleRate, bits, levels, addNoise]);

  return (
    <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-300">Signal Freq</span>
            <span className="font-mono font-bold tabular-nums text-sky-300">{freqHz} Hz</span>
          </div>
          <input
            type="range"
            min="1"
            max="5"
            step="1"
            value={freqHz}
            onChange={(e) => setFreqHz(Number(e.target.value))}
            className="w-full accent-sky-400"
          />
        </label>

        <label className="block space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-300">Sample Rate</span>
            <span className="font-mono font-bold tabular-nums text-amber-300">
              {sampleRate} S/s
            </span>
          </div>
          <input
            type="range"
            min="4"
            max="32"
            step="2"
            value={sampleRate}
            onChange={(e) => setSampleRate(Number(e.target.value))}
            className="w-full accent-amber-400"
          />
        </label>

        <label className="block space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-300">ADC Bit Depth</span>
            <span className="font-mono font-bold tabular-nums text-emerald-300">
              {bits}-bit ({levels} lvls)
            </span>
          </div>
          <input
            type="range"
            min="2"
            max="6"
            step="1"
            value={bits}
            onChange={(e) => setBits(Number(e.target.value))}
            className="w-full accent-emerald-400"
          />
        </label>

        <div className="flex items-end">
          <button
            type="button"
            onClick={() => setAddNoise((n) => !n)}
            className={`w-full cursor-pointer rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
              addNoise
                ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                : 'border-slate-700 bg-[#0E1420] text-slate-300 hover:text-white'
            }`}
          >
            {addNoise ? 'Channel Noise: ON' : 'Inject Channel Noise'}
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#070B12] p-2">
        <svg viewBox="0 0 790 190" className="h-auto w-full" role="img" aria-label="Analog vs Digital waveform plot">
          <line x1="24" y1="95" x2="764" y2="95" stroke="#1E293B" strokeDasharray="4 4" />
          <polyline points={analogPath} fill="none" stroke="#38BDF8" strokeWidth="2.5" />
          <path d={digitalPath} fill="none" stroke="#10B981" strokeWidth="2.5" />
          {sampleNodes.map((n, idx) => (
            <circle key={idx} cx={n.x} cy={n.y} r="3.5" fill="#FBBF24" />
          ))}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="font-mono text-slate-300">
          <span className="text-slate-500">Digital Bitstream: </span>
          <span className="text-emerald-300">{bitstream} ...</span>
        </div>
        <span
          className={`inline-flex items-center gap-1 font-mono font-bold ${
            nyquistOk ? 'text-emerald-400' : 'text-rose-400'
          }`}
        >
          {nyquistOk ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
          {nyquistOk
            ? `NYQUIST SAFE (${sampleRate} > 2×${freqHz})`
            : `ALIASING RISK! Raise Sample Rate > ${freqHz * 2}`}
        </span>
      </div>
    </div>
  );
};

/* ============================================================================
 * 7. INSIDE A COMPUTER CHIP — INTERACTIVE DIE EXPLORER
 * ========================================================================== */
const DIE_BLOCKS = [
  {
    id: 'cpu',
    name: 'CPU Cores',
    area: '22%',
    role: 'Executes OS instructions, branching control logic, and low-latency tasks.',
    detail: 'Deep out-of-order pipelines running at 3–5 GHz with private L1/L2 SRAM caches.',
  },
  {
    id: 'gpu',
    name: 'GPU & AI NPU',
    area: '30%',
    role: 'Runs thousands of parallel math operations for 3D graphics and AI neural networks.',
    detail: 'Dense systolic matrix-multiply arrays crunching trillions of operations per second (TOPS).',
  },
  {
    id: 'sram',
    name: 'L2 / L3 SRAM Cache',
    area: '28%',
    role: 'Ultra-fast on-chip 6T SRAM holding hot data nanoseconds away from compute cores.',
    detail: 'Minimizes slow, power-hungry trips out to external DRAM memory.',
  },
  {
    id: 'noc',
    name: 'Network-on-Chip (NoC)',
    area: '8%',
    role: 'High-speed internal packet highway connecting CPU, GPU, SRAM, and memory controllers.',
    detail: 'Uses AMBA AXI/CHI coherent fabrics to move hundreds of GB/s without traffic jams.',
  },
  {
    id: 'io',
    name: 'DDR & PCIe / USB I/O',
    area: '9%',
    role: 'Perimeter SerDes and memory PHYs talking to external RAM, SSDs, screens, and USB.',
    detail: 'Placed along die edges for ultra-short, clean electrical traces to package balls.',
  },
  {
    id: 'pll',
    name: 'PLL Clocks & Power',
    area: '3%',
    role: 'Generates gigahertz synchronized clocks and switches sleep power domains cleanly.',
    detail: 'Includes thermal sensors and DVFS voltage/frequency controllers.',
  },
];

const InsideChipExplorerSim: React.FC = () => {
  const [active, setActive] = useState(DIE_BLOCKS[0]);
  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {DIE_BLOCKS.map((blk) => (
          <button
            key={blk.id}
            type="button"
            onClick={() => setActive(blk)}
            className={`cursor-pointer rounded-xl border p-3.5 text-left transition-colors ${
              active.id === blk.id
                ? 'border-amber-500/70 bg-amber-500/15 text-white'
                : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-600'
            }`}
          >
            <div className="font-mono text-[11px] font-bold tabular-nums text-amber-400">
              ~{blk.area} Die
            </div>
            <div className="mt-1 text-xs font-bold text-white">{blk.name}</div>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
        <div className="flex items-center gap-2 font-mono text-xs font-bold text-amber-300">
          <Cpu className="h-4 w-4" />
          <span>{active.name} ({active.area} Typical SoC Area)</span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-200">{active.role}</p>
        <p className="mt-2 border-t border-slate-800 pt-2 text-xs leading-relaxed text-sky-300">
          {active.detail}
        </p>
      </div>
    </div>
  );
};

/* ============================================================================
 * 8. INSIDE A CHIP PACKAGE — INTERACTIVE LAYER INSPECTOR
 * ========================================================================== */
const PACKAGE_LAYERS = [
  {
    id: 'ihs',
    name: '1. Integrated Heat Spreader (IHS)',
    material: 'Nickel-plated copper lid',
    job: 'Protects the brittle silicon die from heatsink pressure and spreads heat evenly upward.',
  },
  {
    id: 'tim',
    name: '2. Thermal Interface Material (TIM)',
    material: 'Indium solder or thermal compound',
    job: 'Eliminates microscopic air gaps between the hot silicon die and metal lid.',
  },
  {
    id: 'die',
    name: '3. Bare Silicon Die',
    material: 'Monocrystalline silicon + 15 metal layers',
    job: 'The actual microchip containing billions of active FinFET/GAA transistors.',
  },
  {
    id: 'bumps',
    name: '4. Flip-Chip Micro-Bumps & Underfill',
    material: 'Tin-silver solder micro-bumps + epoxy',
    job: 'Connects thousands of tiny die power/signal pads face-down onto the substrate.',
  },
  {
    id: 'substrate',
    name: '5. Multi-Layer Organic Substrate',
    material: 'High-density copper + ABF buildup layers',
    job: 'Fans microscopic 40 µm die bumps out to wider 0.8 mm motherboard contacts.',
  },
  {
    id: 'bga',
    name: '6. BGA Solder Balls / Land Grid',
    material: 'Lead-free SAC solder spheres',
    job: 'Solders or sockets the finished chip securely onto the system motherboard.',
  },
];

const InsidePackageExplorerSim: React.FC = () => {
  const [layer, setLayer] = useState(PACKAGE_LAYERS[2]);
  const [watts, setWatts] = useState(45);
  const estTemp = Math.round(32 + watts * 0.78);

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-1.5">
        {PACKAGE_LAYERS.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => setLayer(l)}
            className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors ${
              layer.id === l.id
                ? 'border-amber-500/70 bg-amber-500/15 font-semibold text-white'
                : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-600'
            }`}
          >
            <span>{l.name}</span>
            <Layers className="h-3.5 w-3.5 shrink-0 text-slate-500" />
          </button>
        ))}
      </div>

      <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
        <div>
          <div className="font-mono text-xs font-bold text-amber-300">{layer.name}</div>
          <div className="mt-1 font-mono text-[11px] text-sky-300">Material: {layer.material}</div>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">{layer.job}</p>
        </div>

        <div className="mt-4 border-t border-slate-800 pt-3">
          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Simulated Chip Power</span>
              <span className="font-mono font-bold tabular-nums text-rose-300">
                {watts} W → Die ~{estTemp}°C
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="100"
              step="5"
              value={watts}
              onChange={(e) => setWatts(Number(e.target.value))}
              className="w-full accent-rose-400"
            />
          </label>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 9. EVOLUTION OF CHIPS — INTERACTIVE ERA SCRUBBER
 * ========================================================================== */
const CHIP_ERAS = [
  {
    year: '1947',
    title: 'First Point-Contact Transistor (Bell Labs)',
    node: 'Macroscopic (cm scale)',
    transistors: '1 discrete switch',
    milestone: 'Replaced fragile glass vacuum tubes with solid-state semiconductor amplification.',
  },
  {
    year: '1958',
    title: 'First Integrated Circuit (Kilby & Noyce)',
    node: 'Hand-scribed germanium / planar silicon',
    transistors: '~5–10 components',
    milestone: 'Proved multiple transistors and resistors could share one monolithic semiconductor slice.',
  },
  {
    year: '1971',
    title: 'Intel 4004 Microprocessor',
    node: '10,000 nm (10 µm)',
    transistors: '2,300 transistors',
    milestone: 'First commercial single-chip CPU running at 740 kHz—sparking the personal computer age.',
  },
  {
    year: '1989',
    title: 'Intel 80486 — Million-Transistor Era',
    node: '1,000 nm (1 µm)',
    transistors: '1,200,000 transistors',
    milestone: 'Integrated pipelined CPU, FPU math unit, and on-chip SRAM cache together.',
  },
  {
    year: '2011',
    title: '3D FinFET Tri-Gate Breakthrough',
    node: '22 nm -> 5 nm',
    transistors: '1.4B -> 50B transistors',
    milestone: 'Stood the transistor channel upright as a 3D silicon fin to conquer sub-20nm leakage.',
  },
  {
    year: '2026',
    title: '2nm Gate-All-Around (GAA) & AI Chiplets',
    node: '2 nm / Backside Power',
    transistors: '100B – 200B+ per package',
    milestone: '360° nanosheet gates + EUV lithography + 2.5D/3D chiplet packages power AI & supercomputers.',
  },
];

const ChipEvolutionExplorerSim: React.FC = () => {
  const [idx, setIdx] = useState(5);
  const era = CHIP_ERAS[idx];

  return (
    <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
      <div className="flex flex-wrap gap-1.5">
        {CHIP_ERAS.map((e, i) => (
          <button
            key={e.year}
            type="button"
            onClick={() => setIdx(i)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition-colors ${
              idx === i
                ? 'border-amber-500/70 bg-amber-500/15 text-amber-200'
                : 'border-slate-800 bg-[#0E1420] text-slate-400 hover:text-white'
            }`}
          >
            {e.year}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-500">LANDMARK ERA</div>
          <div className="mt-1 text-sm font-bold text-white">{era.title}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-500">SCALE &amp; TRANSISTORS</div>
          <div className="mt-1 font-mono text-xs font-bold text-amber-300">{era.transistors}</div>
          <div className="mt-0.5 font-mono text-[11px] text-sky-300">Node: {era.node}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-500">BREAKTHROUGH</div>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">{era.milestone}</p>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 10. 6-STAGE SILICON FAB WALKTHROUGH
 * ========================================================================== */
const FAB_STAGES = [
  { step: '01', name: 'Sand to Pure Ingot', detail: 'Quartz sand is refined to 99.9999999% silicon and pulled into a flawless single-crystal cylinder.' },
  { step: '02', name: 'Mirror Wafer Slicing', detail: 'Diamond wire saws cut 300 mm wafers polished flat to atomic perfection.' },
  { step: '03', name: 'EUV Photolithography', detail: '13.5 nm ultraviolet light projects photomask patterns onto light-sensitive photoresist.' },
  { step: '04', name: 'Etch & Ion Implantation', detail: 'Plasma carves nanometer trenches and ion beams fire Phosphorus/Boron dopants into silicon.' },
  { step: '05', name: 'Copper Interconnects & CMP', detail: '12–18 microscopic copper wiring floors are deposited and polished flat layer by layer.' },
  { step: '06', name: 'Wafer Probe, Dice & Package', detail: 'Automated testers verify every die before diamond dicing and Flip-Chip packaging.' },
];

const FabStepsExplorerSim: React.FC = () => {
  const [step, setStep] = useState(0);
  const curr = FAB_STAGES[step];
  return (
    <div className="space-y-3 rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {FAB_STAGES.map((st, idx) => (
          <button
            key={st.step}
            type="button"
            onClick={() => setStep(idx)}
            className={`cursor-pointer rounded-lg border p-2.5 text-left transition-colors ${
              step === idx
                ? 'border-amber-500/70 bg-amber-500/15 text-white'
                : 'border-slate-800 bg-[#0E1420] text-slate-400 hover:text-white'
            }`}
          >
            <div className="font-mono text-[10px] font-bold text-amber-400">STEP {st.step}</div>
            <div className="mt-0.5 text-[11px] font-semibold leading-tight">{st.name}</div>
          </button>
        ))}
      </div>
      <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3.5 text-xs leading-relaxed text-slate-200">
        <span className="mr-1.5 font-mono font-bold text-amber-300">
          Stage {curr.step} — {curr.name}:
        </span>
        {curr.detail}
      </div>
    </div>
  );
};

/* ============================================================================
 * 11. SENSOR / MEMORY / MCU COMPARATOR
 * ========================================================================== */
const SensorMemoryMcuSim: React.FC = () => {
  const [tempSensorC, setTempSensorC] = useState(38);
  const sensorMv = Math.round(tempSensorC * 10);
  const adcCode = Math.min(255, Math.round((sensorMv / 1000) * 255));
  const fanOn = tempSensorC >= 45;

  return (
    <div className="space-y-3 rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
      <label className="block space-y-1 text-xs">
        <div className="flex justify-between">
          <span className="text-slate-300">Simulated Room/Chip Sensor Temperature</span>
          <span className="font-mono font-bold tabular-nums text-amber-300">{tempSensorC}°C</span>
        </div>
        <input
          type="range"
          min="15"
          max="85"
          step="1"
          value={tempSensorC}
          onChange={(e) => setTempSensorC(Number(e.target.value))}
          className="w-full accent-amber-500"
        />
      </label>

      <div className="grid gap-2.5 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-500">1. SENSOR OUT</div>
          <div className="mt-1 font-mono text-sm font-bold tabular-nums text-sky-300">
            {sensorMv} mV
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-500">2. 8-BIT ADC</div>
          <div className="mt-1 font-mono text-sm font-bold tabular-nums text-emerald-300">
            {adcCode.toString(2).padStart(8, '0')}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-500">3. MCU SRAM LOG</div>
          <div className="mt-1 font-mono text-sm font-bold tabular-nums text-violet-300">
            0x{adcCode.toString(16).toUpperCase().padStart(2, '0')}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-500">4. ACTUATOR</div>
          <div className={`mt-1 font-mono text-sm font-bold ${fanOn ? 'text-rose-400' : 'text-emerald-400'}`}>
            {fanOn ? 'FAN ON (≥45°C)' : 'STANDBY'}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 12. MULTI-SCENE VISUAL DEMO CINEMA (Practical Learning #21)
 * ========================================================================== */
const CINEMA_SCENES: { kind: IntroAnimationKind; label: string; title: string; steps: { title: string; caption: string }[] }[] = [
  {
    kind: 'electronics-flow',
    label: 'Electron Circuit',
    title: 'Closed Circuit Electron Flow',
    steps: [
      { title: 'Voltage Push', caption: 'Battery applies 5 V pressure.' },
      { title: 'Switch Closed', caption: 'Electrons circle the closed loop.' },
      { title: 'LED Active', caption: 'Electrical power lights the LED safely.' },
    ],
  },
  {
    kind: 'transistor-channel',
    label: 'MOSFET Switch',
    title: 'MOSFET Gate Channel Formation',
    steps: [
      { title: 'Gate 0 V', caption: 'Channel stays off.' },
      { title: 'Threshold', caption: 'Electric field draws electrons under oxide.' },
      { title: 'Full ON', caption: 'Current surges from Source to Drain.' },
    ],
  },
  {
    kind: 'transistors-to-gates',
    label: 'CMOS Gate',
    title: 'PMOS + NMOS CMOS Inverter',
    steps: [
      { title: 'Input 0 -> Out 1', caption: 'Top PMOS pulls output up to VDD.' },
      { title: 'Input 1 -> Out 0', caption: 'Bottom NMOS pulls output down to GND.' },
      { title: 'Toggle Cycle', caption: 'Zero DC short path in steady logic.' },
    ],
  },
  {
    kind: 'analog-digital-wave',
    label: 'Analog vs Digital',
    title: 'Live Wave Sampling & Binary Quantization',
    steps: [
      { title: 'Analog Wave', caption: 'Smooth continuous physical signal.' },
      { title: 'Sampling', caption: 'Periodic time snapshots.' },
      { title: 'Binary Bits', caption: 'Quantized staircase and bit codes.' },
    ],
  },
  {
    kind: 'inside-package',
    label: 'Chip Package',
    title: 'Flip-Chip BGA Package & Thermal Path',
    steps: [
      { title: 'Copper IHS', caption: 'Spreads silicon heat upward.' },
      { title: 'Silicon Die', caption: 'Billions of transistors on micro-bumps.' },
      { title: 'Substrate & BGA', caption: 'Fans pads out to motherboard balls.' },
    ],
  },
  {
    kind: 'chip-manufacturing',
    label: 'EUV Fab',
    title: '13.5 nm EUV Wafer Lithography',
    steps: [
      { title: 'EUV Beam', caption: 'Extreme UV light enters mask.' },
      { title: 'Reticle Mask', caption: 'Projects shrunk nanometer pattern.' },
      { title: '300 mm Wafer', caption: 'Prints hundreds of dies together.' },
    ],
  },
];

const VisualDemoCinemaSim: React.FC = () => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const scene = CINEMA_SCENES[sceneIdx];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {CINEMA_SCENES.map((sc, i) => (
          <button
            key={sc.label}
            type="button"
            onClick={() => setSceneIdx(i)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              sceneIdx === i
                ? 'border-amber-500/70 bg-amber-500/15 text-amber-200'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
            }`}
          >
            {sc.label}
          </button>
        ))}
      </div>
      <IntroVlsiAnimations kind={scene.kind} title={scene.title} steps={scene.steps} />
    </div>
  );
};

/* ============================================================================
 * 13. GUIDED BEGINNER MINI-PROJECTS WORKBENCH (Practical Learning #23)
 * ========================================================================== */
const MINI_PROJECTS = [
  {
    id: 'mp-led',
    title: 'Project 1: Safe LED Current-Limiter Design',
    goal: 'Design a 5 V indicator circuit targeting 15 mA safely without overheating.',
    steps: [
      'Subtract LED forward voltage (2.0 V) from 5.0 V supply -> 3.0 V across resistor.',
      'Apply Ohm’s Law: R = 3.0 V / 0.015 A = 200 Ω standard resistor.',
      'Check resistor power: P = 3.0 V × 0.015 A = 45 mW (well under 250 mW limit).',
    ],
  },
  {
    id: 'mp-adder',
    title: 'Project 2: 1-Bit Binary Half-Adder from Gates',
    goal: 'Combine CMOS XOR and AND gates to add two binary bits (A + B).',
    steps: [
      'Wire Sum = A XOR B (outputs 1 when A and B differ).',
      'Wire Carry = A AND B (outputs 1 only when A = 1 and B = 1).',
      'Verify all 4 cases: 0+0=00, 0+1=01, 1+0=01, 1+1=10 (Carry=1, Sum=0).',
    ],
  },
  {
    id: 'mp-sensor',
    title: 'Project 3: Smart Thermal Fan Controller Chain',
    goal: 'Architect a sensor-to-MCU chain triggering cooling above 45°C.',
    steps: [
      'Pick a linear 10 mV/°C temperature sensor and low-noise AFE filter.',
      'Sample output with an 8-bit ADC at >10 Hz to track heat smoothly.',
      'Set MCU comparator threshold at 450 mV (45°C) with 2°C hysteresis to avoid chatter.',
    ],
  },
  {
    id: 'mp-soc',
    title: 'Project 4: Custom Edge-AI Mini-SoC Floorplan',
    goal: 'Allocate 100% of a 25 mm² die across compute, memory, and I/O blocks.',
    steps: [
      'Assign 30% to AI NPU + 20% to CPU cores in the central compute core.',
      'Place 32% L2/L3 SRAM cache adjacent to cores to cut memory latency.',
      'Place 18% LPDDR + PCIe/USB I/O pads along the outer die perimeter.',
    ],
  },
];

const MiniProjectBuilderSim: React.FC = () => {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const toggle = (key: string) =>
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {MINI_PROJECTS.map((proj) => {
        const doneCount = proj.steps.filter((_, i) => checked[`${proj.id}-${i}`]).length;
        return (
          <div
            key={proj.id}
            className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <h4 className="text-sm font-bold text-white">{proj.title}</h4>
              <span className="font-mono text-[11px] font-bold tabular-nums text-emerald-400">
                {doneCount}/{proj.steps.length}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">{proj.goal}</p>
            <div className="mt-3 space-y-1.5">
              {proj.steps.map((st, idx) => {
                const k = `${proj.id}-${idx}`;
                const isChecked = !!checked[k];
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => toggle(k)}
                    className={`flex w-full cursor-pointer items-start gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                      isChecked
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                        : 'border-slate-800 bg-[#0E1420] text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        isChecked ? 'text-emerald-400' : 'text-slate-600'
                      }`}
                    />
                    <span>{st}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 14. ACTIVE-RECALL KNOWLEDGE CHECK FLASHCARDS (Practical Learning #24)
 * ========================================================================== */
const FLASHCARDS = [
  { cat: 'Original', q: 'What is a semiconductor?', a: 'A material like silicon whose conductivity can be switched cleanly between insulator and conductor via doping and electric fields.' },
  { cat: 'Original', q: 'How does a MOSFET switch work?', a: 'Voltage on the insulated Gate creates an electric field forming a conducting silicon channel between Source and Drain.' },
  { cat: 'Original', q: 'How many transistors build a CMOS NAND gate?', a: '4 transistors: 2 PMOS in parallel (pull-up) and 2 NMOS in series (pull-down).' },
  { cat: 'Original', q: 'What does photolithography do in a fab?', a: 'Projects ultraviolet light through a photomask to print nanometer circuit layers onto a silicon wafer.' },
  { cat: 'Additional', q: 'State Ohm’s Law and Power.', a: 'V = I × R (Voltage = Current × Resistance) and P = V × I (Power in Watts).' },
  { cat: 'Additional', q: 'What is the Nyquist sampling rule?', a: 'You must sample an analog signal at more than 2× its highest frequency to prevent aliasing distortion.' },
  { cat: 'Additional', q: 'SRAM vs. DRAM vs. Flash?', a: 'SRAM = fastest 6T cache; DRAM = dense 1T1C RAM needing refresh; Flash = permanent non-volatile storage.' },
  { cat: 'Additional', q: 'What are the 4 jobs of a chip package?', a: 'Mechanical protection, microscopic-to-PCB pin fan-out, low-resistance power delivery, and heat dissipation.' },
];

const KnowledgeFlashcardsSim: React.FC = () => {
  const [filter, setFilter] = useState<'All' | 'Original' | 'Additional'>('All');
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});

  const list = filter === 'All' ? FLASHCARDS : FLASHCARDS.filter((f) => f.cat === filter);

  return (
    <div className="space-y-3">
      <div className="flex gap-1.5">
        {(['All', 'Original', 'Additional'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium ${
              filter === tab
                ? 'border-amber-500/70 bg-amber-500/15 text-amber-200'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
            }`}
          >
            {tab} Foundation
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {list.map((card) => {
          const isOpen = !!flipped[card.q];
          return (
            <button
              key={card.q}
              type="button"
              onClick={() => setFlipped((p) => ({ ...p, [card.q]: !p[card.q] }))}
              className="flex min-h-[120px] cursor-pointer flex-col justify-between rounded-xl border border-slate-800 bg-[#0B0F17] p-4 text-left transition-colors hover:border-amber-500/50"
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                <span className="text-amber-400">{card.cat} Foundation</span>
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Eye className="h-3 w-3" /> {isOpen ? 'Hide' : 'Flip'}
                </span>
              </div>
              <div className="mt-2 text-sm font-bold text-white">{card.q}</div>
              {isOpen ? (
                <p className="mt-2 border-t border-slate-800 pt-2 text-xs leading-relaxed text-emerald-300">
                  {card.a}
                </p>
              ) : (
                <p className="mt-2 text-[11px] text-slate-500">Click to reveal answer</p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 15. 10-QUESTION GRADED CHAPTER ASSESSMENT (Practical Learning #25)
 * ========================================================================== */
const ASSESSMENT_STORAGE = 'silqorix_intro_vlsi_exam_best_v1';

const ChapterAssessmentExamSim: React.FC<{ onPassed?: () => void }> = ({ onPassed }) => {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(ASSESSMENT_STORAGE) ?? '0') || 0;
    } catch {
      return 0;
    }
  });

  const total = INTRO_CHAPTER_ASSESSMENT_BANK.length;
  const answeredCount = Object.keys(answers).length;
  const correctCount = INTRO_CHAPTER_ASSESSMENT_BANK.reduce(
    (sum, q, idx) => sum + (answers[idx] === q.correctIndex ? 1 : 0),
    0
  );
  const pct = Math.round((correctCount / total) * 100);

  const handleSubmit = () => {
    setSubmitted(true);
    const nextBest = Math.max(bestScore, pct);
    setBestScore(nextBest);
    try {
      localStorage.setItem(ASSESSMENT_STORAGE, String(nextBest));
    } catch {
      // ignore storage errors
    }
    if (pct >= 80 && onPassed) {
      onPassed();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
        <div className="flex items-center gap-2 text-xs">
          <Award className="h-4 w-4 text-amber-400" />
          <span className="font-semibold text-white">
            10-Question Introduction to VLSI Chapter Assessment
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
          <span className="text-slate-400">
            Answered: {answeredCount}/{total}
          </span>
          {bestScore > 0 && <span className="font-bold text-emerald-400">Best: {bestScore}%</span>}
        </div>
      </div>

      {submitted && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
            pct >= 80
              ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200'
              : 'border-amber-500/50 bg-amber-500/10 text-amber-200'
          }`}
        >
          <div>
            <div className="font-mono text-sm font-bold tabular-nums">
              Final Score: {correctCount} / {total} ({pct}%) —{' '}
              {pct >= 80 ? 'MASTERED!' : 'KEEP PRACTICING (80% target)'}
            </div>
            <p className="mt-0.5 text-xs opacity-90">
              Review the explanations below for any missed questions, then retake anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 text-xs font-semibold text-white hover:border-slate-500"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Retake Assessment
          </button>
        </div>
      )}

      <div className="space-y-3">
        {INTRO_CHAPTER_ASSESSMENT_BANK.map((q, qIdx) => {
          const picked = answers[qIdx];
          return (
            <div
              key={q.question}
              className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4"
            >
              <p className="text-xs font-semibold text-white sm:text-sm">
                <span className="mr-1.5 font-mono text-amber-400">Q{qIdx + 1}.</span>
                {q.question}
              </p>
              <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                {q.options.map((opt, oIdx) => {
                  const isSelected = picked === oIdx;
                  const isCorrect = oIdx === q.correctIndex;
                  let cls =
                    'border-slate-800 bg-[#0E1420] text-slate-300 hover:border-slate-600';
                  if (submitted) {
                    if (isCorrect) {
                      cls = 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200';
                    } else if (isSelected && !isCorrect) {
                      cls = 'border-rose-500/60 bg-rose-500/15 text-rose-200';
                    }
                  } else if (isSelected) {
                    cls = 'border-amber-500/70 bg-amber-500/15 text-amber-100';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((p) => ({ ...p, [qIdx]: oIdx }))}
                      className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-xs transition-colors disabled:cursor-default ${cls}`}
                    >
                      <span className="mr-1.5 font-mono font-bold">
                        {String.fromCharCode(65 + oIdx)}.
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <p className="mt-2.5 border-t border-slate-800 pt-2 text-xs text-slate-300">
                  <span className="font-mono font-semibold text-sky-400">Explanation: </span>
                  {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={answeredCount < total}
            onClick={handleSubmit}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Zap className="h-4 w-4" />
            {answeredCount < total
              ? `Answer all ${total} questions to grade (${answeredCount}/${total})`
              : 'Grade Chapter Assessment'}
          </button>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * DISPATCHER
 * ========================================================================== */
export const IntroVlsiSimulations: React.FC<IntroVlsiSimulationsProps> = ({
  kind,
  title,
  prompt,
  onAssessmentPassed,
}) => {
  return (
    <section className="rounded-2xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="mb-4">
        <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-sky-400">
          {kind === 'analog-digital-explorer' ? (
            <Sliders className="h-3.5 w-3.5" />
          ) : (
            <FlaskConical className="h-3.5 w-3.5" />
          )}
          <span>Interactive Hands-On Simulation</span>
        </div>
        <h2 className="mt-0.5 text-base font-bold text-white">{title}</h2>
        <p className="mt-0.5 text-xs text-slate-400">{prompt}</p>
      </div>

      {kind === 'circuit-ohm-sim' && <CircuitOhmSim />}
      {kind === 'component-explorer' && <ComponentExplorerSim />}
      {kind === 'semiconductor-doping-sim' && <SemiconductorDopingSim />}
      {kind === 'transistor-switch-sim' && <TransistorSwitchSim />}
      {kind === 'cmos-gate-sim' && <CmosGateSim />}
      {kind === 'analog-digital-explorer' && <AnalogDigitalExplorerSim />}
      {kind === 'inside-chip-explorer' && <InsideChipExplorerSim />}
      {kind === 'inside-package-explorer' && <InsidePackageExplorerSim />}
      {kind === 'chip-evolution-explorer' && <ChipEvolutionExplorerSim />}
      {kind === 'fab-steps-explorer' && <FabStepsExplorerSim />}
      {kind === 'sensor-memory-mcu-sim' && <SensorMemoryMcuSim />}
      {kind === 'visual-demo-cinema' && <VisualDemoCinemaSim />}
      {kind === 'mini-project-builder' && <MiniProjectBuilderSim />}
      {kind === 'knowledge-flashcards' && <KnowledgeFlashcardsSim />}
      {kind === 'chapter-assessment-exam' && (
        <ChapterAssessmentExamSim onPassed={onAssessmentPassed} />
      )}
    </section>
  );
};
