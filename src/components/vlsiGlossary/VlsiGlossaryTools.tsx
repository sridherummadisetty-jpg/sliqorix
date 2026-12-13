import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  FileCode2,
  Gauge,
  Search,
  Sliders,
  AlertTriangle,
} from 'lucide-react';
import type { VlsiGlossaryTopic } from '../../data/vlsiGlossary/index.ts';

interface VlsiGlossaryToolsProps {
  topic: VlsiGlossaryTopic;
  bookmarkedTerms: string[];
  onToggleBookmarkTerm: (termKey: string) => void;
}

/* ============================================================================
 * 1. INTERACTIVE GLOSSARY & FLASHCARD RECALL EXPLORER
 * ========================================================================== */
const GlossaryExplorerTool: React.FC<VlsiGlossaryToolsProps> = ({
  topic,
  bookmarkedTerms,
  onToggleBookmarkTerm,
}) => {
  const [filter, setFilter] = useState('');
  const [recallMode, setRecallMode] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [copiedTerm, setCopiedTerm] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return topic.glossaryEntries;
    return topic.glossaryEntries.filter(
      (e) =>
        e.term.toLowerCase().includes(q) ||
        e.fullName.toLowerCase().includes(q) ||
        e.definition.toLowerCase().includes(q) ||
        e.context.toLowerCase().includes(q)
    );
  }, [filter, topic.glossaryEntries]);

  const handleCopy = async (term: string, definition: string) => {
    try {
      await navigator.clipboard.writeText(`${term}: ${definition}`);
      setCopiedTerm(term);
      window.setTimeout(() => setCopiedTerm((c) => (c === term ? null : c)), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter terms in this chapter..."
            className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-violet-500/60 focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setRecallMode((prev) => !prev);
            setRevealed({});
          }}
          className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
            recallMode
              ? 'border-violet-500/60 bg-violet-500/15 text-violet-200'
              : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-600 hover:text-white'
          }`}
        >
          {recallMode ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          <span>{recallMode ? 'Exit Flashcard Mode' : 'Flashcard Recall Mode'}</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4 text-xs text-slate-400">
          No entries matched &ldquo;{filter}&rdquo;.
        </p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((entry) => {
            const key = `${topic.id}::${entry.term}`;
            const isBookmarked = bookmarkedTerms.includes(key);
            const isHidden = recallMode && !revealed[entry.term];

            return (
              <div
                key={entry.term}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0B0F17] p-3.5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-mono text-sm font-bold text-violet-300">
                        {entry.term}
                      </div>
                      <div className="text-[11px] font-medium text-slate-400">{entry.fullName}</div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void handleCopy(entry.term, entry.definition)}
                        aria-label={`Copy definition for ${entry.term}`}
                        className="cursor-pointer rounded-md border border-slate-800 p-1.5 text-slate-400 transition-colors hover:border-slate-600 hover:text-white"
                      >
                        {copiedTerm === entry.term ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleBookmarkTerm(key)}
                        aria-label={`Bookmark ${entry.term}`}
                        className={`cursor-pointer rounded-md border p-1.5 transition-colors ${
                          isBookmarked
                            ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                            : 'border-slate-800 text-slate-400 hover:border-slate-600 hover:text-white'
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {isHidden ? (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealed((prev) => ({ ...prev, [entry.term]: true }))
                      }
                      className="mt-3 w-full cursor-pointer rounded-lg border border-dashed border-violet-500/40 bg-violet-500/5 py-4 text-xs font-medium text-violet-300 transition-colors hover:bg-violet-500/10"
                    >
                      Test yourself first — click to reveal definition
                    </button>
                  ) : (
                    <>
                      <p className="mt-2.5 text-xs leading-relaxed text-slate-200">
                        {entry.definition}
                      </p>
                      <div className="mt-2.5 border-t border-slate-800/80 pt-2 text-[11px] text-slate-400">
                        <span className="font-mono font-semibold text-sky-400">In Practice: </span>
                        {entry.context}
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 2. SI UNIT CONVERTER & ACRONYM / RC DELAY DECODER (Chapter 03)
 * ========================================================================== */
const AcronymUnitDecoderTool: React.FC = () => {
  const [resistanceKOhm, setResistanceKOhm] = useState(1.5);
  const [capacitanceFf, setCapacitanceFf] = useState(12);
  const [clockGhz, setClockGhz] = useState(2.5);
  const [voltageV, setVoltageV] = useState(0.8);

  const tauPs = resistanceKOhm * capacitanceFf; // 1 kOhm * 1 fF = 1 ps
  const delay50Ps = 0.693 * tauPs;
  const periodPs = 1000 / clockGhz;
  const capPf = capacitanceFf / 1000;
  const switchingEnergyFj = capacitanceFf * voltageV * voltageV; // C*V^2 in fJ (fF * V^2)
  const dynPowerExactUw = 0.2 * switchingEnergyFj * clockGhz; // 1 fJ * 1 GHz = 1 uW

  const quickDecode = [
    { sym: 'WNS', meaning: 'Worst Negative Slack (single worst timing path, ps/ns)' },
    { sym: 'TNS', meaning: 'Total Negative Slack (sum of all failing endpoints)' },
    { sym: 'PVT', meaning: 'Process, Voltage, Temperature sign-off corner' },
    { sym: 'CRPR', meaning: 'Clock Reconvergence Pessimism Removal' },
    { sym: 'Vth', meaning: 'MOSFET Threshold Voltage (ULVT / LVT / SVT / HVT)' },
    { sym: 'τ = R·C', meaning: 'RC Time Constant (1 kΩ × 1 fF = 1 ps)' },
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold text-violet-300">
          <Sliders className="h-3.5 w-3.5" />
          <span>Live VLSI SI Unit &amp; RC/Power Dimensional Calculator</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Wire Resistance (R)</span>
              <span className="font-mono font-semibold tabular-nums text-violet-300">
                {resistanceKOhm.toFixed(1)} kΩ
              </span>
            </div>
            <input
              type="range"
              min="0.2"
              max="10"
              step="0.2"
              value={resistanceKOhm}
              onChange={(e) => setResistanceKOhm(Number(e.target.value))}
              className="w-full accent-violet-500"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Load Capacitance (C)</span>
              <span className="font-mono font-semibold tabular-nums text-sky-300">
                {capacitanceFf} fF ({capPf.toFixed(3)} pF)
              </span>
            </div>
            <input
              type="range"
              min="2"
              max="100"
              step="2"
              value={capacitanceFf}
              onChange={(e) => setCapacitanceFf(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Clock Frequency (f)</span>
              <span className="font-mono font-semibold tabular-nums text-emerald-300">
                {clockGhz.toFixed(2)} GHz
              </span>
            </div>
            <input
              type="range"
              min="0.25"
              max="5.0"
              step="0.25"
              value={clockGhz}
              onChange={(e) => setClockGhz(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Supply Voltage (VDD)</span>
              <span className="font-mono font-semibold tabular-nums text-amber-300">
                {voltageV.toFixed(2)} V
              </span>
            </div>
            <input
              type="range"
              min="0.55"
              max="1.20"
              step="0.05"
              value={voltageV}
              onChange={(e) => setVoltageV(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2.5 border-t border-slate-800 pt-3 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
            <div className="font-mono text-[10px] text-slate-500">RC Tau (τ)</div>
            <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-white">
              {tauPs.toFixed(1)} ps
            </div>
            <div className="font-mono text-[10px] text-slate-400">
              50% ≈ {delay50Ps.toFixed(1)} ps
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
            <div className="font-mono text-[10px] text-slate-500">Clock Period</div>
            <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-white">
              {periodPs.toFixed(0)} ps
            </div>
            <div className="font-mono text-[10px] text-slate-400">
              {(periodPs / 1000).toFixed(3)} ns
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
            <div className="font-mono text-[10px] text-slate-500">Energy (C·V²)</div>
            <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-white">
              {switchingEnergyFj.toFixed(2)} fJ
            </div>
            <div className="font-mono text-[10px] text-slate-400">per full cycle</div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
            <div className="font-mono text-[10px] text-slate-500">Dyn Power (α=0.2)</div>
            <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-emerald-300">
              {dynPowerExactUw.toFixed(2)} µW
            </div>
            <div className="font-mono text-[10px] text-slate-400">single node</div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
        <div className="font-mono text-xs font-semibold text-sky-300">
          Instant High-Frequency Acronym Strip
        </div>
        <div className="mt-3 space-y-2">
          {quickDecode.map((item) => (
            <div
              key={item.sym}
              className="flex items-start justify-between gap-3 border-b border-slate-800/80 pb-2 text-xs last:border-b-0 last:pb-0"
            >
              <span className="shrink-0 font-mono font-bold text-violet-300">{item.sym}</span>
              <span className="text-right text-slate-300">{item.meaning}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. INTERACTIVE SILICON DATASHEET & CORNER MARGIN INSPECTOR (Chapter 04)
 * ========================================================================== */
const DatasheetInspectorTool: React.FC = () => {
  const [vdd, setVdd] = useState(1.8);
  const [ambientC, setAmbientC] = useState(45);
  const [powerW, setPowerW] = useState(2.2);
  const [thetaJA, setThetaJA] = useState(22);

  const tj = ambientC + powerW * thetaJA;
  const vohMin = Math.max(0, vdd - 0.3);
  const vihMin = vdd * 0.65;
  const nmHigh = vohMin - vihMin;

  const vddOk = vdd >= 1.62 && vdd <= 1.98;
  const vddAbsExceed = vdd > 2.1;
  const tjOk = tj <= 105;
  const tjAbsExceed = tj > 125;

  return (
    <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
      <div className="space-y-3.5 rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold text-violet-300">
          <Gauge className="h-3.5 w-3.5" />
          <span>Interactive 1.8V I/O &amp; Thermal Datasheet Checker</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Supply VDD (Rec: 1.62–1.98 V)</span>
              <span className="font-mono font-semibold tabular-nums text-white">
                {vdd.toFixed(2)} V
              </span>
            </div>
            <input
              type="range"
              min="1.45"
              max="2.25"
              step="0.01"
              value={vdd}
              onChange={(e) => setVdd(Number(e.target.value))}
              className="w-full accent-violet-500"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Ambient Temp Ta</span>
              <span className="font-mono font-semibold tabular-nums text-white">
                {ambientC} °C
              </span>
            </div>
            <input
              type="range"
              min="-20"
              max="85"
              step="5"
              value={ambientC}
              onChange={(e) => setAmbientC(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Active Power Pd</span>
              <span className="font-mono font-semibold tabular-nums text-white">
                {powerW.toFixed(1)} W
              </span>
            </div>
            <input
              type="range"
              min="0.4"
              max="5.0"
              step="0.2"
              value={powerW}
              onChange={(e) => setPowerW(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Package ΘJA</span>
              <span className="font-mono font-semibold tabular-nums text-white">
                {thetaJA} °C/W
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="45"
              step="1"
              value={thetaJA}
              onChange={(e) => setThetaJA(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </label>
        </div>
      </div>

      <div className="space-y-2.5 rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
        <div className="font-mono text-xs font-semibold text-sky-300">
          Live Datasheet Compliance Verdict
        </div>

        <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0E1420] px-3 py-2 text-xs">
          <div>
            <div className="font-medium text-white">VDD Operating Envelope</div>
            <div className="font-mono text-[11px] text-slate-400">
              Rec 1.62–1.98V · Abs Max 2.10V
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1 font-mono text-xs font-bold ${
              vddAbsExceed
                ? 'text-rose-400'
                : vddOk
                  ? 'text-emerald-400'
                  : 'text-amber-300'
            }`}
          >
            {vddOk ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" />
            )}
            {vddAbsExceed ? 'DAMAGE RISK' : vddOk ? 'IN SPEC' : 'OUT OF REC'}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0E1420] px-3 py-2 text-xs">
          <div>
            <div className="font-medium text-white">Junction Temp (Tj = Ta + Pd·ΘJA)</div>
            <div className="font-mono text-[11px] tabular-nums text-slate-400">
              Tj = {tj.toFixed(1)} °C (Rec ≤105°C · Abs ≤125°C)
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1 font-mono text-xs font-bold ${
              tjAbsExceed
                ? 'text-rose-400'
                : tjOk
                  ? 'text-emerald-400'
                  : 'text-amber-300'
            }`}
          >
            {tjOk ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" />
            )}
            {tjAbsExceed ? 'THERMAL LIMIT' : tjOk ? 'SAFE' : 'DERATE'}
          </span>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0E1420] px-3 py-2 text-xs">
          <div>
            <div className="font-medium text-white">DC Noise Margin High (VOH − VIH)</div>
            <div className="font-mono text-[11px] tabular-nums text-slate-400">
              VOH(min) {vohMin.toFixed(2)}V − VIH(min) {vihMin.toFixed(2)}V
            </div>
          </div>
          <span className="font-mono text-xs font-bold tabular-nums text-violet-300">
            {(nmHigh * 1000).toFixed(0)} mV
          </span>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. INTERACTIVE STANDARDS, PROTOCOLS & FILE FORMAT MATRIX (Chapters 18 & 19)
 * ========================================================================== */
interface StandardMatrixItem {
  code: string;
  name: string;
  category: 'HDL & Power' | 'On-Chip / I/O Bus' | 'Timing & Parasitics' | 'Physical & Mask';
  owner: string;
  flowHandoff: string;
  purpose: string;
}

const STANDARDS_MATRIX_DATA: StandardMatrixItem[] = [
  {
    code: 'IEEE 1800',
    name: 'SystemVerilog (.sv)',
    category: 'HDL & Power',
    owner: 'IEEE / Accellera',
    flowHandoff: 'RTL Design -> Sim, Formal, Synthesis',
    purpose: 'Unified design, SVA assertions, and constrained-random verification language.',
  },
  {
    code: 'IEEE 1801',
    name: 'Unified Power Format (.upf)',
    category: 'HDL & Power',
    owner: 'IEEE',
    flowHandoff: 'Power Arch -> PA-Sim, Synth, PnR, CLP',
    purpose: 'Declares power domains, switches, isolation, level shifters, and retention flops.',
  },
  {
    code: 'AMBA AXI4 / CHI',
    name: 'SoC On-Chip Interconnect',
    category: 'On-Chip / I/O Bus',
    owner: 'Arm',
    flowHandoff: 'IP Blocks <-> NoC Fabric & Memory Ctrl',
    purpose: 'High-throughput 5-channel burst and cache-coherent mesh interconnect standards.',
  },
  {
    code: 'UCIe / PCIe 6.0',
    name: 'Chiplet & Host Serial Links',
    category: 'On-Chip / I/O Bus',
    owner: 'UCIe / PCI-SIG',
    flowHandoff: 'Die-to-Die Interposer / Board SerDes',
    purpose: 'Ultra-high-bandwidth multi-die packaging and coherent host/CXL I/O protocols.',
  },
  {
    code: 'Liberty (.lib)',
    name: 'Cell Timing & Power Library',
    category: 'Timing & Parasitics',
    owner: 'Synopsys Open Source',
    flowHandoff: 'Foundry Char -> Synthesis, PnR, STA',
    purpose: 'Characterized NLDM/CCS delay, slew, capacitance, and power lookup tables per PVT corner.',
  },
  {
    code: 'SDC / SPEF / SDF',
    name: 'Constraints, RC & Delays',
    category: 'Timing & Parasitics',
    owner: 'Synopsys / IEEE 1481 / 1497',
    flowHandoff: 'PEX -> Sign-Off STA -> Gate-Level Sim',
    purpose: 'Clocks/exceptions (.sdc), extracted RC parasitics (.spef), and annotated delays (.sdf).',
  },
  {
    code: 'LEF / DEF',
    name: 'Abstract Library & Design',
    category: 'Physical & Mask',
    owner: 'Cadence / Si2',
    flowHandoff: 'Floorplan <-> Synthesis <-> Place & Route',
    purpose: 'Abstract cell/metal rules (.lef) and placed/routed physical netlist coordinates (.def).',
  },
  {
    code: 'GDSII / OASIS',
    name: 'Final Tape-Out Mask Stream',
    category: 'Physical & Mask',
    owner: 'SEMI P39 (OASIS)',
    flowHandoff: 'Chip Finishing -> DRC/LVS -> Mask Shop',
    purpose: 'Full hierarchical polygon mask layout delivered to foundry for EUV/DUV reticles.',
  },
];

const StandardsFormatMatrixTool: React.FC = () => {
  const [selectedCat, setSelectedCat] = useState<'All' | StandardMatrixItem['category']>('All');

  const categories: Array<'All' | StandardMatrixItem['category']> = [
    'All',
    'HDL & Power',
    'On-Chip / I/O Bus',
    'Timing & Parasitics',
    'Physical & Mask',
  ];

  const rows =
    selectedCat === 'All'
      ? STANDARDS_MATRIX_DATA
      : STANDARDS_MATRIX_DATA.filter((item) => item.category === selectedCat);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCat(cat)}
            className={`cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedCat === cat
                ? 'border-violet-500/70 bg-violet-500/15 text-violet-200'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0B0F17]">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="border-b border-slate-800 bg-[#0E1420] font-mono text-[11px] uppercase text-slate-400">
            <tr>
              <th className="px-3.5 py-2.5">Standard / Format</th>
              <th className="px-3.5 py-2.5">Body</th>
              <th className="px-3.5 py-2.5">EDA Handoff Flow</th>
              <th className="px-3.5 py-2.5">Engineering Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {rows.map((row) => (
              <tr key={row.code} className="hover:bg-[#111928]/60">
                <td className="px-3.5 py-3 align-top">
                  <div className="font-mono font-bold text-violet-300">{row.code}</div>
                  <div className="text-[11px] text-slate-400">{row.name}</div>
                </td>
                <td className="px-3.5 py-3 align-top font-mono text-[11px] text-slate-300">
                  {row.owner}
                </td>
                <td className="px-3.5 py-3 align-top font-mono text-[11px] text-sky-300">
                  {row.flowHandoff}
                </td>
                <td className="px-3.5 py-3 align-top text-slate-300">{row.purpose}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. CURATED TECHNICAL RESOURCE & PAPER LIBRARY (Chapter 20)
 * ========================================================================== */
interface CuratedResource {
  id: string;
  title: string;
  authorOrOrg: string;
  type: 'Textbook' | 'IEEE / Conference' | 'Open-Source Silicon' | 'Official Spec';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  summary: string;
}

const CURATED_RESOURCES: CuratedResource[] = [
  {
    id: 'res-weste-harris',
    title: 'CMOS VLSI Design: A Circuits and Systems Perspective',
    authorOrOrg: 'Neil Weste & David Harris',
    type: 'Textbook',
    level: 'Beginner',
    summary: 'Definitive bridge from MOSFET physics and CMOS gates to logical effort, SRAM, clocking, and RTL-to-layout.',
  },
  {
    id: 'res-razavi-analog',
    title: 'Design of Analog CMOS Integrated Circuits',
    authorOrOrg: 'Behzad Razavi',
    type: 'Textbook',
    level: 'Intermediate',
    summary: 'Gold-standard intuitive guide to small-signal models, differential pairs, op-amps, stability, noise, and bandgaps.',
  },
  {
    id: 'res-bhasker-sta',
    title: 'Static Timing Analysis for Nanometer Designs',
    authorOrOrg: 'J. Bhasker & Rakesh Chadha',
    type: 'Textbook',
    level: 'Intermediate',
    summary: 'Practical hands-on reference for SDC constraints, setup/hold slack, OCV/CRPR, crosstalk, and timing sign-off.',
  },
  {
    id: 'res-ieee-1800',
    title: 'IEEE 1800 SystemVerilog & IEEE 1800.2 UVM LRMs',
    authorOrOrg: 'IEEE Standards Association',
    type: 'Official Spec',
    level: 'Intermediate',
    summary: 'Free downloadable official specifications resolving every syntax, scheduling, SVA, and UVM question.',
  },
  {
    id: 'res-sunburst-cdc',
    title: 'Clock Domain Crossing (CDC) & Async FIFO Design Papers',
    authorOrOrg: 'Clifford Cummings (Sunburst Design)',
    type: 'IEEE / Conference',
    level: 'Intermediate',
    summary: 'Industry-standard SNUG papers detailing Gray-code async FIFOs, reset synchronizers, and metastability MTBF.',
  },
  {
    id: 'res-isscc-jssc',
    title: 'ISSCC Digest & IEEE Journal of Solid-State Circuits (JSSC)',
    authorOrOrg: 'IEEE Solid-State Circuits Society',
    type: 'IEEE / Conference',
    level: 'Advanced',
    summary: 'Cutting-edge silicon announcements covering 2nm CPUs, HBM3E/4, UCIe chiplets, PLLs, and AI accelerators.',
  },
  {
    id: 'res-openlane-sky130',
    title: 'OpenLane + OpenROAD + SkyWater SKY130 Open PDK',
    authorOrOrg: 'OpenROAD / Efabless / Google',
    type: 'Open-Source Silicon',
    level: 'Beginner',
    summary: 'Complete free RTL-to-GDSII flow (Yosys, OpenSTA, OpenROAD, Magic/KLayout) for real chip layout practice.',
  },
  {
    id: 'res-verilator-cocotb',
    title: 'Verilator + cocotb + RISC-V Unprivileged ISA',
    authorOrOrg: 'Veripool / FOSSi / RISC-V Intl',
    type: 'Open-Source Silicon',
    level: 'Beginner',
    summary: 'High-speed open-source RTL simulation and Python coroutine verification paired with modern RISC-V specs.',
  },
];

const ResourceLibraryTool: React.FC<{
  bookmarkedTerms: string[];
  onToggleBookmarkTerm: (termKey: string) => void;
}> = ({ bookmarkedTerms, onToggleBookmarkTerm }) => {
  const [typeFilter, setTypeFilter] = useState<'All' | CuratedResource['type']>('All');
  const [levelFilter, setLevelFilter] = useState<'All' | CuratedResource['level']>('All');

  const items = CURATED_RESOURCES.filter(
    (r) =>
      (typeFilter === 'All' || r.type === typeFilter) &&
      (levelFilter === 'All' || r.level === levelFilter)
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', 'Textbook', 'Official Spec', 'IEEE / Conference', 'Open-Source Silicon'] as const).map(
            (t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`cursor-pointer whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  typeFilter === t
                    ? 'border-violet-500/70 bg-violet-500/15 text-violet-200'
                    : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
                }`}
              >
                {t}
              </button>
            )
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`cursor-pointer whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                levelFilter === lvl
                  ? 'border-sky-500/70 bg-sky-500/15 text-sky-200'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {items.map((res) => {
          const key = `resource::${res.title}`;
          const saved = bookmarkedTerms.includes(key);
          return (
            <div
              key={res.id}
              className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0B0F17] p-3.5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] text-slate-400">
                      <span className="text-violet-300">{res.type}</span>
                      <span className="mx-1.5 text-slate-600">·</span>
                      <span>{res.level}</span>
                    </div>
                    <h4 className="mt-1 text-sm font-bold text-white">{res.title}</h4>
                    <div className="text-[11px] text-sky-300">{res.authorOrOrg}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleBookmarkTerm(key)}
                    aria-label={`Save ${res.title}`}
                    className={`shrink-0 cursor-pointer rounded-md border p-1.5 transition-colors ${
                      saved
                        ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                        : 'border-slate-800 text-slate-400 hover:border-slate-600 hover:text-white'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{res.summary}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * MAIN TOOL DISPATCHER
 * ========================================================================== */
export const VlsiGlossaryTools: React.FC<VlsiGlossaryToolsProps> = (props) => {
  const { topic, bookmarkedTerms, onToggleBookmarkTerm } = props;

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-violet-400">
            {topic.toolKind === 'standards-matrix' ? (
              <FileCode2 className="h-3.5 w-3.5" />
            ) : (
              <BookOpen className="h-3.5 w-3.5" />
            )}
            <span>Interactive Reference Workbench</span>
          </div>
          <h2 className="mt-0.5 text-base font-bold text-white">{topic.toolTitle}</h2>
          <p className="mt-0.5 text-xs text-slate-400">{topic.toolDescription}</p>
        </div>
      </div>

      {topic.toolKind === 'acronym-decoder' ? (
        <div className="space-y-5">
          <AcronymUnitDecoderTool />
          <div className="border-t border-slate-800 pt-4">
            <GlossaryExplorerTool
              topic={topic}
              bookmarkedTerms={bookmarkedTerms}
              onToggleBookmarkTerm={onToggleBookmarkTerm}
            />
          </div>
        </div>
      ) : topic.toolKind === 'datasheet-inspector' ? (
        <div className="space-y-5">
          <DatasheetInspectorTool />
          <div className="border-t border-slate-800 pt-4">
            <GlossaryExplorerTool
              topic={topic}
              bookmarkedTerms={bookmarkedTerms}
              onToggleBookmarkTerm={onToggleBookmarkTerm}
            />
          </div>
        </div>
      ) : topic.toolKind === 'standards-matrix' ? (
        <div className="space-y-5">
          <StandardsFormatMatrixTool />
          <div className="border-t border-slate-800 pt-4">
            <GlossaryExplorerTool
              topic={topic}
              bookmarkedTerms={bookmarkedTerms}
              onToggleBookmarkTerm={onToggleBookmarkTerm}
            />
          </div>
        </div>
      ) : topic.toolKind === 'resource-curator' ? (
        <div className="space-y-5">
          <ResourceLibraryTool
            bookmarkedTerms={bookmarkedTerms}
            onToggleBookmarkTerm={onToggleBookmarkTerm}
          />
          <div className="border-t border-slate-800 pt-4">
            <GlossaryExplorerTool
              topic={topic}
              bookmarkedTerms={bookmarkedTerms}
              onToggleBookmarkTerm={onToggleBookmarkTerm}
            />
          </div>
        </div>
      ) : (
        <GlossaryExplorerTool
          topic={topic}
          bookmarkedTerms={bookmarkedTerms}
          onToggleBookmarkTerm={onToggleBookmarkTerm}
        />
      )}
    </section>
  );
};
