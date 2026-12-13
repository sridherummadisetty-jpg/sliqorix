import type { VlsiDomainSectionMeta } from './types.ts';

export const VLSI_DOMAIN_SECTIONS: VlsiDomainSectionMeta[] = [
  {
    id: 'understanding-domains',
    order: 1,
    title: 'Understanding VLSI engineering domains',
    shortTitle: 'Understanding Domains',
    summary:
      'Discover how modern semiconductor companies divide complex multi-billion-transistor chip projects into coordinated engineering specialties.',
    focusArea: 'Industry Structure & End-to-End Team Collaboration',
    accentText: 'text-sky-400',
    accentBorder: 'border-sky-500/50',
    accentBg: 'bg-sky-500/15',
  },
  {
    id: 'frontend-specializations',
    order: 2,
    title: 'Front-end design specializations',
    shortTitle: 'Front-End Specializations',
    summary:
      'Master the logic, architecture, RTL coding, simulation, formal proof, clock/reset crossing, and low-power disciplines that define what a chip does.',
    focusArea: 'Architecture, RTL, Verification, CDC/RDC & Low-Power',
    accentText: 'text-amber-400',
    accentBorder: 'border-amber-500/50',
    accentBg: 'bg-amber-500/15',
  },
  {
    id: 'backend-implementation',
    order: 3,
    title: 'Back-end and implementation specializations',
    shortTitle: 'Back-End & Implementation',
    summary:
      'Explore how verified RTL is transformed into manufacturable nanometer geometry through synthesis, DFT, placement, routing, timing sign-off, and DRC/LVS.',
    focusArea: 'Synthesis, DFT, Physical Design, STA & Sign-Off',
    accentText: 'text-violet-400',
    accentBorder: 'border-violet-500/50',
    accentBg: 'bg-violet-500/15',
  },
  {
    id: 'other-specializations',
    order: 4,
    title: 'Other semiconductor engineering specializations',
    shortTitle: 'Specialized Silicon Domains',
    summary:
      'Go beyond standard digital ASICs into analog/mixed-signal circuits, high-density SRAM memories, FPGA prototyping, and post-silicon bring-up.',
    focusArea: 'Analog/Mixed-Signal, Memory, FPGA & Post-Silicon',
    accentText: 'text-emerald-400',
    accentBorder: 'border-emerald-500/50',
    accentBg: 'bg-emerald-500/15',
  },
];
