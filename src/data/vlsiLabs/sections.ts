import type { VlsiLabSectionMeta } from './types.ts';

export const VLSI_LAB_SECTIONS: VlsiLabSectionMeta[] = [
  {
    id: 'intro-vlsi-labs',
    title: 'Introduction to interactive VLSI laboratories',
    shortTitle: 'Virtual Lab Basics',
    summary:
      'Learn how virtual semiconductor laboratories work—from simulation models, stimulus inputs, and waveform probes to configuring a complete open-source VLSI workbench.',
    keyFocus: 'Virtual simulators, models, waveforms & lab setup',
    accentText: 'text-cyan-400',
    accentBg: 'bg-cyan-500/10',
    accentBorder: 'border-cyan-500/40',
  },
  {
    id: 'semiconductor-physics-labs',
    title: 'Semiconductor physics and electronics labs',
    shortTitle: 'Physics & CMOS Labs',
    summary:
      'Experiment hands-on with energy bands, doping concentrations, PN junction depletion regions, MOSFET I-V curves, and CMOS inverter voltage transfer characteristics.',
    keyFocus: 'Energy bands, diodes, MOSFET curves & CMOS inverters',
    accentText: 'text-violet-400',
    accentBg: 'bg-violet-500/10',
    accentBorder: 'border-violet-500/40',
  },
  {
    id: 'digital-circuit-labs',
    title: 'Digital electronics and circuit design labs',
    shortTitle: 'Digital Circuit Labs',
    summary:
      'Simulate Ohm’s Law and RC charging, test Boolean logic gates, build combinational adders and multiplexers, and clock real flip-flops, counters, and finite state machines.',
    keyFocus: 'RC circuits, Boolean gates, adders, flip-flops & FSMs',
    accentText: 'text-sky-400',
    accentBg: 'bg-sky-500/10',
    accentBorder: 'border-sky-500/40',
  },
  {
    id: 'hdl-verification-labs',
    title: 'HDL coding and verification labs',
    shortTitle: 'HDL & Verif Labs',
    summary:
      'Write and lint SystemVerilog RTL, scrub live multi-cycle waveforms, trigger assertions and coverage bins inside a virtual testbench, and inspect synthesized gate netlists.',
    keyFocus: 'SystemVerilog RTL, waveforms, SVA/testbenches & synthesis',
    accentText: 'text-emerald-400',
    accentBg: 'bg-emerald-500/10',
    accentBorder: 'border-emerald-500/40',
  },
  {
    id: 'physical-design-labs',
    title: 'Physical design and semiconductor engineering labs',
    shortTitle: 'Physical & Chip Labs',
    summary:
      'Explore interactive 2D die floorplanning and routing heatmaps, close static timing and power sign-off, and execute a complete 6-stage RTL-to-GDSII virtual chip tape-out project.',
    keyFocus: 'Floorplan/P&R, STA/Power/DRC & full RTL-to-GDSII capstone',
    accentText: 'text-amber-400',
    accentBg: 'bg-amber-500/10',
    accentBorder: 'border-amber-500/40',
  },
];
