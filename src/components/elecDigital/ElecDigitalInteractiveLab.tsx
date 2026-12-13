import React, { useState } from 'react';
import { RotateCcw, Sliders, Zap } from 'lucide-react';
import type { ElecDigitalLabKind } from '../../data/elecDigital/index.ts';

interface ElecDigitalInteractiveLabProps {
  labKind: ElecDigitalLabKind;
  title: string;
  prompt: string;
}

export const ElecDigitalInteractiveLab: React.FC<ElecDigitalInteractiveLabProps> = ({
  labKind,
  title,
  prompt,
}) => {
  return (
    <section className="rounded-xl border border-slate-800/90 bg-[#0E1420] p-5 space-y-4">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-400">
          <Sliders className="h-3.5 w-3.5" />
          <span>Interactive Circuit &amp; Digital Lab</span>
        </div>
        <h3 className="font-display text-base font-bold text-white">{title}</h3>
        <p className="text-xs text-slate-400">{prompt}</p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
        <LabRouter labKind={labKind} />
      </div>
    </section>
  );
};

const LabRouter: React.FC<{ labKind: ElecDigitalLabKind }> = ({ labKind }) => {
  switch (labKind) {
    case 'ee-domain-map':
      return <EeDomainMapLab />;
    case 'units-prefix-lab':
      return <UnitsPrefixLab />;
    case 'circuit-elements-lab':
      return <CircuitElementsLab />;
    case 'ohms-power-lab':
      return <OhmsPowerLab />;
    case 'series-parallel-lab':
      return <SeriesParallelLab />;
    case 'kirchhoff-lab':
      return <KirchhoffLab />;
    case 'rc-time-constant-lab':
      return <RcTimeConstantLab />;
    case 'rl-inductor-lab':
      return <RlInductorLab />;
    case 'ac-dc-wave-lab':
      return <AcDcWaveLab />;
    case 'analog-opamp-lab':
      return <AnalogOpAmpLab />;
    case 'diode-rectifier-lab':
      return <DiodeRectifierLab />;
    case 'transistor-switch-amp-lab':
      return <TransistorSwitchAmpLab />;
    case 'analog-to-digital-lab':
      return <AnalogToDigitalLab />;
    case 'number-systems-lab':
      return <NumberSystemsLab />;
    case 'boolean-gate-lab':
      return <BooleanGateLab />;
    case 'comb-mux-adder-lab':
      return <CombMuxAdderLab />;
    case 'seq-dff-counter-lab':
      return <SeqDffCounterLab />;
    case 'clock-timing-lab':
      return <ClockTimingLab />;
    case 'fsm-controller-lab':
      return <FsmControllerLab />;
    case 'digital-to-vlsi-lab':
      return <DigitalToVlsiLab />;
  }
};

