import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Layers,
  Server,
  Sliders,
  Terminal,
  Wrench,
} from 'lucide-react';
import type { EdaTopic } from '../../data/edaTools/index.ts';

interface EdaToolsInteractiveLabProps {
  topic: EdaTopic;
}

/* ========================================================================= */
/* LAB 1: EDA TOOLCHAIN & DATABASE EXPLORER (Section 1)                      */
/* ========================================================================= */
interface ToolchainStage {
  id: string;
  label: string;
  commercial: string;
  openSource: string;
  dbFormat: string;
  typicalRam: string;
  inputs: string;
  outputs: string;
  cmdCommercial: string;
  cmdOpen: string;
}

const TOOLCHAIN_STAGES: ToolchainStage[] = [
  {
    id: 'pdk-setup',
    label: 'PDK & Libraries',
    commercial: 'Library Compiler (lc_shell) / Cadence Liberate',
    openSource: 'SkyWater SKY130 / Open_PDKs / Volare',
    dbFormat: 'NDM / OpenAccess (.oa) / Compiled .db',
    typicalRam: '4 – 16 GB',
    inputs: 'Liberty (.lib), Abstract (.lef), Techfile (.tf), SPICE Models',
    outputs: 'Unified reference library views for Synth, P&R & STA',
    cmdCommercial: 'lc_shell -x "read_lib sc9_ssg.lib; write_lib sc9_ssg -output sc9_ssg.db"',
    cmdOpen: 'volare enable --pdk sky130 bdc9412b3e468c102d01b7cf6337be06ec6e9c9a',
  },
  {
    id: 'fe-sim',
    label: 'Front-End Sim & Lint',
    commercial: 'Synopsys VCS + Verdi / Cadence Xcelium / SpyGlass',
    openSource: 'Verilator + GTKWave / Surfer / SymbiYosys',
    dbFormat: 'KDB + FSDB / SHM / FST Waveform & Coverage DB',
    typicalRam: '8 – 64 GB',
    inputs: 'SystemVerilog RTL (.sv), UVM Testbench, Filelist (.f)',
    outputs: 'Pass/Fail logs, FSDB waveforms, merged coverage DB',
    cmdCommercial: 'vcs -full64 -sverilog -kdb -f rtl.f tb_top.sv -R +fsdb+autoflush',
    cmdOpen: 'verilator --binary --trace-fst -Wall --top-module tb_top -f rtl.f',
  },
  {
    id: 'synth-dft',
    label: 'Synthesis & DFT',
    commercial: 'Synopsys DC NXT / Cadence Genus / Siemens Tessent',
    openSource: 'Yosys + ABC / Fault DFT',
    dbFormat: 'DDC / Synopsys NDM / Gate Verilog (.vg)',
    typicalRam: '32 – 128 GB',
    inputs: 'RTL (.sv), SDC timing constraints, UPF power intent, .lib/.db',
    outputs: 'Scan-inserted gate netlist (.vg), SCANDEF, SVF for LEC',
    cmdCommercial: 'dc_shell -f scripts/compile_ultra_dft.tcl',
    cmdOpen: 'yosys -p "read_verilog -sv rtl/*.sv; synth -top core; abc -liberty sc.lib"',
  },
  {
    id: 'pnr',
    label: 'Place & Route',
    commercial: 'Synopsys Fusion Compiler / Cadence Innovus / Aprisa',
    openSource: 'OpenROAD / OpenLane 2',
    dbFormat: 'NDM / Innovus .enc / OpenDB (.odb) + DEF',
    typicalRam: '64 – 512 GB',
    inputs: 'Gate netlist, Floorplan DEF, SCANDEF, SDC, LEF/LIB',
    outputs: 'Routed DEF & GDSII/OASIS layout, Post-Route Netlist',
    cmdCommercial: 'innovus -stylus -batch -files scripts/place_cts_route.tcl',
    cmdOpen: 'openroad -exit scripts/openroad_flow.tcl',
  },
  {
    id: 'signoff',
    label: 'Sign-Off (STA/DRC/LVS)',
    commercial: 'PrimeTime / Tempus / StarRC / Siemens Calibre',
    openSource: 'OpenSTA + Magic DRC + Netgen LVS + KLayout',
    dbFormat: 'SPEF Parasitics + OASIS/GDSII + SVRF Marker DB',
    typicalRam: '128 GB – 2 TB',
    inputs: 'Routed GDSII, CDL/Verilog netlist, SPEF, Foundry SVRF rules',
    outputs: 'Clean WNS ≥ 0 STA, 0 DRC, CORRECT LVS tape-out sign-off',
    cmdCommercial: 'calibre -drc -hier -turbo 32 rules/n5_drc.svrf && pt_shell -f sta.tcl',
    cmdOpen: 'sta scripts/signoff.tcl && magic -dnull -noconsole scripts/drc.tcl',
  },
];

