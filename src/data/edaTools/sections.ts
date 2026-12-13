import type { EdaSectionMeta } from './types.ts';

export const EDA_SECTIONS: EdaSectionMeta[] = [
  {
    id: 'eda-fundamentals',
    title: 'EDA fundamentals',
    shortTitle: 'EDA Fundamentals',
    summary:
      'Discover what Electronic Design Automation software does, how tool categories map across the chip lifecycle, and how databases, PDKs, libraries, and Tcl scripts connect everything.',
    keyFocus: 'Tool categories, databases, PDKs, libraries & environments',
    accentText: 'text-emerald-400',
    accentBg: 'bg-emerald-500/10',
    accentBorder: 'border-emerald-500/40',
  },
  {
    id: 'front-end-tools',
    title: 'Front-end design tools',
    shortTitle: 'Front-End Tools',
    summary:
      'Master the front-end software stack used to author RTL, run event-driven simulations, debug waveforms, prove formal properties, and catch Lint, CDC, and RDC hazards early.',
    keyFocus: 'RTL IDEs, simulators, UVM debug, formal, Lint & CDC/RDC',
    accentText: 'text-sky-400',
    accentBg: 'bg-sky-500/10',
    accentBorder: 'border-sky-500/40',
  },
  {
    id: 'synthesis-implementation-tools',
    title: 'Synthesis and implementation tools',
    shortTitle: 'Synthesis & P&R',
    summary:
      'Explore the engines that transform RTL into tape-out-ready silicon: logic synthesis, DFT scan insertion, floorplanning, placement, CTS, routing, static timing analysis, and DRC/LVS sign-off.',
    keyFocus: 'Synthesis, DFT, P&R, STA timing closure & physical sign-off',
    accentText: 'text-amber-400',
    accentBg: 'bg-amber-500/10',
    accentBorder: 'border-amber-500/40',
  },
  {
    id: 'specialist-tools',
    title: 'Specialist semiconductor tools',
    shortTitle: 'Specialist Tools',
    summary:
      'Dive into dedicated suites for analog/mixed-signal SPICE simulation, FPGA synthesis and prototyping, SRAM memory compilers, and post-silicon ATE testing and failure analysis.',
    keyFocus: 'AMS SPICE, FPGA flows, memory compilers & post-silicon ATE',
    accentText: 'text-violet-400',
    accentBg: 'bg-violet-500/10',
    accentBorder: 'border-violet-500/40',
  },
  {
    id: 'engineering-infrastructure',
    title: 'Engineering infrastructure',
    shortTitle: 'Infrastructure',
    summary:
      'Understand the Linux workstations, distributed LSF/Slurm compute farms, FlexLM license servers, high-speed storage, and regression automation that power real chip projects.',
    keyFocus: 'Linux, LSF/Slurm farms, FlexLM licenses & CI automation',
    accentText: 'text-cyan-400',
    accentBg: 'bg-cyan-500/10',
    accentBorder: 'border-cyan-500/40',
  },
];
