import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  Cpu,
  GraduationCap,
  Sliders,
} from 'lucide-react';
import type { VlsiCareerTopic } from '../../data/vlsiCareers/index.ts';

interface VlsiCareersInteractiveLabProps {
  topic: VlsiCareerTopic;
}

/* ========================================================================= */
/* LAB 1: SEMICONDUCTOR COMPANY & ECOSYSTEM COMPARATOR (Section 1)           */
/* ========================================================================= */
interface CompanyModel {
  id: string;
  name: string;
  businessModel: string;
  examples: string;
  topRoles: string;
  entryTip: string;
  fabOwnership: string;
  typicalWorkStyle: string;
}

const COMPANY_MODELS: CompanyModel[] = [
  {
    id: 'fabless',
    name: 'Fabless & System Product',
    businessModel: 'Designs custom SoCs, CPUs, GPUs, and AI chips; outsources wafer manufacturing to pure-play foundries.',
    examples: 'NVIDIA, Apple, AMD, Qualcomm, Broadcom, Google Silicon, AWS Annapurna',
    topRoles: 'Design Verification (UVM), RTL Design, Physical Design, STA, DFT, Architecture, Post-Silicon',
    entryTip: 'High hiring volume in DV, PD, and DFT—bring 2–3 quantified open-source silicon projects + clean whiteboard basics.',
    fabOwnership: 'No Fabs (100% R&D & Design Focus)',
    typicalWorkStyle: 'Fast 12–18 month tape-out cadences with intense cross-team collaboration.',
  },
  {
    id: 'foundry',
    name: 'Pure-Play Foundry',
    businessModel: 'Manufactures wafers at leading-edge and specialty nodes for external fabless clients without competing brands.',
    examples: 'TSMC, GlobalFoundries, UMC, Samsung Foundry, Intel Foundry Services',
    topRoles: 'Process Integration, Device Physics, DTCO, PDK/Standard-Cell/SRAM Enablement, Yield & Lithography',
    entryTip: 'Highlight CMOS device physics, SPICE modeling, statistical yield analysis, or physical layout/DRC skills.',
    fabOwnership: 'Owns $15B–$20B Mega-Fabs',
    typicalWorkStyle: 'Deep physics, nanometer process precision, and foundry-customer enablement.',
  },
  {
    id: 'idm',
    name: 'Integrated Device Manufacturer (IDM)',
    businessModel: 'Designs AND manufactures chips in its own factories—dominant in Analog, Power, Automotive, and Memory.',
    examples: 'Intel, Texas Instruments, Micron, Samsung, Infineon, Analog Devices, STMicroelectronics',
    topRoles: 'Analog IC Design, Memory (DRAM/HBM/NAND), Automotive SoC, Product/Test Engineering, Fab Process',
    entryTip: 'Strong structured rotational new-grad programs (especially TI, Micron, Infineon, Intel) great for early breadth.',
    fabOwnership: 'In-House Fabs + Selective External Foundry',
    typicalWorkStyle: 'Tight synergy between circuit designers, test engineers, and in-house wafer engineers.',
  },
  {
    id: 'eda',
    name: 'EDA Software & IP Vendor',
    businessModel: 'Builds the compilers, simulators, P&R/sign-off tools, and reusable silicon IP cores powering every chipmaker.',
    examples: 'Synopsys, Cadence, Siemens EDA, Arm, SiFive, Ansys, Rambus',
    topRoles: 'C++ Algorithm R&D, Application Engineer (AE), IP RTL/Verification Engineer, Silicon Architecture',
    entryTip: 'Great entry bridge: CS/EE coders excel in EDA R&D; strong communicators + flow debuggers thrive as EDA AEs.',
    fabOwnership: 'Software & Reusable IP Focus',
    typicalWorkStyle: 'Exposure to multiple tier-1 customer tape-outs and cutting-edge 2nm/3nm methodologies.',
  },
  {
    id: 'osat-ate',
    name: 'OSAT, Packaging & ATE Test',
    businessModel: 'Provides advanced 2.5D/3D chiplet packaging, substrate design, and high-speed automated wafer/package testing.',
    examples: 'ASE, Amkor, Advantest, Teradyne, Keysight, FormFactor',
    topRoles: 'Package/SI-PI Engineer, ATE Test Engineer, Thermal/Mechanical Modeling, Field Test Applications',
    entryTip: 'Rapidly expanding field driven by AI multi-die chiplet packaging (CoWoS/UCIe) and high-speed test demand.',
    fabOwnership: 'Assembly, Packaging & Test Factories',
    typicalWorkStyle: 'Hands-on hardware, signal/power integrity physics, and high-volume manufacturing test.',
  },
];

