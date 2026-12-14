import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  FastForward,
  RotateCcw,
  StepForward,
} from 'lucide-react';
import { BistSubnavHeader } from '../components/bist/BistSubnavHeader.tsx';
import { LFSR_PRESET_EXAMPLES } from '../data/bistEducationalContent.ts';
import {
  formatBin,
  formatHex,
  getPolynomialsForWidth,
  runLfsrSimulation,
} from '../utils/bistEngine.ts';

interface LfsrSimulatorPageProps {
  onNavigate: (path: string) => void;
}

export function LfsrSimulatorPage({ onNavigate }: LfsrSimulatorPageProps) {
  const [width, setWidth] = useState<number>(4);
  const [polynomialId, setPolynomialId] = useState<string>('p4-max');
  const [seedInput, setSeedInput] = useState<string>('9');
  const [cycles, setCycles] = useState<number>(15);
  const [cursorStep, setCursorStep] = useState<number>(0);

  const widthPolys = getPolynomialsForWidth(width);
  const parsedSeed = Number.parseInt(seedInput, 10);

  const sim = useMemo(
    () =>
      runLfsrSimulation({
        width,
        seed: Number.isNaN(parsedSeed) ? -1 : parsedSeed,
        polynomialId,
        cycles,
      }),
    [width, parsedSeed, polynomialId, cycles],
  );

  const activeStep = cursorStep > 0 && sim.valid ? sim.steps[cursorStep - 1] ?? null : null;
  const currentStateVal = activeStep
    ? activeStep.stateAfter
    : sim.valid
      ? sim.config.seed
      : 0;
  const currentBits = formatBin(currentStateVal, width).split('');
  const nextPreviewStep = sim.valid ? sim.steps[cursorStep] ?? null : null;

  const handleSelectWidth = (nextW: number) => {
    setWidth(nextW);
    const defaultPoly = getPolynomialsForWidth(nextW)[0];
    if (defaultPoly) setPolynomialId(defaultPoly.id);
    const maxVal = (1 << nextW) - 1;
    const clampedSeed = Math.min(Math.max(1, Number.isNaN(parsedSeed) ? 1 : parsedSeed), maxVal);
    setSeedInput(String(clampedSeed));
    setCursorStep(0);
  };

  const applyPreset = (preset: (typeof LFSR_PRESET_EXAMPLES)[number]) => {
    setWidth(preset.width);
    setPolynomialId(preset.polynomialId);
    setSeedInput(String(preset.seed));
    setCycles(preset.cycles);
    setCursorStep(0);
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <BistSubnavHeader
        currentPath="/dft/lfsr-simulator"
        onNavigate={onNavigate}
        title="Interactive LFSR Pseudo-Random Pattern Generator Simulator"
        subtitle="Configure width, non-zero seed, and primitive vs non-primitive feedback polynomials to inspect deterministic bit-level state transitions."
        mode="educational_simulation"
        rightSlot={
          <button
            type="button"
            onClick={() => setCursorStep(0)}
            className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-[#171C28] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset to Seed</span>
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {/* Preset Selector Strip */}
        <section className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400">Example Configurations:</span>
          {LFSR_PRESET_EXAMPLES.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className="cursor-pointer rounded border border-slate-800 bg-[#11151E] px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200 whitespace-nowrap"
            >
              {preset.title}
            </button>
          ))}
        </section>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Left: Configuration & Determinism Note */}
          <div className="space-y-4 rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-4">
            <h2 className="border-b border-slate-800 pb-2.5 text-sm font-semibold text-slate-100">
              LFSR Configuration
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Register Width (N)</label>
                <select
                  value={width}
                  onChange={(e) => handleSelectWidth(Number(e.target.value))}
                  className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                >
                  {[3, 4, 5, 6, 8, 12, 16].map((w) => (
                    <option key={w} value={w}>
                      {w}-bit
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Cycles to Run</label>
                <input
                  type="number"
                  min={1}
                  max={256}
                  value={cycles}
                  onChange={(e) => {
                    setCycles(Math.max(1, Math.min(256, Number(e.target.value) || 1)));
                    setCursorStep(0);
                  }}
                  className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100 tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Feedback Polynomial</label>
              <select
                value={polynomialId}
                onChange={(e) => {
                  setPolynomialId(e.target.value);
                  setCursorStep(0);
                }}
                className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
              >
                {widthPolys.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
              {sim.polynomial && (
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                  {sim.polynomial.note}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Initial Seed (Decimal 1..{(1 << width) - 1}; try 0 to test invalid-seed check)
              </label>
              <input
                type="number"
                value={seedInput}
                onChange={(e) => {
                  setSeedInput(e.target.value);
                  setCursorStep(0);
                }}
                className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100 tabular-nums"
              />
            </div>

            {!sim.valid && sim.error && (
              <div className="flex items-start gap-2 rounded border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{sim.error}</span>
              </div>
            )}

            <div className="rounded border border-slate-800 bg-[#0B0E14] p-3 text-[11px] leading-relaxed text-slate-400">
              <strong className="text-slate-200">Deterministic Convention:</strong> {sim.convention} Not every polynomial yields a maximal-length sequence (2^N − 1); compare the 4-bit primitive and non-primitive presets above to observe short sub-cycles directly.
            </div>
          </div>

          {/* Right: Live Register & Feedback Tap Visualization */}
          <div className="space-y-4 rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Shift Register &amp; XOR Feedback Visualization
                </h2>
                <p className="font-mono text-xs text-slate-400">
                  Cycle {cursorStep} / {cycles} · Current State: {formatBin(currentStateVal, width)} ({formatHex(currentStateVal, width)})
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!sim.valid || cursorStep >= sim.steps.length}
                  onClick={() => setCursorStep((c) => Math.min(sim.steps.length, c + 1))}
                  className="flex cursor-pointer items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-40 whitespace-nowrap"
                >
                  <StepForward className="h-3.5 w-3.5" />
                  <span>Clock Step</span>
                </button>
                <button
                  type="button"
                  disabled={!sim.valid}
                  onClick={() => setCursorStep(sim.steps.length)}
                  className="flex cursor-pointer items-center gap-1 rounded bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40 whitespace-nowrap"
                >
                  <FastForward className="h-3.5 w-3.5" />
                  <span>Jump to End</span>
                </button>
              </div>
            </div>

            {sim.valid && sim.polynomial && (
              <>
                <div className="overflow-x-auto rounded border border-slate-800 bg-[#0B0E14] p-4">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono mb-3">
                    <span className="text-cyan-300">
                      Polynomial: {sim.polynomial.notation} (Taps at bit pos {sim.polynomial.taps.join(', ')})
                    </span>
                    <span className="text-amber-300">
                      Next Feedback Bit: {nextPreviewStep ? nextPreviewStep.feedbackBit : activeStep?.feedbackBit ?? '—'}
                    </span>
                  </div>

                  {/* Visual Bit Cells */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="rounded border border-amber-500/50 bg-amber-500/10 px-2.5 py-2 text-center font-mono text-xs text-amber-200">
                      <div className="text-[10px] text-amber-400">XOR FB</div>
                      <div className="mt-0.5 text-base font-bold tabular-nums">
                        {nextPreviewStep ? nextPreviewStep.feedbackBit : activeStep?.feedbackBit ?? 0}
                      </div>
                    </div>
                    <span className="font-mono text-cyan-400">→</span>
                    {currentBits.map((bit, idx) => {
                      const tapPos = idx + 1; // 1 = MSB .. width = LSB
                      const isTapped = sim.polynomial!.taps.includes(tapPos);
                      return (
                        <div key={idx} className="flex items-center gap-1.5">
                          <div
                            className={`w-12 rounded border px-2 py-2 text-center font-mono ${
                              isTapped
                                ? 'border-amber-400/70 bg-[#1A1A14]'
                                : 'border-slate-700 bg-[#121824]'
                            }`}
                          >
                            <div className="text-[10px] text-slate-400">
                              b{width - 1 - idx}
                              {isTapped ? '*' : ''}
                            </div>
                            <div
                              className={`mt-0.5 text-base font-bold tabular-nums ${
                                bit === '1' ? 'text-cyan-300' : 'text-slate-300'
                              }`}
                            >
                              {bit}
                            </div>
                          </div>
                          {idx < currentBits.length - 1 && (
                            <span className="font-mono text-xs text-slate-600">→</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-2 font-mono text-[11px] text-slate-500">
                    * Highlighted registers feed the external XOR feedback network.
                  </div>
                </div>

                {/* Metrics Row */}
                <div className="grid grid-cols-2 gap-3 font-mono text-xs sm:grid-cols-4">
                  <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                    <div className="text-[11px] text-slate-500">Detected Period</div>
                    <div className="mt-1 text-base font-bold text-cyan-300 tabular-nums">
                      {sim.detectedPeriod ?? `> ${cycles}`}
                    </div>
                  </div>
                  <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                    <div className="text-[11px] text-slate-500">Theoretical Max (2^N − 1)</div>
                    <div className="mt-1 text-base font-bold text-slate-100 tabular-nums">
                      {sim.theoreticalMaxPeriod}
                    </div>
                  </div>
                  <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                    <div className="text-[11px] text-slate-500">Sequence Class</div>
                    <div
                      className={`mt-1 text-xs font-bold ${
                        sim.isMaximalLength ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {sim.isMaximalLength ? 'Maximal-Length' : 'Non-Maximal / Partial'}
                    </div>
                  </div>
                  <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                    <div className="text-[11px] text-slate-500">Initial Seed</div>
                    <div className="mt-1 text-base font-bold text-slate-100 tabular-nums">
                      {formatHex(sim.config.seed, width)}
                    </div>
                  </div>
                </div>

                {/* Generated Hex Sequence Strip */}
                <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                  <div className="mb-1.5 text-[11px] font-medium text-slate-400">
                    Generated Pseudo-Random Sequence (Hex)
                  </div>
                  <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                    {sim.sequenceHex.slice(0, 64).map((hex, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setCursorStep(i)}
                        className={`cursor-pointer rounded border px-2 py-0.5 tabular-nums ${
                          i === cursorStep
                            ? 'border-cyan-500 bg-cyan-500/20 text-cyan-200 font-semibold'
                            : 'border-slate-800 bg-[#11151E] text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {hex}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* State Transition Table */}
        {sim.valid && (
          <section className="rounded-lg border border-slate-800 bg-[#11151E]">
            <div className="border-b border-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-100">
              LFSR State-Transition Table ({sim.steps.length} cycles)
            </div>
            <div className="max-h-72 overflow-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead className="sticky top-0 border-b border-slate-800 bg-[#0E121B] text-[11px] text-slate-400">
                  <tr>
                    <th className="px-4 py-2">Cycle</th>
                    <th className="px-4 py-2">State Before</th>
                    <th className="px-4 py-2">Tapped Bits</th>
                    <th className="px-4 py-2">XOR Feedback</th>
                    <th className="px-4 py-2">State After</th>
                    <th className="px-4 py-2">Hex Output</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {sim.steps.map((st) => (
                    <tr
                      key={st.cycle}
                      onClick={() => setCursorStep(st.cycle)}
                      className={`cursor-pointer transition-colors ${
                        st.cycle === cursorStep
                          ? 'bg-blue-600/20 text-blue-100'
                          : 'text-slate-300 hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="px-4 py-1.5 tabular-nums text-slate-400">#{st.cycle}</td>
                      <td className="px-4 py-1.5 tabular-nums">{st.stateBeforeBin}</td>
                      <td className="px-4 py-1.5 text-slate-400">
                        {st.tappedBits.map((t) => `p${t.bitPos}=${t.value}`).join(' ^ ')}
                      </td>
                      <td className="px-4 py-1.5 tabular-nums text-amber-300 font-semibold">
                        {st.feedbackBit}
                      </td>
                      <td className="px-4 py-1.5 tabular-nums text-cyan-300 font-semibold">
                        {st.stateAfterBin}
                      </td>
                      <td className="px-4 py-1.5 tabular-nums">{st.outputHex}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
