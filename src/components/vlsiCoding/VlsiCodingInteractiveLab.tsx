import React, { useState } from 'react';
import { Sliders } from 'lucide-react';
import type { VlsiCodingTopic } from '../../data/vlsiCoding/types.ts';

interface VlsiCodingInteractiveLabProps {
  topic: VlsiCodingTopic;
}

/* -------------------------------------------------------------------------- */
/* 1. Section 1 Lab: Software vs. Hardware Execution & Project Tree Inspector */
/* -------------------------------------------------------------------------- */
const PROJECT_DIRS = [
  { name: 'rtl/', owner: 'RTL Design', files: 'core_top.sv, alu.sv, pkg.sv, rtl.f', note: 'Synthesizable SystemVerilog source code + golden filelist.' },
  { name: 'tb/', owner: 'Design Verification', files: 'axi_agent.sv, scb.sv, assertions_sva.sv', note: 'UVM classes, constrained-random sequences, and SVA checkers.' },
  { name: 'constraints/', owner: 'RTL / STA / LP', files: 'chip.sdc, chip.upf, cdc.sgdc', note: 'Timing clocks, power domains, and CDC constraint contracts.' },
  { name: 'syn/', owner: 'Synthesis & DFT', files: 'run_syn.tcl, gate_netlist.v, scan.def', note: 'Synthesized standard-cell netlist and scan-chain handoff.' },
  { name: 'pnr/', owner: 'Physical Design', files: 'floorplan.tcl, routed.def, chip.spef', note: 'Placed & routed nanometer layout and extracted wire parasitics.' },
  { name: 'signoff/', owner: 'STA & PV', files: 'sta_max.rpt, calibre_drc.rpt, tapeout.oas', note: 'Final timing, DRC/LVS sign-off reports, and foundry OASIS mask.' },
];

