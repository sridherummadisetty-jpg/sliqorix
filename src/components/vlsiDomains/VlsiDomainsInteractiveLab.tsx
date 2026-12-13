import React, { useState } from 'react';
import { Sliders } from 'lucide-react';
import type { VlsiDomainTopic } from '../../data/vlsiDomains/types.ts';

interface VlsiDomainsInteractiveLabProps {
  topic: VlsiDomainTopic;
}

/* -------------------------------------------------------------------------- */
/* 1. Section 1 Lab: Interactive SoC Engineering Team & Handoff Explorer      */
/* -------------------------------------------------------------------------- */
const TEAM_NODES = [
  {
    id: 'arch',
    name: 'Architecture & Microarch',
    pillar: 'Front-End',
    headcountPct: '10%',
    inputs: 'Product PRD, Workload Traces',
    outputs: 'MAS Spec, C++ Golden Model, Power Budget',
    metric: 'Performance/Watt (IPC, TOPS/W)',
  },
  {
    id: 'rtl',
    name: 'Digital & RTL Design',
    pillar: 'Front-End',
    headcountPct: '15%',
    inputs: 'MAS Spec, Interface Protocols',
    outputs: 'Lint-Clean SystemVerilog RTL, SDC, UPF',
    metric: '0 Lint Errors, Pre-Layout Timing Feasibility',
  },
  {
    id: 'dv',
    name: 'Verification & Formal',
    pillar: 'Front-End',
    headcountPct: '30%',
    inputs: 'RTL, Verification Plan, Golden Model',
    outputs: '100% Coverage Sign-Off, Formal Proofs, CDC/RDC Clean',
    metric: 'Zero Open Critical Bugs',
  },
  {
    id: 'synth-dft',
    name: 'Synthesis & DFT',
    pillar: 'Back-End',
    headcountPct: '12%',
    inputs: 'Verified RTL, .lib, SDC, UPF',
    outputs: 'Scan-Inserted Gate Netlist, LEC Clean, ATPG Vectors',
    metric: '>99% Stuck-At Coverage & LEC Pass',
  },
  {
    id: 'pd-sta',
    name: 'Physical Design, STA & PV',
    pillar: 'Back-End',
    headcountPct: '18%',
    inputs: 'Gate Netlist, LEF/Tech Files, Floorplan',
    outputs: 'DRC/LVS/STA/IR-Drop Clean GDSII / OASIS',
    metric: 'WNS ≥ 0 ps, 0 DRC, LVS Clean',
  },
  {
    id: 'ams-mem',
    name: 'Analog & Memory IC',
    pillar: 'Specialized Silicon',
    headcountPct: '8%',
    inputs: 'PDK Spice Models, SoC Interface Targets',
    outputs: 'Custom PLL/SerDes/SRAM GDSII, .lib, Verilog-AMS',
    metric: 'Jitter, SNR, 6-Sigma SRAM Yield',
  },
  {
    id: 'fpga-post',
    name: 'FPGA Proto & Post-Silicon',
    pillar: 'Specialized Silicon',
    headcountPct: '7%',
    inputs: 'RTL Bitstreams / First Packaged Silicon',
    outputs: 'Validated OS Boot, Shmoo Plots, Production Binning',
    metric: 'PRQ Qualification & Mass-Volume Yield',
  },
];

