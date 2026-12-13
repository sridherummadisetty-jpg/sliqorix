import type { VlsiProjectSectionMeta } from './types.ts';

export const VLSI_PROJECT_SECTIONS: VlsiProjectSectionMeta[] = [
  {
    id: 'project-foundations',
    title: 'Project Foundations',
    shortTitle: 'Project Foundations',
    summary:
      'Build rock-solid semiconductor project discipline—from project selection and lifecycle milestones to reproducible Git/EDA environments, specifications, and architecture docs.',
    keyFocus: 'Project lifecycle, EDA workspace setup & engineering specs',
    accentText: 'text-emerald-400',
    accentBg: 'bg-emerald-500/10',
    accentBorder: 'border-emerald-500/40',
  },
  {
    id: 'beginner-projects',
    title: 'Beginner-Level Projects',
    shortTitle: 'Beginner Projects',
    summary:
      'Complete your first five hardware builds—covering electrical circuits, universal logic gates, binary arithmetic calculators, combinational decoders, and sequential registers.',
    keyFocus: 'Circuits, logic gates, calculators, decoders & flip-flops',
    accentText: 'text-sky-400',
    accentBg: 'bg-sky-500/10',
    accentBorder: 'border-sky-500/40',
  },
  {
    id: 'intermediate-projects',
    title: 'Intermediate-Level Projects',
    shortTitle: 'Intermediate Projects',
    summary:
      'Architect classic interview-ready silicon subsystems—programmable counters and shift registers, traffic/vending FSMs, an 8-bit RISC ALU, a full UART transceiver, and a FIFO buffer.',
    keyFocus: 'Counters, FSM controllers, ALU, UART & FIFO memory',
    accentText: 'text-cyan-400',
    accentBg: 'bg-cyan-500/10',
    accentBorder: 'border-cyan-500/40',
  },
  {
    id: 'rtl-verification-projects',
    title: 'RTL Design and Verification Projects',
    shortTitle: 'RTL & Verification',
    summary:
      'Level up to production-style RTL design and verification—building synthesizable SystemVerilog IP, self-checking testbenches, SystemVerilog Assertions, and coverage-driven debug flows.',
    keyFocus: 'SystemVerilog RTL IP, testbenches, SVA & coverage closure',
    accentText: 'text-violet-400',
    accentBg: 'bg-violet-500/10',
    accentBorder: 'border-violet-500/40',
  },
  {
    id: 'advanced-implementation-projects',
    title: 'Advanced VLSI Implementation Projects',
    shortTitle: 'Advanced Implementation',
    summary:
      'Take verified RTL all the way into physical silicon—running logic synthesis, static timing closure, floorplanning, placement, clock tree synthesis, routing, and DRC/LVS sign-off.',
    keyFocus: 'Synthesis, STA optimization & full RTL-to-GDSII physical flow',
    accentText: 'text-amber-400',
    accentBg: 'bg-amber-500/10',
    accentBorder: 'border-amber-500/40',
  },
  {
    id: 'industry-capstone',
    title: 'Industry-Oriented Capstone',
    shortTitle: 'Industry Capstone',
    summary:
      'Execute a complete end-to-end VLSI chip design project from market spec and microarchitecture through RTL, verification, synthesis, P&R, sign-off, and tape-out GDSII documentation.',
    keyFocus: 'Complete end-to-end RISC-V mini-SoC tape-out capstone',
    accentText: 'text-rose-400',
    accentBg: 'bg-rose-500/10',
    accentBorder: 'border-rose-500/40',
  },
];