const EdaFlowWorkbench: React.FC = () => {
  const [stageIdx, setStageIdx] = useState(0);
  const [ecosystem, setEcosystem] = useState<'commercial' | 'open'>('commercial');
  const stage = TOOLCHAIN_STAGES[stageIdx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {TOOLCHAIN_STAGES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStageIdx(idx)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                stageIdx === idx
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-200'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
              }`}
            >
              {idx + 1}. {s.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B0F17] p-1">
          <button
            type="button"
            onClick={() => setEcosystem('commercial')}
            className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
              ecosystem === 'commercial'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Commercial Suite
          </button>
          <button
            type="button"
            onClick={() => setEcosystem('open')}
            className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
              ecosystem === 'open'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Open-Source Suite
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">
            Active EDA Tools ({ecosystem === 'commercial' ? 'Industry Production' : 'Open Silicon'})
          </div>
          <div className="mt-1.5 text-sm font-semibold text-white">
            {ecosystem === 'commercial' ? stage.commercial : stage.openSource}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-800 pt-3 text-xs">
            <div>
              <span className="font-mono text-[10px] uppercase text-slate-500">Database Format</span>
              <div className="mt-0.5 font-mono text-slate-200">{stage.dbFormat}</div>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase text-slate-500">Typical Server RAM</span>
              <div className="mt-0.5 font-mono tabular-nums text-amber-300">{stage.typicalRam}</div>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="space-y-2.5 text-xs">
            <div>
              <span className="font-mono text-[10px] uppercase text-sky-400">Primary Inputs</span>
              <p className="mt-0.5 text-slate-300">{stage.inputs}</p>
            </div>
            <div className="border-t border-slate-800 pt-2.5">
              <span className="font-mono text-[10px] uppercase text-emerald-400">Verified Outputs</span>
              <p className="mt-0.5 text-slate-300">{stage.outputs}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#080C14] p-3.5">
        <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase text-slate-400">
          <Terminal className="h-3.5 w-3.5 text-emerald-400" />
          <span>Sample Linux Batch Invocation</span>
        </div>
        <pre className="mt-2 overflow-x-auto font-mono text-xs text-emerald-200">
          $ {ecosystem === 'commercial' ? stage.cmdCommercial : stage.cmdOpen}
        </pre>
      </div>
    </div>
  );
};

/* ========================================================================= */
/* LAB 2: FRONT-END VERIFICATION & BUG-CATCHER LAB (Section 2)               */
/* ========================================================================= */
type FrontEndMode = 'lint' | 'cdc' | 'formal' | 'uvm';

const FrontEndDebugLab: React.FC<{ topicId: string }> = ({ topicId }) => {
  const defaultMode: FrontEndMode =
    topicId === 'lint-cdc-rdc-analysis-tools'
      ? 'cdc'
      : topicId === 'formal-verification-equivalence-tools'
        ? 'formal'
        : topicId === 'functional-verification-uvm-tools'
          ? 'uvm'
          : 'lint';

  const [mode, setMode] = useState<FrontEndMode>(defaultMode);
  const [hasDefaultBranch, setHasDefaultBranch] = useState(false);
  const [hasTwoFfSync, setHasTwoFfSync] = useState(false);
  const [hasComboBeforeSync, setHasComboBeforeSync] = useState(true);
  const [arbiterMutexFix, setArbiterMutexFix] = useState(false);
  const [uvmSeeds, setUvmSeeds] = useState(40);

  useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode]);

  const uvmFuncCov = Math.min(100, Math.round(58 + Math.log2(uvmSeeds + 1) * 7.2));
  const uvmCodeCov = Math.min(100, Math.round(68 + Math.log2(uvmSeeds + 1) * 5.6));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['lint', 'RTL Lint Inspector'],
            ['cdc', 'CDC Synchronizer Audit'],
            ['formal', 'Formal SVA Prover'],
            ['uvm', 'UVM Coverage Closure'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setMode(key)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === key
                ? 'border-sky-500 bg-sky-500/15 text-sky-200'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'lint' && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-[#080C14] p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase text-sky-400">RTL Combinational Block</span>
              <button
                type="button"
                onClick={() => setHasDefaultBranch((v) => !v)}
                className="cursor-pointer rounded-md border border-sky-500/50 bg-sky-500/10 px-2.5 py-1 text-xs font-semibold text-sky-300 hover:bg-sky-500/20"
              >
                {hasDefaultBranch ? 'Remove Default Assignment' : 'Add Default Assignment'}
              </button>
            </div>
            <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-slate-200">
{`always_comb begin
${hasDefaultBranch ? '  next_en = 1\'b0;  // Clean default prevents latch!\n' : ''}  if (req_valid && !busy)
    next_en = 1'b1;
end`}
            </pre>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold">
              {hasDefaultBranch ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-300">LINT PASS · 0 Inferred Latches</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 text-rose-400" />
                  <span className="text-rose-300">LINT ERROR (W18) · Inferred Latch on `next_en`</span>
                </>
              )}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {hasDefaultBranch
                ? 'Every execution path assigns `next_en`, so synthesis builds pure combinational AND logic matching simulation 100%.'
                : 'When `req_valid && !busy` is false, `next_en` holds its old value. Synthesis inserts an unintended level-sensitive latch that complicates STA and DFT.'}
            </p>
          </div>
        </div>
      )}

      {mode === 'cdc' && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
            <div className="font-mono text-[11px] uppercase text-sky-400">
              Crossing: clk_a (500 MHz) → clk_b (133 MHz async)
            </div>
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-[#0E1420] p-3 text-xs text-slate-200">
              <span>Insert 2-FF Synchronizer in `clk_b`</span>
              <input
                type="checkbox"
                checked={hasTwoFfSync}
                onChange={(e) => setHasTwoFfSync(e.target.checked)}
                className="h-4 w-4 accent-emerald-400"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-[#0E1420] p-3 text-xs text-slate-200">
              <span>Keep AND-gate Combinational Logic Before Crossing</span>
              <input
                type="checkbox"
                checked={hasComboBeforeSync}
                onChange={(e) => setHasComboBeforeSync(e.target.checked)}
                className="h-4 w-4 accent-amber-400"
              />
            </label>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold">
              {hasTwoFfSync && !hasComboBeforeSync ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-300">CDC CLEAN · Glitch-Free Registered 2-FF Sync</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 text-rose-400" />
                  <span className="text-rose-300">
                    {!hasTwoFfSync
                      ? 'CDC CRITICAL · Unsynchronized Metastability Crossing'
                      : 'CDC ERROR · Combinational Glitch Logic Before Synchronizer'}
                  </span>
                </>
              )}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {!hasTwoFfSync
                ? 'Without a 2-stage synchronizer, setup/hold violations across asynchronous clocks propagate metastable X pulses directly into downstream logic.'
                : hasComboBeforeSync
                  ? 'Even with a 2-FF synchronizer, combinational gates before the crossing can emit transient glitches that `clk_b` samples as false transitions. Register the source signal in `clk_a` first!'
                  : 'Source flop launches a clean glitch-free transition in `clk_a`, and two back-to-back synchronizer flops in `clk_b` maximize Mean Time Between Failures (MTBF).'}
            </p>
          </div>
        </div>
      )}

      {mode === 'formal' && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-[#080C14] p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase text-sky-400">SVA Safety Property</span>
              <button
                type="button"
                onClick={() => setArbiterMutexFix((v) => !v)}
                className="cursor-pointer rounded-md border border-sky-500/50 bg-sky-500/10 px-2.5 py-1 text-xs font-semibold text-sky-300 hover:bg-sky-500/20"
              >
                {arbiterMutexFix ? 'Inject Priority Bug' : 'Apply Priority Mask Fix'}
              </button>
            </div>
            <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-slate-200">
{`// Property: Never grant Master 0 and Master 1 on the same cycle
assert property (@(posedge clk) disable iff (!rst_n)
  $onehot0(gnt)
);
// RTL Grant Logic:
assign gnt[0] = req[0];
assign gnt[1] = ${arbiterMutexFix ? 'req[1] & ~req[0]; // Fixed!' : 'req[1]; // Bug when both assert!'}`}
            </pre>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold">
              {arbiterMutexFix ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-300">FORMAL VERDICT: PROVEN (Infinite Cycles)</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 text-rose-400" />
                  <span className="text-rose-300">FORMAL VERDICT: CEX FOUND AT CYCLE 2</span>
                </>
              )}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {arbiterMutexFix
                ? 'The SAT/SMT solver exhaustively proved that `gnt` is mutually exclusive (`$onehot0`) across every possible combination of `req[1:0]` for all clock cycles.'
                : 'Shortest Counterexample (CEX): At Cycle 2, solver sets `req = 2\'b11` → `gnt = 2\'b11`, breaking bus mutual exclusion without writing a single directed test!'}
            </p>
          </div>
        </div>
      )}

      {mode === 'uvm' && (
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label htmlFor="uvm-seeds-slider" className="font-medium text-slate-200">
              Constrained-Random Regression Seeds:{' '}
              <span className="font-mono font-bold tabular-nums text-sky-400">{uvmSeeds} seeds</span>
            </label>
            <span className="font-mono text-xs text-slate-400">
              {uvmFuncCov >= 98 ? 'VERDICT: CLOSURE READY' : 'VERDICT: HOLES REMAINING'}
            </span>
          </div>
          <input
            id="uvm-seeds-slider"
            type="range"
            min={1}
            max={120}
            value={uvmSeeds}
            onChange={(e) => setUvmSeeds(Number(e.target.value))}
            className="w-full accent-sky-400"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Code Coverage (Line/Branch/FSM)</span>
                <span className="font-mono font-semibold tabular-nums text-white">{uvmCodeCov}%</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full bg-sky-400" style={{ width: `${uvmCodeCov}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Functional Coverage (`covergroup` bins)</span>
                <span className="font-mono font-semibold tabular-nums text-emerald-300">
                  {uvmFuncCov}%
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full bg-emerald-400" style={{ width: `${uvmFuncCov}%` }} />
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-400">
            Notice diminishing returns: random seeds quickly raise coverage from 60% to ~95%, while the
            final 2%–5% corner cases require targeted UVM constraints or formal proofs.
          </p>
        </div>
      )}
    </div>
  );
};

