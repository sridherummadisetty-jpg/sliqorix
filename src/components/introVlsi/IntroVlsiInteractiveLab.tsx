import React, { useState } from 'react';
import {
  CheckCircle2,
  FlaskConical,
  Play,
  RotateCcw,
  Zap,
} from 'lucide-react';
import type { IntroVlsiLabKind } from '../../data/introVlsi/index.ts';

interface IntroVlsiInteractiveLabProps {
  labKind: IntroVlsiLabKind;
  title: string;
  prompt: string;
}

export const IntroVlsiInteractiveLab: React.FC<IntroVlsiInteractiveLabProps> = ({
  labKind,
  title,
  prompt,
}) => {
  return (
    <section className="rounded-xl border border-slate-800/90 bg-[#0E1420] p-5">
      <div className="border-b border-slate-800/80 pb-3.5">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-sky-400">
          <FlaskConical className="h-4 w-4" />
          <span>Interactive Hands-On Micro-Lab</span>
        </div>
        <h3 className="mt-1 font-display text-base font-bold text-white">{title}</h3>
        <p className="mt-0.5 text-xs text-slate-400">{prompt}</p>
      </div>

      <div className="mt-4">
        <LabRouter labKind={labKind} />
      </div>
    </section>
  );
};

const LabRouter: React.FC<{ labKind: IntroVlsiLabKind }> = ({ labKind }) => {
  switch (labKind) {
    case 'chip-teardown':
      return <ChipTeardownLab />;
    case 'moore-scale':
      return <MooreScaleLab />;
    case 'industry-ecosystem':
      return <IndustryEcosystemLab />;
    case 'doping-conductivity':
      return <DopingConductivityLab />;
    case 'mosfet-switch':
      return <MosfetSwitchLab />;
    case 'cmos-gate-builder':
      return <CmosGateBuilderLab />;
    case 'comb-vs-seq':
      return <CombVsSeqLab />;
    case 'ic-comparator':
      return <IcComparatorLab />;
    case 'modern-soc-map':
      return <ModernSocMapLab />;
    case 'fetch-decode-execute':
      return <FetchDecodeExecuteLab />;
    case 'vlsi-flow-pipeline':
      return <VlsiFlowPipelineLab />;
    case 'domain-matcher':
      return <DomainMatcherLab />;
    case 'vlsi-code-viewer':
      return <VlsiCodeViewerLab />;
    case 'eda-toolchain-map':
      return <EdaToolchainMapLab />;
    case 'career-roadmap':
      return <CareerRoadmapLab />;
  }
};

/* 01: Smartphone PCB Chip Explorer */
const PCB_CHIPS = [
  { id: 'soc', name: 'Application SoC', role: 'Main Brain (CPU + GPU + AI)', power: '3.5 W peak', desc: 'Runs your operating system, apps, camera processing, and AI features using billions of CMOS transistors.' },
  { id: 'dram', name: 'LPDDR5 Memory', role: 'Fast Working RAM', power: '0.8 W active', desc: 'Stores open apps and active video frames right beside the processor so data arrives in nanoseconds.' },
  { id: 'pmic', name: 'Power PMIC', role: 'Voltage Regulator', power: '94% efficiency', desc: 'Converts the 3.8V battery safely into precise 0.7V, 1.1V, and 1.8V supply rails for every chip on the board.' },
  { id: 'rf', name: '5G / Wi-Fi RF IC', role: 'Wireless Transceiver', power: '1.2 W transmit', desc: 'Converts digital bits into high-frequency radio waves and amplifies faint incoming cell tower signals.' },
  { id: 'flash', name: '3D NAND Storage', role: 'Permanent Memory', power: '0.4 W read', desc: 'Keeps your photos, apps, and OS stored permanently even when the battery is completely drained.' },
];

