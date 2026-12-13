import React, { useState } from 'react';
import { Sliders } from 'lucide-react';
import type { SemiLabKind } from '../../data/semiconductorFundamentals/index.ts';

interface SemiInteractiveLabProps {
  labKind: SemiLabKind;
  title: string;
  prompt: string;
}

export const SemiInteractiveLab: React.FC<SemiInteractiveLabProps> = ({
  labKind,
  title,
  prompt,
}) => {
  return (
    <section className="rounded-xl border border-slate-800/90 bg-[#0E1420] p-5 space-y-4">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-400">
          <Sliders className="h-3.5 w-3.5" />
          <span>Interactive Physics Micro-Lab</span>
        </div>
        <h3 className="font-display text-base font-bold text-white">{title}</h3>
        <p className="text-xs text-slate-400">{prompt}</p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
        <LabSwitch labKind={labKind} />
      </div>
    </section>
  );
};

const LabSwitch: React.FC<{ labKind: SemiLabKind }> = ({ labKind }) => {
  switch (labKind) {
    case 'physics-to-chip':
      return <PhysicsToChipLab />;
    case 'bohr-silicon-atom':
      return <BohrAtomLab />;
    case 'electron-hole-pair':
      return <ElectronHoleLab />;
    case 'band-splitting':
      return <BandSplittingLab />;
    case 'bandgap-classifier':
      return <BandgapClassifierLab />;
    case 'crystal-material-lab':
      return <CrystalMaterialLab />;
    case 'intrinsic-temp-lab':
      return <IntrinsicTempLab />;
    case 'doping-lattice-lab':
      return <DopingLatticeLab />;
    case 'ntype-ptype-fermi':
      return <NtypePtypeFermiLab />;
    case 'fermi-dirac-stats':
      return <FermiDiracLab />;
    case 'drift-diffusion-lab':
      return <DriftDiffusionLab />;
    case 'pn-junction-eq':
      return <PnJunctionEqLab />;
    case 'pn-bias-lab':
      return <PnBiasLab />;
    case 'diode-selector-lab':
      return <DiodeSelectorLab />;
    case 'bjt-amplifier-lab':
      return <BjtAmplifierLab />;
    case 'mosfet-iv-lab':
      return <MosfetIvLab />;
    case 'cmos-scaling-lab':
      return <CmosScalingLab />;
    case 'vlsi-pvt-lab':
      return <VlsiPvtLab />;
  }
};

/* 01: Zoom Ladder */
const PhysicsToChipLab: React.FC = () => {
  const levels = [
    { scale: '0.23 nm', name: 'Silicon Atom', physics: '14 protons + 4 valence electrons', impact: 'Sets covalent bond strength & 1.12 eV bandgap' },
    { scale: '0.54 nm', name: 'Diamond Crystal Unit Cell', physics: 'Periodic lattice forms E_C & E_V bands', impact: 'Determines electron/hole mobility (μ_n, μ_p)' },
    { scale: '15 nm', name: 'FinFET / GAA Transistor', physics: 'Gate electric field inverts channel', impact: 'Controls ON current, V_TH, and subthreshold leakage' },
    { scale: '150 nm', name: 'CMOS Standard Logic Cell', physics: 'Matched PMOS + NMOS pull-up/down', impact: 'Sets picosecond gate delay & rail-to-rail noise margin' },
    { scale: '1.5 cm', name: '100B-Transistor AI SoC', physics: 'Aggregated C·V²·f + leakage + thermal budget', impact: 'Dictates GHz clock speed, battery life & cooling' },
  ];
  const [idx, setIdx] = useState(2);
  const current = levels[idx];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {levels.map((lvl, i) => (
          <button
            key={lvl.name}
            type="button"
            onClick={() => setIdx(i)}
            className={`cursor-pointer rounded-lg border px-2.5 py-2 text-left transition-colors ${
              idx === i
                ? 'border-amber-500/70 bg-amber-500/15 text-amber-100'
                : 'border-slate-800 bg-[#0E1420] text-slate-400 hover:border-slate-700 hover:text-white'
            }`}
          >
            <div className="font-mono text-[10px] text-amber-400 tabular-nums">{lvl.scale}</div>
            <div className="mt-0.5 text-xs font-semibold leading-tight">{lvl.name}</div>
          </button>
        ))}
      </div>
      <div className="grid gap-3 rounded-lg border border-slate-800 bg-[#0E1420] p-4 sm:grid-cols-2">
        <div>
          <div className="font-mono text-[11px] text-sky-400">Governing Physics ({current.scale})</div>
          <p className="mt-1 text-sm font-medium text-white">{current.physics}</p>
        </div>
        <div>
          <div className="font-mono text-[11px] text-emerald-400">Impact on Real Chips</div>
          <p className="mt-1 text-sm text-slate-300">{current.impact}</p>
        </div>
      </div>
    </div>
  );
};

