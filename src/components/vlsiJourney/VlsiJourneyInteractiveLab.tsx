import React, { useMemo, useState } from 'react';
import { Sliders } from 'lucide-react';
import type { VlsiStageItem } from '../../data/vlsiJourney/types.ts';

interface VlsiJourneyInteractiveLabProps {
  stage: VlsiStageItem;
}

/* -------------------------------------------------------------------------- */
/* 1. Phase 1 Lab: PPA Product & Chip Feasibility Planner                     */
/* -------------------------------------------------------------------------- */
const PpaProductPlannerLab: React.FC = () => {
  const [node, setNode] = useState<'28nm' | '7nm' | '3nm'>('7nm');
  const [freqGhz, setFreqGhz] = useState(2.4);
  const [dieAreaMm2, setDieAreaMm2] = useState(85);
  const [volumeMillions, setVolumeMillions] = useState(5);

  const nodeSpecs = {
    '28nm': { waferCost: 3200, nreM: 12, d0: 0.08, powerFactor: 1.5, maxFreq: 1.8 },
    '7nm': { waferCost: 10500, nreM: 65, d0: 0.11, powerFactor: 0.85, maxFreq: 3.2 },
    '3nm': { waferCost: 19500, nreM: 185, d0: 0.14, powerFactor: 0.55, maxFreq: 4.0 },
  }[node];

  const grossDies = Math.max(
    1,
    Math.floor((Math.PI * 150 * 150) / dieAreaMm2 - (Math.PI * 300) / Math.sqrt(2 * dieAreaMm2))
  );
  const yieldPct = Math.exp(-(dieAreaMm2 / 100) * nodeSpecs.d0);
  const goodDies = Math.max(1, Math.floor(grossDies * yieldPct));
  const siliconCostPerDie = nodeSpecs.waferCost / goodDies;
  const amortizedNrePerDie = (nodeSpecs.nreM * 1_000_000) / (volumeMillions * 1_000_000);
  const totalUnitCost = siliconCostPerDie + amortizedNrePerDie + 4.5;
  const estPowerW = (dieAreaMm2 / 50) * Math.pow(freqGhz, 1.8) * nodeSpecs.powerFactor;
  const freqExceeded = freqGhz > nodeSpecs.maxFreq;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div>
            <div className="mb-1.5 text-xs font-medium text-slate-300">Process Technology Node</div>
            <div className="grid grid-cols-3 gap-2">
              {(['28nm', '7nm', '3nm'] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setNode(n)}
                  className={`cursor-pointer rounded-lg border py-2 font-mono text-xs font-semibold transition-colors ${
                    node === n
                      ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                      : 'border-slate-800 bg-[#0E1420] text-slate-400 hover:text-white'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>Target Clock Frequency</span>
              <span className="font-mono text-amber-300">{freqGhz.toFixed(1)} GHz</span>
            </div>
            <input
              type="range"
              min={0.6}
              max={4.0}
              step={0.1}
              value={freqGhz}
              onChange={(e) => setFreqGhz(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </label>

          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>Silicon Die Area</span>
              <span className="font-mono text-amber-300">{dieAreaMm2} mm²</span>
            </div>
            <input
              type="range"
              min={15}
              max={260}
              step={5}
              value={dieAreaMm2}
              onChange={(e) => setDieAreaMm2(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </label>

          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>Expected Lifetime Volume</span>
              <span className="font-mono text-amber-300">{volumeMillions}M units</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={30}
              step={0.5}
              value={volumeMillions}
              onChange={(e) => setVolumeMillions(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
            <div className="font-mono text-[10px] uppercase text-slate-400">Est. Peak Power</div>
            <div className={`mt-1 font-mono text-xl font-bold tabular-nums ${estPowerW > 25 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {estPowerW.toFixed(1)} W
            </div>
            <div className="mt-1 text-[11px] text-slate-400">
              {estPowerW <= 5 ? 'Fanless mobile / IoT' : estPowerW <= 25 ? 'Laptop / edge heatsink' : 'Active fan / server cooling'}
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
            <div className="font-mono text-[10px] uppercase text-slate-400">Total Cost / Chip</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-amber-300">
              ${totalUnitCost.toFixed(2)}
            </div>
            <div className="mt-1 text-[11px] text-slate-400">
              Die ${siliconCostPerDie.toFixed(1)} + NRE ${amortizedNrePerDie.toFixed(1)}
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
            <div className="font-mono text-[10px] uppercase text-slate-400">Good Dies / Wafer</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-sky-300">
              {goodDies}
            </div>
            <div className="mt-1 text-[11px] text-slate-400">
              Yield {(yieldPct * 100).toFixed(1)}% ({grossDies} gross)
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
            <div className="font-mono text-[10px] uppercase text-slate-400">Upfront NRE Budget</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-white">
              ${nodeSpecs.nreM}M
            </div>
            <div className={`mt-1 text-[11px] ${freqExceeded ? 'text-rose-400' : 'text-emerald-400'}`}>
              {freqExceeded ? `Exceeds ${node} Fmax (${nodeSpecs.maxFreq} GHz)` : `Timing feasible on ${node}`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Phase 2 Lab: Microarchitecture Pipeline & RTL Lint Explorer             */
/* -------------------------------------------------------------------------- */
const ArchRtlExplorerLab: React.FC<{ stageNumber: number }> = ({ stageNumber }) => {
  const [mode, setMode] = useState<'pipeline' | 'lint'>(stageNumber >= 8 ? 'lint' : 'pipeline');
  const [pipelineStages, setPipelineStages] = useState<1 | 3 | 5>(3);
  const [lintFixed, setLintFixed] = useState(false);

  const logicDelayNs = 1.8;
  const regOverheadNs = 0.08;
  const stageDelayNs = logicDelayNs / pipelineStages + regOverheadNs;
  const fmaxGhz = 1 / stageDelayNs;
  const totalLatencyNs = stageDelayNs * pipelineStages;

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode('pipeline')}
          className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            mode === 'pipeline'
              ? 'border-sky-500 bg-sky-500/15 text-sky-300'
              : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
          }`}
        >
          Microarchitecture Pipelining
        </button>
        <button
          type="button"
          onClick={() => setMode('lint')}
          className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            mode === 'lint'
              ? 'border-sky-500 bg-sky-500/15 text-sky-300'
              : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
          }`}
        >
          RTL Coding &amp; Lint Checker
        </button>
      </div>

      {mode === 'pipeline' ? (
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-300">Choose Pipeline Depth</span>
            <div className="flex gap-2">
              {([1, 3, 5] as const).map((depth) => (
                <button
                  key={depth}
                  type="button"
                  onClick={() => setPipelineStages(depth)}
                  className={`cursor-pointer rounded-lg border px-3 py-1 font-mono text-xs ${
                    pipelineStages === depth
                      ? 'border-sky-400 bg-sky-500/15 text-sky-300'
                      : 'border-slate-700 bg-[#0E1420] text-slate-400'
                  }`}
                >
                  {depth}-Stage
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto py-2">
            {Array.from({ length: pipelineStages }).map((_, i) => (
              <React.Fragment key={i}>
                <div className="min-w-[88px] flex-1 rounded-md border border-sky-500/40 bg-sky-500/10 p-2.5 text-center">
                  <div className="font-mono text-[10px] text-sky-300">LOGIC S{i + 1}</div>
                  <div className="font-mono text-xs font-semibold text-white">
                    {(logicDelayNs / pipelineStages).toFixed(2)} ns
                  </div>
                </div>
                <div className="rounded border border-amber-500/50 bg-amber-500/15 px-1.5 py-2 font-mono text-[10px] text-amber-300">
                  FF
                </div>
              </React.Fragment>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="font-mono text-[10px] text-slate-400">MAX FREQUENCY</div>
              <div className="font-mono text-base font-bold text-emerald-400">{fmaxGhz.toFixed(2)} GHz</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="font-mono text-[10px] text-slate-400">SINGLE-OP LATENCY</div>
              <div className="font-mono text-base font-bold text-amber-300">{totalLatencyNs.toFixed(2)} ns</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="font-mono text-[10px] text-slate-400">THROUGHPUT GAIN</div>
              <div className="font-mono text-base font-bold text-sky-300">
                {(fmaxGhz / (1 / (logicDelayNs + regOverheadNs))).toFixed(1)}×
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-300">
              SystemVerilog RTL Snippet — Toggle Lint Fix
            </span>
            <button
              type="button"
              onClick={() => setLintFixed((v) => !v)}
              className="cursor-pointer rounded-lg border border-sky-500/50 bg-sky-500/15 px-3 py-1 text-xs font-medium text-sky-300 hover:bg-sky-500/25"
            >
              {lintFixed ? 'Show Buggy RTL' : 'Apply RTL Lint Fix'}
            </button>
          </div>
          <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#080C14] p-3 font-mono text-xs leading-relaxed text-slate-200">
{lintFixed
  ? `always_comb begin
  next_val = 8'd0; // Default assignment prevents inferred latch!
  if (enable) next_val = data_in;
end

always_ff @(posedge clk or negedge rst_n) begin
  if (!rst_n) q <= 8'd0;
  else        q <= next_val; // Non-blocking <= for sequential FF
end`
  : `always @(*) begin
  if (enable) next_val = data_in; // LINT ERROR: Missing else -> Latch!
end

always @(posedge clk) begin
  q = next_val; // LINT WARNING: Blocking '=' inside sequential block!
end`}
          </pre>
          <div
            className={`rounded-lg border px-3 py-2 font-mono text-xs ${
              lintFixed
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
            }`}
          >
            {lintFixed
              ? 'LINT PASS: 0 Errors · 0 Inferred Latches · Clean Synthesizable SystemVerilog'
              : 'LINT FAIL: [E104] Inferred Latch on next_val · [W209] Blocking assignment in flip-flop'}
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Phase 3 Lab: Verification Coverage, CDC Synchronizer & UPF Power        */
/* -------------------------------------------------------------------------- */
const VerificationCdcUpfLab: React.FC<{ stageNumber: number }> = ({ stageNumber }) => {
  const initialTab = stageNumber === 13 ? 'cdc' : stageNumber === 14 ? 'upf' : 'cov';
  const [tab, setTab] = useState<'cov' | 'cdc' | 'upf'>(initialTab);
  const [syncStages, setSyncStages] = useState<0 | 1 | 2 | 3>(2);
  const [powerDomainOff, setPowerDomainOff] = useState(true);
  const [isolationEnabled, setIsolationEnabled] = useState(true);
  const [retentionEnabled, setRetentionEnabled] = useState(true);
  const [testsRun, setTestsRun] = useState(250);

  const covPct = Math.min(100, Math.round(100 * (1 - Math.exp(-testsRun / 140))));
  const cdcRisk =
    syncStages === 0
      ? { label: 'CRITICAL FAILURE (MTBF < 1 ms)', color: 'text-rose-400' }
      : syncStages === 1
      ? { label: 'UNSAFE (MTBF ~ hours)', color: 'text-amber-400' }
      : syncStages === 2
      ? { label: 'SAFE PRODUCTION STANDARD (MTBF > 1000 years)', color: 'text-emerald-400' }
      : { label: 'ULTRA-HIGH RELIABILITY (MTBF > 10⁹ years)', color: 'text-cyan-300' };

  const upfSafe = !powerDomainOff || isolationEnabled;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'cov' as const, label: 'Coverage Closure' },
          { id: 'cdc' as const, label: 'CDC Synchronizer' },
          { id: 'upf' as const, label: 'UPF Low-Power Check' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === t.id
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'cov' && (
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>Constrained-Random Regression Tests Executed</span>
              <span className="font-mono text-emerald-300">{testsRun} tests</span>
            </div>
            <input
              type="range"
              min={10}
              max={600}
              step={10}
              value={testsRun}
              onChange={(e) => setTestsRun(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </label>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${covPct}%` }}
            />
          </div>
          <div className="flex justify-between font-mono text-xs">
            <span className="text-slate-400">Functional &amp; Code Coverage</span>
            <span className={covPct >= 98 ? 'text-emerald-400' : 'text-amber-300'}>
              {covPct}% {covPct >= 98 ? '· READY FOR SYNTHESIS' : '· MORE DIRECTED TESTS NEEDED'}
            </span>
          </div>
        </div>
      )}

      {tab === 'cdc' && (
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="text-xs text-slate-300">
            Crossing a 1-bit control signal from <span className="font-mono text-sky-300">CLK_A (400 MHz)</span> to{' '}
            <span className="font-mono text-amber-300">CLK_B (250 MHz)</span>:
          </div>
          <div className="grid grid-cols-4 gap-2">
            {([0, 1, 2, 3] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSyncStages(s)}
                className={`cursor-pointer rounded-lg border py-2 font-mono text-xs ${
                  syncStages === s
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-800 bg-[#0E1420] text-slate-400'
                }`}
              >
                {s}-FF Sync
              </button>
            ))}
          </div>
          <div className={`rounded-lg border border-slate-800 bg-[#0E1420] p-3 font-mono text-xs ${cdcRisk.color}`}>
            {cdcRisk.label} · Latency Penalty: {syncStages} CLK_B cycles
          </div>
        </div>
      )}

      {tab === 'upf' && (
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="grid gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setPowerDomainOff((v) => !v)}
              className={`cursor-pointer rounded-lg border p-2.5 text-left text-xs ${
                powerDomainOff
                  ? 'border-amber-500/60 bg-amber-500/10 text-amber-300'
                  : 'border-slate-700 bg-[#0E1420] text-slate-300'
              }`}
            >
              <div className="font-mono text-[10px] uppercase">GPU Power Domain</div>
              <div className="mt-1 font-semibold">{powerDomainOff ? 'POWER GATED (OFF)' : 'ACTIVE (ON)'}</div>
            </button>
            <button
              type="button"
              onClick={() => setIsolationEnabled((v) => !v)}
              className={`cursor-pointer rounded-lg border p-2.5 text-left text-xs ${
                isolationEnabled
                  ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-300'
                  : 'border-rose-500/60 bg-rose-500/10 text-rose-300'
              }`}
            >
              <div className="font-mono text-[10px] uppercase">Isolation Cells</div>
              <div className="mt-1 font-semibold">{isolationEnabled ? 'CLAMPED TO 0' : 'MISSING / FLOATING'}</div>
            </button>
            <button
              type="button"
              onClick={() => setRetentionEnabled((v) => !v)}
              className={`cursor-pointer rounded-lg border p-2.5 text-left text-xs ${
                retentionEnabled
                  ? 'border-sky-500/60 bg-sky-500/10 text-sky-300'
                  : 'border-slate-700 bg-[#0E1420] text-slate-400'
              }`}
            >
              <div className="font-mono text-[10px] uppercase">Retention Flops</div>
              <div className="mt-1 font-semibold">{retentionEnabled ? 'STATE SAVED' : 'COLD REBOOT'}</div>
            </button>
          </div>
          <div
            className={`rounded-lg border p-3 font-mono text-xs ${
              upfSafe
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/50 bg-rose-500/10 text-rose-300'
            }`}
          >
            {upfSafe
              ? `UPF CHECK PASS: Always-On domain protected. Wake-up mode: ${retentionEnabled ? 'Fast Resume (<2 µs)' : 'Full Reset'}.`
              : 'UPF ERROR: Floating X-values propagating from OFF GPU domain into Always-On CPU logic (crowbar current risk)!'}
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Phase 4 Lab: Synthesis VT Library, Scan DFT & Pre-Layout STA            */
/* -------------------------------------------------------------------------- */
const SynthesisDftStaLab: React.FC = () => {
  const [vtFlavor, setVtFlavor] = useState<'HVT' | 'SVT' | 'LVT'>('SVT');
  const [logicLevels, setLogicLevels] = useState(14);
  const [clockPeriodPs, setClockPeriodPs] = useState(650);
  const [scanInserted, setScanInserted] = useState(true);

  const vtData = {
    HVT: { gateDelayPs: 46, leakageMw: 12, label: 'High-Vt (Low Leakage, Slower)' },
    SVT: { gateDelayPs: 34, leakageMw: 38, label: 'Standard-Vt (Balanced)' },
    LVT: { gateDelayPs: 24, leakageMw: 115, label: 'Low-Vt (Fastest, High Leakage)' },
  }[vtFlavor];

  const dataPathPs = logicLevels * vtData.gateDelayPs + (scanInserted ? 28 : 0) + 45;
  const setupSlackPs = clockPeriodPs - dataPathPs - 35;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div>
            <div className="mb-1.5 text-xs font-medium text-slate-300">Standard-Cell Threshold Library</div>
            <div className="grid grid-cols-3 gap-2">
              {(['HVT', 'SVT', 'LVT'] as const).map((vt) => (
                <button
                  key={vt}
                  type="button"
                  onClick={() => setVtFlavor(vt)}
                  className={`cursor-pointer rounded-lg border py-2 font-mono text-xs font-semibold ${
                    vtFlavor === vt
                      ? 'border-violet-400 bg-violet-500/15 text-violet-300'
                      : 'border-slate-800 bg-[#0E1420] text-slate-400'
                  }`}
                >
                  {vt}
                </button>
              ))}
            </div>
            <p className="mt-1 text-[11px] text-slate-400">{vtData.label}</p>
          </div>

          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>Combinational Logic Depth</span>
              <span className="font-mono text-violet-300">{logicLevels} gates</span>
            </div>
            <input
              type="range"
              min={6}
              max={24}
              value={logicLevels}
              onChange={(e) => setLogicLevels(Number(e.target.value))}
              className="w-full accent-violet-400"
            />
          </label>

          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>Target Clock Period (SDC)</span>
              <span className="font-mono text-violet-300">
                {clockPeriodPs} ps ({(1000 / clockPeriodPs).toFixed(2)} GHz)
              </span>
            </div>
            <input
              type="range"
              min={400}
              max={1000}
              step={25}
              value={clockPeriodPs}
              onChange={(e) => setClockPeriodPs(Number(e.target.value))}
              className="w-full accent-violet-400"
            />
          </label>

          <button
            type="button"
            onClick={() => setScanInserted((v) => !v)}
            className={`w-full cursor-pointer rounded-lg border px-3 py-2 text-left font-mono text-xs ${
              scanInserted
                ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
                : 'border-slate-700 bg-[#0E1420] text-slate-400'
            }`}
          >
            DFT Scan Chains: {scanInserted ? 'INSERTED (99.2% Fault Coverage, +28 ps mux)' : 'DISABLED (Untestable Silicon!)'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
            <div className="font-mono text-[10px] uppercase text-slate-400">Setup Timing Slack</div>
            <div
              className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
                setupSlackPs >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {setupSlackPs >= 0 ? `+${setupSlackPs} ps (MET)` : `${setupSlackPs} ps (VIOLATION)`}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Data Arrival: {dataPathPs} ps vs Required: {clockPeriodPs - 35} ps
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
              <div className="font-mono text-[10px] uppercase text-slate-400">Static Leakage</div>
              <div className="mt-1 font-mono text-lg font-bold text-amber-300">{vtData.leakageMw} mW</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
              <div className="font-mono text-[10px] uppercase text-slate-400">Factory Testability</div>
              <div className={`mt-1 font-mono text-lg font-bold ${scanInserted ? 'text-emerald-400' : 'text-rose-400'}`}>
                {scanInserted ? '99.2%' : '14.0%'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Phase 5 Lab: Physical Design Stage & Sign-Off Inspector                 */
/* -------------------------------------------------------------------------- */
const PhysicalDesignFlowLab: React.FC<{ stageNumber: number }> = ({ stageNumber }) => {
  const [utilPct, setUtilPct] = useState(68);
  const [metalLayers, setMetalLayers] = useState(10);
  const [ctsSkewPs, setCtsSkewPs] = useState(28);

  const congestion = Math.max(0, Math.round((utilPct - 62) * 2.1 - (metalLayers - 8) * 6));
  const drcErrors = congestion > 20 ? Math.round((congestion - 15) * 4) : 0;
  const irDropMv = Math.round(18 + (utilPct - 50) * 0.85);
  const signoffClean = drcErrors === 0 && irDropMv <= 45 && ctsSkewPs <= 40;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <div className="font-mono text-[11px] text-rose-300">
            ACTIVE BACK-END STAGE {stageNumber} · TUNE PHYSICAL CONSTRAINTS
          </div>
          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>Standard-Cell Placement Utilization</span>
              <span className="font-mono text-rose-300">{utilPct}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={88}
              value={utilPct}
              onChange={(e) => setUtilPct(Number(e.target.value))}
              className="w-full accent-rose-400"
            />
          </label>

          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>Available Metal Routing Stack</span>
              <span className="font-mono text-rose-300">{metalLayers} layers (M1–M{metalLayers})</span>
            </div>
            <input
              type="range"
              min={6}
              max={15}
              value={metalLayers}
              onChange={(e) => setMetalLayers(Number(e.target.value))}
              className="w-full accent-rose-400"
            />
          </label>

          <label className="block">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>Target Clock Tree Skew (CTS)</span>
              <span className="font-mono text-rose-300">{ctsSkewPs} ps</span>
            </div>
            <input
              type="range"
              min={10}
              max={75}
              step={2}
              value={ctsSkewPs}
              onChange={(e) => setCtsSkewPs(Number(e.target.value))}
              className="w-full accent-rose-400"
            />
          </label>
        </div>

        <div className="space-y-2.5">
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
              <div className="font-mono text-[10px] text-slate-400">CONGESTION</div>
              <div className={`mt-1 font-mono text-lg font-bold ${congestion > 20 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {congestion}%
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
              <div className="font-mono text-[10px] text-slate-400">DRC VIOLATIONS</div>
              <div className={`mt-1 font-mono text-lg font-bold ${drcErrors > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {drcErrors}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
              <div className="font-mono text-[10px] text-slate-400">MAX IR DROP</div>
              <div className={`mt-1 font-mono text-lg font-bold ${irDropMv > 45 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {irDropMv} mV
              </div>
            </div>
          </div>

          <div
            className={`rounded-lg border p-3 font-mono text-xs ${
              signoffClean
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
            }`}
          >
            {signoffClean
              ? 'SIGN-OFF READY: 0 DRC · LVS Clean · Clock Skew & IR Drop within budget. Approved for GDSII Tape-Out!'
              : 'SIGN-OFF BLOCKED: Lower placement utilization, add metal layers, or tighten CTS skew below 40 ps.'}
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. Phase 6 Lab: 300 mm Wafer Yield & Wafer Map Simulator                   */
/* -------------------------------------------------------------------------- */
const FabLithoYieldLab: React.FC = () => {
  const [dieSideMm, setDieSideMm] = useState(14);
  const [defectDensity, setDefectDensity] = useState(0.12);

  const waferData = useMemo(() => {
    const radius = 145; // 300mm wafer minus 5mm edge exclusion
    const cols = Math.floor((radius * 2) / dieSideMm);
    const dice: { x: number; y: number; good: boolean }[] = [];
    const areaCm2 = (dieSideMm * dieSideMm) / 100;
    const yieldProb = Math.exp(-areaCm2 * defectDensity);

    for (let r = -Math.ceil(cols / 2); r <= Math.ceil(cols / 2); r++) {
      for (let c = -Math.ceil(cols / 2); c <= Math.ceil(cols / 2); c++) {
        const cx = c * dieSideMm;
        const cy = r * dieSideMm;
        const dist = Math.hypot(cx + dieSideMm / 2, cy + dieSideMm / 2);
        if (dist + dieSideMm * 0.65 <= radius) {
          // Deterministic pseudo-random defect distribution so UI stays stable
          const hash = Math.abs(Math.sin(r * 12.9898 + c * 78.233) * 43758.5453) % 1;
          dice.push({ x: cx, y: cy, good: hash < yieldProb });
        }
      }
    }
    const goodCount = dice.filter((d) => d.good).length;
    return { dice, goodCount, total: dice.length, yieldPct: dice.length ? (goodCount / dice.length) * 100 : 0 };
  }, [dieSideMm, defectDensity]);

  const costPerGoodDie = waferData.goodCount > 0 ? 12000 / waferData.goodCount : 0;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
        <label className="block">
          <div className="mb-1 flex justify-between text-xs text-slate-300">
            <span>Die Size (Square)</span>
            <span className="font-mono text-cyan-300">
              {dieSideMm}×{dieSideMm} mm ({dieSideMm * dieSideMm} mm²)
            </span>
          </div>
          <input
            type="range"
            min={8}
            max={28}
            step={2}
            value={dieSideMm}
            onChange={(e) => setDieSideMm(Number(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </label>

        <label className="block">
          <div className="mb-1 flex justify-between text-xs text-slate-300">
            <span>Fab Defect Density (D₀)</span>
            <span className="font-mono text-cyan-300">{defectDensity.toFixed(2)} defects/cm²</span>
          </div>
          <input
            type="range"
            min={0.04}
            max={0.4}
            step={0.02}
            value={defectDensity}
            onChange={(e) => setDefectDensity(Number(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </label>

        <div className="grid grid-cols-3 gap-2 pt-1 text-center">
          <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
            <div className="font-mono text-[10px] text-slate-400">GOOD DICE</div>
            <div className="font-mono text-base font-bold text-emerald-400">{waferData.goodCount}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
            <div className="font-mono text-[10px] text-slate-400">WAFER YIELD</div>
            <div className="font-mono text-base font-bold text-cyan-300">{waferData.yieldPct.toFixed(1)}%</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-2.5">
            <div className="font-mono text-[10px] text-slate-400">DIE COST</div>
            <div className="font-mono text-base font-bold text-amber-300">${costPerGoodDie.toFixed(1)}</div>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
        <svg viewBox="-160 -160 320 320" className="h-48 w-48" role="img" aria-label="300mm Wafer Map">
          <circle cx="0" cy="0" r="152" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
          {waferData.dice.map((d, i) => (
            <rect
              key={i}
              x={d.x}
              y={d.y}
              width={dieSideMm - 1.5}
              height={dieSideMm - 1.5}
              rx="1.5"
              fill={d.good ? '#10B981' : '#E11D48'}
              opacity={d.good ? 0.85 : 0.9}
            />
          ))}
        </svg>
        <div className="mt-2 flex items-center gap-4 font-mono text-[10px] text-slate-400">
          <span className="text-emerald-400">■ Known-Good Die ({waferData.goodCount})</span>
          <span className="text-rose-400">■ Failed Probe ({waferData.total - waferData.goodCount})</span>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. Phase 7 Lab: Packaging Thermal & Voltage-Frequency Shmoo Plot           */
/* -------------------------------------------------------------------------- */
const PackageAteShmooLab: React.FC = () => {
  const [pkg, setPkg] = useState<'QFN' | 'Flip-Chip BGA' | 'CoWoS 2.5D'>('Flip-Chip BGA');
  const [ambientC, setAmbientC] = useState(45);
  const [selectedPoint, setSelectedPoint] = useState<{ v: number; f: number } | null>({ v: 0.85, f: 2.8 });

  const thetaJa = { QFN: 24, 'Flip-Chip BGA': 9, 'CoWoS 2.5D': 4.5 }[pkg];
  const voltages = [0.65, 0.72, 0.78, 0.85, 0.92, 1.0];
  const freqs = [1.6, 2.0, 2.4, 2.8, 3.2, 3.6];

  const evalPoint = (v: number, f: number) => {
    const maxFForV = (v - 0.42) * 7.2 - (ambientC - 25) * 0.008;
    const powerW = 4.2 * v * v * f;
    const tj = ambientC + powerW * thetaJa;
    if (f <= maxFForV && tj <= 105) return { status: 'PASS' as const, tj, powerW };
    if (f <= maxFForV + 0.25 && tj <= 115) return { status: 'MARGINAL' as const, tj, powerW };
    return { status: 'FAIL' as const, tj, powerW };
  };

  const activeEval = selectedPoint ? evalPoint(selectedPoint.v, selectedPoint.f) : null;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
        <div>
          <div className="mb-1.5 text-xs font-medium text-slate-300">IC Package Thermal Architecture</div>
          <div className="grid grid-cols-3 gap-1.5">
            {(['QFN', 'Flip-Chip BGA', 'CoWoS 2.5D'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPkg(p)}
                className={`cursor-pointer rounded-lg border px-2 py-2 font-mono text-[11px] font-semibold ${
                  pkg === p
                    ? 'border-lime-400 bg-lime-500/15 text-lime-300'
                    : 'border-slate-800 bg-[#0E1420] text-slate-400'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <div className="mt-1 font-mono text-[11px] text-slate-400">
            Thermal Resistance θJA: {thetaJa} °C/W
          </div>
        </div>

        <label className="block">
          <div className="mb-1 flex justify-between text-xs text-slate-300">
            <span>Thermal Chamber Ambient Temp</span>
            <span className="font-mono text-lime-300">{ambientC} °C</span>
          </div>
          <input
            type="range"
            min={25}
            max={85}
            step={5}
            value={ambientC}
            onChange={(e) => setAmbientC(Number(e.target.value))}
            className="w-full accent-lime-400"
          />
        </label>

        {selectedPoint && activeEval && (
          <div className="rounded-lg border border-slate-800 bg-[#0E1420] p-3 font-mono text-xs">
            <div className="text-slate-400">
              SELECTED POINT: {selectedPoint.v.toFixed(2)} V @ {selectedPoint.f.toFixed(1)} GHz
            </div>
            <div
              className={`mt-1 text-sm font-bold ${
                activeEval.status === 'PASS'
                  ? 'text-emerald-400'
                  : activeEval.status === 'MARGINAL'
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }`}
            >
              {activeEval.status} · Power {activeEval.powerW.toFixed(1)} W · Tj {activeEval.tj.toFixed(0)} °C
            </div>
          </div>
        )}
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px] text-slate-400">
          <span>SHMOO PLOT (VDD vs FREQUENCY)</span>
          <span>CLICK ANY CELL</span>
        </div>
        <div className="grid grid-cols-7 gap-1 font-mono text-[10px]">
          <div className="text-slate-500">V\GHz</div>
          {freqs.map((f) => (
            <div key={f} className="text-center text-slate-400">{f.toFixed(1)}</div>
          ))}
          {[...voltages].reverse().map((v) => (
            <React.Fragment key={v}>
              <div className="flex items-center text-slate-400">{v.toFixed(2)}</div>
              {freqs.map((f) => {
                const res = evalPoint(v, f);
                const selected = selectedPoint?.v === v && selectedPoint?.f === f;
                const color =
                  res.status === 'PASS'
                    ? 'bg-emerald-500/75 hover:bg-emerald-400'
                    : res.status === 'MARGINAL'
                    ? 'bg-amber-500/75 hover:bg-amber-400'
                    : 'bg-rose-600/65 hover:bg-rose-500';
                return (
                  <button
                    key={`${v}-${f}`}
                    type="button"
                    onClick={() => setSelectedPoint({ v, f })}
                    aria-label={`${v}V at ${f}GHz: ${res.status}`}
                    className={`h-6 cursor-pointer rounded transition-transform ${color} ${
                      selected ? 'ring-2 ring-white' : ''
                    }`}
                  />
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export const VlsiJourneyInteractiveLab: React.FC<VlsiJourneyInteractiveLabProps> = ({ stage }) => {
  const renderLab = () => {
    switch (stage.labKind) {
      case 'ppa-product-planner':
        return <PpaProductPlannerLab />;
      case 'arch-rtl-explorer':
        return <ArchRtlExplorerLab stageNumber={stage.number} />;
      case 'verification-cdc-upf':
        return <VerificationCdcUpfLab stageNumber={stage.number} />;
      case 'synthesis-dft-sta':
        return <SynthesisDftStaLab />;
      case 'physical-design-flow':
        return <PhysicalDesignFlowLab stageNumber={stage.number} />;
      case 'fab-litho-yield':
        return <FabLithoYieldLab />;
      case 'package-ate-shmoo':
        return <PackageAteShmooLab />;
      default:
        return <PpaProductPlannerLab />;
    }
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="mb-3 flex items-start gap-2.5">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400">
          <Sliders className="h-4 w-4" />
        </div>
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
            Interactive Engineering Micro-Lab
          </span>
          <h3 className="text-base font-semibold text-white">{stage.labTitle}</h3>
          <p className="mt-0.5 text-xs text-slate-400">{stage.labPrompt}</p>
        </div>
      </div>

      {renderLab()}
    </section>
  );
};