const SwVsHdlExplorerLab: React.FC = () => {
  const [mode, setMode] = useState<'swap' | 'tree'>('swap');
  const [execModel, setExecModel] = useState<'software' | 'hardware'>('hardware');
  const [initA, setInitA] = useState(10);
  const [initB, setInitB] = useState(25);
  const [selectedDir, setSelectedDir] = useState('rtl/');

  const swResult = { a: initB, b: initB }; // a = b; b = a; -> both become b!
  const hwResult = { a: initB, b: initA }; // a <= b; b <= a; -> simultaneous swap!
  const result = execModel === 'software' ? swResult : hwResult;
  const dirInfo = PROJECT_DIRS.find((d) => d.name === selectedDir) ?? PROJECT_DIRS[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode('swap')}
          className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium ${
            mode === 'swap'
              ? 'border-sky-500 bg-sky-500/15 text-sky-300'
              : 'border-slate-800 bg-[#0B0F17] text-slate-400'
          }`}
        >
          Sequential Software vs. Parallel HDL
        </button>
        <button
          type="button"
          onClick={() => setMode('tree')}
          className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium ${
            mode === 'tree'
              ? 'border-sky-500 bg-sky-500/15 text-sky-300'
              : 'border-slate-800 bg-[#0B0F17] text-slate-400'
          }`}
        >
          Chip Project Directory Explorer
        </button>
      </div>

      {mode === 'swap' ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setExecModel('software')}
                className={`cursor-pointer rounded-lg border py-2 text-xs font-semibold ${
                  execModel === 'software'
                    ? 'border-rose-500 bg-rose-500/15 text-rose-300'
                    : 'border-slate-800 bg-[#0E1420] text-slate-400'
                }`}
              >
                Software (C / Python)
              </button>
              <button
                type="button"
                onClick={() => setExecModel('hardware')}
                className={`cursor-pointer rounded-lg border py-2 text-xs font-semibold ${
                  execModel === 'hardware'
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-800 bg-[#0E1420] text-slate-400'
                }`}
              >
                Hardware (SystemVerilog)
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="block text-xs text-slate-300">
                Initial A: <span className="font-mono text-sky-300">{initA}</span>
                <input
                  type="range"
                  min={1}
                  max={99}
                  value={initA}
                  onChange={(e) => setInitA(Number(e.target.value))}
                  className="mt-1 w-full accent-sky-400"
                />
              </label>
              <label className="block text-xs text-slate-300">
                Initial B: <span className="font-mono text-amber-300">{initB}</span>
                <input
                  type="range"
                  min={1}
                  max={99}
                  value={initB}
                  onChange={(e) => setInitB(Number(e.target.value))}
                  className="mt-1 w-full accent-amber-400"
                />
              </label>
            </div>

            <pre className="rounded-lg border border-slate-800 bg-[#080C14] p-3 font-mono text-xs text-slate-200">
{execModel === 'software'
  ? `// Executes line-by-line on CPU:
a = b; // Step 1: a becomes ${initB}
b = a; // Step 2: b reads NEW a (${initB})!`
  : `// Executes SIMULTANEOUSLY at posedge clk:
always_ff @(posedge clk) begin
  a <= b; // Samples old b (${initB})
  b <= a; // Samples old a (${initA})
end`}
            </pre>
          </div>

          <div className="flex flex-col justify-center space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
            <div className="font-mono text-[11px] uppercase text-slate-400">
              Result After 1 Execution / Clock Tick
            </div>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
                <div className="font-mono text-[10px] text-slate-400">FINAL A</div>
                <div className="font-mono text-2xl font-bold text-sky-300">{result.a}</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
                <div className="font-mono text-[10px] text-slate-400">FINAL B</div>
                <div className="font-mono text-2xl font-bold text-amber-300">{result.b}</div>
              </div>
            </div>
            <div
              className={`rounded-lg border p-2.5 font-mono text-xs ${
                execModel === 'hardware'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
              }`}
            >
              {execModel === 'hardware'
                ? 'CLEAN SWAP! Non-blocking flip-flops sample inputs simultaneously before updating.'
                : 'OVERWRITTEN! Sequential software overwrote A before line 2 could read it.'}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-[200px_1fr]">
          <div className="space-y-1.5">
            {PROJECT_DIRS.map((d) => (
              <button
                key={d.name}
                type="button"
                onClick={() => setSelectedDir(d.name)}
                className={`w-full cursor-pointer rounded-lg border px-3 py-2 text-left font-mono text-xs ${
                  selectedDir === d.name
                    ? 'border-sky-500 bg-sky-500/15 text-sky-300'
                    : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-600'
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>
          <div className="space-y-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm font-bold text-sky-300">{dirInfo.name}</span>
              <span className="font-mono text-xs text-amber-300">Owner: {dirInfo.owner}</span>
            </div>
            <div className="rounded border border-slate-800 bg-[#080C14] px-3 py-2 font-mono text-xs text-emerald-300">
              {dirInfo.files}
            </div>
            <p className="text-xs leading-relaxed text-slate-300">{dirInfo.note}</p>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Section 2 Lab: Side-by-Side HDL Comparator (V / SV / VHDL / SVA / Gate) */
/* -------------------------------------------------------------------------- */
const HDL_SNIPPETS: Record<
  'verilog' | 'systemverilog' | 'vhdl' | 'sva' | 'gate',
  { label: string; note: string; code: string }
> = {
  verilog: {
    label: 'Verilog-2001',
    note: 'Classic IEEE 1364 syntax using `wire`/`reg` and `always @(posedge clk)`.',
    code: `module dff_en (input wire clk, rst_n, en, d, output reg q);
  always @(posedge clk or negedge rst_n) begin
    if (!rst_n) q <= 1'b0;
    else if (en) q <= d;
  end
endmodule`,
  },
  systemverilog: {
    label: 'SystemVerilog',
    note: 'Unified `logic` type + `always_ff` tells compilers & linters this MUST be a flip-flop.',
    code: `module dff_en (input logic clk, rst_n, en, d, output logic q);
  always_ff @(posedge clk or negedge rst_n) begin
    if (!rst_n) q <= 1'b0;
    else if (en) q <= d;
  end
endmodule`,
  },
  vhdl: {
    label: 'VHDL',
    note: 'Strongly typed IEEE 1076 with explicit `entity`/`architecture` separation.',
    code: `entity dff_en is
  port (clk, rst_n, en, d : in std_logic; q : out std_logic);
end entity;
architecture rtl of dff_en is begin
  process(clk, rst_n) begin
    if rst_n = '0' then q <= '0';
    elsif rising_edge(clk) then if en = '1' then q <= d; end if;
    end if;
  end process;
end architecture;`,
  },
  sva: {
    label: 'SVA Assertion',
    note: 'Declarative temporal property proving `q` stays stable whenever `en` is low.',
    code: `property p_hold_when_disabled;
  @(posedge clk) disable iff (!rst_n)
  !en |=> $stable(q);
endproperty
assert property (p_hold_when_disabled);`,
  },
  gate: {
    label: 'Gate-Level Netlist',
    note: 'Post-synthesis structural standard cells mapped directly to foundry silicon.',
    code: `module dff_en (clk, rst_n, en, d, q);
  input clk, rst_n, en, d; output q;
  wire d_mux;
  MUX2_X1_SVT U_MUX (.S(en), .A(q), .B(d), .Y(d_mux));
  DFFR_X1_SVT U_FF  (.CK(clk), .RN(rst_n), .D(d_mux), .Q(q));
endmodule`,
  },
};

const HdlLiveCompareLab: React.FC<{ topicNumber: number }> = ({ topicNumber }) => {
  const initial =
    topicNumber === 5
      ? 'verilog'
      : topicNumber === 6
      ? 'systemverilog'
      : topicNumber === 7
      ? 'vhdl'
      : topicNumber === 8
      ? 'sva'
      : 'gate';
  const [selected, setSelected] = useState<'verilog' | 'systemverilog' | 'vhdl' | 'sva' | 'gate'>(initial);
  const current = HDL_SNIPPETS[selected];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(HDL_SNIPPETS) as Array<keyof typeof HDL_SNIPPETS>).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setSelected(key)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium ${
              selected === key
                ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
            }`}
          >
            {HDL_SNIPPETS[key].label}
          </button>
        ))}
      </div>
      <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
        <div className="mb-2 text-xs text-amber-300">{current.note}</div>
        <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#080C14] p-3 font-mono text-xs leading-relaxed text-slate-200">
          {current.code}
        </pre>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Section 3 Lab: Verification Language Workbench (SV Rand / UVM / Python) */
