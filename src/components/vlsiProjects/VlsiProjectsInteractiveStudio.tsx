import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Play, RotateCcw, Wrench } from 'lucide-react';
import type { VlsiProjectTopic } from '../../data/vlsiProjects/types.ts';
import { ProjectBlueprintStudio, BeginnerHardwareBuilder } from './VlsiProjectsBeginnerStudios.tsx';
import { IntermediateSubsystemStudio } from './VlsiProjectsSubsysStudios.tsx';

/* ============================================================================
 * STUDIO 4: RTL & VERIFICATION REGRESSION STUDIO (Projects 15-17)
 * ============================================================================ */
const RtlVerifProjectStudio: React.FC = () => {
  const [ipName, setIpName] = useState<'axi' | 'spi' | 'arb'>('arb');
  const [injectBug, setInjectBug] = useState(false);
  const [stageRun, setStageRun] = useState<'idle' | 'lint' | 'directed' | 'random'>('directed');

  const ipLabels = {
    axi: 'AXI4-Lite Register File',
    spi: 'SPI Master Controller',
    arb: 'Round-Robin Bus Arbiter',
  };

  const covPct = stageRun === 'random' ? (injectBug ? 84 : 100) : stageRun === 'directed' ? 68 : stageRun === 'lint' ? 0 : 0;
  const bugCaught = injectBug && (stageRun === 'directed' || stageRun === 'random');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(['arb', 'axi', 'spi'] as const).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setIpName(id)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs ${
                ipName === id
                  ? 'border-violet-500 bg-violet-500/15 text-violet-300'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
              }`}
            >
              {ipLabels[id]}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setInjectBug((v) => !v)}
          className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs ${
            injectBug
              ? 'border-rose-500 bg-rose-500/20 text-rose-300'
              : 'border-slate-700 bg-[#0B0F17] text-slate-400 hover:text-white'
          }`}
        >
          {injectBug ? 'Mutation RTL Bug: INJECTED' : 'Inject Corner-Case Bug'}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {([
          ['lint', '1. Run Verilator Lint'],
          ['directed', '2. Directed Tests + SVA'],
          ['random', '3. 100-Seed Random + Coverage Closure'],
        ] as const).map(([st, lbl]) => (
          <button
            key={st}
            type="button"
            onClick={() => setStageRun(st)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold ${
              stageRun === st
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-600'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#080C14] p-3.5 font-mono text-xs space-y-1.5">
        <div className="text-slate-400">$ make target={stageRun} IP={ipName}</div>
        <div className="text-emerald-400">[LINT] 0 inferred latches, 0 width truncation warnings on {ipLabels[ipName]}.</div>
        {stageRun !== 'lint' && stageRun !== 'idle' && (
          bugCaught ? (
            <div className="flex items-start gap-2 text-rose-300">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                [SVA + SCOREBOARD FAIL @ t=482ns] Corner-case bug caught! Simultaneous grant/backpressure mismatch flagged with exact seed #42.
              </span>
            </div>
          ) : (
            <div className="flex items-start gap-2 text-emerald-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                [{stageRun === 'random' ? '100 SEEDS PASSED' : 'DIRECTED PASS'}] 0 scoreboard mismatches, 0 SVA assertion failures.
              </span>
            </div>
          )
        )}
      </div>

      <div className="grid grid-cols-3 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 font-mono text-xs">
        <div>
          <div className="text-[10px] uppercase text-slate-500">Functional Coverage</div>
          <div className="mt-1 text-base font-bold tabular-nums text-violet-300">{covPct}%</div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-slate-500">SVA Assertions</div>
          <div className={`mt-1 text-sm font-bold ${bugCaught ? 'text-rose-400' : 'text-emerald-400'}`}>
            {bugCaught ? '1 FAILURE' : 'ALL CLEAN'}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-slate-500">Sign-Off Status</div>
          <div className={`mt-1 text-sm font-bold ${!bugCaught && covPct === 100 ? 'text-emerald-400' : 'text-amber-300'}`}>
            {!bugCaught && covPct === 100 ? 'VERIF CLOSED' : 'IN PROGRESS'}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * STUDIO 5: SYNTHESIS, STA & RTL-TO-GDSII CLOSURE STUDIO (Projects 18-19)
 * ============================================================================ */
const ImplClosureStudio: React.FC = () => {
  const [pdk, setPdk] = useState<'sky130' | 'asap7'>('sky130');
  const [targetMhz, setTargetMhz] = useState(160);
  const [pipelineOn, setPipelineOn] = useState(true);
  const [macroHalo, setMacroHalo] = useState(true);
  const [antennaFix, setAntennaFix] = useState(true);

  const baseCapMhz = pdk === 'asap7' ? 680 : 195;
  const effectiveMaxMhz = Math.round(baseCapMhz * (pipelineOn ? 1.45 : 0.82));
  const wnsPs = Math.round((1e6 / targetMhz) - (1e6 / effectiveMaxMhz));
  const drcErrors = (macroHalo ? 0 : 12) + (antennaFix ? 0 : 4);
  const dieAreaUm2 = pdk === 'asap7' ? (pipelineOn ? 4200 : 3600) : (pipelineOn ? 68400 : 59200);
  const signoffClean = wnsPs >= 0 && drcErrors === 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {([
            ['sky130', 'SkyWater 130nm PDK'],
            ['asap7', 'ASAP7 7nm Predictive PDK'],
          ] as const).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setPdk(id);
                setTargetMhz(id === 'asap7' ? 600 : 160);
              }}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs ${
                pdk === id
                  ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { lbl: 'Pipeline Stage', on: pipelineOn, set: () => setPipelineOn((v) => !v) },
            { lbl: 'Macro Halo', on: macroHalo, set: () => setMacroHalo((v) => !v) },
            { lbl: 'Antenna Diodes', on: antennaFix, set: () => setAntennaFix((v) => !v) },
          ].map((opt) => (
            <button
              key={opt.lbl}
              type="button"
              onClick={opt.set}
              className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-[11px] ${
                opt.on ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300' : 'border-slate-700 bg-[#0B0F17] text-slate-400'
              }`}
            >
              {opt.on ? 'ON: ' : 'OFF: '}
              {opt.lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
        <div className="flex justify-between font-mono text-xs">
          <span className="text-slate-400">SDC Target Clock Frequency</span>
          <span className="font-bold tabular-nums text-amber-300">{targetMhz} MHz</span>
        </div>
        <input
          type="range"
          min={pdk === 'asap7' ? 200 : 50}
          max={pdk === 'asap7' ? 1100 : 320}
          step={10}
          value={targetMhz}
          onChange={(e) => setTargetMhz(Number(e.target.value))}
          className="mt-2 w-full accent-amber-400"
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 font-mono text-xs">
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
          <div className="text-[10px] uppercase text-slate-500">Setup WNS</div>
          <div className={`mt-1 text-base font-bold tabular-nums ${wnsPs >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {wnsPs >= 0 ? '+' : ''}
            {wnsPs} ps
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
          <div className="text-[10px] uppercase text-slate-500">Die Core Area</div>
          <div className="mt-1 text-base font-bold tabular-nums text-cyan-300">{dieAreaUm2.toLocaleString()} µm²</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
          <div className="text-[10px] uppercase text-slate-500">Magic DRC Check</div>
          <div className={`mt-1 text-base font-bold tabular-nums ${drcErrors === 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {drcErrors} Violations
          </div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
          <div className="text-[10px] uppercase text-slate-500">GDSII Sign-Off</div>
          <div className={`mt-1 text-sm font-bold ${signoffClean ? 'text-emerald-400' : 'text-amber-300'}`}>
            {signoffClean ? 'GDSII READY' : 'NEEDS CLOSURE'}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * STUDIO 6: 8-MILESTONE MINI-SOC CAPSTONE TAPE-OUT CONSOLE (Project 20)
 * ============================================================================ */
const CapstoneChipStudio: React.FC = () => {
  const [step, setStep] = useState(1);

  const milestones = [
    { n: 1, title: 'SoC Spec & Mem Map', out: 'soc_spec.md', log: '[M1] Frozen 32-bit RV32I + 16KB SRAM + UART/FIFO + Timer memory map.' },
    { n: 2, title: 'RTL Integration', out: 'mini_soc_top.sv', log: '[M2] Integrated 18 RTL modules; Verilator lint passed with 0 warnings.' },
    { n: 3, title: 'Firmware & UVM Sim', out: 'cov_100pct.rpt', log: '[M3] Booted C firmware printing "HELLO SILICON" via UART; 0 SVA fails, 99.1% cov.' },
    { n: 4, title: 'DFT Scan Chain', out: 'soc_scan.v', log: '[M4] Inserted 4 balanced scan chains achieving 98.7% stuck-at fault coverage.' },
    { n: 5, title: 'Synthesis & LEC', out: 'soc_syn.v', log: '[M5] Yosys mapped 24,810 Sky130 standard cells; Formal LEC equivalence PASSED.' },
    { n: 6, title: 'Floorplan & CTS', out: 'soc_cts.def', log: '[M6] Placed 16KB OpenRAM macro with halo; clock skew closed at 29 ps.' },
    { n: 7, title: 'Detail Route & SPEF', out: 'soc_routed.spef', log: '[M7] TritonRoute closed M1–M5 routing with 0 opens, 0 shorts; SPEF extracted.' },
    { n: 8, title: 'Sign-Off & GDSII', out: 'mini_soc_final.gds', log: '[M8] Post-route OpenSTA Setup=+62ps, Hold=+24ps, Magic DRC=0, Netgen LVS=MATCH!' },
  ];

  const cur = milestones[step - 1];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {milestones.map((m) => (
            <button
              key={m.n}
              type="button"
              onClick={() => setStep(m.n)}
              className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
                m.n === step
                  ? 'border-rose-500 bg-rose-500/20 font-bold text-rose-200'
                  : m.n < step
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-500 hover:text-slate-300'
              }`}
            >
              M{m.n}. {m.title}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5">
          <button
            type="button"
            disabled={step >= 8}
            onClick={() => setStep((s) => Math.min(8, s + 1))}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-rose-500 px-3 py-1.5 font-mono text-xs font-bold text-white hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Play className="h-3.5 w-3.5" />
            Advance Milestone
          </button>
          <button
            type="button"
            onClick={() => setStep(1)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 font-mono text-xs text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="space-y-1.5 rounded-lg border border-slate-800 bg-[#080C14] p-3.5 font-mono text-xs">
        {milestones.slice(0, step).map((m) => (
          <div key={m.n} className={m.n === step ? 'text-rose-300' : 'text-emerald-400/80'}>
            {m.log}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 font-mono text-xs sm:grid-cols-4">
        <div>
          <div className="text-[10px] uppercase text-slate-500">Current Output</div>
          <div className="mt-1 font-bold text-cyan-300">{cur.out}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-slate-500">Completion</div>
          <div className="mt-1 font-bold tabular-nums text-emerald-400">{Math.round((step / 8) * 100)}% ({step}/8)</div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-slate-500">Target Silicon</div>
          <div className="mt-1 font-bold text-slate-200">Sky130 · 1.2 × 1.2 mm</div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-slate-500">Tape-Out Gate</div>
          <div className={`mt-1 font-bold ${step === 8 ? 'text-emerald-400' : 'text-amber-300'}`}>
            {step === 8 ? 'TAPE-OUT SIGNED OFF' : 'IN EXECUTION'}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * TOP-LEVEL INTERACTIVE PROJECT STUDIO WRAPPER (Routes all 20 Projects)
 * ============================================================================ */
export const VlsiProjectsInteractiveStudio: React.FC<{ topic: VlsiProjectTopic }> = ({ topic }) => {
  return (
    <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-emerald-400">
            <Wrench className="h-3.5 w-3.5" />
            <span>Interactive Project Build Studio</span>
          </div>
          <h3 className="mt-0.5 text-base font-semibold text-white">{topic.studioTitle}</h3>
        </div>
        <span className="font-mono text-[11px] text-slate-400">
          Hands-On Sandbox · Configure, simulate, and verify live
        </span>
      </div>

      {topic.studioKind === 'project-blueprint-studio' ? (
        <ProjectBlueprintStudio topic={topic} />
      ) : topic.studioKind === 'beginner-hardware-builder' ? (
        <BeginnerHardwareBuilder topic={topic} />
      ) : topic.studioKind === 'intermediate-subsystem-studio' ? (
        <IntermediateSubsystemStudio topic={topic} />
      ) : topic.studioKind === 'rtl-verif-project-studio' ? (
        <RtlVerifProjectStudio />
      ) : topic.studioKind === 'impl-closure-studio' ? (
        <ImplClosureStudio />
      ) : (
        <CapstoneChipStudio />
      )}
    </section>
  );
};