/* ========================================================================= */
/* LAB 3: SYNTHESIS, P&R & STA TIMING CLOSURE LAB (Section 3)                */
/* ========================================================================= */
const PnrStaOptimizerLab: React.FC = () => {
  const [freqMhz, setFreqMhz] = useState(1400);
  const [vtMix, setVtMix] = useState<'HVT' | 'SVT' | 'LVT'>('SVT');
  const [clockSkewPs, setClockSkewPs] = useState(25);
  const [wireCongestionPct, setWireCongestionPct] = useState(20);

  const clockPeriodPs = Math.round(1_000_000 / freqMhz);
  const ck2qPs = vtMix === 'LVT' ? 42 : vtMix === 'SVT' ? 58 : 78;
  const comboLogicPs = vtMix === 'LVT' ? 355 : vtMix === 'SVT' ? 445 : 565;
  const wireRcPs = Math.round(95 + wireCongestionPct * 2.4);
  const setupTimePs = 32;
  const holdTimePs = 18;

  const dataArrivalPs = ck2qPs + comboLogicPs + wireRcPs;
  const requiredSetupPs = clockPeriodPs - setupTimePs - clockSkewPs;
  const setupSlackPs = requiredSetupPs - dataArrivalPs;

  // Shortest fast-path approximation for Hold check
  const minPathDelayPs = Math.round(ck2qPs * 0.72 + 12);
  const holdSlackPs = minPathDelayPs - (holdTimePs + clockSkewPs);

  const leakageMw = vtMix === 'LVT' ? 48 : vtMix === 'SVT' ? 19 : 7;
  const dynamicMw = Math.round((freqMhz / 1000) * 115 + wireCongestionPct * 0.6);
  const totalPowerMw = leakageMw + dynamicMw;
  const drcRisk =
    wireCongestionPct > 65 ? 'HIGH (Detours & Shorts)' : wireCongestionPct > 40 ? 'MODERATE' : 'LOW (Clean)';

  const setupPass = setupSlackPs >= 0;
  const holdPass = holdSlackPs >= 0;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Controls */}
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase text-amber-400">
            <Sliders className="h-3.5 w-3.5" />
            <span>Implementation &amp; STA Knobs</span>
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">Target Clock Frequency</span>
              <span className="font-mono font-bold tabular-nums text-white">
                {freqMhz} MHz ({clockPeriodPs} ps period)
              </span>
            </div>
            <input
              type="range"
              min={800}
              max={2000}
              step={50}
              value={freqMhz}
              onChange={(e) => setFreqMhz(Number(e.target.value))}
              className="mt-1 w-full accent-amber-400"
            />
          </div>

          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="text-slate-300">Standard-Cell Threshold Voltage (Multi-Vt)</span>
              <span className="font-mono text-amber-300">{vtMix}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['HVT', 'SVT', 'LVT'] as const).map((vt) => (
                <button
                  key={vt}
                  type="button"
                  onClick={() => setVtMix(vt)}
                  className={`cursor-pointer rounded-md border py-1.5 font-mono text-xs font-semibold transition-colors ${
                    vtMix === vt
                      ? 'border-amber-500 bg-amber-500/15 text-amber-200'
                      : 'border-slate-800 bg-[#0E1420] text-slate-400 hover:text-white'
                  }`}
                >
                  {vt} ({vt === 'LVT' ? 'Fast' : vt === 'SVT' ? 'Balanced' : 'Low Leak'})
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">CTS Clock Skew Uncertainty</span>
              <span className="font-mono font-bold tabular-nums text-white">{clockSkewPs} ps</span>
            </div>
            <input
              type="range"
              min={5}
              max={65}
              step={5}
              value={clockSkewPs}
              onChange={(e) => setClockSkewPs(Number(e.target.value))}
              className="mt-1 w-full accent-amber-400"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">Routing Congestion / Wire RC Detour</span>
              <span className="font-mono font-bold tabular-nums text-white">{wireCongestionPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={85}
              step={5}
              value={wireCongestionPct}
              onChange={(e) => setWireCongestionPct(Number(e.target.value))}
              className="mt-1 w-full accent-amber-400"
            />
          </div>
        </div>

        {/* Live STA Readouts */}
        <div className="flex flex-col justify-between space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
              <div className="font-mono text-[10px] uppercase text-slate-400">Setup Slack (WNS)</div>
              <div
                className={`mt-1 font-mono text-lg font-bold tabular-nums ${
                  setupPass ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {setupSlackPs >= 0 ? `+${setupSlackPs}` : setupSlackPs} ps
              </div>
              <div className="mt-0.5 font-mono text-[10px] font-semibold text-slate-300">
                {setupPass ? 'PASS · MEETS FREQ' : 'VIOLATION · TOO SLOW'}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
              <div className="font-mono text-[10px] uppercase text-slate-400">Hold Slack (Min)</div>
              <div
                className={`mt-1 font-mono text-lg font-bold tabular-nums ${
                  holdPass ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {holdSlackPs >= 0 ? `+${holdSlackPs}` : holdSlackPs} ps
              </div>
              <div className="mt-0.5 font-mono text-[10px] font-semibold text-slate-300">
                {holdPass ? 'PASS · SAFE' : 'VIOLATION · ADD DEL BUF'}
              </div>
            </div>
          </div>

          {/* Timing Path Delay Breakdown Bar */}
          <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
            <div className="flex justify-between font-mono text-[10px] uppercase text-slate-400">
              <span>Critical Path Delay Breakdown ({dataArrivalPs} ps)</span>
              <span>Budget: {requiredSetupPs} ps</span>
            </div>
            <div className="mt-2 flex h-4 w-full overflow-hidden rounded bg-slate-900">
              <div
                className="bg-sky-400"
                style={{ width: `${Math.min(100, (ck2qPs / Math.max(clockPeriodPs, dataArrivalPs)) * 100)}%` }}
                title={`Clock-to-Q: ${ck2qPs} ps`}
              />
              <div
                className="bg-amber-400"
                style={{ width: `${Math.min(100, (comboLogicPs / Math.max(clockPeriodPs, dataArrivalPs)) * 100)}%` }}
                title={`Combo Logic: ${comboLogicPs} ps`}
              />
              <div
                className="bg-rose-400"
                style={{ width: `${Math.min(100, (wireRcPs / Math.max(clockPeriodPs, dataArrivalPs)) * 100)}%` }}
                title={`Wire RC: ${wireRcPs} ps`}
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-3 font-mono text-[10px] text-slate-300">
              <span>Ck→Q: {ck2qPs} ps</span>
              <span>Logic: {comboLogicPs} ps</span>
              <span>Wire RC: {wireRcPs} ps</span>
              <span>Setup+Skew: {setupTimePs + clockSkewPs} ps</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-slate-800 pt-2.5 text-xs">
            <div>
              <span className="font-mono text-[10px] uppercase text-slate-500">Est. Total Power</span>
              <div className="font-mono font-semibold tabular-nums text-white">
                {totalPowerMw} mW (Leak {leakageMw} mW)
              </div>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase text-slate-500">DRC / Routing Risk</span>
              <div className="font-mono font-semibold text-amber-300">{drcRisk}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================= */
/* LAB 4: SPECIALIST SEMICONDUCTOR BENCH (Section 4)                         */
/* ========================================================================= */
type SpecialistBench = 'ams' | 'fpga' | 'sram' | 'shmoo';

const SpecialistToolsLab: React.FC<{ topicId: string }> = ({ topicId }) => {
  const defaultBench: SpecialistBench =
    topicId === 'fpga-design-prototyping-tools'
      ? 'fpga'
      : topicId === 'memory-design-characterization-tools'
        ? 'sram'
        : topicId === 'post-silicon-validation-failure-analysis-tools'
          ? 'shmoo'
          : 'ams';

  const [bench, setBench] = useState<SpecialistBench>(defaultBench);
  const [corner, setCorner] = useState<'SS' | 'TT' | 'FF'>('TT');
  const [fpgaPipelineDepth, setFpgaPipelineDepth] = useState(3);
  const [sramDepthK, setSramDepthK] = useState(4);
  const [sramColMux, setSramColMux] = useState<4 | 8 | 16>(8);
  const [shmooTempC, setShmooTempC] = useState<25 | 85 | 125>(25);

  useEffect(() => {
    setBench(defaultBench);
  }, [defaultBench]);

  const amsGainDb = corner === 'SS' ? 54.2 : corner === 'TT' ? 58.6 : 61.1;
  const amsUgbwGhz = corner === 'SS' ? 1.45 : corner === 'TT' ? 2.15 : 2.85;
  const amsPhaseMargin = corner === 'SS' ? 68 : corner === 'TT' ? 62 : 54;

  const fpgaFmax = Math.min(480, 155 + fpgaPipelineDepth * 62);
  const fpgaLutPct = Math.min(92, 34 + fpgaPipelineDepth * 5);

  const sramSizeKb = sramDepthK * 8; // 64-bit wide words = 8 bytes
  const sramAspect =
    sramColMux === 4 ? 'Tall / Narrow (2.2 : 1)' : sramColMux === 8 ? 'Balanced (1.1 : 1)' : 'Wide / Short (0.6 : 1)';
  const sramAccessPs = Math.round(310 + sramDepthK * 18 + (sramColMux === 16 ? 25 : 0));

  const shmooVolts = [0.85, 0.80, 0.75, 0.70, 0.65];
  const shmooFreqs = [1.2, 1.6, 2.0, 2.4, 2.8];
  const tempPenaltyV = shmooTempC === 125 ? 0.05 : shmooTempC === 85 ? 0.025 : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['ams', 'AMS SPICE Corner'],
            ['fpga', 'FPGA Fabric Estimator'],
            ['sram', 'SRAM Compiler'],
            ['shmoo', 'Post-Silicon Shmoo'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setBench(key)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              bench === key
                ? 'border-violet-500 bg-violet-500/15 text-violet-200'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-600 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {bench === 'ams' && (
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-violet-300">
              Differential Op-Amp Post-Layout SPICE PVT Sweep
            </span>
            <div className="flex gap-1.5">
              {(['SS', 'TT', 'FF'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCorner(c)}
                  className={`cursor-pointer rounded-md border px-3 py-1 font-mono text-xs font-semibold ${
                    corner === c
                      ? 'border-violet-500 bg-violet-500/20 text-violet-200'
                      : 'border-slate-800 bg-[#0E1420] text-slate-400 hover:text-white'
                  }`}
                >
                  {c} Corner
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
              <div className="font-mono text-[10px] uppercase text-slate-400">Open-Loop Gain</div>
              <div className="mt-1 font-mono text-lg font-bold tabular-nums text-white">
                {amsGainDb} dB
              </div>
              <div className="font-mono text-[10px] text-emerald-400">SPEC ≥ 52 dB · PASS</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
              <div className="font-mono text-[10px] uppercase text-slate-400">Unity-Gain Bandwidth</div>
              <div className="mt-1 font-mono text-lg font-bold tabular-nums text-violet-300">
                {amsUgbwGhz} GHz
              </div>
              <div className="font-mono text-[10px] text-slate-400">
                {corner === 'SS' ? 'Slowest Transistor Mobility' : corner === 'FF' ? 'Fastest Mobility' : 'Nominal'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
              <div className="font-mono text-[10px] uppercase text-slate-400">Phase Margin</div>
              <div
                className={`mt-1 font-mono text-lg font-bold tabular-nums ${
                  amsPhaseMargin >= 60 ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {amsPhaseMargin}°
              </div>
              <div className="font-mono text-[10px] text-slate-300">
                {amsPhaseMargin >= 60 ? 'STABLE (≥ 60°)' : 'MARGINAL · RINGING RISK'}
              </div>
            </div>
          </div>
        </div>
      )}

      {bench === 'fpga' && (
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-200">
              DSP Datapath Pipeline Stages:{' '}
              <strong className="font-mono text-violet-300">{fpgaPipelineDepth} stages</strong>
            </span>
            <span className="font-mono text-emerald-300">Est. Fmax: {fpgaFmax} MHz</span>
          </div>
          <input
            type="range"
            min={1}
            max={6}
            value={fpgaPipelineDepth}
            onChange={(e) => setFpgaPipelineDepth(Number(e.target.value))}
            className="w-full accent-violet-400"
          />
          <div className="grid gap-2.5 sm:grid-cols-3 text-xs">
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
              <div className="font-mono text-[10px] uppercase text-slate-500">LUT Utilization</div>
              <div className="mt-1 font-mono text-base font-bold tabular-nums text-white">
                {fpgaLutPct}%
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
              <div className="font-mono text-[10px] uppercase text-slate-500">BRAM36 / DSP48</div>
              <div className="mt-1 font-mono text-base font-bold tabular-nums text-violet-300">
                24 BRAM · 16 DSP
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
              <div className="font-mono text-[10px] uppercase text-slate-500">Timing Closure</div>
              <div className="mt-1 font-mono text-base font-bold text-emerald-400">
                {fpgaFmax >= 300 ? 'MET @ 300 MHz' : 'FAIL @ 300 MHz'}
              </div>
            </div>
          </div>
        </div>
      )}

      {bench === 'sram' && (
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">Memory Depth (× 64-bit word)</span>
                <span className="font-mono font-bold text-violet-300">
                  {sramDepthK * 1024} words ({sramSizeKb} KB)
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={8}
                value={sramDepthK}
                onChange={(e) => setSramDepthK(Number(e.target.value))}
                className="mt-1.5 w-full accent-violet-400"
              />
            </div>
            <div>
              <div className="mb-1.5 text-xs text-slate-300">Column Mux Folding</div>
              <div className="grid grid-cols-3 gap-1.5">
                {([4, 8, 16] as const).map((cm) => (
                  <button
                    key={cm}
                    type="button"
                    onClick={() => setSramColMux(cm)}
                    className={`cursor-pointer rounded-md border py-1 font-mono text-xs font-semibold ${
                      sramColMux === cm
                        ? 'border-violet-500 bg-violet-500/20 text-violet-200'
                        : 'border-slate-800 bg-[#0E1420] text-slate-400 hover:text-white'
                    }`}
                  >
                    CM{cm}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3 text-xs">
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
              <div className="font-mono text-[10px] uppercase text-slate-500">Floorplan Shape</div>
              <div className="mt-1 font-mono font-semibold text-white">{sramAspect}</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
              <div className="font-mono text-[10px] uppercase text-slate-500">Access Time (Taa)</div>
              <div className="mt-1 font-mono font-semibold tabular-nums text-violet-300">
                {sramAccessPs} ps
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
              <div className="font-mono text-[10px] uppercase text-slate-500">Emitted Views</div>
              <div className="mt-1 font-mono text-[11px] text-emerald-300">
                GDS · LEF · LIB · CDL · MBIST
              </div>
            </div>
          </div>
        </div>
      )}

      {bench === 'shmoo' && (
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-violet-300">
              Silicon Shmoo Plot: VDD (V) vs. Clock Frequency (GHz)
            </span>
            <div className="flex gap-1.5">
              {([25, 85, 125] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setShmooTempC(t)}
                  className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${
                    shmooTempC === t
                      ? 'border-violet-500 bg-violet-500/20 text-violet-200'
                      : 'border-slate-800 bg-[#0E1420] text-slate-400 hover:text-white'
                  }`}
                >
                  {t}°C
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse font-mono text-xs">
              <thead>
                <tr className="text-slate-400">
                  <th className="border border-slate-800 bg-[#0E1420] px-2 py-1.5 text-left">VDD \ Freq</th>
                  {shmooFreqs.map((f) => (
                    <th key={f} className="border border-slate-800 bg-[#0E1420] px-2 py-1.5 text-center">
                      {f.toFixed(1)} GHz
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shmooVolts.map((v) => (
                  <tr key={v}>
                    <td className="border border-slate-800 bg-[#0E1420] px-2 py-1.5 font-semibold text-slate-200">
                      {v.toFixed(2)} V
                    </td>
                    {shmooFreqs.map((f) => {
                      const reqV = 0.52 + f * 0.105 + tempPenaltyV;
                      const pass = v >= reqV;
                      return (
                        <td
                          key={`${v}-${f}`}
                          className={`border border-slate-800 px-2 py-1.5 text-center font-semibold ${
                            pass
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {pass ? 'PASS' : 'FAIL'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

/* ========================================================================= */
/* LAB 5: LINUX COMPUTE FARM & LICENSE QUEUE SIMULATOR (Section 5)           */
/* ========================================================================= */
const EdaInfraSchedulerLab: React.FC = () => {
  const [totalJobs, setTotalJobs] = useState(120);
  const [farmSlots, setFarmSlots] = useState(64);
  const [licenses, setLicenses] = useState(32);
  const [jobMinutes, setJobMinutes] = useState(15);

  const maxConcurrent = Math.max(1, Math.min(totalJobs, farmSlots, licenses));
  const waves = Math.ceil(totalJobs / maxConcurrent);
  const turnaroundMin = waves * jobMinutes;
  const computeUtilPct = Math.round((maxConcurrent / farmSlots) * 100);
  const licenseUtilPct = Math.round((maxConcurrent / licenses) * 100);

  const bottleneck =
    licenses < farmSlots && totalJobs > licenses
      ? 'LICENSE-BOUND (Idle CPU slots waiting on FlexLM seats)'
      : farmSlots < licenses && totalJobs > farmSlots
        ? 'COMPUTE-BOUND (Spare licenses waiting on LSF/Slurm nodes)'
        : 'BALANCED THROUGHPUT';

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase text-cyan-400">
            <Server className="h-3.5 w-3.5" />
            <span>LSF / Slurm Cluster &amp; FlexLM Config</span>
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">Pending Regression Jobs</span>
              <span className="font-mono font-bold tabular-nums text-white">{totalJobs} jobs</span>
            </div>
            <input
              type="range"
              min={10}
              max={300}
              step={10}
              value={totalJobs}
              onChange={(e) => setTotalJobs(Number(e.target.value))}
              className="mt-1 w-full accent-cyan-400"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">Available Linux Compute Slots</span>
              <span className="font-mono font-bold tabular-nums text-white">{farmSlots} slots</span>
            </div>
            <input
              type="range"
              min={8}
              max={160}
              step={8}
              value={farmSlots}
              onChange={(e) => setFarmSlots(Number(e.target.value))}
              className="mt-1 w-full accent-cyan-400"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">Floating EDA Licenses (FlexLM)</span>
              <span className="font-mono font-bold tabular-nums text-white">{licenses} seats</span>
            </div>
            <input
              type="range"
              min={4}
              max={160}
              step={4}
              value={licenses}
              onChange={(e) => setLicenses(Number(e.target.value))}
              className="mt-1 w-full accent-cyan-400"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">Avg Wall-Time per Job</span>
              <span className="font-mono font-bold tabular-nums text-white">{jobMinutes} min</span>
            </div>
            <input
              type="range"
              min={5}
              max={60}
              step={5}
              value={jobMinutes}
              onChange={(e) => setJobMinutes(Number(e.target.value))}
              className="mt-1 w-full accent-cyan-400"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
              <div className="font-mono text-[10px] uppercase text-slate-400">Active Parallel Jobs</div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-cyan-300">
                {maxConcurrent}
              </div>
              <div className="font-mono text-[10px] text-slate-400">
                {Math.max(0, totalJobs - maxConcurrent)} queued in PEND
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3">
              <div className="font-mono text-[10px] uppercase text-slate-400">Total Turnaround</div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-white">
                {turnaroundMin >= 60
                  ? `${(turnaroundMin / 60).toFixed(1)} hrs`
                  : `${turnaroundMin} min`}
              </div>
              <div className="font-mono text-[10px] text-slate-400">{waves} scheduling wave(s)</div>
            </div>
          </div>

          <div className="space-y-2">
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Compute Farm Utilization</span>
                <span className="font-mono font-semibold tabular-nums text-white">{computeUtilPct}%</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full bg-cyan-400" style={{ width: `${computeUtilPct}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">FlexLM License Utilization</span>
                <span className="font-mono font-semibold tabular-nums text-amber-300">
                  {licenseUtilPct}%
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full bg-amber-400" style={{ width: `${licenseUtilPct}%` }} />
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3 text-xs">
            <span className="font-mono text-[10px] uppercase text-cyan-400">Bottleneck Diagnosis</span>
            <div className="mt-0.5 font-mono font-semibold text-white">{bottleneck}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================= */
/* MAIN LAB ROUTER                                                           */
/* ========================================================================= */
export const EdaToolsInteractiveLab: React.FC<EdaToolsInteractiveLabProps> = ({ topic }) => {
  const icon =
    topic.labKind === 'eda-flow-workbench' ? (
      <Layers className="h-4 w-4 text-emerald-400" />
    ) : topic.labKind === 'frontend-debug-lab' ? (
      <Terminal className="h-4 w-4 text-sky-400" />
    ) : topic.labKind === 'pnr-sta-optimizer' ? (
      <Cpu className="h-4 w-4 text-amber-400" />
    ) : topic.labKind === 'specialist-tools-lab' ? (
      <Wrench className="h-4 w-4 text-violet-400" />
    ) : (
      <Server className="h-4 w-4 text-cyan-400" />
    );

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        {icon}
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Interactive Engineering Sandbox
          </span>
          <h3 className="text-base font-semibold text-white">{topic.labTitle}</h3>
        </div>
      </div>

      {topic.labKind === 'eda-flow-workbench' && <EdaFlowWorkbench />}
      {topic.labKind === 'frontend-debug-lab' && <FrontEndDebugLab topicId={topic.id} />}
      {topic.labKind === 'pnr-sta-optimizer' && <PnrStaOptimizerLab />}
      {topic.labKind === 'specialist-tools-lab' && <SpecialistToolsLab topicId={topic.id} />}
      {topic.labKind === 'eda-infra-scheduler' && <EdaInfraSchedulerLab />}
    </section>
  );
};