const ChipTeardownLab: React.FC = () => {
  const [selected, setSelected] = useState(PCB_CHIPS[0]);
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-slate-800 bg-[#080C15] p-4 sm:grid-cols-3 lg:col-span-7">
        {PCB_CHIPS.map((chip) => {
          const active = chip.id === selected.id;
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => setSelected(chip)}
              className={`cursor-pointer rounded-lg border p-3 text-left transition-colors ${
                active
                  ? 'border-amber-500/70 bg-amber-500/15 text-amber-200'
                  : 'border-slate-800 bg-[#0E1420] text-slate-300 hover:border-slate-600'
              }`}
            >
              <div className="font-mono text-[10px] uppercase opacity-75">IC PACKAGE</div>
              <div className="mt-1 text-xs font-bold text-white">{chip.name}</div>
              <div className="mt-0.5 text-[11px] text-slate-400">{chip.role}</div>
            </button>
          );
        })}
      </div>
      <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4 lg:col-span-5">
        <div className="font-mono text-[11px] text-amber-400">INSPECTING CHIP</div>
        <h4 className="mt-1 font-display text-base font-bold text-white">{selected.name}</h4>
        <div className="mt-1 font-mono text-xs text-sky-400">{selected.role} · {selected.power}</div>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{selected.desc}</p>
      </div>
    </div>
  );
};

/* 02: Moore's Law & Integration Era Slider */
const ERAS = [
  { year: 1965, era: 'SSI', node: '20,000 nm', transistors: '10 – 50', example: 'Basic 4-gate logic IC' },
  { year: 1971, era: 'LSI', node: '10,000 nm', transistors: '2,300', example: 'Intel 4004 (First 4-bit CPU)' },
  { year: 1985, era: 'Early VLSI', node: '1,500 nm', transistors: '275,000', example: '32-bit Desktop Microprocessor' },
  { year: 2000, era: 'Deep VLSI', node: '180 nm', transistors: '42 Million', example: '1 GHz PC Processor' },
  { year: 2014, era: 'FinFET VLSI', node: '14 nm', transistors: '2 Billion', example: 'Multi-Core Mobile SoC' },
  { year: 2025, era: '3D / GAA Era', node: '3 nm – 2 nm', transistors: '50B – 200B+', example: 'Flagship AI Accelerator & SoC' },
];

const MooreScaleLab: React.FC = () => {
  const [idx, setIdx] = useState(5);
  const current = ERAS[idx];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="moore-slider" className="text-xs font-medium text-slate-300">
          Semiconductor Timeline Year: <strong className="font-mono text-amber-400 tabular-nums">{current.year}</strong>
        </label>
        <span className="font-mono text-xs text-sky-400">{current.era}</span>
      </div>
      <input
        id="moore-slider"
        type="range"
        min={0}
        max={ERAS.length - 1}
        value={idx}
        onChange={(e) => setIdx(Number(e.target.value))}
        className="w-full accent-amber-500 cursor-pointer"
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div className="font-mono text-[11px] text-slate-400">TRANSISTORS PER CHIP</div>
          <div className="mt-1 font-mono text-lg font-bold text-amber-400 tabular-nums">{current.transistors}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div className="font-mono text-[11px] text-slate-400">PROCESS FEATURE SCALE</div>
          <div className="mt-1 font-mono text-lg font-bold text-sky-400 tabular-nums">{current.node}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div className="font-mono text-[11px] text-slate-400">TYPICAL SILICON PRODUCT</div>
          <div className="mt-1 text-sm font-semibold text-emerald-300">{current.example}</div>
        </div>
      </div>
    </div>
  );
};

/* 03: Industry Ecosystem Switcher */
const ECOSYSTEM_MODELS = [
  { id: 'fabless', label: 'Fabless Model', design: 'In-House (e.g., NVIDIA, Apple)', fab: 'External Foundry (e.g., TSMC)', pack: 'OSAT Partner (e.g., ASE)', why: 'Avoids $20B factory investment so capital goes 100% into architecture and software.' },
  { id: 'idm', label: 'IDM Model', design: 'In-House (e.g., Intel, Samsung, TI)', fab: 'In-House Owned Fabs', pack: 'In-House + OSAT', why: 'Allows deep co-optimization between custom transistors, memory cells, and circuits.' },
  { id: 'foundry', label: 'Pure-Play Foundry', design: 'Customer Designs + Foundry PDK', fab: 'Dedicated Mega-Fabs', pack: 'CoWoS / Advanced Package + OSAT', why: 'Serves hundreds of chip customers globally at massive manufacturing scale.' },
];