/* -------------------------------------------------------------------------- */
const VerificationLangLab: React.FC<{ topicNumber: number }> = ({ topicNumber }) => {
  const initialTab = topicNumber === 11 ? 'uvm' : topicNumber >= 12 ? 'python' : 'rand';
  const [tab, setTab] = useState<'rand' | 'uvm' | 'python'>(initialTab);
  const [seed, setSeed] = useState(42);
  const [alignedOnly, setAlignedOnly] = useState(true);

  const generatedTxs = [0, 1, 2, 3].map((i) => {
    const raw = (seed * 1103515245 + i * 12345) & 0xffff;
    const addr = alignedOnly ? raw & 0xfffc : raw;
    const burst = ((raw >> 3) % 15) + 1;
    const rw = (raw & 1) === 1 ? 'WRITE' : 'READ';
    return { id: i + 1, addr: `0x${addr.toString(16).toUpperCase().padStart(4, '0')}`, burst, rw };
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'rand' as const, label: 'SV Constrained-Random' },
          { id: 'uvm' as const, label: 'UVM Component Flow' },
          { id: 'python' as const, label: 'Python / DPI-C Analytics' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium ${
              tab === t.id
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'rand' && (
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSeed((s) => s + 17)}
                className="cursor-pointer rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Randomize (New Seed)
              </button>
              <span className="font-mono text-xs text-slate-400">+ntb_random_seed={seed}</span>
            </div>
            <button
              type="button"
              onClick={() => setAlignedOnly((v) => !v)}
              className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-[11px] ${
                alignedOnly
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/50 bg-amber-500/10 text-amber-300'
              }`}
            >
              Constraint addr[1:0]==0: {alignedOnly ? 'ON' : 'OFF'}
            </button>
          </div>
          <div className="grid gap-2 sm:grid-cols-4">
            {generatedTxs.map((tx) => (
              <div key={tx.id} className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5 font-mono text-xs">
                <div className="text-[10px] text-slate-500">TX #{tx.id}</div>
                <div className="mt-1 font-bold text-emerald-300">{tx.rw}</div>
                <div className="text-slate-200">ADDR {tx.addr}</div>
                <div className="text-slate-400">LEN {tx.burst}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'uvm' && (
        <div className="grid gap-2 rounded-lg border border-slate-800 bg-[#0B0F17] p-4 sm:grid-cols-4 text-center">
          {[
            { name: 'uvm_sequence', desc: 'Generates randomized axi_tx items' },
            { name: 'uvm_driver', desc: 'Converts items into pin toggles on vif' },
            { name: 'uvm_monitor', desc: 'Observes pins & broadcasts via TLM AP' },
            { name: 'uvm_scoreboard', desc: 'Checks DUT vs DPI-C golden model' },
          ].map((c) => (
            <div key={c.name} className="rounded-lg border border-emerald-500/30 bg-[#0E1420] p-3">
              <div className="font-mono text-xs font-bold text-emerald-300">{c.name}</div>
              <div className="mt-1 text-[11px] text-slate-300">{c.desc}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'python' && (
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4 space-y-2">
          <div className="font-mono text-xs text-emerald-300">
            Simulated Python Nightly Regression Summary (1,000 Seeds Parsed in 0.4s)
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="font-mono text-[10px] text-slate-400">PASS RATE</div>
              <div className="font-mono text-base font-bold text-emerald-400">99.7%</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="font-mono text-[10px] text-slate-400">UNIQUE SIGNATURES</div>
              <div className="font-mono text-base font-bold text-amber-300">1 Bug (3 seeds)</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="font-mono text-[10px] text-slate-400">MERGED COVERAGE</div>
              <div className="font-mono text-base font-bold text-sky-300">98.4%</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Section 4 Lab: Tcl / Bash / AWK Timing Report Automation Filter         */
/* -------------------------------------------------------------------------- */
const SAMPLE_PATHS = [
  { endpoint: 'u_cpu/alu_reg[31]/D', vt: 'SVT', slack: -0.085, status: 'VIOLATED' },
  { endpoint: 'u_cpu/pc_reg[12]/D', vt: 'LVT', slack: 0.142, status: 'MET' },
  { endpoint: 'u_dma/fifo_wr_ptr[4]/D', vt: 'HVT', slack: -0.032, status: 'VIOLATED' },
  { endpoint: 'u_noc/arb_gnt_reg[2]/D', vt: 'SVT', slack: 0.064, status: 'MET' },
  { endpoint: 'u_mac/mult_out_reg[15]/D', vt: 'HVT', slack: -0.118, status: 'VIOLATED' },
];

const ScriptingAutomationLab: React.FC = () => {
  const [filterMode, setFilterMode] = useState<'all' | 'violated' | 'hvt-violated'>('violated');

  const filtered = SAMPLE_PATHS.filter((p) => {
    if (filterMode === 'violated') return p.slack < 0;
    if (filterMode === 'hvt-violated') return p.slack < 0 && p.vt === 'HVT';
    return true;
  });

  const wns = filtered.reduce((m, p) => Math.min(m, p.slack), 0);
  const tns = filtered.reduce((s, p) => s + (p.slack < 0 ? p.slack : 0), 0);

  const cmdPreview =
    filterMode === 'all'
      ? 'report_timing -max_paths 5  # Tcl: show all paths'
      : filterMode === 'violated'
      ? "awk '/VIOLATED/ { tns+=$NF; print $0 }' sta.rpt  # Filter slack < 0"
      : 'get_cells -filter "ref_name=~*HVT* && slack < 0"  # PrimeTime Tcl ECO target!';

  return (
    <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all' as const, label: 'All Paths' },
          { id: 'violated' as const, label: 'AWK: Violating Paths Only' },
          { id: 'hvt-violated' as const, label: 'Tcl: Slow HVT Violators (ECO Candidates)' },
        ].map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => setFilterMode(btn.id)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium ${
              filterMode === btn.id
                ? 'border-violet-500 bg-violet-500/15 text-violet-300'
                : 'border-slate-800 bg-[#0E1420] text-slate-400 hover:text-white'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <div className="rounded border border-slate-800 bg-[#080C14] px-3 py-2 font-mono text-xs text-violet-300">
        $ {cmdPreview}
      </div>

      <div className="space-y-1.5 font-mono text-xs">
        {filtered.map((p) => (
          <div
            key={p.endpoint}
            className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-800 bg-[#0E1420] px-3 py-2"
          >
            <span className="text-slate-200">{p.endpoint}</span>
            <div className="flex items-center gap-3">
              <span className="text-slate-400">{p.vt}</span>
              <span className={p.slack < 0 ? 'font-bold text-rose-400' : 'text-emerald-400'}>
                {p.slack.toFixed(3)} ns ({p.status})
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap justify-between border-t border-slate-800 pt-2.5 font-mono text-xs text-slate-300">
        <span>Matched: {filtered.length} paths</span>
        <span className="text-amber-300">
          WNS: {wns.toFixed(3)} ns · TNS: {tns.toFixed(3)} ns
        </span>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Section 5 Lab: Interactive VLSI File Format Inspector                   */
/* -------------------------------------------------------------------------- */
const FORMAT_CATALOG = [
  {
    ext: '.lib',
    name: 'Liberty Timing & Power Library',
    producer: 'Foundry SPICE Characterization',
    consumer: 'Synthesis, P&R, STA, Power Tools',
    snippet: 'cell (NAND2_X1) { area: 0.64; pin(Y) { function: "!(A & B)"; } }',
  },
  {
    ext: '.sdc',
    name: 'Synopsys Design Constraints',
    producer: 'RTL / STA Engineers',
    consumer: 'Synthesis, CTS, P&R, Sign-Off STA',
    snippet: 'create_clock -name clk -period 0.50 [get_ports clk_i]',
  },
  {
    ext: '.lef / .def',
    name: 'Library & Design Exchange Formats',
    producer: 'Foundry (LEF) / P&R Tools (DEF)',
    consumer: 'Floorplan, Placement, Routing, Extraction',
    snippet: 'COMPONENTS 482910 ; - U_ALU_01 NAND2_X1 + PLACED ( 1420 880 ) N ;',
  },
  {
    ext: '.spef',
    name: 'Standard Parasitic Exchange Format',
    producer: 'StarRC / Quantus Extraction',
    consumer: 'PrimeTime / Tempus Sign-Off STA',
    snippet: '*D_NET u_cpu/net_42 0.0184\n*RES 1 u_cpu/net_42:1 u_cpu/net_42:2 14.2',
  },
  {
    ext: '.oas / .gds',
    name: 'OASIS / GDSII Mask Geometry',
    producer: 'Physical Design Stream-Out',
    consumer: 'Calibre DRC/LVS & Foundry Mask Prep',
    snippet: 'BINARY POLYGON STREAM: Layer 31 (Metal1), Layer 32 (Via1), Layer 33 (Metal2)...',
  },
  {
    ext: '.stil / .stdf',
    name: 'ATE Test Vectors & Yield Logs',
    producer: 'DFT ATPG (STIL) / Factory ATE (STDF)',
    consumer: 'Advantest/Teradyne ATE & Yield Analytics',
    snippet: 'Pattern "scan_01" { V { clk=P; scan_en=1; scan_in=1; scan_out=H; } }',
  },
];

const FileFormatInspectorLab: React.FC = () => {
  const [selectedExt, setSelectedExt] = useState('.sdc');
  const active = FORMAT_CATALOG.find((f) => f.ext === selectedExt) ?? FORMAT_CATALOG[0];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {FORMAT_CATALOG.map((fmt) => (
          <button
            key={fmt.ext}
            type="button"
            onClick={() => setSelectedExt(fmt.ext)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold ${
              selectedExt === fmt.ext
                ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
            }`}
          >
            {fmt.ext}
          </button>
        ))}
      </div>

      <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
        <div className="text-sm font-bold text-white">
          {active.ext} — {active.name}
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
          <div className="rounded border border-slate-800 bg-[#0E1420] p-2.5">
            <span className="font-mono text-[10px] uppercase text-sky-400">Written By: </span>
            <span className="text-slate-200">{active.producer}</span>
          </div>
          <div className="rounded border border-slate-800 bg-[#0E1420] p-2.5">
            <span className="font-mono text-[10px] uppercase text-emerald-400">Read By: </span>
            <span className="text-slate-200">{active.consumer}</span>
          </div>
        </div>
        <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#080C14] p-3 font-mono text-xs text-cyan-200">
          {active.snippet}
        </pre>
      </div>
    </div>
  );
};

export const VlsiCodingInteractiveLab: React.FC<VlsiCodingInteractiveLabProps> = ({ topic }) => {
  const renderLab = () => {
    switch (topic.labKind) {
      case 'sw-vs-hdl-explorer':
        return <SwVsHdlExplorerLab />;
      case 'hdl-live-compare':
        return <HdlLiveCompareLab topicNumber={topic.number} />;
      case 'verification-lang-lab':
        return <VerificationLangLab topicNumber={topic.number} />;
      case 'scripting-automation-lab':
        return <ScriptingAutomationLab />;
      case 'file-format-inspector':
        return <FileFormatInspectorLab />;
      default:
        return <SwVsHdlExplorerLab />;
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
            Interactive Engineering Sandbox
          </span>
          <h3 className="text-base font-semibold text-white">{topic.labTitle}</h3>
          <p className="mt-0.5 text-xs text-slate-400">{topic.labPrompt}</p>
        </div>
      </div>

      {renderLab()}
    </section>
  );
};
