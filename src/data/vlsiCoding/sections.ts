import type { VlsiCodingSectionMeta } from './types.ts';

export const VLSI_CODING_SECTIONS: VlsiCodingSectionMeta[] = [
  {
    id: 'intro-languages-formats',
    order: 1,
    title: 'Introduction to VLSI languages and formats',
    shortTitle: 'Intro to Languages & Formats',
    summary:
      'Learn how hardware description languages differ from software programming and how standardized engineering files glue the entire chip flow together.',
    keyFocus: 'HDL Mindset, Extensions & Flow Connectivity',
    accentText: 'text-sky-400',
    accentBorder: 'border-sky-500/50',
    accentBg: 'bg-sky-500/15',
  },
  {
    id: 'hardware-description-languages',
    order: 2,
    title: 'Hardware Description Languages (HDLs)',
    shortTitle: 'Hardware Description Languages',
    summary:
      'Master Verilog, SystemVerilog, VHDL, SystemVerilog Assertions (SVA), and structural gate-level netlist modeling.',
    keyFocus: 'Verilog · SystemVerilog · VHDL · SVA · Gate-Level',
    accentText: 'text-amber-400',
    accentBorder: 'border-amber-500/50',
    accentBg: 'bg-amber-500/15',
  },
  {
    id: 'verification-simulation-languages',
    order: 3,
    title: 'Verification and simulation languages',
    shortTitle: 'Verification & Simulation',
    summary:
      'Build industrial verification environments using SystemVerilog OOP testbenches, UVM, C/C++ reference models, and Python automation.',
    keyFocus: 'SystemVerilog DV · UVM · C/C++ · Python',
    accentText: 'text-emerald-400',
    accentBorder: 'border-emerald-500/50',
    accentBg: 'bg-emerald-500/15',
  },
  {
    id: 'scripting-automation-languages',
    order: 4,
    title: 'Scripting and automation languages',
    shortTitle: 'Scripting & Automation',
    summary:
      'Control multi-million-dollar EDA tools and crunch massive engineering logs with Tcl, Bash, Linux utilities, Makefiles, Perl, and AWK.',
    keyFocus: 'Tcl · Bash · Makefiles · Perl & AWK',
    accentText: 'text-violet-400',
    accentBorder: 'border-violet-500/50',
    accentBg: 'bg-violet-500/15',
  },
  {
    id: 'engineering-formats-files',
    order: 5,
    title: 'Engineering formats and design files',
    shortTitle: 'Engineering Formats & Files',
    summary:
      'Decode every essential semiconductor file format—SDC, UPF, LIB, LEF, DEF, SPEF, SDF, GDSII/OASIS—and organize real multi-team Git repos.',
    keyFocus: 'SDC · UPF · LIB/LEF/DEF · SPEF · GDSII · Git',
    accentText: 'text-cyan-400',
    accentBorder: 'border-cyan-500/50',
    accentBg: 'bg-cyan-500/15',
  },
];