const IndustryEcosystemLab: React.FC = () => {
  const [modelId, setModelId] = useState('fabless');
  const model = ECOSYSTEM_MODELS.find((m) => m.id === modelId) ?? ECOSYSTEM_MODELS[0];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {ECOSYSTEM_MODELS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setModelId(m.id)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              m.id === modelId
                ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div className="font-mono text-[10px] text-sky-400">1. CHIP DESIGN</div>
          <div className="mt-1 text-sm font-semibold text-white">{model.design}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div className="font-mono text-[10px] text-amber-400">2. WAFER FABRICATION</div>
          <div className="mt-1 text-sm font-semibold text-white">{model.fab}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div className="font-mono text-[10px] text-emerald-400">3. PACKAGE &amp; TEST</div>
          <div className="mt-1 text-sm font-semibold text-white">{model.pack}</div>
        </div>
      </div>
      <p className="text-xs leading-relaxed text-slate-300">
        <strong className="text-white">Why companies choose this model: </strong>{model.why}
      </p>
    </div>
  );
};

/* 04: Silicon Doping & Conductivity Lab */
const DopingConductivityLab: React.FC = () => {
  const [doping, setDoping] = useState<'pure' | 'ntype' | 'ptype'>('ntype');
  const [voltageOn, setVoltageOn] = useState(true);

  const info = {
    pure: { carrier: 'Very Few Carriers', conductivity: 'LOW (Near Insulator)', color: 'text-slate-400', note: 'All 4 outer silicon electrons are tightly bonded—barely any current flows.' },
    ntype: { carrier: 'Free Electrons (Negative e⁻)', conductivity: 'HIGH CONDUCTIVITY', color: 'text-amber-400', note: 'Phosphorus atoms donate free electrons that drift rapidly when voltage is applied.' },
    ptype: { carrier: 'Mobile Holes (Positive h⁺)', conductivity: 'HIGH CONDUCTIVITY', color: 'text-sky-400', note: 'Boron atoms leave missing electron spots ("holes") that hop across the crystal under voltage.' },
  }[doping];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {([
            { id: 'pure', label: 'Pure Silicon (Intrinsic)' },
            { id: 'ntype', label: 'N-Type (+ Phosphorus)' },
            { id: 'ptype', label: 'P-Type (+ Boron)' },
          ] as const).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDoping(opt.id)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                doping === opt.id
                  ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setVoltageOn((v) => !v)}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
            voltageOn
              ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
              : 'border-slate-700 bg-[#0B0F17] text-slate-400'
          }`}
        >
          <Zap className="h-3.5 w-3.5" />
          Battery Voltage: {voltageOn ? 'ON (1.0V)' : 'OFF (0V)'}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div className="font-mono text-[10px] text-slate-400">MAJORITY CHARGE CARRIER</div>
          <div className={`mt-1 text-sm font-bold ${info.color}`}>{info.carrier}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div className="font-mono text-[10px] text-slate-400">MATERIAL STATE</div>
          <div className="mt-1 font-mono text-sm font-bold text-white">{info.conductivity}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div className="font-mono text-[10px] text-slate-400">CURRENT FLOW STATUS</div>
          <div className={`mt-1 font-mono text-sm font-bold ${voltageOn && doping !== 'pure' ? 'text-emerald-400' : 'text-slate-400'}`}>
            {voltageOn && doping !== 'pure' ? '● CONDUCTING' : '○ NO SIGNIFICANT CURRENT'}
          </div>
        </div>
      </div>
      <p className="text-xs text-slate-300">{info.note}</p>
    </div>
  );
};

/* 05: MOSFET Switch Voltage Lab */
const MosfetSwitchLab: React.FC = () => {
  const [vgs, setVgs] = useState(0.8);
  const vth = 0.4;
  const isOn = vgs >= vth;
  const currentMa = isOn ? Number(((vgs - vth) * (vgs - vth) * 4.5).toFixed(2)) : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="vgs-slider" className="text-xs font-medium text-slate-300">
          Gate Voltage (Vgs): <strong className="font-mono text-amber-400 tabular-nums">{vgs.toFixed(2)} V</strong> (Threshold Vth = 0.40 V)
        </label>
        <span className={`font-mono text-xs font-bold ${isOn ? 'text-emerald-400' : 'text-rose-400'}`}>
          {isOn ? '● CHANNEL FORMED — SWITCH ON' : '○ BELOW THRESHOLD — SWITCH OFF'}
        </span>
      </div>
      <input
        id="vgs-slider"
        type="range"
        min={0}
        max={1.2}
        step={0.05}
        value={vgs}
        onChange={(e) => setVgs(Number(e.target.value))}
        className="w-full accent-amber-500 cursor-pointer"
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div className="font-mono text-[10px] text-slate-400">OPERATING REGION</div>
          <div className="mt-1 font-mono text-sm font-bold text-white">{isOn ? 'ACTIVE / ON' : 'CUTOFF / OFF'}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div className="font-mono text-[10px] text-slate-400">DRAIN CURRENT (Ids)</div>
          <div className="mt-1 font-mono text-sm font-bold text-amber-400 tabular-nums">{currentMa} mA</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          <div className="font-mono text-[10px] text-slate-400">CHANNEL WIDTH</div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-amber-400 transition-all duration-150"
              style={{ width: `${isOn ? Math.min(100, ((vgs - vth) / 0.8) * 100) : 0}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* 06: CMOS NAND2 Gate & Truth Table Lab */
