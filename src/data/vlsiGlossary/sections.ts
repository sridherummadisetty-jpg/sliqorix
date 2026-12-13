import type { VlsiGlossarySection } from './types.ts';

export const VLSI_GLOSSARY_SECTIONS: VlsiGlossarySection[] = [
  {
    id: 'intro-technical-references',
    title: 'Introduction to Technical References',
    shortTitle: 'Technical References',
    summary:
      'Build fluency in semiconductor engineering vocabulary, decode industry acronyms and SI symbols, and navigate datasheets, specifications, and reference manuals effectively.',
    keyFocus: 'Vocabulary · Acronyms · Symbols · Datasheets & Specs',
    accentText: 'text-violet-400',
    accentBg: 'bg-violet-500/15',
    accentBorder: 'border-violet-500/40',
  },
  {
    id: 'semiconductor-electronics-glossary',
    title: 'Semiconductor and Electronics Glossary',
    shortTitle: 'Semiconductor & Electronics',
    summary:
      'Master core terminology spanning solid-state physics, PN junctions, analog circuit metrics, digital Boolean design, and modern CMOS FinFET/GAA transistor structures.',
    keyFocus: 'Device Physics · Analog Metrics · Digital Logic · CMOS',
    accentText: 'text-sky-400',
    accentBg: 'bg-sky-500/15',
    accentBorder: 'border-sky-500/40',
  },
  {
    id: 'vlsi-design-verification-glossary',
    title: 'VLSI Design and Verification Glossary',
    shortTitle: 'Design & Verification',
    summary:
      'Reference precise definitions for RTL coding, SystemVerilog, UVM testbenches, formal SVA proofs, CDC/RDC, UPF low-power intent, synthesis, and static timing closure.',
    keyFocus: 'RTL/SV · UVM · Formal/SVA · CDC/UPF · Synthesis · STA',
    accentText: 'text-cyan-400',
    accentBg: 'bg-cyan-500/15',
    accentBorder: 'border-cyan-500/40',
  },
  {
    id: 'physical-design-manufacturing-refs',
    title: 'Physical Design and Manufacturing References',
    shortTitle: 'Physical & Manufacturing',
    summary:
      'Explore place-and-route terminology, clock tree synthesis, DRC/LVS sign-off, parasitic extraction, wafer fabrication steps, advanced packaging, ATE testing, and yield.',
    keyFocus: 'PnR/CTS · DRC/LVS/PEX · Fab · Packaging · Yield',
    accentText: 'text-emerald-400',
    accentBg: 'bg-emerald-500/15',
    accentBorder: 'border-emerald-500/40',
  },
  {
    id: 'standards-formats-resources',
    title: 'Standards, File Formats and Technical Resources',
    shortTitle: 'Standards & Libraries',
    summary:
      'Navigate IEEE and Accellera standards, SoC bus protocols, EDA engineering file formats from RTL to GDSII/OASIS, classic textbooks, IEEE journals, and open-source PDK libraries.',
    keyFocus: 'IEEE/AMBA Standards · EDA Formats · Papers & Manuals',
    accentText: 'text-amber-400',
    accentBg: 'bg-amber-500/15',
    accentBorder: 'border-amber-500/40',
  },
];
