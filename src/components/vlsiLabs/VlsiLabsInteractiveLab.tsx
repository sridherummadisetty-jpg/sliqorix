import React, { useState } from 'react';
import { CheckCircle2, Play, RotateCcw, Sliders } from 'lucide-react';
import type { VlsiLabTopic } from '../../data/vlsiLabs/types.ts';
import { LabBenchSetupSim, SemiconductorSimSuite } from './VlsiLabsBenchAndSemiSims.tsx';
import { DigitalCircuitSimSuite, HdlVerifSimSuite } from './VlsiLabsDigitalAndHdlSims.tsx';

/* ============================================================================
 * SUITE 5: PHYSICAL DESIGN, SIGN-OFF & RTL-TO-GDSII CAPSTONE (Labs 18-20)
 * ============================================================================ */
const PhysicalChipSimSuite: React.FC<{ topic: VlsiLabTopic }> = ({ topic }) => {
  // Lab 18: Interactive 2D Silicon Die Canvas
  const [macroStyle, setMacroStyle] = useState<'edge' | 'center'>('edge');
  const [utilPct, setUtilPct] = useState(70);
  const [showPowerMesh, setShowPowerMesh] = useState(true);
  const [showClockTree, setShowClockTree] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(false);

  // Lab 19: STA, Power & Physical Verification Closure Workbench
  const [vdd, setVdd] = useState(0.85);
  const [freqGhz, setFreqGhz] = useState(1.1);
  const [fixHold, setFixHold] = useState(false);
  const [fixDrc, setFixDrc] = useState(false);
  const [fixLvs, setFixLvs] = useState(false);

  // Lab 20: 6-Stage RTL-to-GDSII Virtual Chip Tape-Out Console
  const [completedStage, setCompletedStage] = useState(1);

  /* --- Lab 18: Floorplanning, Placement & Routing Simulation Lab --- */
  if (topic.id === 'floorplan-placement-routing-sim-lab') {
    const baseOverflow = Math.max(0, (utilPct - 76) * 1.4) + (macroStyle === 'center' ? 8.5 : 0);
    const wirelengthMm = Math.round(420 + (utilPct - 55) * 4.2 + (macroStyle === 'center' ? 115 : 0));
    const status =
      baseOverflow <= 1.0
        ? 'ROUTABLE & CLEAN'
        : baseOverflow <= 8.0
        ? 'MODERATE CONGESTION'
        : 'SEVERE ROUTING OVERFLOW';
    const statusColor =
      baseOverflow <= 1.0 ? 'text-emerald-400' : baseOverflow <= 8.0 ? 'text-amber-300' : 'text-rose-400';

    const macros =
      macroStyle === 'edge'
        ? [
            { x: 26, y: 24, w: 96, h: 52, lbl: 'SRAM_0' },
            { x: 26, y: 124, w: 96, h: 52, lbl: 'SRAM_1' },
            { x: 478, y: 24, w: 96, h: 52, lbl: 'SRAM_2' },
            { x: 478, y: 124, w: 96, h: 52, lbl: 'SRAM_3' },
          ]
        : [
            { x: 205, y: 40, w: 85, h: 48, lbl: 'SRAM_0' },
            { x: 310, y: 40, w: 85, h: 48, lbl: 'SRAM_1' },
            { x: 205, y: 112, w: 85, h: 48, lbl: 'SRAM_2' },
            { x: 310, y: 112, w: 85, h: 48, lbl: 'SRAM_3' },
          ];

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {([
              ['edge', 'Edge Ring Macros (Recommended)'],
              ['center', 'Center Split Macros (Congested)'],
            ] as const).map(([st, lbl]) => (
              <button
                key={st}
                type="button"
                onClick={() => setMacroStyle(st)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs ${
                  macroStyle === st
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
              { lbl: 'Power Mesh', on: showPowerMesh, set: () => setShowPowerMesh((v) => !v) },
              { lbl: 'Clock H-Tree', on: showClockTree, set: () => setShowClockTree((v) => !v) },
              { lbl: 'Congestion Map', on: showHeatmap, set: () => setShowHeatmap((v) => !v) },
            ].map((ov) => (
              <button
                key={ov.lbl}
                type="button"
                onClick={ov.set}
                className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-[11px] ${
                  ov.on
                    ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
                    : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
                }`}
              >
                {ov.lbl}
              </button>
            ))}
          </div>
        </div>

        {/* 2D Silicon Die Canvas */}
        <div className="rounded-lg border border-slate-800 bg-[#080C14] p-3">
          <svg viewBox="0 0 600 200" className="h-auto w-full" role="img" aria-label="2D Silicon Die Floorplan Canvas">
            {/* Die boundary & core ring */}
            <rect x="8" y="8" width="584" height="184" rx="8" fill="#0b1220" stroke="#475569" strokeWidth="2" />
            <rect x="20" y="18" width="560" height="164" rx="4" fill="#0f172a" stroke="#1e293b" />

            {/* Standard cell density rows */}
            {Array.from({ length: 10 }, (_, r) => (
              <rect
                key={r}
                x="132"
                y={26 + r * 15}
                width={Math.round(3.36 * utilPct)}
                height="8"
                rx="1.5"
                fill="#38bdf8"
                opacity="0.18"
              />
            ))}

            {/* Power mesh overlay */}
            {showPowerMesh &&
              [90, 180, 270, 360, 450, 510].map((x) => (
                <line key={x} x1={x} y1="18" x2={x} y2="182" stroke="#f59e0b" strokeWidth="1.2" opacity="0.45" />
              ))}

            {/* Clock H-Tree overlay */}
            {showClockTree && (
              <g stroke="#22d3ee" strokeWidth="2" fill="none" opacity="0.85">
                <line x1="300" y1="100" x2="180" y2="100" />
                <line x1="300" y1="100" x2="420" y2="100" />
                <line x1="180" y1="54" x2="180" y2="146" />
                <line x1="420" y1="54" x2="420" y2="146" />
                <circle cx="300" cy="100" r="4.5" fill="#22d3ee" />
              </g>
            )}

            {/* Congestion Heatmap overlay */}
            {showHeatmap && (
              <g>
                <ellipse
                  cx="300"
                  cy="100"
                  rx={macroStyle === 'center' ? 115 : 70}
                  ry={macroStyle === 'center' ? 56 : 36}
                  fill={baseOverflow > 8 ? '#f43f5e' : baseOverflow > 1 ? '#f59e0b' : '#10b981'}
                  opacity="0.28"
                />
              </g>
            )}

            {/* SRAM Macros */}
            {macros.map((m) => (
              <g key={m.lbl}>
                <rect x={m.x} y={m.y} width={m.w} height={m.h} rx="4" fill="#1e1b4b" stroke="#818cf8" strokeWidth="1.8" />
                <text
                  x={m.x + m.w / 2}
                  y={m.y + m.h / 2 + 4}
                  textAnchor="middle"
                  fill="#c7d2fe"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="ui-monospace, monospace"
                >
                  {m.lbl}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div className="flex justify-between font-mono text-xs">
              <span className="text-slate-400">Standard-Cell Core Utilization</span>
              <span className="font-semibold tabular-nums text-amber-300">{utilPct}%</span>
            </div>
            <input
              type="range"
              min={55}
              max={90}
              step={1}
              value={utilPct}
              onChange={(e) => setUtilPct(Number(e.target.value))}
              className="mt-2 w-full accent-amber-400"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 font-mono text-xs">
            <div>
              <div className="text-[10px] text-slate-500">Status</div>
              <div className={`mt-1 text-[11px] font-bold ${statusColor}`}>{status}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500">Routing Overflow</div>
              <div className="mt-1 text-sm font-bold tabular-nums text-slate-100">{baseOverflow.toFixed(1)}%</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500">Wirelength</div>
              <div className="mt-1 text-sm font-bold tabular-nums text-cyan-300">{wirelengthMm} mm</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* --- Lab 19: STA, Power & Physical Verification Closure Workbench --- */
  if (topic.id === 'sta-power-physical-verif-lab') {
    const periodPs = 1000 / freqGhz;
    const logicDelayPs = Math.round(780 * (0.85 / vdd));
    const setupWnsPs = Math.round(periodPs - logicDelayPs - 80);
    const holdWnsPs = fixHold ? 28 : -34;
    const dynPowerMw = Math.round(420 * vdd * vdd * freqGhz);
    const leakPowerMw = Math.round(28 * Math.exp((vdd - 0.85) * 3.5));
    const drcCount = fixDrc ? 0 : 7;
    const lvsClean = fixLvs;
    const allClean = setupWnsPs >= 0 && holdWnsPs >= 0 && drcCount === 0 && lvsClean;

    return (
      <div className="space-y-4">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-400">Supply Voltage (V_DD)</span>
                <span className="font-semibold tabular-nums text-cyan-300">{vdd.toFixed(2)} V</span>
              </div>
              <input type="range" min={0.75} max={1.05} step={0.02} value={vdd} onChange={(e) => setVdd(Number(e.target.value))} className="mt-1 w-full accent-cyan-400" />
            </div>
            <div>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-400">Target Clock Frequency</span>
                <span className="font-semibold tabular-nums text-amber-300">{freqGhz.toFixed(2)} GHz</span>
              </div>
              <input type="range" min={0.6} max={1.6} step={0.05} value={freqGhz} onChange={(e) => setFreqGhz(Number(e.target.value))} className="mt-1 w-full accent-amber-400" />
            </div>
          </div>

          <div className="space-y-2 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div className="font-mono text-[11px] uppercase text-slate-400">Interactive ECO &amp; Sign-Off Fixes</div>
            <div className="flex flex-wrap gap-2">
              {[
                { lbl: 'Insert Hold Buffers', on: fixHold, set: () => setFixHold((v) => !v) },
                { lbl: 'Fix M3 Spacing DRC', on: fixDrc, set: () => setFixDrc((v) => !v) },
                { lbl: 'Resolve VDD/VSS LVS', on: fixLvs, set: () => setFixLvs((v) => !v) },
              ].map((eco) => (
                <button
                  key={eco.lbl}
                  type="button"
                  onClick={eco.set}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors ${
                    eco.on
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                      : 'border-slate-700 bg-[#0E1420] text-slate-300 hover:border-amber-500/60'
                  }`}
                >
                  {eco.on ? 'APPLIED: ' : 'Apply '}
                  {eco.lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {[
            { lbl: 'Setup WNS', val: `${setupWnsPs >= 0 ? '+' : ''}${setupWnsPs} ps`, ok: setupWnsPs >= 0 },
            { lbl: 'Hold WNS', val: `${holdWnsPs >= 0 ? '+' : ''}${holdWnsPs} ps`, ok: holdWnsPs >= 0 },
            { lbl: 'Total Power', val: `${dynPowerMw + leakPowerMw} mW`, ok: true },
            { lbl: 'DRC Violations', val: `${drcCount} errors`, ok: drcCount === 0 },
            { lbl: 'LVS Status', val: lvsClean ? 'MATCHED' : '1 SHORT', ok: lvsClean },
          ].map((m) => (
            <div key={m.lbl} className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3 font-mono">
              <div className="text-[10px] uppercase text-slate-500">{m.lbl}</div>
              <div className={`mt-1 text-sm font-bold tabular-nums ${m.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
                {m.val}
              </div>
            </div>
          ))}
        </div>

        <div
          className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 font-mono text-xs font-bold ${
            allClean
              ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
              : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
          }`}
        >
          <span>
            {allClean
              ? 'ALL 4 SIGN-OFF GATES CLEAN — READY FOR FOUNDRY TAPE-OUT!'
              : 'SIGN-OFF BLOCKED — Tune V_DD/Frequency for positive Setup WNS and apply Hold, DRC, and LVS ECO fixes.'}
          </span>
        </div>
      </div>
    );
  }

  /* --- Lab 20: Complete 6-Stage RTL-to-GDSII Virtual Chip Tape-Out Console --- */
  const stages = [
    {
      num: 1,
      name: 'RTL & Lint',
      artifact: 'soc_core.sv',
      log: '[Stage 1] Verilator lint passed: 0 latches, 0 width warnings across 14 RTL modules.',
      area: '—',
      fmax: 'Target 500 MHz',
      status: 'RTL FROZEN',
    },
    {
      num: 2,
      name: 'Verification',
      artifact: 'regression.ucdb',
      log: '[Stage 2] 240 randomized UVM/SV tests passed (0 SVA errors, 98.4% functional coverage).',
      area: '—',
      fmax: 'Target 500 MHz',
      status: 'VERIFIED',
    },
    {
      num: 3,
      name: 'Logic Synthesis',
      artifact: 'soc_core.syn.v',
      log: '[Stage 3] Yosys mapped 18,420 standard cells; Formal Equivalence Checking (LEC) PASSED.',
      area: '0.28 mm²',
      fmax: '540 MHz (pre-layout)',
      status: 'SYNTHESIZED',
    },
    {
      num: 4,
      name: 'Floorplan & CTS',
      artifact: 'soc_core.cts.def',
      log: '[Stage 4] Core utilization 68%, 4 SRAM macros placed on perimeter, clock skew = 22 ps.',
      area: '0.41 mm² (die)',
      fmax: '518 MHz',
      status: 'CLOCKED',
    },
    {
      num: 5,
      name: 'Detail Routing',
      artifact: 'soc_core.routed.def',
      log: '[Stage 5] TritonRoute completed 6 metal layers with 0 shorts and 0 opens; SPEF extracted.',
      area: '0.41 mm² (die)',
      fmax: '512 MHz',
      status: 'ROUTED',
    },
    {
      num: 6,
      name: 'Sign-Off & GDSII',
      artifact: 'soc_core_final.gds',
      log: '[Stage 6] OpenSTA Setup WNS=+44ps, Hold WNS=+19ps, Magic DRC=0, Netgen LVS=MATCH. GDSII streamed!',
      area: '0.41 mm² (die)',
      fmax: '512 MHz (Sign-Off)',
      status: 'TAPE-OUT READY',
    },
  ];

  const activeStageObj = stages[completedStage - 1];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {stages.map((st) => {
            const done = st.num <= completedStage;
            return (
              <button
                key={st.num}
                type="button"
                onClick={() => setCompletedStage(st.num)}
                className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors ${
                  st.num === completedStage
                    ? 'border-amber-500 bg-amber-500/20 font-bold text-amber-300'
                    : done
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                    : 'border-slate-800 bg-[#0B0F17] text-slate-500 hover:text-slate-300'
                }`}
              >
                {st.num}. {st.name}
              </button>
            );
          })}
        </div>

        <div className="flex gap-1.5">
          <button
            type="button"
            disabled={completedStage >= 6}
            onClick={() => setCompletedStage((s) => Math.min(6, s + 1))}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 font-mono text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Play className="h-3.5 w-3.5" />
            Next Stage
          </button>
          <button
            type="button"
            onClick={() => setCompletedStage(1)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 font-mono text-xs text-slate-300 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </button>
        </div>
      </div>

      {/* Console Output */}
      <div className="space-y-1.5 rounded-lg border border-slate-800 bg-[#080C14] p-3.5 font-mono text-xs">
        {stages.slice(0, completedStage).map((st) => (
          <div key={st.num} className={st.num === completedStage ? 'text-cyan-300' : 'text-emerald-400/80'}>
            {st.log}
          </div>
        ))}
      </div>

      {/* Live PPA & Artifact Handoff Scorecard */}
      <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 font-mono text-xs sm:grid-cols-4">
        <div>
          <div className="text-[10px] uppercase text-slate-500">Latest Handoff File</div>
          <div className="mt-1 font-bold text-cyan-300">{activeStageObj.artifact}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-slate-500">Silicon Area</div>
          <div className="mt-1 font-bold tabular-nums text-slate-100">{activeStageObj.area}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-slate-500">Achieved Clock</div>
          <div className="mt-1 font-bold tabular-nums text-emerald-400">{activeStageObj.fmax}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-slate-500">Milestone Status</div>
          <div className="mt-1 font-bold text-amber-300">{activeStageObj.status}</div>
        </div>
      </div>

      {completedStage === 6 && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-4 py-3 font-mono text-xs font-bold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>VIRTUAL CHIP TAPE-OUT COMPLETE — `soc_core_final.gds` passed STA, Power, DRC, and LVS sign-off!</span>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * TOP-LEVEL INTERACTIVE INSTRUMENT WRAPPER (Routes all 20 Labs)
 * ============================================================================ */
export const VlsiLabsInteractiveLab: React.FC<{ topic: VlsiLabTopic }> = ({ topic }) => {
  return (
    <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-cyan-400">
            <Sliders className="h-3.5 w-3.5" />
            <span>Interactive Virtual Lab Instrument</span>
          </div>
          <h3 className="mt-0.5 text-base font-semibold text-white">{topic.labInstrumentTitle}</h3>
        </div>
        <span className="font-mono text-[11px] text-slate-400">
          Real-Time Simulation · Adjust controls to observe live response
        </span>
      </div>

      {topic.labEngine === 'lab-bench-setup' ? (
        <LabBenchSetupSim topic={topic} />
      ) : topic.labEngine === 'semiconductor-sim-suite' ? (
        <SemiconductorSimSuite topic={topic} />
      ) : topic.labEngine === 'digital-circuit-sim-suite' ? (
        <DigitalCircuitSimSuite topic={topic} />
      ) : topic.labEngine === 'hdl-verif-sim-suite' ? (
        <HdlVerifSimSuite topic={topic} />
      ) : (
        <PhysicalChipSimSuite topic={topic} />
      )}
    </section>
  );
};