const EcosystemExplorerLab: React.FC = () => {
  const [selectedId, setSelectedId] = useState(COMPANY_MODELS[0].id);
  const model = COMPANY_MODELS.find((m) => m.id === selectedId) ?? COMPANY_MODELS[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {COMPANY_MODELS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setSelectedId(m.id)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedId === m.id
                ? 'border-amber-500 bg-amber-500/15 text-amber-200'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
            }`}
          >
            {m.name}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="font-mono text-[11px] uppercase text-amber-400">Business Model</div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{model.businessModel}</p>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-800 pt-3 text-xs">
            <div>
              <span className="font-mono text-[10px] uppercase text-slate-500">Fab Model</span>
              <div className="mt-0.5 font-medium text-white">{model.fabOwnership}</div>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase text-slate-500">Work Culture</span>
              <div className="mt-0.5 text-slate-300">{model.typicalWorkStyle}</div>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-4 text-xs">
          <div>
            <span className="font-mono text-[10px] uppercase text-sky-400">Representative Employers</span>
            <div className="mt-0.5 font-medium text-white">{model.examples}</div>
          </div>
          <div className="border-t border-slate-800 pt-2">
            <span className="font-mono text-[10px] uppercase text-emerald-400">Top Hiring Roles</span>
            <div className="mt-0.5 text-slate-300">{model.topRoles}</div>
          </div>
          <div className="border-t border-slate-800 pt-2">
            <span className="font-mono text-[10px] uppercase text-amber-400">How Freshers Break In</span>
            <div className="mt-0.5 text-slate-300">{model.entryTip}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================= */
/* LAB 2: FRONT-END ROLE & INTERVIEW READINESS SIMULATOR (Section 2)         */
/* ========================================================================= */
type FrontEndRoleKey = 'rtl' | 'dv' | 'formal' | 'arch' | 'lowpower';

const FRONTEND_ROLES: Record<
  FrontEndRoleKey,
  {
    label: string;
    skills: string[];
    sampleQuestion: string;
    strongAnswerHint: string;
  }
> = {
  rtl: {
    label: 'RTL Design',
    skills: [
      'Synthesizable SystemVerilog (always_ff / always_comb)',
      'FSMs, Pipelines & Valid/Ready Skid Buffers',
      'Async FIFO + Gray Code & CDC Basics',
      'AMBA APB / AXI4 Protocol Rules',
      'Basic Setup/Hold Timing & Synthesis Awareness',
    ],
    sampleQuestion: 'Design a parameterized Round-Robin Arbiter with zero starvation in SystemVerilog.',
    strongAnswerHint:
      'Track a rotating priority pointer updated on every grant, mask requests above the pointer first, fall back to unmasked requests, and register pointer updates cleanly on `posedge clk`.',
  },
  dv: {
    label: 'Design Verification',
    skills: [
      'SystemVerilog OOP (Classes, Virtual Methods, Inheritance)',
      'Constrained-Randomization & Functional Coverage',
      'UVM Agents, Scoreboards, Sequences & Config DB',
      'Waveform Root-Cause Debugging (Verdi/GTKWave)',
      'Python / Linux Regression Scripting',
    ],
    sampleQuestion: 'Write a SystemVerilog constraint generating a 16-element array of unique even numbers summing to 240.',
    strongAnswerHint:
      'Use `unique {arr}`, `foreach (arr[i]) arr[i] % 2 == 0;`, `arr.sum() with (int\'(item)) == 240;`, and explain bit-width casting inside `.sum()` so the solver avoids overflow.',
  },
  formal: {
    label: 'Formal Verification',
    skills: [
      'SystemVerilog Assertions (SVA: |->, |=>, ##[1:$])',
      'Safety vs. Liveness Properties & Cover Witnesses',
      'Assume-Guarantee Reasoning (Avoiding Vacuity)',
      'Complexity Reduction (Cutpoints & Parameter Scaling)',
      'Counterexample (CEX) Trace Debugging',
    ],
    sampleQuestion: 'How do you formally prove data integrity on a 1024-deep × 64-bit FIFO without hitting state-space explosion?',
    strongAnswerHint:
      'Use Jaspers/symbolic scoreboard method: pick 2 arbitrary symbolic indices (`addr_a`, `addr_b`) tracked via glue logic and reduce depth to 4–8 entries while proving inductive invariants.',
  },
  arch: {
    label: 'Microarchitecture',
    skills: [
      'Pipelining, Hazards, Forwarding & Branch Prediction',
      'Cache Hierarchy, Replacement & MESI Coherency',
      'C++ / Python Cycle-Accurate Performance Modeling',
      'Roofline Bottleneck Analysis (Compute vs. Memory)',
      'Microarchitecture Spec (MAS) & PPA Trade-Offs',
    ],
    sampleQuestion: 'Why does a 2-way set-associative cache often beat a direct-mapped cache of the same size, and what is its PPA cost?',
    strongAnswerHint:
      'Eliminates conflict thrashing between strided addresses, improving IPC—at the cost of parallel tag comparators, way-select mux delay, and extra dynamic power per lookup.',
  },
  lowpower: {
    label: 'CDC / Low-Power',
    skills: [
      '2-FF Sync, Toggle Sync, Handshake & Async FIFO',
      'Reset Domain Crossing (RDC) Isolation Rules',
      'IEEE 1801 UPF (Domains, Isolation, Level Shifters)',
      'Power-Down / Wake-Up Control Sequencing',
      'Dynamic (αCV²f) vs. Static Leakage Optimization',
    ],
    sampleQuestion: 'What exact step order is required to power down a switchable domain safely without corrupting Always-On logic?',
    strongAnswerHint:
      '1. Quiesce/drain active bus traffic → 2. Gate clocks → 3. Assert isolation clamps → 4. Save retention state (if used) → 5. Assert domain reset → 6. Turn off power switches.',
  },
};

const FrontEndInterviewBench: React.FC<{ topicId: string }> = ({ topicId }) => {
  const defaultRole: FrontEndRoleKey =
    topicId === 'design-verification-engineer'
      ? 'dv'
      : topicId === 'formal-verification-engineer'
        ? 'formal'
        : topicId === 'design-architect-microarchitecture-engineer'
          ? 'arch'
          : topicId === 'cdc-rdc-low-power-engineer'
            ? 'lowpower'
            : 'rtl';

  const [role, setRole] = useState<FrontEndRoleKey>(defaultRole);
  const [checked, setChecked] = useState<Record<string, boolean>>({ '0': true, '1': true });
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setRole(defaultRole);
    setChecked({ '0': true, '1': true });
    setShowHint(false);
  }, [defaultRole]);

  const roleData = FRONTEND_ROLES[role];
  const checkedCount = roleData.skills.filter((_, idx) => checked[String(idx)]).length;
  const readinessPct = Math.round((checkedCount / roleData.skills.length) * 100);
  const verdict =
    readinessPct >= 80
      ? 'INTERVIEW READY · Target Tier-1 Roles'
      : readinessPct >= 40
        ? 'BUILDING MOMENTUM · Close Remaining Skill Gaps'
        : 'FOUNDATION STAGE · Focus on Core Projects First';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(FRONTEND_ROLES) as FrontEndRoleKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setRole(key);
              setShowHint(false);
            }}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              role === key
                ? 'border-sky-500 bg-sky-500/15 text-sky-200'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
            }`}
          >
            {FRONTEND_ROLES[key].label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono uppercase text-sky-400">Self-Audit Skill Checklist</span>
            <span className="font-mono font-bold tabular-nums text-white">{readinessPct}%</span>
          </div>
          {roleData.skills.map((skill, idx) => {
            const k = String(idx);
            return (
              <label
                key={skill}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-800 bg-[#0E1420] px-3 py-2 text-xs text-slate-200 hover:border-slate-700"
              >
                <input
                  type="checkbox"
                  checked={Boolean(checked[k])}
                  onChange={(e) => setChecked((prev) => ({ ...prev, [k]: e.target.checked }))}
                  className="h-4 w-4 accent-sky-400"
                />
                <span>{skill}</span>
              </label>
            );
          })}
        </div>

        <div className="flex flex-col justify-between space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div>
            <div className="font-mono text-[10px] uppercase text-slate-500">Readiness Verdict</div>
            <div
              className={`mt-1 font-mono text-xs font-semibold ${
                readinessPct >= 80
                  ? 'text-emerald-400'
                  : readinessPct >= 40
                    ? 'text-amber-300'
                    : 'text-sky-300'
              }`}
            >
              {verdict}
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full bg-sky-400 transition-all" style={{ width: `${readinessPct}%` }} />
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3.5">
            <div className="font-mono text-[10px] uppercase text-amber-400">
              Sample Technical Interview Prompt
            </div>
            <p className="mt-1 text-xs font-medium text-white">{roleData.sampleQuestion}</p>
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="mt-2.5 cursor-pointer rounded-md border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-xs font-semibold text-sky-300 hover:bg-sky-500/20"
            >
              {showHint ? 'Hide Interview Rubric' : 'Reveal What Strong Candidates Say'}
            </button>
            {showHint && (
              <p className="mt-2 border-t border-slate-800 pt-2 text-xs leading-relaxed text-slate-300">
                {roleData.strongAnswerHint}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================= */
/* LAB 3: BACK-END IMPLEMENTATION ROLE MATCHER (Section 3)                   */
/* ========================================================================= */
const BackendRoleMatcherLab: React.FC = () => {
  const [timingPref, setTimingPref] = useState(4);
  const [layoutPref, setLayoutPref] = useState(4);
  const [rtlBridgePref, setRtlBridgePref] = useState(3);
  const [testFaultPref, setTestFaultPref] = useState(2);

  const scores = [
    {
      role: 'Logic Synthesis Engineer',
      score: rtlBridgePref * 2.4 + timingPref * 1.4 + 2,
      tools: 'Design Compiler / Genus / Fusion Compiler / Conformal LEC',
      project: 'Synthesize a RISC-V core in Yosys + OpenSTA and plot Area vs. Frequency across SDC targets.',
    },
    {
      role: 'Physical Design (P&R) Engineer',
      score: layoutPref * 2.3 + timingPref * 1.3 + rtlBridgePref * 0.6,
      tools: 'Fusion Compiler / ICC2 / Innovus / OpenROAD',
      project: 'Run OpenLane 2 RTL-to-GDSII on SKY130, fix macro floorplan congestion, and inspect in KLayout.',
    },
    {
      role: 'Static Timing Analysis (STA) Engineer',
      score: timingPref * 2.6 + rtlBridgePref * 1.0 + 1,
      tools: 'Synopsys PrimeTime (DMSA / SI) / Cadence Tempus / OpenSTA',
      project: 'Write a Tcl timing-path bucketing script in OpenSTA analyzing setup/hold/CRPR across corners.',
    },
    {
      role: 'Design for Testability (DFT) Engineer',
      score: testFaultPref * 2.8 + rtlBridgePref * 1.1 + 1,
      tools: 'Siemens Tessent (Scan/TestKompress/MBIST) / Synopsys TestMAX',
      project: 'Insert muxed scan chains into a counter/FSM netlist, verify serial shift/capture, and compute fault coverage.',
    },
    {
      role: 'Physical Verification (PV) Engineer',
      score: layoutPref * 2.2 + testFaultPref * 1.1 + 1.5,
      tools: 'Siemens Calibre (nmDRC/nmLVS/PERC) / Synopsys ICV / Magic & Netgen',
      project: 'Debug intentional metal shorts, opens, and spacing DRCs in Magic + Netgen on SKY130.',
    },
  ].sort((a, b) => b.score - a.score);

  const best = scores[0];

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
        <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase text-emerald-400">
          <Sliders className="h-3.5 w-3.5" />
          <span>Rate Your Engineering Interests (1 – 5)</span>
        </div>

        {(
          [
            ['Timing Math, Clocks & Picosecond Puzzles', timingPref, setTimingPref],
            ['Spatial Layout, Floorplans & Silicon Geometry', layoutPref, setLayoutPref],
            ['RTL-to-Gate Optimization & Constraints', rtlBridgePref, setRtlBridgePref],
            ['Defect Screening, Manufacturing Yield & Test', testFaultPref, setTestFaultPref],
          ] as const
        ).map(([label, val, setter]) => (
          <div key={label}>
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">{label}</span>
              <span className="font-mono font-bold tabular-nums text-emerald-300">{val} / 5</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              value={val}
              onChange={(e) => setter(Number(e.target.value))}
              className="mt-1 w-full accent-emerald-400"
            />
          </div>
        ))}
      </div>

      <div className="flex flex-col justify-between space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
        <div>
          <div className="font-mono text-[10px] uppercase text-emerald-400">Strongest Back-End Match</div>
          <div className="mt-1 text-lg font-bold text-white">{best.role}</div>
          <div className="mt-2 text-xs text-slate-300">
            <span className="font-mono text-slate-400">Core Tools: </span>
            {best.tools}
          </div>
          <div className="mt-2 rounded-lg border border-slate-800 bg-[#0E1420] p-3 text-xs text-slate-200">
            <span className="font-mono text-[10px] uppercase text-amber-400">
              Recommended Portfolio Project
            </span>
            <p className="mt-1">{best.project}</p>
          </div>
        </div>

        <div className="space-y-1.5 border-t border-slate-800 pt-3">
          <div className="font-mono text-[10px] uppercase text-slate-500">Top 3 Ranked Fits</div>
          {scores.slice(0, 3).map((s, idx) => (
            <div key={s.role} className="flex items-center justify-between text-xs">
              <span className={idx === 0 ? 'font-semibold text-emerald-300' : 'text-slate-400'}>
                {idx + 1}. {s.role}
              </span>
              <span className="font-mono text-[11px] tabular-nums text-slate-400">
                {Math.round((s.score / 22) * 100)}% fit
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ========================================================================= */
/* LAB 4: SPECIALIST SEMICONDUCTOR TRACK EXPLORER (Section 4)                */
/* ========================================================================= */
type SpecialistKey = 'ams' | 'fpga' | 'memory' | 'postsilicon';

const SPECIALIST_TRACKS: Record<
  SpecialistKey,
  {
    title: string;
    degreeNorm: string;
    labVsSim: string;
    keyTools: string;
    firstYearProject: string;
    superpower: string;
  }
> = {
  ams: {
    title: 'Analog & Mixed-Signal IC Engineer',
    degreeNorm: 'MS / PhD common for Circuit Design; BS/B.Tech strong for Layout & AMS Verification',
    labVsSim: '75% SPICE / Layout · 25% Oscilloscope / Spectrum Analyzer Bring-Up',
    keyTools: 'Cadence Virtuoso, Spectre, HSPICE, Calibre PEX, Xschem/Ngspice',
    firstYearProject: 'Design & post-layout verify a low-dropout regulator (LDO), bandgap, or PLL building block across PVT.',
    superpower: 'Irreplaceable transistor-physics intuition with decades of compounding seniority.',
  },
  fpga: {
    title: 'FPGA Design & ASIC Prototyping Engineer',
    degreeNorm: 'BS / B.Tech or MS in EE / ECE / Computer Engineering',
    labVsSim: '55% RTL / Vivado / Emulation · 45% Live Hardware Board & ILA Bring-Up',
    keyTools: 'SystemVerilog/VHDL, AMD Vivado, Quartus, ProtoCompiler/ZeBu/Protium, C/Linux',
    firstYearProject: 'Map a high-speed AXI/PCIe or ASIC subsystem onto an FPGA board and close 300 MHz timing cleanly.',
    superpower: 'Fastest code-to-real-hardware iteration loop—spanning AI, aerospace, telecom, and HFT.',
  },
  memory: {
    title: 'Memory Design Engineer (SRAM / DRAM / HBM)',
    degreeNorm: 'MS / PhD preferred for Bitcell/HBM Architects; BS strong for Characterization & Compilers',
    labVsSim: '80% FastSPICE / 6σ Yield / Compiler Scripting · 20% Wafer Vmin Correlation',
    keyTools: 'Spectre, PrimeSim, Siemens Solido, SiliconSmart, Liberate MX, Python/Skill',
    firstYearProject: 'Characterize a compiled SRAM macro across 30 PVT corners and validate Read SNM / Write Margin.',
    superpower: 'Directly solves the AI "Memory Wall"—dominating 50%+ of modern die area.',
  },
  postsilicon: {
    title: 'Post-Silicon Validation, Product & ATE Test Engineer',
    degreeNorm: 'BS / B.Tech or MS in EE / ECE / CS (very welcoming to hands-on BS grads)',
    labVsSim: '35% Python / C Automation · 65% Live Silicon Boards, Thermal Chambers & ATE Testers',
    keyTools: 'Python (PyVISA/Pandas), Bare-Metal C, JTAG/TRACE32, Advantest SmarTest, Teradyne IG-XL',
    firstYearProject: 'Automate Voltage-vs-Frequency Shmoo sweeps on first silicon and isolate a real silicon erratum.',
    superpower: 'Hands-on mastery of real physical silicon, yield ramps, and flagship product launches.',
  },
};

const SpecialistTrackBench: React.FC<{ topicId: string }> = ({ topicId }) => {
  const defaultTrack: SpecialistKey =
    topicId === 'fpga-design-prototyping-tools' || topicId === 'fpga-design-prototyping-engineer'
      ? 'fpga'
      : topicId === 'memory-design-engineer'
        ? 'memory'
        : topicId === 'post-silicon-validation-product-test-engineer'
          ? 'postsilicon'
          : 'ams';

  const [track, setTrack] = useState<SpecialistKey>(defaultTrack);
  useEffect(() => {
    setTrack(defaultTrack);
  }, [defaultTrack]);

  const info = SPECIALIST_TRACKS[track];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['ams', 'Analog & Mixed-Signal'],
            ['fpga', 'FPGA & Prototyping'],
            ['memory', 'Memory / SRAM / HBM'],
            ['postsilicon', 'Post-Silicon & ATE'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTrack(k)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              track === k
                ? 'border-violet-500 bg-violet-500/15 text-violet-200'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-4 text-xs">
          <div className="text-sm font-bold text-white">{info.title}</div>
          <div>
            <span className="font-mono text-[10px] uppercase text-violet-400">Typical Degree Path</span>
            <p className="mt-0.5 text-slate-300">{info.degreeNorm}</p>
          </div>
          <div className="border-t border-slate-800 pt-2">
            <span className="font-mono text-[10px] uppercase text-sky-400">Work Split</span>
            <p className="mt-0.5 text-slate-300">{info.labVsSim}</p>
          </div>
          <div className="border-t border-slate-800 pt-2">
            <span className="font-mono text-[10px] uppercase text-emerald-400">Career Superpower</span>
            <p className="mt-0.5 text-slate-200">{info.superpower}</p>
          </div>
        </div>

        <div className="space-y-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-4 text-xs">
          <div>
            <span className="font-mono text-[10px] uppercase text-amber-400">Core Toolchain</span>
            <p className="mt-0.5 font-mono text-slate-200">{info.keyTools}</p>
          </div>
          <div className="border-t border-slate-800 pt-2.5">
            <span className="font-mono text-[10px] uppercase text-violet-400">
              Typical First-Year Milestone
            </span>
            <p className="mt-0.5 leading-relaxed text-slate-300">{info.firstYearProject}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================= */
/* LAB 5: INTERACTIVE VLSI RESUME & 12-WEEK ROADMAP BUILDER (Section 5)      */
/* ========================================================================= */
type RoadmapTrack = 'dv' | 'rtl' | 'pd-sta' | 'dft' | 'analog' | 'fpga';

const ROADMAP_PLANS: Record<
  RoadmapTrack,
  {
    label: string;
    weeks1to4: string;
    weeks5to8: string;
    weeks9to12: string;
    resumeBullet: string;
  }
> = {
  dv: {
    label: 'Design Verification (UVM)',
    weeks1to4: 'Master Digital Logic, SystemVerilog OOP, randomization, constraints, assertions (SVA) & Linux/Python.',
    weeks5to8: 'Build a full self-checking UVM / cocotb testbench for an AXI4-Lite or Async FIFO DUT with functional coverage.',
    weeks9to12: 'Add intentional bug injection, hit 100% coverage closure, publish GitHub README, and practice 40 SV/UVM interview Qs.',
    resumeBullet:
      'Architected a reusable SystemVerilog/UVM verification environment for an AXI4-Lite slave with constrained-random sequences and golden scoreboard, achieving 99.4% functional coverage and uncovering 4 protocol corner bugs.',
  },
  rtl: {
    label: 'RTL Design',
    weeks1to4: 'Complete HDLBits, master synthesizable SystemVerilog, FSMs, valid/ready skid buffers, and AMBA APB/AXI.',
    weeks5to8: 'Design a parameterized Async FIFO + Pipelined RV32I RISC-V core; verify cleanly in Verilator with zero lint errors.',
    weeks9to12: 'Synthesize in Yosys + OpenSTA to analyze critical paths, document block diagrams, and drill whiteboard RTL coding.',
    resumeBullet:
      'Designed a 5-stage pipelined RV32I processor in synthesizable SystemVerilog with hazard forwarding and branch prediction; verified against RISC-V compliance tests in Verilator with 0 lint warnings.',
  },
  'pd-sta': {
    label: 'Physical Design & STA',
    weeks1to4: 'Master CMOS delay/power physics, Setup/Hold/CRPR STA math by hand, SDC constraints, and Tcl scripting.',
    weeks5to8: 'Run an end-to-end OpenLane 2 / OpenROAD RTL-to-GDSII flow on SKY130 for a real multi-block design.',
    weeks9to12: 'Optimize floorplan utilization, fix DRC/LVS in Magic/Netgen, write a Tcl timing parser, and practice 30 STA scenarios.',
    resumeBullet:
      'Executed RTL-to-GDSII implementation of a 32-bit RISC-V SoC on SKY130 using OpenROAD; eliminated 42 setup violations via macro re-floorplanning and buffer sizing, signing off 0 DRC and clean LVS in Magic/Netgen.',
  },
  dft: {
    label: 'Design for Testability (DFT)',
    weeks1to4: 'Master digital sequential logic, stuck-at & transition fault models, muxed scan chains, lockup latches, and JTAG.',
    weeks5to8: 'Implement scan-chain stitching + serial/parallel testbench on an open-source FSM/CPU netlist and automate in Tcl/Python.',
    weeks9to12: 'Study MBIST March algorithms, OCC at-speed clocking, and IEEE 1149.1/1687 interview questions.',
    resumeBullet:
      'Implemented automated scan-chain insertion and test-mode clock muxing on a synthesized RISC-V core, building a self-checking serial shift/capture testbench achieving 98.6% stuck-at fault coverage.',
  },
  analog: {
    label: 'Analog & Mixed-Signal IC',
    weeks1to4: 'Review Razavi Ch. 1–10: small-signal MOSFET models, single-stage amps, current mirrors, noise, and Bode stability.',
    weeks5to8: 'Design and size a Two-Stage Miller Op-Amp or Bandgap Reference in Xschem + Ngspice across SS/TT/FF corners.',
    weeks9to12: 'Complete matched common-centroid layout in Magic/KLayout, run post-layout PEX SPICE, and prepare clean plots.',
    resumeBullet:
      'Designed a 62 dB gain, 64° phase-margin two-stage Miller op-amp in SKY130 using gm/Id sizing; verified stability across PVT corners and completed common-centroid DRC/LVS-clean layout in Magic/Ngspice.',
  },
  fpga: {
    label: 'FPGA & Prototyping',
    weeks1to4: 'Master SystemVerilog/VHDL, FPGA primitives (LUT/BRAM/DSP), XDC timing constraints, and CDC handshakes.',
    weeks5to8: 'Build a real hardware project (e.g., UART/SPI DMA engine or real-time image filter) closing timing in Vivado/Quartus.',
    weeks9to12: 'Bring up live on a physical FPGA board, capture real JTAG ILA debug traces, and write a clean C/Python host driver.',
    resumeBullet:
      'Implemented a pipelined AXI-Stream Sobel edge detector on Artix-7 FPGA in SystemVerilog; closed timing at 200 MHz (<18% LUT utilization) and verified live HDMI throughput via Vivado ILA.',
  },
};

const CareerRoadmapBuilderLab: React.FC = () => {
  const [track, setTrack] = useState<RoadmapTrack>('dv');
  const [hoursPerWeek, setHoursPerWeek] = useState(12);
  const plan = ROADMAP_PLANS[track];
  const paceNote =
    hoursPerWeek >= 15
      ? 'ACCELERATED PACE (~10–12 Weeks to Interview-Ready)'
      : hoursPerWeek >= 8
        ? 'STEADY PACE (~12–16 Weeks Alongside Classes/Work)'
        : 'EXPLORATORY PACE (~20+ Weeks — Consider 10+ hrs/wk for Interviews)';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(ROADMAP_PLANS) as RoadmapTrack[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setTrack(k)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                track === k
                  ? 'border-rose-500 bg-rose-500/15 text-rose-200'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
              }`}
            >
              {ROADMAP_PLANS[k].label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-1.5 text-xs">
          <span className="text-slate-400">Weekly Study:</span>
          <input
            type="range"
            min={4}
            max={24}
            step={2}
            value={hoursPerWeek}
            onChange={(e) => setHoursPerWeek(Number(e.target.value))}
            className="w-24 accent-rose-400"
          />
          <span className="font-mono font-bold tabular-nums text-rose-300">{hoursPerWeek} hrs</span>
        </div>
      </div>

      <div className="font-mono text-[11px] font-semibold text-amber-300">{paceNote}</div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 text-xs">
          <div className="font-mono text-[10px] uppercase text-rose-400">Weeks 1 – 4 · Foundations</div>
          <p className="mt-1.5 leading-relaxed text-slate-300">{plan.weeks1to4}</p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 text-xs">
          <div className="font-mono text-[10px] uppercase text-amber-400">Weeks 5 – 8 · Capstone Build</div>
          <p className="mt-1.5 leading-relaxed text-slate-300">{plan.weeks5to8}</p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 text-xs">
          <div className="font-mono text-[10px] uppercase text-emerald-400">Weeks 9 – 12 · Interviews</div>
          <p className="mt-1.5 leading-relaxed text-slate-300">{plan.weeks9to12}</p>
        </div>
      </div>

      <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3.5">
        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Target Metric-Driven Resume Bullet ({plan.label})</span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-200">&ldquo;{plan.resumeBullet}&rdquo;</p>
      </div>
    </div>
  );
};