const CmosGateBuilderLab: React.FC = () => {
  const [a, setA] = useState<0 | 1>(1);
  const [b, setB] = useState<0 | 1>(0);
  const nandOut: 0 | 1 = a === 1 && b === 1 ? 0 : 1;

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="space-y-3 rounded-xl border border-slate-800 bg-[#0B0F17] p-4 lg:col-span-6">
        <div className="font-mono text-xs text-amber-400">2-INPUT CMOS NAND GATE (4 TRANSISTORS)</div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setA((v) => (v === 0 ? 1 : 0))}
            className={`cursor-pointer rounded-lg border px-4 py-2 font-mono text-xs font-bold ${
              a === 1 ? 'border-amber-500 bg-amber-500/20 text-amber-200' : 'border-slate-700 bg-[#0E1420] text-slate-300'
            }`}
          >
            Input A = {a}
          </button>
          <button
            type="button"
            onClick={() => setB((v) => (v === 0 ? 1 : 0))}
            className={`cursor-pointer rounded-lg border px-4 py-2 font-mono text-xs font-bold ${
              b === 1 ? 'border-sky-500 bg-sky-500/20 text-sky-200' : 'border-slate-700 bg-[#0E1420] text-slate-300'
            }`}
          >
            Input B = {b}
          </button>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3 text-xs space-y-1.5">
          <div className="flex justify-between">
            <span className="text-slate-400">Parallel PMOS Pull-Up (VDD):</span>
            <span className="font-mono font-bold text-emerald-400">{nandOut === 1 ? 'CONDUCTING → 1' : 'BOTH OFF'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Series NMOS Pull-Down (GND):</span>
            <span className="font-mono font-bold text-sky-400">{nandOut === 0 ? 'BOTH ON → 0' : 'BLOCKED'}</span>
          </div>
          <div className="flex justify-between border-t border-slate-800 pt-2">
            <span className="font-semibold text-white">Output Y = NOT (A AND B):</span>
            <span className="font-mono text-base font-bold text-amber-400">{nandOut}</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4 lg:col-span-6">
        <div className="mb-2 font-mono text-xs text-slate-400">LIVE TRUTH TABLE</div>
        <table className="w-full text-left font-mono text-xs">
          <thead className="border-b border-slate-800 text-slate-400">
            <tr>
              <th className="py-1.5">A</th>
              <th className="py-1.5">B</th>
              <th className="py-1.5">NAND Output Y</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {[
              [0, 0, 1],
              [0, 1, 1],
              [1, 0, 1],
              [1, 1, 0],
            ].map(([ra, rb, ry]) => {
              const active = ra === a && rb === b;
              return (
                <tr key={`${ra}${rb}`} className={active ? 'bg-amber-500/15 text-amber-200 font-bold' : 'text-slate-400'}>
                  <td className="py-1.5">{ra}</td>
                  <td className="py-1.5">{rb}</td>
                  <td className="py-1.5">{ry} {active ? '← Active' : ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* 07: Combinational vs Sequential Clock Lab */
const CombVsSeqLab: React.FC = () => {
  const [dataD, setDataD] = useState<0 | 1>(1);
  const [qOut, setQOut] = useState<0 | 1>(0);
  const [clockCount, setClockCount] = useState(0);

  const combOut: 0 | 1 = dataD === 1 ? 0 : 1; // Combinational inverter output

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setDataD((d) => (d === 0 ? 1 : 0))}
          className="cursor-pointer rounded-lg border border-sky-500/60 bg-sky-500/15 px-3.5 py-2 font-mono text-xs font-bold text-sky-200"
        >
          Toggle Input D = {dataD}
        </button>
        <button
          type="button"
          onClick={() => {
            setQOut(dataD);
            setClockCount((c) => c + 1);
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
        >
          <Play className="h-3.5 w-3.5" /> Pulse Rising Clock Edge (#{clockCount})
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="font-mono text-[10px] text-sky-400">COMBINATIONAL OUTPUT (NOT D)</div>
          <div className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">{combOut}</div>
          <p className="mt-1 text-xs text-slate-400">Changes instantaneously whenever D toggles—even without a clock pulse.</p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="font-mono text-[10px] text-amber-400">SEQUENTIAL FLIP-FLOP OUTPUT (Q)</div>
          <div className="mt-1 font-mono text-2xl font-bold text-amber-400 tabular-nums">{qOut}</div>
          <p className="mt-1 text-xs text-slate-400">Holds its previous value steady and ONLY captures D when you pulse the Clock!</p>
        </div>
      </div>
    </div>
  );
};

/* 08: IC Architecture Selector */
const IcComparatorLab: React.FC = () => {
  const [volumeK, setVolumeK] = useState(500);
  const [reprogrammable, setReprogrammable] = useState(false);

  const rec = reprogrammable
    ? { type: 'FPGA', why: 'You require in-field hardware updates or rapid prototyping without fixed masks.' }
    : volumeK < 50
    ? { type: 'Microcontroller (MCU) or FPGA', why: 'At low volumes (<50K units), custom ASIC mask costs ($1M+) are too expensive per chip.' }
    : volumeK < 1000
    ? { type: 'Custom ASIC (Mature Node)', why: 'Medium-to-high volume justifies custom silicon for better power efficiency and lower unit price.' }
    : { type: 'Flagship Custom SoC / ASIC', why: 'Million+ unit scale easily amortizes advanced-node masks for industry-leading PPA.' };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label htmlFor="vol-slider" className="text-xs font-medium text-slate-300">
          Expected Product Volume: <strong className="font-mono text-amber-400 tabular-nums">{volumeK.toLocaleString()}K chips</strong>
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={reprogrammable}
            onChange={(e) => setReprogrammable(e.target.checked)}
            className="accent-amber-500"
          />
          Must reprogram hardware after shipping
        </label>
      </div>
      <input
        id="vol-slider"
        type="range"
        min={5}
        max={5000}
        step={5}
        value={volumeK}
        onChange={(e) => setVolumeK(Number(e.target.value))}
        className="w-full accent-amber-500 cursor-pointer"
      />
      <div className="rounded-xl border border-amber-500/40 bg-[#0B0F17] p-4">
        <div className="font-mono text-[10px] text-amber-400">RECOMMENDED IC FAMILY</div>
        <div className="mt-1 font-display text-lg font-bold text-white">{rec.type}</div>
        <p className="mt-1 text-xs text-slate-300">{rec.why}</p>
      </div>
    </div>
  );
};

/* 09: Modern SoC Floorplan Explorer */
const SOC_BLOCKS = [
  { id: 'cpu', name: 'Performance + Efficiency CPU Cores', workload: 'OS, Apps, Branching Control Logic', metric: '3.4 GHz · Out-of-Order' },
  { id: 'gpu', name: 'Multi-Core GPU', workload: '3D Graphics, Video Rendering, Parallel Shaders', metric: 'Thousands of ALUs' },
  { id: 'npu', name: 'AI Neural Processing Unit (NPU)', workload: 'Matrix Multiplication & On-Device LLMs', metric: '45+ TOPS Low Power' },
  { id: 'sram', name: 'Shared L3 SRAM Cache', workload: 'Ultra-Fast Local Data Storage on Die', metric: '~3 ns Access Latency' },
  { id: 'ddr', name: 'Memory Controller & PCIe / USB I/O', workload: 'High-Speed External RAM & Peripheral Links', metric: '100+ GB/s Bandwidth' },
];

const ModernSocMapLab: React.FC = () => {
  const [block, setBlock] = useState(SOC_BLOCKS[0]);
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="grid grid-cols-2 gap-2.5 lg:col-span-7">
        {SOC_BLOCKS.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => setBlock(b)}
            className={`cursor-pointer rounded-lg border p-3 text-left transition-colors ${
              b.id === block.id
                ? 'border-sky-500/70 bg-sky-500/15 text-sky-200'
                : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-600'
            }`}
          >
            <div className="text-xs font-bold text-white">{b.name}</div>
            <div className="mt-0.5 font-mono text-[10px] text-slate-400">{b.metric}</div>
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4 lg:col-span-5">
        <div className="font-mono text-[10px] text-sky-400">SELECTED SOC SUBSYSTEM</div>
        <h4 className="mt-1 font-display text-base font-bold text-white">{block.name}</h4>
        <div className="mt-1 font-mono text-xs text-amber-400">{block.metric}</div>
        <p className="mt-2 text-sm text-slate-300">{block.workload}</p>
      </div>
    </div>
  );
};

/* 10: Fetch-Decode-Execute CPU Simulator */
const CPU_STAGES = [
  { stage: 'FETCH', pc: '0x0040', inst: 'ADD R3, R1, R2', r1: 12, r2: 8, r3: 0, detail: 'PC sends address 0x0040 to Instruction Memory and loads binary opcode for ADD R3, R1, R2.' },
  { stage: 'DECODE', pc: '0x0040', inst: 'ADD R3, R1, R2', r1: 12, r2: 8, r3: 0, detail: 'Control Unit decodes ADD and reads source operands R1 = 12 and R2 = 8 from the Register File.' },
  { stage: 'EXECUTE', pc: '0x0040', inst: 'ALU: 12 + 8 = 20', r1: 12, r2: 8, r3: 0, detail: 'The ALU combinational adder computes 12 + 8 = 20 in a single clock cycle.' },
  { stage: 'WRITE-BACK', pc: '0x0044', inst: 'R3 ← 20 (Done)', r1: 12, r2: 8, r3: 20, detail: 'Result 20 is latched into Register R3 and Program Counter increments to 0x0044 for the next instruction.' },
];

const FetchDecodeExecuteLab: React.FC = () => {
  const [step, setStep] = useState(0);
  const cur = CPU_STAGES[step];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {CPU_STAGES.map((s, i) => (
          <button
            key={s.stage}
            type="button"
            onClick={() => setStep(i)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
              i === step ? 'border-amber-500 bg-amber-500/15 text-amber-200' : 'border-slate-800 bg-[#0B0F17] text-slate-400'
            }`}
          >
            {i + 1}. {s.stage}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setStep((s) => (s + 1) % CPU_STAGES.length)}
          className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
        >
          Next Cycle Step
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 font-mono text-xs">
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3"><div className="text-[10px] text-slate-500">PC</div><div className="mt-0.5 text-sky-400 font-bold">{cur.pc}</div></div>
        <div className="col-span-2 sm:col-span-1 rounded-lg border border-slate-800 bg-[#0B0F17] p-3"><div className="text-[10px] text-slate-500">ACTIVE OP</div><div className="mt-0.5 text-amber-300 font-bold truncate">{cur.inst}</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3"><div className="text-[10px] text-slate-500">REG R1</div><div className="mt-0.5 text-white font-bold">{cur.r1}</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3"><div className="text-[10px] text-slate-500">REG R2</div><div className="mt-0.5 text-white font-bold">{cur.r2}</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3"><div className="text-[10px] text-slate-500">REG R3</div><div className={`mt-0.5 font-bold ${cur.r3 === 20 ? 'text-emerald-400' : 'text-slate-400'}`}>{cur.r3}</div></div>
      </div>
      <p className="text-xs leading-relaxed text-slate-300">{cur.detail}</p>
    </div>
  );
};

/* 11: VLSI Flow Pipeline Explorer */
const FLOW_STEPS = [
  { name: 'Specification & Architecture', input: 'Product Goals', output: 'Architecture Spec', work: 'Define chip features, performance targets, power budget, and block diagram.' },
  { name: 'RTL Coding', input: 'Block Spec', output: 'SystemVerilog RTL', work: 'Describe exact cycle-by-cycle registers, logic, clocks, and interfaces in HDL.' },
  { name: 'Functional Verification', input: 'RTL + Spec', output: 'Verified Golden RTL', work: 'Run directed, random, and formal tests until coverage is closed with zero bugs.' },
  { name: 'Logic Synthesis & DFT', input: 'Golden RTL + SDC', output: 'Gate Netlist + Scan', work: 'Map RTL into foundry standard logic cells and insert factory test scan chains.' },
  { name: 'Physical Design & Signoff', input: 'Gate Netlist + PDK', output: 'Clean GDSII Masks', work: 'Place gates, build power/clock grids, route copper metals, and pass STA/DRC/LVS.' },
  { name: 'Fab, Packaging & Bring-Up', input: 'Frozen GDSII', output: 'Tested Silicon Chip', work: 'Fabricate 300 mm wafers, probe good dies, wire-bond packages, and boot lab firmware.' },
];

const VlsiFlowPipelineLab: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const st = FLOW_STEPS[idx];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {FLOW_STEPS.map((f, i) => (
          <button
            key={f.name}
            type="button"
            onClick={() => setIdx(i)}
            className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
              i === idx ? 'border-amber-500/60 bg-amber-500/15 text-amber-200 font-semibold' : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
            }`}
          >
            0{i + 1}. {f.name.split(' ')[0]}
          </button>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5"><div className="font-mono text-[10px] text-sky-400">INPUT</div><div className="mt-1 text-sm font-semibold text-white">{st.input}</div></div>
        <div className="rounded-lg border border-amber-500/40 bg-[#0B0F17] p-3.5"><div className="font-mono text-[10px] text-amber-400">STAGE WORK</div><div className="mt-1 text-xs text-slate-200">{st.work}</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5"><div className="font-mono text-[10px] text-emerald-400">VERIFIED OUTPUT</div><div className="mt-1 text-sm font-semibold text-emerald-300">{st.output}</div></div>
      </div>
    </div>
  );
};

/* 12: VLSI Domain Explorer */
const DOMAINS = [
  { id: 'rtl', title: 'RTL Design', skills: 'SystemVerilog, Digital Logic, Microarchitecture', daily: 'Designing pipelines, FSMs, buses, and low-power digital blocks.' },
  { id: 'dv', title: 'Design Verification (DV)', skills: 'SystemVerilog, UVM, Python, Debugging', daily: 'Writing smart testbenches, assertions, and hunting subtle corner-case bugs.' },
  { id: 'pd', title: 'Physical Design & STA', skills: 'Floorplanning, CTS, Routing, Timing, Tcl', daily: 'Turning netlists into fast, compact silicon layouts that pass timing and DRC/LVS.' },
  { id: 'dft', title: 'Design for Test (DFT)', skills: 'Scan Chains, ATPG, MBIST, JTAG', daily: 'Embedding self-test structures so factories screen millions of chips accurately.' },
  { id: 'analog', title: 'Analog / Mixed-Signal', skills: 'MOSFET Physics, SPICE, PLL, ADC, Layout', daily: 'Crafting precision voltage regulators, clocks, SerDes, and sensor front-ends.' },
];

const DomainMatcherLab: React.FC = () => {
  const [dom, setDom] = useState(DOMAINS[0]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {DOMAINS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setDom(d)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              d.id === dom.id ? 'border-sky-500/60 bg-sky-500/15 text-sky-200' : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
            }`}
          >
            {d.title}
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4 space-y-2">
        <div className="font-display text-base font-bold text-white">{dom.title}</div>
        <div className="font-mono text-xs text-amber-400">Core Skills: {dom.skills}</div>
        <p className="text-sm text-slate-300">{dom.daily}</p>
      </div>
    </div>
  );
};

/* 13: VLSI Code Languages Switcher */
const CODE_SAMPLES = [
  {
    id: 'sv',
    label: 'SystemVerilog (RTL)',
    purpose: 'Describes an 8-bit hardware counter built from physical Flip-Flops and an Adder.',
    code: `always_ff @(posedge clk or negedge rst_n) begin
  if (!rst_n)
    count <= 8'd0;       // Reset register to zero
  else if (enable)
    count <= count + 1;  // Increment on every rising clock edge
end`,
  },
  {
    id: 'sdc',
    label: 'SDC (Timing Constraints)',
    purpose: 'Tells synthesis and timing tools the target clock frequency (500 MHz = 2.0 ns period).',
    code: `create_clock -name sys_clk -period 2.0 [get_ports clk]
set_input_delay  0.4 -clock sys_clk [get_ports enable]
set_output_delay 0.4 -clock sys_clk [get_ports count]`,
  },
  {
    id: 'upf',
    label: 'UPF (Low-Power Intent)',
    purpose: 'Defines a switchable power domain that shuts off during sleep mode to save battery.',
    code: `create_power_domain PD_DSP -elements {u_dsp_core}
create_power_switch SW_DSP -domain PD_DSP \\
  -input_supply_port {in VDD} -output_supply_port {out VDD_SW}`,
  },
  {
    id: 'tcl',
    label: 'Tcl / Python (Automation)',
    purpose: 'Automates EDA commands and reports the slowest timing path in seconds.',
    code: `read_verilog counter.sv
elaborate counter
compile_ultra
report_timing -max_paths 5 -delay_type max`,
  },
];

const VlsiCodeViewerLab: React.FC = () => {
  const [sample, setSample] = useState(CODE_SAMPLES[0]);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {CODE_SAMPLES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSample(s)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              s.id === sample.id ? 'border-amber-500/60 bg-amber-500/15 text-amber-200' : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-slate-300">{sample.purpose}</p>
      <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#070B13] p-4 font-mono text-xs leading-relaxed text-amber-200">
        {sample.code}
      </pre>
    </div>
  );
};

/* 14: Commercial vs Open-Source EDA Mapper */
const EDA_ROWS = [
  { task: 'RTL Simulation & Waveforms', commercial: 'Synopsys VCS · Cadence Xcelium · Siemens Questa', opensource: 'Verilator · Icarus Verilog · GTKWave' },
  { task: 'Logic Synthesis', commercial: 'Synopsys Design Compiler · Cadence Genus', opensource: 'Yosys' },
  { task: 'Place & Route (Physical Design)', commercial: 'Synopsys Fusion Compiler · Cadence Innovus', opensource: 'OpenROAD · OpenLane' },
  { task: 'Static Timing Analysis (STA)', commercial: 'Synopsys PrimeTime · Cadence Tempus', opensource: 'OpenSTA' },
  { task: 'DRC / LVS Physical Signoff', commercial: 'Siemens Calibre · Synopsys ICV · Cadence Pegasus', opensource: 'Magic · Netgen · KLayout' },
];

const EdaToolchainMapLab: React.FC = () => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const row = EDA_ROWS[selectedIdx];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {EDA_ROWS.map((r, i) => (
          <button
            key={r.task}
            type="button"
            onClick={() => setSelectedIdx(i)}
            className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
              i === selectedIdx ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200 font-semibold' : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
            }`}
          >
            {r.task}
          </button>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
          <div className="font-mono text-[10px] text-amber-400">INDUSTRY COMMERCIAL EDA</div>
          <div className="mt-1.5 text-sm font-semibold text-white">{row.commercial}</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
          <div className="font-mono text-[10px] text-emerald-400">FREE OPEN-SOURCE EQUIVALENTS</div>
          <div className="mt-1.5 text-sm font-semibold text-emerald-200">{row.opensource}</div>
        </div>
      </div>
    </div>
  );
};

/* 15: Career & Future Tech Explorer */
const FRONTIERS = [
  { id: 'ai', name: 'AI & NPU Accelerators', horizon: 'Booming Now', impact: 'Massive matrix engines, HBM memory stacks, and ultra-efficient inference chips powering global AI.' },
  { id: 'chiplets', name: 'Chiplets & 3D Stacking', horizon: 'Next 5 Years', impact: 'Connecting specialized dies side-by-side and vertically via hybrid bonding for higher yield and scale.' },
  { id: 'gaa', name: '2nm GAA & Backside Power', horizon: 'Leading Edge', impact: 'Gate-All-Around nanosheets and underneath power wiring push density beyond traditional FinFET limits.' },
  { id: 'photonics', name: 'Silicon Photonics', horizon: 'Emerging Frontier', impact: 'Using microscopic laser waveguides on silicon chips to replace heat-limited copper data links.' },
];

const CareerRoadmapLab: React.FC = () => {
  const [tech, setTech] = useState(FRONTIERS[0]);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {FRONTIERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setTech(f)}
            className={`cursor-pointer rounded-lg border p-2.5 text-left text-xs font-semibold transition-colors ${
              f.id === tech.id ? 'border-amber-500/60 bg-amber-500/15 text-amber-200' : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-600'
            }`}
          >
            {f.name}
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-base font-bold text-white">{tech.name}</span>
          <span className="inline-flex items-center gap-1 font-mono text-xs text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" /> {tech.horizon}
          </span>
        </div>
        <p className="mt-2 text-sm text-slate-300">{tech.impact}</p>
      </div>
      <div className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#0B0F17] px-3.5 py-2.5 text-xs text-slate-400">
        <span>Tip: Ready to keep building? Return to Core VLSI Learning Foundation for Semiconductor Fundamentals next!</span>
        <button
          type="button"
          onClick={() => setTech(FRONTIERS[0])}
          className="inline-flex cursor-pointer items-center gap-1 text-amber-400 hover:text-amber-300"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>
    </div>
  );
};