/* 01: EE vs Electronics vs VLSI */
const EeDomainMapLab: React.FC = () => {
  const tiers = [
    { name: 'Power & Electrical', voltage: '12 V – 400 kV', parts: 'Transformers, Motors, Converters', vlsiLink: 'Drives high-efficiency DC-DC VRMs & chip Power Delivery Networks (PDN).' },
    { name: 'Analog Electronics', voltage: 'μV – 15 V', parts: 'Op-Amps, Filters, PLLs, ADCs', vlsiLink: 'Builds on-die clock generators (PLLs), thermal sensors, and SerDes PHYs.' },
    { name: 'Digital & VLSI Systems', voltage: '0.6 V – 1.8 V', parts: 'CMOS Gates, DFFs, SRAM, FSMs', vlsiLink: 'Integrates billions of logic switches executing software and AI workloads.' },
  ];
  const [sel, setSel] = useState(2);
  const t = tiers[sel];
  return (
    <div className="space-y-4 text-xs">
      <div className="grid gap-2 sm:grid-cols-3">
        {tiers.map((item, i) => (
          <button key={item.name} type="button" onClick={() => setSel(i)} className={`cursor-pointer rounded-lg border px-3 py-2 text-left font-semibold ${sel === i ? 'border-amber-500/70 bg-amber-500/15 text-amber-200' : 'border-slate-800 bg-[#0E1420] text-slate-300'}`}>
            {item.name}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Typical Voltage Scale</div><div className="mt-1 font-mono text-sm font-bold text-amber-300">{t.voltage}</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Signature Components</div><div className="mt-1 font-semibold text-white">{t.parts}</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-emerald-400">Connection to VLSI</div><div className="mt-1 text-slate-200">{t.vlsiLink}</div></div>
      </div>
    </div>
  );
};

/* 02: Prefixes & Charge Calculator */
const UnitsPrefixLab: React.FC = () => {
  const [currentMa, setCurrentMa] = useState(25);
  const [timeMs, setTimeMs] = useState(4);
  const [freqGhz, setFreqGhz] = useState(2.5);
  const chargeUc = currentMa * timeMs; // mA * ms = uC
  const periodPs = Math.round(1000 / freqGhz);

  return (
    <div className="space-y-4 text-xs">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Current (I)</span><span className="text-amber-400">{currentMa} mA</span></div>
          <input type="range" min={1} max={100} value={currentMa} onChange={(e) => setCurrentMa(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Pulse Duration (t)</span><span className="text-sky-400">{timeMs} ms</span></div>
          <input type="range" min={1} max={20} value={timeMs} onChange={(e) => setTimeMs(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Clock Freq (f)</span><span className="text-emerald-400">{freqGhz.toFixed(1)} GHz</span></div>
          <input type="range" min={0.5} max={5.0} step={0.5} value={freqGhz} onChange={(e) => setFreqGhz(Number(e.target.value))} className="w-full accent-emerald-400" />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Charge Transferred (Q = I·t)</div><div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">{chargeUc} μC</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Electrons Moved</div><div className="mt-1 font-mono text-base font-bold text-sky-300 tabular-nums">{(chargeUc * 6.24e12).toExponential(2)} e⁻</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Clock Period (T = 1/f)</div><div className="mt-1 font-mono text-base font-bold text-emerald-400 tabular-nums">{periodPs} ps ({(periodPs / 1000).toFixed(2)} ns)</div></div>
      </div>
    </div>
  );
};

/* 03: Circuit Elements Inspector */
const CircuitElementsLab: React.FC = () => {
  const elements = [
    { name: 'Resistor (R)', kind: 'Passive (Dissipative)', law: 'V = I · R', icRole: 'Precision analog ladders, termination, and unavoidable metal wire resistance.' },
    { name: 'Capacitor (C)', kind: 'Passive (E-Field Storage)', law: 'I = C · dV/dt', icRole: 'DRAM bit cells, MOSFET gates, decoupling caps, and wire load capacitance.' },
    { name: 'Inductor (L)', kind: 'Passive (B-Field Storage)', law: 'V = L · dI/dt', icRole: 'Buck power converters, RF VCO spiral tanks, and IC package pin parasitics.' },
    { name: 'Voltage Source', kind: 'Active (Energy Supplier)', law: 'Fixed V_S (+ R_int)', icRole: 'On-chip LDO regulators and external PMIC power rails (V_DD).' },
    { name: 'Transistor', kind: 'Active (Switch / Gain)', law: 'Controlled I_D(V_GS)', icRole: 'Core building block of every CMOS gate, SRAM cell, and analog amplifier.' },
  ];
  const [idx, setIdx] = useState(0);
  const el = elements[idx];
  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap gap-2">
        {elements.map((e, i) => (
          <button key={e.name} type="button" onClick={() => setIdx(i)} className={`cursor-pointer rounded-lg border px-3 py-1.5 font-semibold ${idx === i ? 'border-amber-500/70 bg-amber-500/15 text-amber-200' : 'border-slate-800 bg-[#0E1420] text-slate-300'}`}>
            {e.name}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Category</div><div className="mt-1 font-semibold text-white">{el.kind}</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Governing V–I Law</div><div className="mt-1 font-mono text-sm font-bold text-amber-300">{el.law}</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-emerald-400">Inside Real Chips</div><div className="mt-1 text-slate-200">{el.icRole}</div></div>
      </div>
    </div>
  );
};

/* 04: Ohm's Law & Power */
const OhmsPowerLab: React.FC = () => {
  const [volts, setVolts] = useState(5.0);
  const [ohms, setOhms] = useState(100);
  const amps = volts / ohms;
  const watts = volts * amps;
  const warning = watts > 0.25;

  return (
    <div className="space-y-4 text-xs">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Supply Voltage (V)</span><span className="text-amber-400">{volts.toFixed(1)} V</span></div>
          <input type="range" min={1} max={12} step={0.5} value={volts} onChange={(e) => setVolts(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Load Resistance (R)</span><span className="text-sky-400">{ohms} Ω</span></div>
          <input type="range" min={20} max={1000} step={20} value={ohms} onChange={(e) => setOhms(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Current (I = V / R)</div><div className="mt-1 font-mono text-base font-bold text-sky-300 tabular-nums">{(amps * 1000).toFixed(1)} mA</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Heat Power (P = V·I)</div><div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">{watts.toFixed(3)} W</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-400">¼-Watt Resistor Check</div>
          <div className={`mt-1 font-semibold ${warning ? 'text-rose-400' : 'text-emerald-400'}`}>
            {warning ? 'Exceeds 0.25 W! Needs 1 W+ part' : 'Safe within 0.25 W rating'}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 05: Series vs Parallel & Voltage Divider */
const SeriesParallelLab: React.FC = () => {
  const [vin, setVin] = useState(10);
  const [r1, setR1] = useState(300);
  const [r2, setR2] = useState(100);
  const rSeries = r1 + r2;
  const rPar = (r1 * r2) / (r1 + r2);
  const vOut = vin * (r2 / (r1 + r2));

  return (
    <div className="space-y-4 text-xs">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>V_IN</span><span className="text-amber-400">{vin} V</span></div>
          <input type="range" min={1} max={12} value={vin} onChange={(e) => setVin(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>R1 (Top)</span><span className="text-sky-400">{r1} Ω</span></div>
          <input type="range" min={50} max={1000} step={50} value={r1} onChange={(e) => setR1(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>R2 (Bottom)</span><span className="text-emerald-400">{r2} Ω</span></div>
          <input type="range" min={50} max={1000} step={50} value={r2} onChange={(e) => setR2(Number(e.target.value))} className="w-full accent-emerald-400" />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Series R_eq (R1+R2)</div><div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">{rSeries} Ω</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Parallel R_eq (R1||R2)</div><div className="mt-1 font-mono text-base font-bold text-sky-300 tabular-nums">{rPar.toFixed(1)} Ω</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Series Divider V_OUT</div><div className="mt-1 font-mono text-base font-bold text-emerald-400 tabular-nums">{vOut.toFixed(2)} V</div></div>
      </div>
    </div>
  );
};

/* 06: Kirchhoff Verifier */
const KirchhoffLab: React.FC = () => {
  const [vs, setVs] = useState(12);
  const [r1, setR1] = useState(200);
  const [r2, setR2] = useState(400);
  const [r3, setR3] = useState(400);
  const rPar = (r2 * r3) / (r2 + r3);
  const iTotal = (vs / (r1 + rPar)) * 1000; // mA
  const vNodeA = vs * (rPar / (r1 + rPar));
  const vR1 = vs - vNodeA;
  const i2 = (vNodeA / r2) * 1000;
  const i3 = (vNodeA / r3) * 1000;

  return (
    <div className="space-y-4 text-xs">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Source V_S</span><span className="text-amber-400">{vs} V</span></div>
          <input type="range" min={5} max={24} value={vs} onChange={(e) => setVs(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Series R1</span><span className="text-sky-400">{r1} Ω</span></div>
          <input type="range" min={100} max={600} step={50} value={r1} onChange={(e) => setR1(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Parallel R2 / R3</span><span className="text-emerald-400">{r2}Ω / {r3}Ω</span></div>
          <input type="range" min={100} max={800} step={100} value={r2} onChange={(e) => { setR2(Number(e.target.value)); setR3(400); }} className="w-full accent-emerald-400" />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] font-bold text-emerald-400">KCL Check at Node A</div>
          <div className="mt-1 font-mono text-slate-200 tabular-nums">
            I_in ({iTotal.toFixed(1)} mA) = I_R2 ({i2.toFixed(1)} mA) + I_R3 ({i3.toFixed(1)} mA)
          </div>
          <div className="mt-0.5 text-[11px] text-emerald-300">Difference = 0.00 mA (Conserved!)</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] font-bold text-amber-400">KVL Check Around Main Loop</div>
          <div className="mt-1 font-mono text-slate-200 tabular-nums">
            +{vs.toFixed(1)} V − V_R1 ({vR1.toFixed(2)} V) − V_A ({vNodeA.toFixed(2)} V) = 0.00 V
          </div>
          <div className="mt-0.5 text-[11px] text-amber-300">Energy Balanced Around Loop!</div>
        </div>
      </div>
    </div>
  );
};

/* 07: RC Time Constant Lab */
const RcTimeConstantLab: React.FC = () => {
  const [rKohm, setRKohm] = useState(2.0);
  const [cPf, setCPf] = useState(0.5);
  const tauNs = rKohm * cPf; // kOhm * pF = ns!
  const tpdNs = 0.693 * tauNs;
  const fcMhz = 1000 / (2 * Math.PI * tauNs);

  return (
    <div className="space-y-4 text-xs">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Driver + Wire Resistance (R)</span><span className="text-amber-400">{rKohm.toFixed(1)} kΩ</span></div>
          <input type="range" min={0.5} max={10} step={0.5} value={rKohm} onChange={(e) => setRKohm(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Load Capacitance (C)</span><span className="text-sky-400">{cPf.toFixed(1)} pF</span></div>
          <input type="range" min={0.1} max={5.0} step={0.1} value={cPf} onChange={(e) => setCPf(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Time Constant (τ = R·C)</div><div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">{tauNs.toFixed(2)} ns</div><div className="text-[10px] text-slate-500">5τ full settle = {(tauNs * 5).toFixed(1)} ns</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">50% Logic Delay (0.69·RC)</div><div className="mt-1 font-mono text-base font-bold text-emerald-400 tabular-nums">{(tpdNs * 1000).toFixed(0)} ps</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Low-Pass Cutoff (f_c)</div><div className="mt-1 font-mono text-base font-bold text-sky-300 tabular-nums">{fcMhz.toFixed(1)} MHz</div></div>
      </div>
    </div>
  );
};

/* 08: RL Inductor & L*dI/dt Lab */
const RlInductorLab: React.FC = () => {
  const [lNh, setLNh] = useState(2.0);
  const [diAmps, setDiAmps] = useState(1.0);
  const [dtNs, setDtNs] = useState(0.5);
  const vSpike = lNh * (diAmps / dtNs); // nH * A / ns = V!

  return (
    <div className="space-y-4 text-xs">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Package Inductance (L)</span><span className="text-violet-300">{lNh.toFixed(1)} nH</span></div>
          <input type="range" min={0.2} max={5.0} step={0.2} value={lNh} onChange={(e) => setLNh(Number(e.target.value))} className="w-full accent-violet-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Current Surge (ΔI)</span><span className="text-amber-400">{diAmps.toFixed(1)} A</span></div>
          <input type="range" min={0.2} max={4.0} step={0.2} value={diAmps} onChange={(e) => setDiAmps(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Switching Edge (Δt)</span><span className="text-sky-400">{dtNs.toFixed(1)} ns</span></div>
          <input type="range" min={0.2} max={2.0} step={0.1} value={dtNs} onChange={(e) => setDtNs(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-400">Inductive Ground-Bounce Spike (V = L·ΔI/Δt)</div>
          <div className={`mt-1 font-mono text-lg font-bold tabular-nums ${vSpike > 0.2 ? 'text-rose-400' : 'text-emerald-400'}`}>
            {vSpike.toFixed(2)} V
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-400">Package Integrity Assessment</div>
          <div className="mt-1 text-slate-200">
            {vSpike > 0.2 ? 'Severe rail bounce! Add local decoupling caps or switch from bond wires to low-L flip-chip bumps.' : 'Quiet supply rail—safe for high-speed digital switching.'}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 09: AC Sinewave Lab */
const AcDcWaveLab: React.FC = () => {
  const [vPeak, setVPeak] = useState(12);
  const [freqKhz, setFreqKhz] = useState(10);
  const vRms = vPeak / Math.SQRT2;
  const periodUs = 1000 / freqKhz;
  const xc = 1 / (2 * Math.PI * freqKhz * 1000 * 100e-9); // 100 nF

  return (
    <div className="space-y-4 text-xs">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Peak Amplitude (V_peak)</span><span className="text-amber-400">±{vPeak} V</span></div>
          <input type="range" min={1} max={50} value={vPeak} onChange={(e) => setVPeak(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>AC Frequency (f)</span><span className="text-sky-400">{freqKhz} kHz</span></div>
          <input type="range" min={1} max={100} value={freqKhz} onChange={(e) => setFreqKhz(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Effective RMS Voltage</div><div className="mt-1 font-mono text-base font-bold text-emerald-400 tabular-nums">{vRms.toFixed(2)} V_RMS</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Cycle Period (T = 1/f)</div><div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">{periodUs.toFixed(1)} μs</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">100 nF Reactance (X_C)</div><div className="mt-1 font-mono text-base font-bold text-sky-300 tabular-nums">{xc.toFixed(1)} Ω</div></div>
      </div>
    </div>
  );
};

/* 10: Op-Amp Gain & Clipping Lab */
const AnalogOpAmpLab: React.FC = () => {
  const [vinMv, setVinMv] = useState(400);
  const [rfK, setRfK] = useState(9);
  const rinK = 1;
  const gain = 1 + rfK / rinK;
  const gainDb = 20 * Math.log10(gain);
  const idealOut = (vinMv / 1000) * gain;
  const rail = 5.0;
  const clipped = idealOut > rail;
  const actualOut = Math.min(rail, idealOut);

  return (
    <div className="space-y-4 text-xs">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Input Signal (V_in)</span><span className="text-sky-400">{vinMv} mV</span></div>
          <input type="range" min={100} max={1000} step={50} value={vinMv} onChange={(e) => setVinMv(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Feedback Resistor R_f (R_in = 1 kΩ)</span><span className="text-amber-400">{rfK} kΩ</span></div>
          <input type="range" min={1} max={19} step={1} value={rfK} onChange={(e) => setRfK(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Non-Inverting Gain</div><div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">{gain.toFixed(0)}× ({gainDb.toFixed(1)} dB)</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Output Voltage (±5 V Rails)</div><div className={`mt-1 font-mono text-base font-bold tabular-nums ${clipped ? 'text-rose-400' : 'text-emerald-400'}`}>{actualOut.toFixed(2)} V</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Linearity Check</div><div className={`mt-1 font-semibold ${clipped ? 'text-rose-400' : 'text-emerald-400'}`}>{clipped ? `CLIPPED! Wanted ${idealOut.toFixed(1)} V` : 'Clean Linear Amplification'}</div></div>
      </div>
    </div>
  );
};

/* 11: Diode Rectifier & Ripple Lab */
const DiodeRectifierLab: React.FC = () => {
  const [topo, setTopo] = useState<'half' | 'bridge'>('bridge');
  const [capUf, setCapUf] = useState(470);
  const fAc = 60;
  const fRip = topo === 'bridge' ? fAc * 2 : fAc;
  const iLoadA = 0.25; // 250 mA
  const vRipple = iLoadA / (fRip * (capUf * 1e-6));
  const vPeakOut = 12 - (topo === 'bridge' ? 1.4 : 0.7);

  return (
    <div className="space-y-4 text-xs">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex gap-2">
          {(['half', 'bridge'] as const).map((m) => (
            <button key={m} type="button" onClick={() => setTopo(m)} className={`flex-1 cursor-pointer rounded-lg border py-2 font-semibold ${topo === m ? 'border-amber-500/70 bg-amber-500/15 text-amber-200' : 'border-slate-800 bg-[#0E1420] text-slate-400'}`}>
              {m === 'half' ? 'Half-Wave (1 Diode)' : 'Full-Wave Bridge (4 Diodes)'}
            </button>
          ))}
        </div>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Filter Capacitor (C)</span><span className="text-sky-400">{capUf} μF</span></div>
          <input type="range" min={100} max={2200} step={100} value={capUf} onChange={(e) => setCapUf(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Peak DC Output (12 V_pk AC)</div><div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">{vPeakOut.toFixed(1)} V</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Ripple Frequency</div><div className="mt-1 font-mono text-base font-bold text-sky-300 tabular-nums">{fRip} Hz</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Peak-to-Peak Ripple (250 mA)</div><div className={`mt-1 font-mono text-base font-bold tabular-nums ${vRipple > 2 ? 'text-rose-400' : 'text-emerald-400'}`}>{vRipple.toFixed(2)} V_pp</div></div>
      </div>
    </div>
  );
};

/* 12: Transistor Switch & Inverter Lab */
const TransistorSwitchAmpLab: React.FC = () => {
  const [vin, setVin] = useState(0.0);
  const vdd = 3.3;
  const vth = 0.8;
  const vout = vin < vth ? vdd : Math.max(0.08, vdd - (vin - vth) * 2.6);
  const mode = vin < vth ? 'Cutoff (Switch OFF · Output HIGH)' : vout > 0.4 ? 'Active Transition (High Gain Region)' : 'Switch Fully ON (Output LOW · LED Lit)';

  return (
    <div className="space-y-4 text-xs">
      <label className="block space-y-1">
        <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Input Control Voltage (V_IN)</span><span className="text-amber-400">{vin.toFixed(2)} V</span></div>
        <input type="range" min={0} max={3.3} step={0.1} value={vin} onChange={(e) => setVin(Number(e.target.value))} className="w-full accent-amber-400" />
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Inverted Output V_OUT</div><div className="mt-1 font-mono text-base font-bold text-sky-300 tabular-nums">{vout.toFixed(2)} V</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Operating Region</div><div className="mt-1 font-semibold text-amber-300">{mode}</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Logic Inversion</div><div className="mt-1 font-mono font-bold text-emerald-400">{vin < 0.8 ? 'IN = 0 → OUT = 1' : vout < 0.5 ? 'IN = 1 → OUT = 0' : 'Transitioning'}</div></div>
      </div>
    </div>
  );
};

/* 13: Noise Margin & Digital Restoration */
const AnalogToDigitalLab: React.FC = () => {
  const [sentBit, setSentBit] = useState<0 | 1>(1);
  const [noiseMv, setNoiseMv] = useState(180);
  const idealV = sentBit === 1 ? 1.0 : 0.0;
  const rxV = sentBit === 1 ? Math.max(0, 1.0 - noiseMv / 1000) : Math.min(1.0, noiseMv / 1000);
  const validHigh = rxV >= 0.65;
  const validLow = rxV <= 0.35;
  const restored = validHigh ? '1 (Clean 1.00 V)' : validLow ? '0 (Clean 0.00 V)' : 'ERROR: Inside Forbidden Zone!';

  return (
    <div className="space-y-4 text-xs">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex gap-2">
          {([0, 1] as const).map((b) => (
            <button key={b} type="button" onClick={() => setSentBit(b)} className={`flex-1 cursor-pointer rounded-lg border py-2 font-mono font-bold ${sentBit === b ? 'border-amber-500/70 bg-amber-500/15 text-amber-200' : 'border-slate-800 bg-[#0E1420] text-slate-400'}`}>
              Transmit Logic {b} ({b}.0 V)
            </button>
          ))}
        </div>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Injected Wire Noise</span><span className="text-rose-400">{noiseMv} mV</span></div>
          <input type="range" min={0} max={500} step={20} value={noiseMv} onChange={(e) => setNoiseMv(Number(e.target.value))} className="w-full accent-rose-400" />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Received Noisy Voltage</div><div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">{rxV.toFixed(2)} V (from {idealV.toFixed(1)} V)</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">CMOS Margin Limit</div><div className="mt-1 font-mono text-sm text-sky-300">V_IL ≤ 0.35 V · V_IH ≥ 0.65 V</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Restored Gate Output</div><div className={`mt-1 font-mono font-bold ${validHigh || validLow ? 'text-emerald-400' : 'text-rose-400'}`}>{restored}</div></div>
      </div>
    </div>
  );
};

/* 14: 8-Bit Binary, Hex & Two's Complement Lab */
const NumberSystemsLab: React.FC = () => {
  const [bits, setBits] = useState<number[]>([1, 0, 1, 0, 0, 1, 0, 1]);
  const toggleBit = (i: number) => setBits((prev) => prev.map((b, idx) => (idx === i ? (b ? 0 : 1) : b)));
  const unsigned = bits.reduce((acc, b, idx) => acc + b * Math.pow(2, 7 - idx), 0);
  const signed = unsigned >= 128 ? unsigned - 256 : unsigned;
  const hex = unsigned.toString(16).toUpperCase().padStart(2, '0');

  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {bits.map((b, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => toggleBit(idx)}
            className={`cursor-pointer rounded-lg border py-2.5 text-center font-mono transition-colors ${
              b === 1 ? 'border-amber-500/70 bg-amber-500/20 text-amber-200' : 'border-slate-800 bg-[#0E1420] text-slate-500 hover:text-slate-200'
            }`}
          >
            <div className="text-[10px] text-slate-400">{idx === 0 ? '±128' : Math.pow(2, 7 - idx)}</div>
            <div className="mt-0.5 text-lg font-bold">{b}</div>
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Unsigned Decimal</div><div className="mt-1 font-mono text-lg font-bold text-amber-300 tabular-nums">{unsigned}</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Signed 2&apos;s Complement</div><div className="mt-1 font-mono text-lg font-bold text-emerald-400 tabular-nums">{signed}</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Hexadecimal (Verilog)</div><div className="mt-1 font-mono text-lg font-bold text-sky-300 tabular-nums">8&apos;h{hex}</div></div>
      </div>
    </div>
  );
};

/* 15: Boolean Gate & Truth Table Lab */
const BooleanGateLab: React.FC = () => {
  type GateType = 'AND' | 'OR' | 'NAND' | 'NOR' | 'XOR' | 'XNOR';
  const [gate, setGate] = useState<GateType>('NAND');
  const [a, setA] = useState<0 | 1>(1);
  const [b, setB] = useState<0 | 1>(0);
  const evalGate = (g: GateType, x: number, y: number) => {
    switch (g) {
      case 'AND': return x & y;
      case 'OR': return x | y;
      case 'NAND': return x & y ? 0 : 1;
      case 'NOR': return x | y ? 0 : 1;
      case 'XOR': return x ^ y;
      case 'XNOR': return x ^ y ? 0 : 1;
    }
  };
  const out = evalGate(gate, a, b);
  const cmosCount: Record<GateType, string> = { NAND: '4 (Fastest)', NOR: '4 (Fast)', AND: '6 (NAND+INV)', OR: '6 (NOR+INV)', XOR: '8–12', XNOR: '8–12' };

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap gap-1.5">
        {(['AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'] as GateType[]).map((g) => (
          <button key={g} type="button" onClick={() => setGate(g)} className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono font-bold ${gate === g ? 'border-amber-500/70 bg-amber-500/15 text-amber-200' : 'border-slate-800 bg-[#0E1420] text-slate-400'}`}>
            {g}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 items-center">
        <div className="space-y-2.5">
          <div className="flex gap-2">
            <button type="button" onClick={() => setA((v) => (v ? 0 : 1))} className={`flex-1 cursor-pointer rounded-lg border py-2 font-mono font-bold ${a ? 'border-sky-500/70 bg-sky-500/15 text-sky-200' : 'border-slate-800 bg-[#0E1420] text-slate-400'}`}>Input A = {a}</button>
            <button type="button" onClick={() => setB((v) => (v ? 0 : 1))} className={`flex-1 cursor-pointer rounded-lg border py-2 font-mono font-bold ${b ? 'border-sky-500/70 bg-sky-500/15 text-sky-200' : 'border-slate-800 bg-[#0E1420] text-slate-400'}`}>Input B = {b}</button>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3 flex items-center justify-between font-mono">
            <span className="text-slate-300">Output Y = <strong className={out ? 'text-emerald-400 text-base' : 'text-slate-400 text-base'}>{out}</strong></span>
            <span className="text-[11px] text-amber-300">CMOS Transistors: {cmosCount[gate]}</span>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-1 rounded-lg border border-slate-800 bg-[#0E1420] p-2.5 font-mono text-center text-[11px]">
          <div className="text-slate-500">A</div><div className="text-slate-500">B</div><div className="text-slate-500">→</div><div className="text-amber-400">{gate}</div>
          {[[0, 0], [0, 1], [1, 0], [1, 1]].map(([x, y]) => {
            const match = x === a && y === b;
            return (
              <React.Fragment key={`${x}${y}`}>
                <div className={match ? 'rounded bg-amber-500/20 font-bold text-white' : 'text-slate-400'}>{x}</div>
                <div className={match ? 'rounded bg-amber-500/20 font-bold text-white' : 'text-slate-400'}>{y}</div>
                <div className="text-slate-600">→</div>
                <div className={match ? 'rounded bg-emerald-500/25 font-bold text-emerald-300' : 'text-slate-300'}>{evalGate(gate, x, y)}</div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* 16: Full Adder & 4:1 MUX Lab */
const CombMuxAdderLab: React.FC = () => {
  const [mode, setMode] = useState<'adder' | 'mux'>('adder');
  const [a, setA] = useState<0 | 1>(1);
  const [b, setB] = useState<0 | 1>(1);
  const [cin, setCin] = useState<0 | 1>(0);
  const [sel, setSel] = useState(2);
  const dataInputs = ['0xA0 (Reg0)', '0xB4 (Reg1)', '0x0F (Imm)', '0xFF (Bypass)'];

  const sum = (a ^ b ^ cin) as 0 | 1;
  const cout = ((a & b) | (cin & (a ^ b))) as 0 | 1;

  return (
    <div className="space-y-4 text-xs">
      <div className="flex gap-2">
        <button type="button" onClick={() => setMode('adder')} className={`flex-1 cursor-pointer rounded-lg border py-2 font-semibold ${mode === 'adder' ? 'border-amber-500/70 bg-amber-500/15 text-amber-200' : 'border-slate-800 bg-[#0E1420] text-slate-400'}`}>1-Bit Full Adder</button>
        <button type="button" onClick={() => setMode('mux')} className={`flex-1 cursor-pointer rounded-lg border py-2 font-semibold ${mode === 'mux' ? 'border-amber-500/70 bg-amber-500/15 text-amber-200' : 'border-slate-800 bg-[#0E1420] text-slate-400'}`}>4:1 Multiplexer</button>
      </div>

      {mode === 'adder' ? (
        <div className="grid gap-3 sm:grid-cols-2 items-center">
          <div className="flex gap-2">
            {[
              { label: 'A', val: a, fn: () => setA((v) => (v ? 0 : 1)) },
              { label: 'B', val: b, fn: () => setB((v) => (v ? 0 : 1)) },
              { label: 'C_in', val: cin, fn: () => setCin((v) => (v ? 0 : 1)) },
            ].map((btn) => (
              <button key={btn.label} type="button" onClick={btn.fn} className={`flex-1 cursor-pointer rounded-lg border py-2 font-mono font-bold ${btn.val ? 'border-sky-500/70 bg-sky-500/15 text-sky-200' : 'border-slate-800 bg-[#0E1420] text-slate-400'}`}>
                {btn.label} = {btn.val}
              </button>
            ))}
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3 font-mono flex justify-between">
            <span>Sum = <strong className="text-emerald-400">{sum}</strong></span>
            <span>C_out = <strong className="text-amber-300">{cout}</strong></span>
            <span className="text-slate-400">({a}+{b}+{cin} = {a + b + cin})</span>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((i) => (
              <button key={i} type="button" onClick={() => setSel(i)} className={`cursor-pointer rounded-lg border py-2 font-mono font-bold ${sel === i ? 'border-sky-500/70 bg-sky-500/15 text-sky-200' : 'border-slate-800 bg-[#0E1420] text-slate-400'}`}>
                Sel {i.toString(2).padStart(2, '0')}
              </button>
            ))}
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3 font-mono text-emerald-300">
            Routed Output Y = D{sel} → <strong>{dataInputs[sel]}</strong>
          </div>
        </div>
      )}
    </div>
  );
};

/* 17: Edge-Triggered D Flip-Flop & 4-Bit Counter */
const SeqDffCounterLab: React.FC = () => {
  const [dInput, setDInput] = useState<0 | 1>(1);
  const [qState, setQState] = useState<0 | 1>(0);
  const [count, setCount] = useState(0);

  const pulseClock = () => {
    setQState(dInput);
    setCount((c) => (c + 1) % 16);
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setDInput((d) => (d ? 0 : 1))} className={`cursor-pointer rounded-lg border px-3.5 py-2 font-mono font-bold ${dInput ? 'border-sky-500/70 bg-sky-500/15 text-sky-200' : 'border-slate-800 bg-[#0E1420] text-slate-400'}`}>
          Set D Input = {dInput}
        </button>
        <button type="button" onClick={pulseClock} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 font-mono font-bold text-slate-950 hover:bg-amber-400">
          <Zap className="h-3.5 w-3.5" /> Clock Pulse ↑
        </button>
        <button type="button" onClick={() => { setQState(0); setCount(0); }} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0E1420] px-3 py-2 font-mono text-slate-300 hover:text-white">
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-400">D Flip-Flop Stored Output (Q)</div>
          <div className="mt-1 font-mono text-lg font-bold text-emerald-400">Q = {qState} <span className="text-xs font-normal text-slate-400">(Pending D = {dInput})</span></div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-400">4-Bit Synchronous Counter</div>
          <div className="mt-1 font-mono text-lg font-bold text-amber-300 tabular-nums">
            {count.toString(2).padStart(4, '0')}₂  <span className="text-xs text-slate-400">(Decimal {count})</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 18: Setup & Hold Timing Signoff Calculator */
const ClockTimingLab: React.FC = () => {
  const [tClk, setTClk] = useState(1000); // ps
  const [tComb, setTComb] = useState(650); // ps
  const [skew, setSkew] = useState(20); // ps
  const tCq = 110;
  const tSetup = 60;
  const tHold = 40;
  const setupSlack = tClk + skew - (tCq + tComb + tSetup);
  const holdSlack = tCq + Math.round(tComb * 0.4) - (tHold + skew);
  const tMin = tCq + tComb + tSetup - skew;
  const fMaxGhz = 1000 / Math.max(100, tMin);

  return (
    <div className="space-y-4 text-xs">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Clock Period (T_clk)</span><span className="text-amber-400">{tClk} ps</span></div>
          <input type="range" min={400} max={1600} step={50} value={tClk} onChange={(e) => setTClk(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Logic Delay (T_comb)</span><span className="text-sky-400">{tComb} ps</span></div>
          <input type="range" min={100} max={1200} step={50} value={tComb} onChange={(e) => setTComb(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums"><span>Clock Skew</span><span className="text-emerald-400">{skew} ps</span></div>
          <input type="range" min={-100} max={200} step={20} value={skew} onChange={(e) => setSkew(Number(e.target.value))} className="w-full accent-emerald-400" />
        </label>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-400">Setup Slack (T_cq=110, T_su=60)</div>
          <div className={`mt-1 font-mono text-base font-bold tabular-nums ${setupSlack >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {setupSlack >= 0 ? `+${setupSlack} ps (PASS)` : `${setupSlack} ps (VIOLATION!)`}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-400">Hold Slack (T_hold=40 ps)</div>
          <div className={`mt-1 font-mono text-base font-bold tabular-nums ${holdSlack >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {holdSlack >= 0 ? `+${holdSlack} ps (PASS)` : `${holdSlack} ps (HOLD FAIL!)`}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-400">Max Clock Frequency (F_max)</div>
          <div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">{fMaxGhz.toFixed(2)} GHz</div>
        </div>
      </div>
    </div>
  );
};

/* 19: Finite State Machine Controller Lab */
const FsmControllerLab: React.FC = () => {
  type StateName = 'IDLE' | 'FETCH' | 'EXEC' | 'DONE';
  const [state, setState] = useState<StateName>('IDLE');
  const [req, setReq] = useState<0 | 1>(1);

  const nextState: StateName =
    state === 'IDLE' ? (req ? 'FETCH' : 'IDLE') : state === 'FETCH' ? 'EXEC' : state === 'EXEC' ? 'DONE' : 'IDLE';

  const mooreOut = state === 'DONE' ? 'VALID = 1' : 'VALID = 0';
  const mealyOut = state === 'EXEC' && req === 1 ? 'EARLY_ACK = 1' : 'EARLY_ACK = 0';

  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-4 gap-2">
        {(['IDLE', 'FETCH', 'EXEC', 'DONE'] as StateName[]).map((s) => (
          <div key={s} className={`rounded-lg border py-2.5 text-center font-mono font-bold ${state === s ? 'border-amber-500 bg-amber-500/20 text-amber-200' : 'border-slate-800 bg-[#0E1420] text-slate-500'}`}>
            {s}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setReq((r) => (r ? 0 : 1))} className={`cursor-pointer rounded-lg border px-3 py-2 font-mono font-bold ${req ? 'border-sky-500/70 bg-sky-500/15 text-sky-200' : 'border-slate-800 bg-[#0E1420] text-slate-400'}`}>
          Input REQ = {req}
        </button>
        <button type="button" onClick={() => setState(nextState)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 font-mono font-bold text-slate-950 hover:bg-amber-400">
          <Zap className="h-3.5 w-3.5" /> Step Clock ↑ (Next: {nextState})
        </button>
        <button type="button" onClick={() => setState('IDLE')} className="cursor-pointer rounded-lg border border-slate-700 bg-[#0E1420] px-3 py-2 font-mono text-slate-300">
          Reset
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Moore Output (Depends Only on State)</div><div className="mt-1 font-mono font-bold text-emerald-400">{mooreOut}</div></div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3"><div className="font-mono text-[10px] text-slate-400">Mealy Output (Depends on State + REQ)</div><div className="mt-1 font-mono font-bold text-sky-300">{mealyOut}</div></div>
      </div>
    </div>
  );
};

/* 20: Digital Systems to VLSI SoC Explorer */
const DigitalToVlsiLab: React.FC = () => {
  const layers = [
    { step: '01', name: 'Electrical & RC Layer', uses: 'Ohm’s Law, KCL/KVL, RC Wire Delay, Clean V_DD', output: 'Quiet Power Grid + Fast Signal Transitions' },
    { step: '02', name: 'CMOS Standard Cells', uses: 'Boolean NAND/NOR, MUXes, Full Adders, DFFs', output: 'Pre-characterized Foundry Cell Library' },
    { step: '03', name: 'RTL Datapath + FSM', uses: 'Two’s Complement ALU + Control State Machine', output: 'Synthesizable Verilog / SystemVerilog' },
    { step: '04', name: 'Timing & Physical Signoff', uses: 'Setup/Hold STA, Clock Tree, IR-Drop & ESD', output: 'GDSII Mask Layout Ready for Foundry' },
    { step: '05', name: 'Packaged Silicon SoC', uses: 'CPU + GPU/NPU + SRAM + PLL + Analog I/O', output: 'Smartphones, AI Servers, EVs & 5G' },
  ];
  const [idx, setIdx] = useState(2);
  const active = layers[idx];

  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {layers.map((l, i) => (
          <button key={l.step} type="button" onClick={() => setIdx(i)} className={`cursor-pointer rounded-lg border p-2 text-left ${idx === i ? 'border-amber-500/70 bg-amber-500/15 text-amber-100' : 'border-slate-800 bg-[#0E1420] text-slate-400'}`}>
            <div className="font-mono text-[10px] text-amber-400">{l.step}</div>
            <div className="mt-0.5 font-semibold leading-tight">{l.name}</div>
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 rounded-lg border border-slate-800 bg-[#0E1420] p-4">
        <div><div className="font-mono text-[10px] text-sky-400">Fundamentals Applied Here</div><div className="mt-1 text-sm font-medium text-white">{active.uses}</div></div>
        <div><div className="font-mono text-[10px] text-emerald-400">Hardware Deliverable</div><div className="mt-1 text-sm text-slate-200">{active.output}</div></div>
      </div>
    </div>
  );
};
