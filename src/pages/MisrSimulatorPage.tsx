import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FastForward,
  RotateCcw,
  Sparkles,
  StepForward,
  XCircle,
} from 'lucide-react';
import { BistSubnavHeader } from '../components/bist/BistSubnavHeader.tsx';
import {
  constructAliasedMisrSequence,
  formatHex,
  getPolynomialsForWidth,
  runMisrSimulation,
  SIGNATURE_ALIASING_EXPLANATION,
} from '../utils/bistEngine.ts';

interface MisrSimulatorPageProps {
  onNavigate: (path: string) => void;
}

function parseVectorList(raw: string): number[] {
  return raw
    .split(/[\s,;]+/)
    .map((tok) => tok.trim())
    .filter(Boolean)
    .map((tok) => {
      if (tok.toLowerCase().startsWith('0x')) return Number.parseInt(tok.slice(2), 16);
      if (tok.toLowerCase().startsWith('0b')) return Number.parseInt(tok.slice(2), 2);
      return Number.parseInt(tok, 16);
    })
    .filter((n) => Number.isFinite(n));
}

export function MisrSimulatorPage({ onNavigate }: MisrSimulatorPageProps) {
  const [width, setWidth] = useState<number>(4);
  const [polynomialId, setPolynomialId] = useState<string>('p4-max');
  const [seed, setSeed] = useState<number>(0);
  const [vectorsText, setVectorsText] = useState<string>('0xA, 0x3, 0xC, 0x5, 0x9, 0x6');
  const [expectedSigText, setExpectedSigText] = useState<string>('');
  const [cursorStep, setCursorStep] = useState<number>(0);
  const [aliasingDemoNotice, setAliasingDemoNotice] = useState<string | null>(null);

  const widthPolys = getPolynomialsForWidth(width);
  const parsedVectors = useMemo(() => parseVectorList(vectorsText), [vectorsText]);
  const parsedExpected = useMemo(() => {
    const t = expectedSigText.trim();
    if (!t) return null;
    const val = t.toLowerCase().startsWith('0x')
      ? Number.parseInt(t.slice(2), 16)
      : Number.parseInt(t, 16);
    return Number.isFinite(val) ? val : null;
  }, [expectedSigText]);

  const sim = useMemo(
    () =>
      runMisrSimulation({
        width,
        seed,
        polynomialId,
        inputVectors: parsedVectors,
        expectedSignature: parsedExpected,
      }),
    [width, seed, polynomialId, parsedVectors, parsedExpected],
  );

  const clampedCursor = Math.min(cursorStep, sim.steps.length);
  const activeStep = clampedCursor > 0 ? sim.steps[clampedCursor - 1] ?? null : null;

  const handleWidthChange = (nextW: number) => {
    setWidth(nextW);
    const defaultPoly = getPolynomialsForWidth(nextW)[0];
    if (defaultPoly) setPolynomialId(defaultPoly.id);
    setExpectedSigText('');
    setAliasingDemoNotice(null);
    setCursorStep(0);
  };

  const handleLockGoldenSignature = () => {
    if (!sim.valid) return;
    setExpectedSigText(sim.finalSignatureHex);
    setAliasingDemoNotice(null);
  };

  const handleDemonstrateAliasing = () => {
    if (!sim.valid || !sim.polynomial || parsedVectors.length < 2) return;
    const goldenHex = sim.finalSignatureHex;
    const aliased = constructAliasedMisrSequence(parsedVectors, width, sim.polynomial.taps);
    if (!aliased) return;
    setExpectedSigText(goldenHex);
    setVectorsText(aliased.map((v) => formatHex(v, width)).join(', '));
    setCursorStep(aliased.length);
    setAliasingDemoNotice(
      `Aliasing Demonstrated: Vectors #1 and #2 were intentionally corrupted (faulty CUT response), yet the final MISR signature STILL equals ${goldenHex}. Matching signatures never mathematically prove a circuit is fault-free!`,
    );
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <BistSubnavHeader
        currentPath="/dft/misr-simulator"
        onNavigate={onNavigate}
        title="Multiple Input Signature Register (MISR) Simulator"
        subtitle="Compact multi-cycle parallel response vectors into a signature, compare expected vs actual outputs, and inspect signature aliasing."
        mode="educational_simulation"
        rightSlot={
          <button
            type="button"
            onClick={handleDemonstrateAliasing}
            disabled={!sim.valid || parsedVectors.length < 2}
            className="flex cursor-pointer items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20 disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Demonstrate Signature Aliasing</span>
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {aliasingDemoNotice && (
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>{aliasingDemoNotice}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Left: Configuration */}
          <div className="space-y-4 rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-5">
            <h2 className="border-b border-slate-800 pb-2.5 text-sm font-semibold text-slate-100">
              MISR Configuration &amp; Input Response Stream
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Register Width (N)</label>
                <select
                  value={width}
                  onChange={(e) => handleWidthChange(Number(e.target.value))}
                  className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                >
                  {[4, 5, 6, 8, 12, 16].map((w) => (
                    <option key={w} value={w}>
                      {w}-bit
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Initial Seed (0..{(1 << width) - 1})</label>
                <input
                  type="number"
                  min={0}
                  max={(1 << width) - 1}
                  value={seed}
                  onChange={(e) => {
                    setSeed(Math.max(0, Math.min((1 << width) - 1, Number(e.target.value) || 0)));
                    setCursorStep(0);
                  }}
                  className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100 tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Characteristic Polynomial</label>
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
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Parallel Input Response Vectors (Hex, comma-separated)
              </label>
              <textarea
                value={vectorsText}
                onChange={(e) => {
                  setVectorsText(e.target.value);
                  setAliasingDemoNotice(null);
                  setCursorStep(0);
                }}
                rows={3}
                spellCheck={false}
                className="w-full resize-none rounded border border-slate-700 bg-[#0B0E14] p-2.5 font-mono text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="mb-1 block text-xs text-slate-400">
                  Expected Golden Signature (Hex, optional)
                </label>
                <input
                  type="text"
                  value={expectedSigText}
                  onChange={(e) => setExpectedSigText(e.target.value)}
                  placeholder="e.g. 0xB"
                  className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                />
              </div>
              <button
                type="button"
                disabled={!sim.valid}
                onClick={handleLockGoldenSignature}
                className="cursor-pointer rounded border border-slate-700 bg-[#171C28] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                Lock Current as Golden
              </button>
            </div>

            {!sim.valid && sim.error && (
              <div className="rounded border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                {sim.error}
              </div>
            )}
          </div>

          {/* Right: Live Signature Compaction & Aliasing Theory */}
          <div className="space-y-4 rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Signature Compaction Output &amp; Replay
                </h2>
                <p className="font-mono text-xs text-slate-400">
                  Step {clampedCursor} of {sim.steps.length} vectors compacted
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCursorStep(0)}
                  className="flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  disabled={!sim.valid || clampedCursor >= sim.steps.length}
                  onClick={() => setCursorStep((c) => Math.min(sim.steps.length, c + 1))}
                  className="flex cursor-pointer items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-40 whitespace-nowrap"
                >
                  <StepForward className="h-3.5 w-3.5" />
                  <span>Compact +1</span>
                </button>
                <button
                  type="button"
                  disabled={!sim.valid}
                  onClick={() => setCursorStep(sim.steps.length)}
                  className="flex cursor-pointer items-center gap-1 rounded bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40 whitespace-nowrap"
                >
                  <FastForward className="h-3.5 w-3.5" />
                  <span>Compact All</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 font-mono sm:grid-cols-3">
              <div className="rounded border border-cyan-500/30 bg-[#0B0E14] p-3.5">
                <div className="text-[11px] text-slate-400">Final Actual Signature</div>
                <div className="mt-1 text-xl font-bold text-cyan-300 tabular-nums">
                  {sim.valid ? sim.finalSignatureHex : '—'}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                  {sim.valid ? sim.finalSignatureBin : ''}
                </div>
              </div>
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-3.5">
                <div className="text-[11px] text-slate-400">Expected Golden Signature</div>
                <div className="mt-1 text-xl font-bold text-slate-100 tabular-nums">
                  {sim.expectedSignatureHex ?? 'Not Set'}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                  Click &quot;Lock Current as Golden&quot; to set
                </div>
              </div>
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-3.5">
                <div className="text-[11px] text-slate-400">Comparison Result</div>
                <div className="mt-1 flex items-center gap-1.5 text-base font-bold">
                  {sim.signatureMatch === null ? (
                    <span className="text-slate-500">No Expected Set</span>
                  ) : sim.signatureMatch ? (
                    <span className="flex items-center gap-1 text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      MATCH
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-rose-400">
                      <XCircle className="h-4 w-4" />
                      MISMATCH
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                  {activeStep ? `Active Step #${activeStep.cycle}: ${activeStep.stateAfterHex}` : 'At initial seed'}
                </div>
              </div>
            </div>

            <div className="rounded border border-slate-800 bg-[#0B0E14] p-3.5 text-xs leading-relaxed text-slate-300">
              <div className="font-semibold text-amber-300">
                Why Matching Signatures Do Not Prove Zero Faults (Signature Aliasing)
              </div>
              <p className="mt-1 text-slate-400">{SIGNATURE_ALIASING_EXPLANATION}</p>
            </div>
          </div>
        </div>

        {/* MISR State-History Table */}
        {sim.valid && (
          <section className="rounded-lg border border-slate-800 bg-[#11151E]">
            <div className="border-b border-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-100">
              MISR Compaction State History
            </div>
            <div className="max-h-72 overflow-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead className="sticky top-0 border-b border-slate-800 bg-[#0E121B] text-[11px] text-slate-400">
                  <tr>
                    <th className="px-4 py-2">Cycle</th>
                    <th className="px-4 py-2">State Before</th>
                    <th className="px-4 py-2">Input Vector</th>
                    <th className="px-4 py-2">FB Bit</th>
                    <th className="px-4 py-2">State After (Bin)</th>
                    <th className="px-4 py-2">Signature (Hex)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {sim.steps.map((st) => (
                    <tr
                      key={st.cycle}
                      onClick={() => setCursorStep(st.cycle)}
                      className={`cursor-pointer transition-colors ${
                        st.cycle === clampedCursor
                          ? 'bg-blue-600/20 text-blue-100'
                          : 'text-slate-300 hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="px-4 py-1.5 tabular-nums text-slate-400">#{st.cycle}</td>
                      <td className="px-4 py-1.5 tabular-nums">{st.stateBeforeBin}</td>
                      <td className="px-4 py-1.5 tabular-nums text-blue-300">{st.inputVectorBin}</td>
                      <td className="px-4 py-1.5 tabular-nums text-amber-300">{st.feedbackBit}</td>
                      <td className="px-4 py-1.5 tabular-nums text-cyan-300">{st.stateAfterBin}</td>
                      <td className="px-4 py-1.5 tabular-nums font-semibold">{st.stateAfterHex}</td>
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