/* 02: Bohr Atom Explorer */
const BohrAtomLab: React.FC = () => {
  const atoms = [
    { symbol: 'Si', name: 'Silicon', z: 14, group: 'Group IV', shells: [2, 8, 4], role: 'Host Semiconductor — shares 4 valence electrons to form 4 symmetric covalent bonds.' },
    { symbol: 'B', name: 'Boron', z: 5, group: 'Group III', shells: [2, 3], role: 'P-Type Acceptor Dopant — brings 3 valence electrons, leaving 1 hole vacancy.' },
    { symbol: 'P', name: 'Phosphorus', z: 15, group: 'Group V', shells: [2, 8, 5], role: 'N-Type Donor Dopant — brings 5 valence electrons, donating 1 free conduction electron.' },
    { symbol: 'Ge', name: 'Germanium', z: 32, group: 'Group IV', shells: [2, 8, 18, 4], role: 'Host Semiconductor / SiGe Strain — 4 valence electrons with smaller 0.67 eV bandgap & higher hole mobility.' },
  ];
  const [selected, setSelected] = useState(0);
  const atom = atoms[selected];
  const valence = atom.shells[atom.shells.length - 1];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {atoms.map((a, i) => (
          <button
            key={a.symbol}
            type="button"
            onClick={() => setSelected(i)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              selected === i
                ? 'border-amber-500/70 bg-amber-500/15 text-amber-200'
                : 'border-slate-800 bg-[#0E1420] text-slate-300 hover:border-slate-700'
            }`}
          >
            {a.name} ({a.symbol}, Z={a.z})
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3.5">
          <div className="font-mono text-[11px] text-slate-400">Shell Filling</div>
          <div className="mt-1 font-mono text-lg font-bold text-sky-300 tabular-nums">
            {atom.shells.join(' – ')}
          </div>
          <div className="mt-1 text-xs text-slate-400">{atom.group}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3.5">
          <div className="font-mono text-[11px] text-slate-400">Valence Electrons</div>
          <div className="mt-1 font-mono text-lg font-bold text-emerald-400 tabular-nums">
            {valence} outer e⁻
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {valence === 4 ? 'Perfect 4-bond host' : valence === 5 ? '+1 spare electron' : '−1 missing bond (hole)'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3.5">
          <div className="font-mono text-[11px] text-amber-400">VLSI Semiconductor Role</div>
          <p className="mt-1 text-xs leading-relaxed text-slate-200">{atom.role}</p>
        </div>
      </div>
    </div>
  );
};

/* 03: Electron-Hole Pair Lab */
const ElectronHoleLab: React.FC = () => {
  const [energyEv, setEnergyEv] = useState(1.4);
  const [fieldDir, setFieldDir] = useState<'right' | 'left'>('right');
  const pairs = energyEv < 1.12 ? 0 : Math.min(8, Math.floor((energyEv - 1.0) * 5));

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5 text-xs">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums">
            <span>Excitation Energy (Heat / Light)</span>
            <span className="text-amber-400">{energyEv.toFixed(2)} eV</span>
          </div>
          <input
            type="range"
            min={0.4}
            max={2.6}
            step={0.05}
            value={energyEv}
            onChange={(e) => setEnergyEv(Number(e.target.value))}
            className="w-full accent-amber-400"
          />
          <div className="text-[11px] text-slate-500">Silicon bond breaking threshold = 1.12 eV</div>
        </label>

        <div className="space-y-1.5 text-xs">
          <div className="font-mono text-slate-300">Applied Electric Field Direction</div>
          <div className="flex gap-2">
            {(['right', 'left'] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => setFieldDir(dir)}
                className={`flex-1 cursor-pointer rounded-lg border py-2 font-mono text-xs font-semibold transition-colors ${
                  fieldDir === dir
                    ? 'border-amber-500/70 bg-amber-500/15 text-amber-200'
                    : 'border-slate-800 bg-[#0E1420] text-slate-400'
                }`}
              >
                Field {dir === 'right' ? '→ Right' : '← Left'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Generated Pairs</div>
          <div className={`mt-1 font-mono text-base font-bold tabular-nums ${pairs > 0 ? 'text-emerald-400' : 'text-slate-500'}`}>
            {pairs} e⁻ + {pairs} h⁺
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">
            {pairs === 0 ? 'Below 1.12 eV — bonds intact' : 'Bonds broken!'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-sky-400">Carrier Motion</div>
          <div className="mt-1 text-slate-200">
            Electrons move <strong>{fieldDir === 'right' ? '← Left' : '→ Right'}</strong>
          </div>
          <div className="text-slate-300">
            Holes move <strong>{fieldDir === 'right' ? '→ Right' : '← Left'}</strong>
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-amber-400">Total Conventional Current</div>
          <div className="mt-1 font-mono text-sm font-bold text-white">
            {pairs === 0 ? '0 (No Mobile Carriers)' : `Flows ${fieldDir === 'right' ? '→ Right' : '← Left'} (I_e + I_h)`}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 04: Band Splitting Lab */
const BandSplittingLab: React.FC = () => {
  const [spacing, setSpacing] = useState(0.54); // nm (0.40 to 1.40)
  const stateLabel =
    spacing > 1.05
      ? 'Isolated Atoms — Sharp Discrete 3s & 3p Energy Lines'
      : spacing > 0.65
        ? 'Approaching Lattice — Electron Orbitals Overlap & Split'
        : 'Crystal Equilibrium (a₀ ≈ 0.54 nm) — Clear 1.12 eV Bandgap';
  const bandSpread = Math.max(4, Math.round((1.45 - spacing) * 34));
  const gapPx = spacing > 1.05 ? 36 : spacing > 0.65 ? Math.max(8, Math.round((spacing - 0.5) * 40)) : 28;

  return (
    <div className="space-y-4">
      <label className="block space-y-1.5 text-xs">
        <div className="flex justify-between font-mono text-slate-300 tabular-nums">
          <span>Interatomic Spacing (r)</span>
          <span className="text-amber-400">{spacing.toFixed(2)} nm {Math.abs(spacing - 0.54) < 0.05 ? '(Silicon Equilibrium a₀)' : ''}</span>
        </div>
        <input
          type="range"
          min={0.42}
          max={1.35}
          step={0.02}
          value={spacing}
          onChange={(e) => setSpacing(Number(e.target.value))}
          className="w-full accent-amber-400"
        />
      </label>

      <div className="flex flex-col items-center justify-between gap-4 rounded-lg border border-slate-800 bg-[#0E1420] p-4 sm:flex-row">
        <div className="w-full max-w-xs space-y-2">
          <div
            className="flex items-center justify-center rounded border border-sky-500/60 bg-sky-500/20 font-mono text-[11px] font-semibold text-sky-200 transition-all"
            style={{ height: `${bandSpread + 18}px` }}
          >
            {spacing > 1.05 ? 'Discrete 3p Level' : 'Conduction Band (E_C)'}
          </div>
          <div
            className="flex items-center justify-center font-mono text-[11px] text-rose-300"
            style={{ height: `${gapPx}px` }}
          >
            {spacing <= 0.65 ? 'Forbidden Bandgap E_g ≈ 1.12 eV' : 'Energy Separation'}
          </div>
          <div
            className="flex items-center justify-center rounded border border-amber-500/60 bg-amber-500/20 font-mono text-[11px] font-semibold text-amber-200 transition-all"
            style={{ height: `${bandSpread + 18}px` }}
          >
            {spacing > 1.05 ? 'Discrete 3s Level' : 'Valence Band (E_V)'}
          </div>
        </div>
        <div className="flex-1 space-y-1.5 text-xs">
          <div className="font-mono text-[11px] text-emerald-400">Quantum State</div>
          <div className="text-sm font-semibold text-white">{stateLabel}</div>
          <p className="text-slate-400">
            As atoms pack closer, Pauli Exclusion forces overlapping electron orbitals to fan out into continuous allowed bands separated by a forbidden gap.
          </p>
        </div>
      </div>
    </div>
  );
};

/* 05: Bandgap Classifier Lab */
const BandgapClassifierLab: React.FC = () => {
  const [eg, setEg] = useState(1.12);
  const presets = [
    { label: 'Copper (0 eV)', val: 0 },
    { label: 'Ge (0.67 eV)', val: 0.67 },
    { label: 'Silicon (1.12 eV)', val: 1.12 },
    { label: 'GaN (3.4 eV)', val: 3.4 },
    { label: 'SiO₂ (9.0 eV)', val: 9.0 },
  ];
  const category =
    eg < 0.1
      ? { name: 'Conductor (Metal)', color: 'text-emerald-400', rho: '~10⁻⁶ Ω·cm', use: 'On-chip interconnects, vias, and power grids' }
      : eg <= 3.8
        ? { name: eg > 2.5 ? 'Wide-Bandgap Semiconductor' : 'Semiconductor', color: 'text-amber-400', rho: '10⁻³ to 10⁵ Ω·cm (tunable)', use: eg > 2.5 ? 'High-voltage EV inverters, fast chargers & RF' : 'CMOS transistors, CPUs, memory & sensors' }
        : { name: 'Insulator (Dielectric)', color: 'text-rose-400', rho: '>10¹⁴ Ω·cm', use: 'MOSFET gate dielectric & inter-layer wire isolation' };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setEg(p.val)}
            className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors ${
              Math.abs(eg - p.val) < 0.05
                ? 'border-amber-500/70 bg-amber-500/15 text-amber-200'
                : 'border-slate-800 bg-[#0E1420] text-slate-300 hover:border-slate-700'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <label className="block space-y-1.5 text-xs">
        <div className="flex justify-between font-mono text-slate-300 tabular-nums">
          <span>Bandgap Energy (E_g)</span>
          <span className="text-amber-400">{eg.toFixed(2)} eV</span>
        </div>
        <input
          type="range"
          min={0}
          max={9}
          step={0.05}
          value={eg}
          onChange={(e) => setEg(Number(e.target.value))}
          className="w-full accent-amber-400"
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Classification</div>
          <div className={`mt-1 font-display text-sm font-bold ${category.color}`}>{category.name}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Typical Resistivity</div>
          <div className="mt-1 font-mono text-sm font-semibold text-white tabular-nums">{category.rho}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Role Inside Chips</div>
          <div className="mt-1 text-slate-200">{category.use}</div>
        </div>
      </div>
    </div>
  );
};

/* 06: Crystal & Material Lab */
const CrystalMaterialLab: React.FC = () => {
  const materials = [
    { id: 'Si', name: 'Silicon (Si)', type: 'Elemental (IV)', lattice: 'Diamond Cubic (0.543 nm)', eg: '1.12 eV (Indirect)', muN: '1,350', use: '99% of digital VLSI CPUs, GPUs, DRAM, Flash; unbeatable native SiO₂' },
    { id: 'Ge', name: 'Germanium (Ge)', type: 'Elemental (IV)', lattice: 'Diamond Cubic (0.566 nm)', eg: '0.67 eV (Indirect)', muN: '3,900', use: 'SiGe strained PMOS channels, ultra-fast HBT RF transistors & IR optics' },
    { id: 'GaAs', name: 'Gallium Arsenide', type: 'Compound (III-V)', lattice: 'Zincblende (0.565 nm)', eg: '1.42 eV (Direct)', muN: '8,500', use: '5G smartphone RF power amplifiers, infrared lasers, satellite solar cells' },
    { id: 'SiC', name: 'Silicon Carbide', type: 'Compound (IV-IV)', lattice: 'Hexagonal 4H-SiC', eg: '3.26 eV (Indirect)', muN: '900', use: '800 V Electric Vehicle traction inverters & high-temperature industrial power' },
    { id: 'GaN', name: 'Gallium Nitride', type: 'Compound (III-V)', lattice: 'Wurtzite Hexagonal', eg: '3.40 eV (Direct)', muN: '1,500', use: 'Blue/White LEDs, compact USB-C GaN fast chargers & 5G base stations' },
  ];
  const [sel, setSel] = useState(0);
  const m = materials[sel];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {materials.map((mat, i) => (
          <button
            key={mat.id}
            type="button"
            onClick={() => setSel(i)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
              sel === i
                ? 'border-amber-500/70 bg-amber-500/15 text-amber-200'
                : 'border-slate-800 bg-[#0E1420] text-slate-300 hover:border-slate-700'
            }`}
          >
            {mat.id}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-400">Crystal & Class</div>
          <div className="mt-1 font-semibold text-white">{m.name}</div>
          <div className="mt-0.5 text-slate-400">{m.lattice}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-400">Bandgap Type</div>
          <div className="mt-1 font-mono font-bold text-amber-300">{m.eg}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-400">Electron Mobility μ_n</div>
          <div className="mt-1 font-mono font-bold text-sky-300 tabular-nums">{m.muN} cm²/V·s</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-emerald-400">Primary Industry Role</div>
          <div className="mt-1 text-slate-200">{m.use}</div>
        </div>
      </div>
    </div>
  );
};

/* 07: Intrinsic Carrier Temperature Lab */
const IntrinsicTempLab: React.FC = () => {
  const [tempK, setTempK] = useState(300);
  const kEv = 8.6173e-5;
  const eg = 1.12;
  // Calibrated to ~1.5e10 cm^-3 at 300K
  const ni = 1.5e10 * Math.pow(tempK / 300, 1.5) * Math.exp((-eg / (2 * kEv)) * (1 / tempK - 1 / 300));
  const tempC = Math.round(tempK - 273.15);
  const status =
    tempK < 260
      ? { text: 'Cryo / Cold: Ultra-low intrinsic leakage', col: 'text-sky-400' }
      : tempK <= 390
        ? { text: 'Safe CMOS Operating Window', col: 'text-emerald-400' }
        : { text: 'Danger: Thermal carriers rising rapidly toward intrinsic runaway!', col: 'text-rose-400' };

  return (
    <div className="space-y-4">
      <label className="block space-y-1.5 text-xs">
        <div className="flex justify-between font-mono text-slate-300 tabular-nums">
          <span>Silicon Junction Temperature (T)</span>
          <span className="text-amber-400">{tempK} K ({tempC} °C)</span>
        </div>
        <input
          type="range"
          min={220}
          max={480}
          step={5}
          value={tempK}
          onChange={(e) => setTempK(Number(e.target.value))}
          className="w-full accent-amber-400"
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Intrinsic Density n_i = p_i</div>
          <div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">
            {ni.toExponential(2)} cm⁻³
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Thermal Energy (kT)</div>
          <div className="mt-1 font-mono text-base font-bold text-sky-300 tabular-nums">
            {(kEv * tempK * 1000).toFixed(1)} meV
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Device Thermal State</div>
          <div className={`mt-1 font-semibold ${status.col}`}>{status.text}</div>
        </div>
      </div>
    </div>
  );
};

/* 08: Doping Lattice Lab */
const DopingLatticeLab: React.FC = () => {
  const [dopant, setDopant] = useState<'P' | 'B'>('P');
  const [exp, setExp] = useState(16); // 10^14 to 10^19
  const conc = Math.pow(10, exp);
  const q = 1.602e-19;
  const mu = dopant === 'P' ? Math.max(120, 1350 - (exp - 14) * 210) : Math.max(60, 480 - (exp - 14) * 75);
  const rho = 1 / (q * conc * mu);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 text-xs">
          <div className="font-mono text-slate-300">Select Impurity Atom</div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setDopant('P')}
              className={`flex-1 cursor-pointer rounded-lg border py-2 text-xs font-semibold ${
                dopant === 'P'
                  ? 'border-sky-500/70 bg-sky-500/15 text-sky-200'
                  : 'border-slate-800 bg-[#0E1420] text-slate-400'
              }`}
            >
              Phosphorus (Group V · Donor)
            </button>
            <button
              type="button"
              onClick={() => setDopant('B')}
              className={`flex-1 cursor-pointer rounded-lg border py-2 text-xs font-semibold ${
                dopant === 'B'
                  ? 'border-rose-500/70 bg-rose-500/15 text-rose-200'
                  : 'border-slate-800 bg-[#0E1420] text-slate-400'
              }`}
            >
              Boron (Group III · Acceptor)
            </button>
          </div>
        </div>

        <label className="block space-y-1.5 text-xs">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums">
            <span>Doping Concentration</span>
            <span className="text-amber-400">10^{exp} cm⁻³</span>
          </div>
          <input
            type="range"
            min={14}
            max={19}
            step={1}
            value={exp}
            onChange={(e) => setExp(Number(e.target.value))}
            className="w-full accent-amber-400"
          />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Impurity Energy Level</div>
          <div className="mt-1 font-mono font-bold text-emerald-400">
            {dopant === 'P' ? 'E_D ≈ E_C − 0.045 eV' : 'E_A ≈ E_V + 0.045 eV'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Resulting Resistivity (ρ)</div>
          <div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">
            {rho < 0.01 ? rho.toExponential(2) : rho.toFixed(3)} Ω·cm
          </div>
          <div className="text-[11px] text-slate-500">Pure Si was 230,000 Ω·cm!</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Typical Chip Region</div>
          <div className="mt-1 text-slate-200">
            {exp >= 19 ? (dopant === 'P' ? 'N+ Source / Drain Contact' : 'P+ Source / Drain Contact') : exp >= 17 ? 'Channel / Well Implant' : 'Lightly Doped Wafer Substrate'}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 09: N-Type / P-Type & Fermi Level Lab */
const NtypePtypeFermiLab: React.FC = () => {
  const [type, setType] = useState<'N' | 'P'>('N');
  const [exp, setExp] = useState(16);
  const ni = 1.5e10;
  const maj = Math.pow(10, exp);
  const min = (ni * ni) / maj;
  const shiftEv = 0.0259 * Math.log(maj / ni); // distance from mid-gap (0.56 eV)
  const efFromEv = type === 'N' ? Math.min(1.1, 0.56 + shiftEv) : Math.max(0.02, 0.56 - shiftEv);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex gap-2">
          {(['N', 'P'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`flex-1 cursor-pointer rounded-lg border py-2 text-xs font-semibold ${
                type === t
                  ? t === 'N'
                    ? 'border-sky-500/70 bg-sky-500/15 text-sky-200'
                    : 'border-rose-500/70 bg-rose-500/15 text-rose-200'
                  : 'border-slate-800 bg-[#0E1420] text-slate-400'
              }`}
            >
              {t}-Type Silicon
            </button>
          ))}
        </div>
        <label className="block space-y-1 text-xs">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums">
            <span>Doping ({type === 'N' ? 'N_D' : 'N_A'})</span>
            <span className="text-amber-400">10^{exp} cm⁻³</span>
          </div>
          <input type="range" min={14} max={18} step={0.5} value={exp} onChange={(e) => setExp(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Majority Carrier ({type === 'N' ? 'Electrons n' : 'Holes p'})</div>
          <div className="mt-1 font-mono text-base font-bold text-emerald-400 tabular-nums">{maj.toExponential(1)} cm⁻³</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Minority Carrier ({type === 'N' ? 'Holes p' : 'Electrons n'})</div>
          <div className="mt-1 font-mono text-base font-bold text-rose-300 tabular-nums">{min.toExponential(2)} cm⁻³</div>
          <div className="text-[10px] text-slate-500">Mass-Action: n · p = 2.25×10²⁰</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Fermi Level E_F (E_V = 0, E_C = 1.12 eV)</div>
          <div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">{efFromEv.toFixed(2)} eV</div>
          <div className="text-[10px] text-slate-400">{type === 'N' ? `+${shiftEv.toFixed(2)} eV above mid-gap` : `−${shiftEv.toFixed(2)} eV below mid-gap`}</div>
        </div>
      </div>
    </div>
  );
};

/* 10: Fermi-Dirac Curve Lab */
const FermiDiracLab: React.FC = () => {
  const [tempK, setTempK] = useState(300);
  const [ef, setEf] = useState(0.75); // within 0..1.12 eV
  const kT = 8.6173e-5 * tempK;
  const probAtEc = 1 / (1 + Math.exp((1.12 - ef) / kT));
  const points = Array.from({ length: 40 }, (_, i) => {
    const e = (i / 39) * 1.4; // eV from 0 to 1.4
    const f = 1 / (1 + Math.exp((e - ef) / kT));
    const x = 40 + f * 240;
    const y = 148 - (e / 1.4) * 128;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  return (
    <div className="grid gap-4 md:grid-cols-2 items-center">
      <div className="space-y-3 text-xs">
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums">
            <span>Temperature (T)</span>
            <span className="text-amber-400">{tempK} K (kT = {(kT * 1000).toFixed(1)} meV)</span>
          </div>
          <input type="range" min={50} max={600} step={10} value={tempK} onChange={(e) => setTempK(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums">
            <span>Fermi Level (E_F)</span>
            <span className="text-emerald-400">{ef.toFixed(2)} eV</span>
          </div>
          <input type="range" min={0.15} max={1.05} step={0.05} value={ef} onChange={(e) => setEf(Number(e.target.value))} className="w-full accent-emerald-400" />
        </label>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Occupancy at Conduction Edge f(E_C)</div>
          <div className="mt-1 font-mono text-sm font-bold text-sky-300 tabular-nums">
            {probAtEc < 0.001 ? probAtEc.toExponential(2) : `${(probAtEc * 100).toFixed(2)}%`}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500">Thermal slope: {(kT * Math.LN10 * 1000).toFixed(1)} mV / decade</div>
        </div>
      </div>

      <svg viewBox="0 0 320 170" className="w-full rounded-lg border border-slate-800 bg-[#080C14]" role="img" aria-label="Fermi-Dirac Probability Curve">
        <line x1="40" y1="148" x2="295" y2="148" stroke="#475569" />
        <line x1="40" y1="20" x2="40" y2="148" stroke="#475569" />
        {/* E_C line at 1.12 eV */}
        <line x1="40" y1={148 - (1.12 / 1.4) * 128} x2="295" y2={148 - (1.12 / 1.4) * 128} stroke="#38BDF8" strokeDasharray="4 3" />
        <text x="290" y={144 - (1.12 / 1.4) * 128} textAnchor="end" fill="#7DD3FC" fontSize="9" fontFamily="IBM Plex Mono">E_C (1.12 eV)</text>
        {/* E_F line */}
        <line x1="40" y1={148 - (ef / 1.4) * 128} x2="295" y2={148 - (ef / 1.4) * 128} stroke="#10B981" strokeDasharray="3 3" />
        <text x="290" y={144 - (ef / 1.4) * 128} textAnchor="end" fill="#6EE7B7" fontSize="9" fontFamily="IBM Plex Mono">E_F (f=0.5)</text>
        <polyline points={points} fill="none" stroke="#F59E0B" strokeWidth="2.5" />
        <text x="40" y="162" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono">0.0</text>
        <text x="160" y="162" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono">f(E) = 0.5</text>
        <text x="280" y="162" textAnchor="end" fill="#94A3B8" fontSize="9" fontFamily="IBM Plex Mono">1.0</text>
      </svg>
    </div>
  );
};

/* 11: Drift vs Diffusion Lab */
const DriftDiffusionLab: React.FC = () => {
  const [eFieldKvCm, setEFieldKvCm] = useState(5); // kV/cm (0 to 50)
  const [gradient, setGradient] = useState(40); // relative %
  const mu0 = 1350;
  const vSat = 1e7; // cm/s
  const eVcm = eFieldKvCm * 1000;
  const vDrift = (mu0 * eVcm) / (1 + (mu0 * eVcm) / vSat);
  const satPct = Math.round((vDrift / vSat) * 100);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 text-xs">
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums">
            <span>Electric Field (E)</span>
            <span className="text-amber-400">{eFieldKvCm} kV/cm</span>
          </div>
          <input type="range" min={0} max={50} step={1} value={eFieldKvCm} onChange={(e) => setEFieldKvCm(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums">
            <span>Carrier Concentration Slope (dn/dx)</span>
            <span className="text-emerald-400">{gradient}% Gradient</span>
          </div>
          <input type="range" min={0} max={100} step={5} value={gradient} onChange={(e) => setGradient(Number(e.target.value))} className="w-full accent-emerald-400" />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Electron Drift Velocity</div>
          <div className="mt-1 font-mono text-base font-bold text-sky-300 tabular-nums">{(vDrift / 1e6).toFixed(2)} × 10⁶ cm/s</div>
          <div className="text-[11px] text-slate-400">{satPct}% of Silicon v_sat</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Regime</div>
          <div className={`mt-1 font-semibold ${satPct > 70 ? 'text-rose-400' : 'text-emerald-400'}`}>
            {eFieldKvCm === 0 ? 'Zero Drift (Thermal Random)' : satPct > 70 ? 'Velocity Saturated (Short-Channel)' : 'Linear Ohmic Mobility'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Dominant Transport</div>
          <div className="mt-1 font-semibold text-amber-300">
            {eFieldKvCm === 0 && gradient > 0
              ? 'Pure Diffusion Current'
              : gradient === 0 && eFieldKvCm > 0
                ? 'Pure Electric-Field Drift'
                : 'Combined Drift + Diffusion'}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 12: PN Junction Equilibrium Builder */
const PnJunctionEqLab: React.FC = () => {
  const [naExp, setNaExp] = useState(16);
  const [ndExp, setNdExp] = useState(17);
  const na = Math.pow(10, naExp);
  const nd = Math.pow(10, ndExp);
  const ni = 1.5e10;
  const vbi = 0.0259 * Math.log((na * nd) / (ni * ni));
  const pShare = Math.round((nd / (na + nd)) * 100);
  const nShare = 100 - pShare;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 text-xs">
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums">
            <span>P-Side Doping (N_A)</span>
            <span className="text-rose-300">10^{naExp} cm⁻³</span>
          </div>
          <input type="range" min={15} max={18} step={0.5} value={naExp} onChange={(e) => setNaExp(Number(e.target.value))} className="w-full accent-rose-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums">
            <span>N-Side Doping (N_D)</span>
            <span className="text-sky-300">10^{ndExp} cm⁻³</span>
          </div>
          <input type="range" min={15} max={18} step={0.5} value={ndExp} onChange={(e) => setNdExp(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
      </div>

      {/* Visual Depletion Penetration Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between font-mono text-[11px] text-slate-400 tabular-nums">
          <span>P-Side Penetration: {pShare}% of W</span>
          <span>N-Side Penetration: {nShare}% of W</span>
        </div>
        <div className="flex h-7 w-full overflow-hidden rounded-lg border border-slate-700 bg-[#0E1420]">
          <div className="flex items-center justify-center bg-rose-500/35 font-mono text-[10px] font-bold text-rose-200 transition-all" style={{ width: `${Math.max(8, pShare)}%` }}>
            x_p (⊖)
          </div>
          <div className="w-0.5 bg-white" />
          <div className="flex items-center justify-center bg-sky-500/35 font-mono text-[10px] font-bold text-sky-200 transition-all" style={{ width: `${Math.max(8, nShare)}%` }}>
            x_n (⊕)
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 text-xs">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Built-In Potential Barrier (V_bi)</div>
          <div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">{vbi.toFixed(3)} V</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Charge Neutrality Check</div>
          <div className="mt-1 text-slate-200">
            {naExp === ndExp
              ? 'Symmetric Junction: depletion extends equally into P and N.'
              : naExp < ndExp
                ? 'One-Sided N+P Junction: depletion extends mostly into lighter P-side!'
                : 'One-Sided P+N Junction: depletion extends mostly into lighter N-side!'}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 13: PN Junction Bias Lab */
const PnBiasLab: React.FC = () => {
  const [vd, setVd] = useState(0.65); // -5.0 to +0.80 V
  const vbi = 0.72;
  const barrier = Math.max(0.02, vbi - vd);
  const currentMa = vd < 0 ? -0.00001 : Math.min(250, 1e-11 * (Math.exp(vd / 0.0259) - 1) * 1000);
  const mode =
    vd <= -4.5
      ? { label: 'Approaching Reverse Breakdown', col: 'text-rose-400' }
      : vd < -0.05
        ? { label: 'Reverse Bias — Blocking', col: 'text-sky-400' }
        : vd < 0.45
          ? { label: 'Weak Forward Bias (Below Knee)', col: 'text-amber-300' }
          : { label: 'Forward Bias — Conducting Strongly!', col: 'text-emerald-400' };

  return (
    <div className="space-y-4">
      <label className="block space-y-1 text-xs">
        <div className="flex justify-between font-mono text-slate-300 tabular-nums">
          <span>Applied Junction Voltage (V_D)</span>
          <span className="text-amber-400">{vd >= 0 ? `+${vd.toFixed(2)}` : vd.toFixed(2)} V</span>
        </div>
        <input type="range" min={-5.0} max={0.8} step={0.05} value={vd} onChange={(e) => setVd(Number(e.target.value))} className="w-full accent-amber-400" />
      </label>

      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Operating Region</div>
          <div className={`mt-1 font-semibold ${mode.col}`}>{mode.label}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Effective Energy Barrier</div>
          <div className="mt-1 font-mono text-base font-bold text-white tabular-nums">{barrier.toFixed(2)} eV</div>
          <div className="text-[10px] text-slate-500">Depletion width ∝ √(V_bi − V_D)</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Diode Current (I_D)</div>
          <div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">
            {vd < 0 ? '−10 nA (leakage)' : currentMa < 0.01 ? `${(currentMa * 1000).toFixed(2)} μA` : `${currentMa.toFixed(1)} mA`}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 14: Diode Selector Lab */
const DiodeSelectorLab: React.FC = () => {
  const diodes = [
    { name: 'Silicon PN Rectifier', vf: '~0.70 V', bias: 'Forward', speed: 'Moderate (minority storage)', physics: 'Standard P-N silicon junction for AC-to-DC rectification and general clamping.' },
    { name: 'Schottky Diode', vf: '~0.28 V', bias: 'Forward', speed: 'Ultra-Fast (zero storage)', physics: 'Metal-to-N-Silicon barrier; majority carriers only—ideal for high-efficiency buck converters.' },
    { name: 'Zener Diode (3.3 V)', vf: '3.3 V (Reverse)', bias: 'Reverse Breakdown', speed: 'Fast Clamp', physics: 'Heavily doped narrow depletion layer triggers controlled quantum Zener tunneling to hold 3.3 V steady.' },
    { name: 'Blue InGaN LED', vf: '~2.9 V', bias: 'Forward', speed: 'Fast Optical', physics: 'Direct-bandgap recombination releases ~460 nm blue photons (λ ≈ 1240 / E_g).' },
    { name: 'PIN Photodiode', vf: 'Reverse Biased', bias: 'Reverse + Light', speed: 'Multi-GHz Optical', physics: 'Incoming photons strike the wide intrinsic depletion region, generating photocurrent proportional to light intensity.' },
  ];
  const [sel, setSel] = useState(0);
  const d = diodes[sel];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {diodes.map((item, i) => (
          <button
            key={item.name}
            type="button"
            onClick={() => setSel(i)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              sel === i
                ? 'border-amber-500/70 bg-amber-500/15 text-amber-200'
                : 'border-slate-800 bg-[#0E1420] text-slate-300 hover:border-slate-700'
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-400">Turn-On / Clamp Voltage</div>
          <div className="mt-1 font-mono text-sm font-bold text-amber-300">{d.vf}</div>
          <div className="mt-0.5 text-slate-400">Mode: {d.bias}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-slate-400">Switching Speed</div>
          <div className="mt-1 font-semibold text-sky-300">{d.speed}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[10px] text-emerald-400">Device Physics Mechanism</div>
          <div className="mt-1 text-slate-200">{d.physics}</div>
        </div>
      </div>
    </div>
  );
};

/* 15: BJT Operating Region Simulator */
const BjtAmplifierLab: React.FC = () => {
  const [ibUa, setIbUa] = useState(40); // 0 to 150 uA
  const [vcc, setVcc] = useState(5.0);
  const beta = 100;
  const rc = 470; // Ohms
  const icMaxMa = ((vcc - 0.2) / rc) * 1000;
  const icIdealMa = (ibUa * beta) / 1000;
  const isCutoff = ibUa === 0;
  const isSat = !isCutoff && icIdealMa >= icMaxMa;
  const icActualMa = isCutoff ? 0 : Math.min(icIdealMa, icMaxMa);
  const vce = Math.max(0.2, vcc - (icActualMa / 1000) * rc);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 text-xs">
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums">
            <span>Base Input Current (I_B)</span>
            <span className="text-amber-400">{ibUa} μA</span>
          </div>
          <input type="range" min={0} max={150} step={5} value={ibUa} onChange={(e) => setIbUa(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums">
            <span>Supply Voltage (V_CC, R_C = 470 Ω, β = 100)</span>
            <span className="text-sky-400">{vcc.toFixed(1)} V</span>
          </div>
          <input type="range" min={3.0} max={10.0} step={0.5} value={vcc} onChange={(e) => setVcc(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">BJT Operating Mode</div>
          <div className={`mt-1 font-display text-sm font-bold ${isCutoff ? 'text-slate-400' : isSat ? 'text-amber-400' : 'text-emerald-400'}`}>
            {isCutoff ? 'CUTOFF (Switch OFF)' : isSat ? 'SATURATION (Switch Fully ON)' : 'FORWARD-ACTIVE (Amplifier)'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Collector Current (I_C)</div>
          <div className="mt-1 font-mono text-base font-bold text-sky-300 tabular-nums">{icActualMa.toFixed(2)} mA</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Collector-Emitter Voltage (V_CE)</div>
          <div className="mt-1 font-mono text-base font-bold text-white tabular-nums">{vce.toFixed(2)} V</div>
        </div>
      </div>
    </div>
  );
};

/* 16: MOSFET I_D - V_DS Lab */
const MosfetIvLab: React.FC = () => {
  const [vgs, setVgs] = useState(0.85);
  const [vds, setVds] = useState(0.6);
  const vth = 0.4;
  const k = 4.0; // mA/V^2
  const ov = Math.max(0, vgs - vth);
  const isCutoff = vgs < vth;
  const isSat = !isCutoff && vds >= ov;
  const idMa = isCutoff ? 0 : isSat ? 0.5 * k * ov * ov : k * (ov * vds - 0.5 * vds * vds);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 text-xs">
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums">
            <span>Gate Voltage V_GS (V_TH = 0.40 V)</span>
            <span className="text-amber-400">{vgs.toFixed(2)} V</span>
          </div>
          <input type="range" min={0} max={1.2} step={0.05} value={vgs} onChange={(e) => setVgs(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums">
            <span>Drain Voltage V_DS</span>
            <span className="text-sky-400">{vds.toFixed(2)} V</span>
          </div>
          <input type="range" min={0} max={1.2} step={0.05} value={vds} onChange={(e) => setVds(Number(e.target.value))} className="w-full accent-sky-400" />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Channel State</div>
          <div className={`mt-1 font-display text-sm font-bold ${isCutoff ? 'text-slate-400' : isSat ? 'text-emerald-400' : 'text-sky-300'}`}>
            {isCutoff ? 'CUTOFF (No Channel)' : isSat ? 'SATURATION (Pinched Off)' : 'LINEAR / TRIODE (Resistor)'}
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Drain Current (I_D)</div>
          <div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">{idMa.toFixed(2)} mA</div>
          <div className="text-[10px] text-slate-500">Pinch-off edge: V_DS = {ov.toFixed(2)} V</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">DC Gate Input Current</div>
          <div className="mt-1 font-mono text-sm font-bold text-emerald-400">≈ 0 nA (Insulated!)</div>
        </div>
      </div>
    </div>
  );
};

/* 17: CMOS Inverter & Scaling Lab */
const CmosScalingLab: React.FC = () => {
  const [vin, setVin] = useState<0 | 1>(0);
  const [arch, setArch] = useState<'planar' | 'finfet' | 'gaa'>('gaa');
  const archInfo = {
    planar: { sides: '1-Side Top Gate', ss: '88 mV/dec', leak: 'High short-channel DIBL', node: '≥ 28 nm' },
    finfet: { sides: '3-Side Fin Gate', ss: '70 mV/dec', leak: 'Low leakage, quantized Fin width', node: '22 nm – 3 nm' },
    gaa: { sides: '4-Side All-Around Gate', ss: '64 mV/dec', leak: 'Ultra-low leakage + tunable sheet width', node: '3 nm – 1.4 nm' },
  }[arch];

  return (
    <div className="grid gap-4 md:grid-cols-2 text-xs">
      <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0E1420] p-3.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold text-amber-400">1. CMOS Inverter Toggle</span>
          <button
            type="button"
            onClick={() => setVin((v) => (v === 0 ? 1 : 0))}
            className="cursor-pointer rounded-lg border border-amber-500/60 bg-amber-500/15 px-3 py-1 font-mono font-bold text-amber-200 hover:bg-amber-500/25"
          >
            V_IN = {vin} (Click to Flip)
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2 font-mono">
          <div className={`rounded border p-2 ${vin === 0 ? 'border-emerald-600/60 bg-emerald-950/30 text-emerald-300' : 'border-slate-800 bg-[#0B0F17] text-slate-500'}`}>
            PMOS: {vin === 0 ? 'ON (Pulls High)' : 'OFF (Blocks V_DD)'}
          </div>
          <div className={`rounded border p-2 ${vin === 1 ? 'border-emerald-600/60 bg-emerald-950/30 text-emerald-300' : 'border-slate-800 bg-[#0B0F17] text-slate-500'}`}>
            NMOS: {vin === 1 ? 'ON (Pulls Low)' : 'OFF (Blocks GND)'}
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-slate-800 pt-2 font-mono">
          <span className="text-slate-300">Output V_OUT = <strong className="text-white">{vin === 0 ? '1 (V_DD)' : '0 (GND)'}</strong></span>
          <span className="text-emerald-400">Static Path: NONE</span>
        </div>
      </div>

      <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0E1420] p-3.5">
        <div className="font-mono text-[11px] font-semibold text-sky-400">2. Compare 3D Gate Scaling</div>
        <div className="flex gap-1.5">
          {(['planar', 'finfet', 'gaa'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setArch(k)}
              className={`flex-1 cursor-pointer rounded-lg border py-1.5 font-mono text-xs font-semibold uppercase ${
                arch === k ? 'border-sky-500/70 bg-sky-500/15 text-sky-200' : 'border-slate-800 bg-[#0B0F17] text-slate-400'
              }`}
            >
              {k}
            </button>
          ))}
        </div>
        <div className="space-y-1 text-slate-300">
          <div><span className="text-slate-500">Control:</span> <strong>{archInfo.sides}</strong> ({archInfo.node})</div>
          <div><span className="text-slate-500">Subthreshold Slope:</span> <span className="font-mono text-amber-300">{archInfo.ss}</span></div>
          <div><span className="text-slate-500">Scaling Benefit:</span> {archInfo.leak}</div>
        </div>
      </div>
    </div>
  );
};

/* 18: Real VLSI PVT & Multi-VT Signoff Lab */
const VlsiPvtLab: React.FC = () => {
  const [corner, setCorner] = useState<'SS' | 'TT' | 'FF'>('TT');
  const [vt, setVt] = useState<'HVT' | 'SVT' | 'LVT'>('SVT');
  const [vdd, setVdd] = useState(0.8);

  const cornerDelayMult = corner === 'SS' ? 1.38 : corner === 'FF' ? 0.74 : 1.0;
  const vtDelayMult = vt === 'HVT' ? 1.28 : vt === 'LVT' ? 0.78 : 1.0;
  const delayPs = Math.round(18 * cornerDelayMult * vtDelayMult * (0.8 / vdd));

  const cornerLeakMult = corner === 'FF' ? 4.5 : corner === 'SS' ? 0.35 : 1.0;
  const vtLeakMult = vt === 'LVT' ? 8.5 : vt === 'HVT' ? 0.18 : 1.0;
  const leakUw = Number((12 * cornerLeakMult * vtLeakMult * Math.pow(vdd / 0.8, 2)).toFixed(1));
  const dynPowerPct = Math.round(Math.pow(vdd / 0.8, 2) * 100);

  return (
    <div className="space-y-4 text-xs">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <div className="font-mono text-slate-300">Process Corner</div>
          <div className="flex gap-1.5">
            {(['SS', 'TT', 'FF'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCorner(c)}
                className={`flex-1 cursor-pointer rounded-lg border py-1.5 font-mono font-semibold ${
                  corner === c ? 'border-amber-500/70 bg-amber-500/15 text-amber-200' : 'border-slate-800 bg-[#0E1420] text-slate-400'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="font-mono text-slate-300">Standard-Cell V_T Flavor</div>
          <div className="flex gap-1.5">
            {(['HVT', 'SVT', 'LVT'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVt(v)}
                className={`flex-1 cursor-pointer rounded-lg border py-1.5 font-mono font-semibold ${
                  vt === v ? 'border-sky-500/70 bg-sky-500/15 text-sky-200' : 'border-slate-800 bg-[#0E1420] text-slate-400'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <label className="block space-y-1.5">
          <div className="flex justify-between font-mono text-slate-300 tabular-nums">
            <span>Supply Voltage V_DD</span>
            <span className="text-emerald-400">{vdd.toFixed(2)} V</span>
          </div>
          <input type="range" min={0.6} max={1.0} step={0.05} value={vdd} onChange={(e) => setVdd(Number(e.target.value))} className="w-full accent-emerald-400" />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Gate Switching Delay</div>
          <div className={`mt-1 font-mono text-base font-bold tabular-nums ${delayPs > 24 ? 'text-rose-400' : 'text-emerald-400'}`}>
            {delayPs} ps
          </div>
          <div className="text-[10px] text-slate-500">{delayPs > 24 ? 'Critical Setup Timing Risk' : 'Meets High-Speed Timing'}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Standby Leakage Power</div>
          <div className={`mt-1 font-mono text-base font-bold tabular-nums ${leakUw > 80 ? 'text-rose-400' : 'text-sky-300'}`}>
            {leakUw} μW / block
          </div>
          <div className="text-[10px] text-slate-500">{leakUw > 80 ? 'High Idle Drain (Use HVT off-path)' : 'Battery-Friendly Standby'}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
          <div className="font-mono text-[11px] text-slate-400">Dynamic Power (∝ V_DD²)</div>
          <div className="mt-1 font-mono text-base font-bold text-amber-300 tabular-nums">{dynPowerPct}% of nominal</div>
          <div className="text-[10px] text-slate-500">DVFS quadratic savings</div>
        </div>
      </div>
    </div>
  );
};