const TeamHandoffMapLab: React.FC = () => {
  const [selectedId, setSelectedId] = useState('dv');
  const active = TEAM_NODES.find((t) => t.id === selectedId) ?? TEAM_NODES[0];

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {TEAM_NODES.map((team) => {
          const isSelected = team.id === selectedId;
          return (
            <button
              key={team.id}
              type="button"
              onClick={() => setSelectedId(team.id)}
              className={`cursor-pointer rounded-lg border p-3 text-left transition-colors ${
                isSelected
                  ? 'border-sky-500 bg-sky-500/15 text-white'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-sky-400">{team.pillar}</span>
                <span className="text-slate-400">~{team.headcountPct}</span>
              </div>
              <div className="mt-1 text-xs font-semibold">{team.name}</div>
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4 sm:grid-cols-3">
        <div>
          <div className="font-mono text-[10px] uppercase text-sky-400">Receives (Inputs)</div>
          <div className="mt-1 text-xs text-slate-200">{active.inputs}</div>
        </div>
        <div>
          <div className="font-mono text-[10px] uppercase text-emerald-400">Delivers (Handoff)</div>
          <div className="mt-1 text-xs text-slate-200">{active.outputs}</div>
        </div>
        <div>
          <div className="font-mono text-[10px] uppercase text-amber-400">Primary Sign-Off Metric</div>
          <div className="mt-1 text-xs font-semibold text-white">{active.metric}</div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Section 2 Lab: Front-End Engineer Workbench (RTL / DV-Formal / CDC-UPF) */
/* -------------------------------------------------------------------------- */
const FrontendWorkbenchLab: React.FC<{ topicNumber: number }> = ({ topicNumber }) => {
  const defaultTab =
    topicNumber >= 10 ? 'cdc-upf' : topicNumber >= 8 ? 'dv-formal' : 'rtl-arch';
  const [tab, setTab] = useState<'rtl-arch' | 'dv-formal' | 'cdc-upf'>(defaultTab);
  const [pipelineDepth, setPipelineDepth] = useState(4);
  const [strategy, setStrategy] = useState<'directed' | 'uvm' | 'uvm-formal'>('uvm-formal');
  const [syncType, setSyncType] = useState<'none' | '2ff-bus' | 'async-fifo'>('async-fifo');
  const [isoOn, setIsoOn] = useState(true);

  const fmaxGhz = Number((0.75 * pipelineDepth * 0.85).toFixed(2));
  const areaOverhead = 100 + (pipelineDepth - 1) * 11;

  const bugMetrics = {
    directed: { caught: 64, formalProof: 'None', risk: 'HIGH ESCAPE RISK' },
    uvm: { caught: 95, formalProof: 'Partial SVA', risk: 'LOW (Corner-case risk)' },
    'uvm-formal': { caught: 99.8, formalProof: 'Exhaustive Control Proof', risk: 'TAPE-OUT READY' },
  }[strategy];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'rtl-arch' as const, label: 'RTL & Pipeline Trade-Off' },
          { id: 'dv-formal' as const, label: 'UVM & Formal Bug Catcher' },
          { id: 'cdc-upf' as const, label: 'CDC & Low-Power Guard' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === t.id
                ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'rtl-arch' && (
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>Datapath Pipeline Depth</span>
              <span className="font-mono text-amber-300">{pipelineDepth} stages</span>
            </div>
            <input
              type="range"
              min={1}
              max={8}
              value={pipelineDepth}
              onChange={(e) => setPipelineDepth(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </label>
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="font-mono text-[10px] text-slate-400">EST. FMAX</div>
              <div className="font-mono text-base font-bold text-emerald-400">{fmaxGhz} GHz</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="font-mono text-[10px] text-slate-400">LATENCY</div>
              <div className="font-mono text-base font-bold text-amber-300">{pipelineDepth} cycles</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="font-mono text-[10px] text-slate-400">REGISTER AREA</div>
              <div className="font-mono text-base font-bold text-sky-300">{areaOverhead}%</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'dv-formal' && (
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              { id: 'directed' as const, label: 'Manual Directed Tests Only' },
              { id: 'uvm' as const, label: 'UVM Constrained-Random' },
              { id: 'uvm-formal' as const, label: 'UVM + Formal FPV Proof' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStrategy(s.id)}
                className={`cursor-pointer rounded-lg border p-2.5 text-left text-xs ${
                  strategy === s.id
                    ? 'border-amber-500 bg-amber-500/15 text-amber-200'
                    : 'border-slate-800 bg-[#0E1420] text-slate-400'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="font-mono text-[10px] text-slate-400">BUGS CAUGHT</div>
              <div className="font-mono text-base font-bold text-emerald-400">{bugMetrics.caught}%</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="font-mono text-[10px] text-slate-400">FORMAL PROOF</div>
              <div className="font-mono text-xs font-bold text-sky-300">{bugMetrics.formalProof}</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="font-mono text-[10px] text-slate-400">SILICON RISK</div>
              <div
                className={`font-mono text-xs font-bold ${
                  strategy === 'uvm-formal' ? 'text-emerald-400' : strategy === 'uvm' ? 'text-amber-300' : 'text-rose-400'
                }`}
              >
                {bugMetrics.risk}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'cdc-upf' && (
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="text-xs text-slate-300">Transfer a 32-bit data bus across asynchronous clocks + power-gated boundary:</div>
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              { id: 'none' as const, label: 'Direct Wire (No Sync)' },
              { id: '2ff-bus' as const, label: '32 Separate 2-FF Syncs' },
              { id: 'async-fifo' as const, label: 'Gray-Coded Async FIFO' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSyncType(opt.id)}
                className={`cursor-pointer rounded-lg border p-2 text-xs ${
                  syncType === opt.id
                    ? 'border-amber-500 bg-amber-500/15 text-amber-200'
                    : 'border-slate-800 bg-[#0E1420] text-slate-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setIsoOn((v) => !v)}
            className={`w-full cursor-pointer rounded-lg border px-3 py-2 text-left font-mono text-xs ${
              isoOn
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
            }`}
          >
            UPF Power-Domain Isolation Cells: {isoOn ? 'ENABLED (Clamped Safe)' : 'DISABLED (Floating X Hazard!)'}
          </button>
          <div
            className={`rounded-lg border p-2.5 font-mono text-xs ${
              syncType === 'async-fifo' && isoOn
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
            }`}
          >
            {syncType === 'async-fifo' && isoOn
              ? 'PASS: Multi-bit bus coherency guaranteed via Gray-coded Async FIFO + UPF Isolation clean.'
              : syncType === '2ff-bus'
              ? 'CDC FAIL: Individual 2-FF synchronizers scramble multi-bit bus values across cycles!'
              : syncType === 'none'
              ? 'CDC CRITICAL: Unsynchronized crossing causes immediate metastability!'
              : 'UPF FAIL: Missing isolation clamps let floating voltages corrupt Always-On receivers!'}
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Section 3 Lab: Back-End Implementation & Closure Dashboard              */
/* -------------------------------------------------------------------------- */
const BackendClosureLab: React.FC = () => {
  const [lvtPct, setLvtPct] = useState(30);
  const [utilPct, setUtilPct] = useState(70);
  const [scanCompression, setScanCompression] = useState(50);
  const [holdFixed, setHoldFixed] = useState(true);

  const setupSlackPs = Math.round((lvtPct - 25) * 4 - (utilPct - 68) * 6);
  const leakageMw = Math.round(18 + lvtPct * 1.45);
  const drcCount = utilPct > 78 ? (utilPct - 78) * 12 : 0;
  const testTimeMs = Math.round(4200 / scanCompression);
  const tapeOutReady = setupSlackPs >= 0 && holdFixed && drcCount === 0;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
        <label className="block">
          <div className="mb-1 flex justify-between text-xs text-slate-300">
            <span>Fast Low-Vt (LVT) Cell Ratio</span>
            <span className="font-mono text-violet-300">{lvtPct}% LVT</span>
          </div>
          <input
            type="range"
            min={5}
            max={80}
            step={5}
            value={lvtPct}
            onChange={(e) => setLvtPct(Number(e.target.value))}
            className="w-full accent-violet-400"
          />
        </label>

        <label className="block">
          <div className="mb-1 flex justify-between text-xs text-slate-300">
            <span>Physical Placement Utilization</span>
            <span className="font-mono text-violet-300">{utilPct}%</span>
          </div>
          <input
            type="range"
            min={55}
            max={86}
            value={utilPct}
            onChange={(e) => setUtilPct(Number(e.target.value))}
            className="w-full accent-violet-400"
          />
        </label>

        <label className="block">
          <div className="mb-1 flex justify-between text-xs text-slate-300">
            <span>DFT Scan Compression Ratio</span>
            <span className="font-mono text-violet-300">{scanCompression}×</span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            step={10}
            value={scanCompression}
            onChange={(e) => setScanCompression(Number(e.target.value))}
            className="w-full accent-violet-400"
          />
        </label>

        <button
          type="button"
          onClick={() => setHoldFixed((v) => !v)}
          className={`w-full cursor-pointer rounded-lg border px-3 py-2 text-left font-mono text-xs ${
            holdFixed
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
          }`}
        >
          STA Hold Buffer Closure: {holdFixed ? '0 HOLD VIOLATIONS (CLEAN)' : '14 HOLD VIOLATIONS (FATAL)'}
        </button>
      </div>

      <div className="space-y-2.5">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
            <div className="font-mono text-[10px] text-slate-400">SETUP SLACK (WNS)</div>
            <div className={`mt-1 font-mono text-lg font-bold ${setupSlackPs >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {setupSlackPs >= 0 ? `+${setupSlackPs} ps` : `${setupSlackPs} ps`}
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
            <div className="font-mono text-[10px] text-slate-400">LEAKAGE POWER</div>
            <div className="mt-1 font-mono text-lg font-bold text-amber-300">{leakageMw} mW</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
            <div className="font-mono text-[10px] text-slate-400">DRC VIOLATIONS</div>
            <div className={`mt-1 font-mono text-lg font-bold ${drcCount === 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {drcCount}
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
            <div className="font-mono text-[10px] text-slate-400">ATE SCAN TIME</div>
            <div className="mt-1 font-mono text-lg font-bold text-sky-300">{testTimeMs} ms</div>
          </div>
        </div>

        <div
          className={`rounded-lg border p-3 font-mono text-xs ${
            tapeOutReady
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
          }`}
        >
          {tapeOutReady
            ? 'SIGN-OFF APPROVED: Setup/Hold Clean · 0 DRC · LVS Clean · Ready for GDSII Tape-Out!'
            : 'SIGN-OFF BLOCKED: Increase LVT ratio, reduce placement utilization ≤ 78%, or fix Hold violations.'}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Section 4 Lab: Specialized Silicon Lab (AMS · Memory · FPGA · Post-Si)  */
/* -------------------------------------------------------------------------- */
const SpecializedSiliconLab: React.FC<{ topicNumber: number }> = ({ topicNumber }) => {
  const initialTab =
    topicNumber === 17
      ? 'ams'
      : topicNumber === 18
      ? 'memory'
      : topicNumber === 19
      ? 'fpga'
      : 'postsi';

  const [tab, setTab] = useState<'ams' | 'memory' | 'fpga' | 'postsi'>(initialTab);
  const [adcBits, setAdcBits] = useState(12);
  const [sramMb, setSramMb] = useState(32);
  const [socGatesM, setSocGatesM] = useState(45);
  const [measuredGhz, setMeasuredGhz] = useState(3.2);

  const idealSnrDb = (6.02 * adcBits + 1.76).toFixed(1);
  const sramTransistorsM = Math.round(sramMb * 8 * 6);
  const fpgasNeeded = Math.max(1, Math.ceil(socGatesM / 18));
  const binResult =
    measuredGhz >= 3.4
      ? { grade: 'BIN 1 · FLAGSHIP SKU', color: 'text-emerald-400' }
      : measuredGhz >= 2.8
      ? { grade: 'BIN 2 · MAINSTREAM SKU', color: 'text-sky-300' }
      : { grade: 'BIN 3 · VALUE / LOW-POWER SKU', color: 'text-amber-300' };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'ams' as const, label: 'Analog / ADC' },
          { id: 'memory' as const, label: '6T SRAM Memory' },
          { id: 'fpga' as const, label: 'FPGA Prototyping' },
          { id: 'postsi' as const, label: 'Post-Si Binning' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === t.id
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'ams' && (
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>ADC Resolution (Bits)</span>
              <span className="font-mono text-emerald-300">{adcBits}-bit SAR ADC</span>
            </div>
            <input
              type="range"
              min={6}
              max={16}
              value={adcBits}
              onChange={(e) => setAdcBits(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </label>
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="font-mono text-[10px] text-slate-400">IDEAL SNR</div>
              <div className="font-mono text-base font-bold text-emerald-400">{idealSnrDb} dB</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="font-mono text-[10px] text-slate-400">QUANTIZATION LEVELS</div>
              <div className="font-mono text-base font-bold text-sky-300">
                {Math.pow(2, adcBits).toLocaleString()}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="font-mono text-[10px] text-slate-400">LSB @ 1.0V</div>
              <div className="font-mono text-base font-bold text-amber-300">
                {((1000 / Math.pow(2, adcBits))).toFixed(3)} mV
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'memory' && (
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>On-Chip L3 Cache Capacity (6T SRAM)</span>
              <span className="font-mono text-emerald-300">{sramMb} MB</span>
            </div>
            <input
              type="range"
              min={4}
              max={128}
              step={4}
              value={sramMb}
              onChange={(e) => setSramMb(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </label>
          <div className="grid grid-cols-2 gap-2.5 text-center">
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
              <div className="font-mono text-[10px] text-slate-400">6T BITCELL TRANSISTORS</div>
              <div className="font-mono text-lg font-bold text-emerald-400">
                {(sramTransistorsM / 1000).toFixed(2)} Billion
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
              <div className="font-mono text-[10px] text-slate-400">REDUNDANCY REQUIREMENT</div>
              <div className="font-mono text-xs font-bold text-amber-300 mt-1">
                6-Sigma + MBIST BISR Spare Rows
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'fpga' && (
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>ASIC SoC Size to Prototype</span>
              <span className="font-mono text-emerald-300">{socGatesM}M ASIC Gates</span>
            </div>
            <input
              type="range"
              min={5}
              max={140}
              step={5}
              value={socGatesM}
              onChange={(e) => setSocGatesM(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </label>
          <div className="grid grid-cols-2 gap-2.5 text-center">
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
              <div className="font-mono text-[10px] text-slate-400">HIGH-DENSITY FPGAS NEEDED</div>
              <div className="font-mono text-lg font-bold text-sky-300">
                {fpgasNeeded} FPGA{fpgasNeeded === 1 ? '' : 's'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
              <div className="font-mono text-[10px] text-slate-400">EST. PROTOTYPE CLOCK</div>
              <div className="font-mono text-lg font-bold text-emerald-400">
                {Math.max(12, 65 - fpgasNeeded * 6)} MHz
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'postsi' && (
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>Measured ATE Max Passing Frequency (at Nominal VDD)</span>
              <span className="font-mono text-emerald-300">{measuredGhz.toFixed(1)} GHz</span>
            </div>
            <input
              type="range"
              min={2.2}
              max={4.0}
              step={0.1}
              value={measuredGhz}
              onChange={(e) => setMeasuredGhz(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </label>
          <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3 text-center">
            <div className="font-mono text-[10px] text-slate-400">PRODUCTION SPEED BIN ASSIGNMENT</div>
            <div className={`mt-1 font-mono text-base font-bold ${binResult.color}`}>
              {binResult.grade}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const VlsiDomainsInteractiveLab: React.FC<VlsiDomainsInteractiveLabProps> = ({ topic }) => {
  const renderLab = () => {
    switch (topic.labKind) {
      case 'team-handoff-map':
        return <TeamHandoffMapLab />;
      case 'frontend-workbench':
        return <FrontendWorkbenchLab topicNumber={topic.number} />;
      case 'backend-closure-lab':
        return <BackendClosureLab />;
      case 'specialized-silicon-lab':
        return <SpecializedSiliconLab topicNumber={topic.number} />;
      default:
        return <TeamHandoffMapLab />;
    }
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="mb-3 flex items-start gap-2.5">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400">
          <Sliders className="h-4 w-4" />
        </div>
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-sky-400">
            Interactive Domain Micro-Lab
          </span>
          <h3 className="text-base font-semibold text-white">{topic.labTitle}</h3>
          <p className="mt-0.5 text-xs text-slate-400">{topic.labPrompt}</p>
        </div>
      </div>

      {renderLab()}
    </section>
  );
};