/* ========================================================================= */
/* MAIN LAB ROUTER                                                           */
/* ========================================================================= */
export const VlsiCareersInteractiveLab: React.FC<VlsiCareersInteractiveLabProps> = ({ topic }) => {
  const icon =
    topic.labKind === 'ecosystem-explorer' ? (
      <Building2 className="h-4 w-4 text-amber-400" />
    ) : topic.labKind === 'frontend-interview-bench' ? (
      <Cpu className="h-4 w-4 text-sky-400" />
    ) : topic.labKind === 'backend-role-matcher' ? (
      <Compass className="h-4 w-4 text-emerald-400" />
    ) : topic.labKind === 'specialist-track-bench' ? (
      <Briefcase className="h-4 w-4 text-violet-400" />
    ) : (
      <GraduationCap className="h-4 w-4 text-rose-400" />
    );

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        {icon}
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Interactive Career Sandbox
          </span>
          <h3 className="text-base font-semibold text-white">{topic.labTitle}</h3>
        </div>
      </div>

      {topic.labKind === 'ecosystem-explorer' && <EcosystemExplorerLab />}
      {topic.labKind === 'frontend-interview-bench' && <FrontEndInterviewBench topicId={topic.id} />}
      {topic.labKind === 'backend-role-matcher' && <BackendRoleMatcherLab />}
      {topic.labKind === 'specialist-track-bench' && <SpecialistTrackBench topicId={topic.id} />}
      {topic.labKind === 'career-roadmap-builder' && <CareerRoadmapBuilderLab />}
    </section>
  );
};
