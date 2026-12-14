import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FastForward,
  Info,
  RotateCcw,
  Save,
  StepForward,
  XCircle,
} from 'lucide-react';
import { BistSubnavHeader } from '../components/bist/BistSubnavHeader.tsx';
import type {
  BistRunRecord,
  LbistCutFaultMode,
} from '../types/bist.ts';
import {
  getPolynomialsForWidth,
  runLbistSimulation,
} from '../utils/bistEngine.ts';

interface LbistPageProps {
  onNavigate: (path: string) => void;
  onRecordBistRun: (run: BistRunRecord) => void;
}

interface LbistBlockInfo {
  id: string;
  label: string;
  role: string;
  signalIn: string;
  signalOut: string;
}

const LBIST_BLOCKS: LbistBlockInfo[] = [
  {
    id: 'controller',
    label: 'BIST Controller FSM',
    role: 'Sequences IDLE → INITIALIZE → TEST → SIGNATURE_ANALYSIS → PASS/FAIL, gating LFSR, MISR, and Comparator.',
    signalIn: 'bist_start, sig_match',
    signalOut: 'lfsr_en, misr_en, cmp_en, bist_done',
  },
  {
    id: 'lfsr',
    label: 'TPG / LFSR',
    role: 'Generates deterministic pseudo-random test vectors on every TEST clock edge from a non-zero seed and primitive polynomial.',
    signalIn: 'clk, lfsr_en, seed',
    signalOut: 'test_pattern[N-1:0]',
  },
  {
    id: 'cut',
    label: 'Circuit Under Test (CUT)',
    role: 'Educational combinational logic cone evaluated under fault-free or injected-fault modes. Distinct from a synthesized gate-level netlist.',
    signalIn: 'test_pattern[N-1:0]',
    signalOut: 'cut_response[N-1:0]',
  },
  {
    id: 'misr',
    label: 'MISR Compactor',
    role: 'Compacts all N-bit CUT response cycles into a single N-bit signature via GF(2) polynomial division.',
    signalIn: 'cut_response[N-1:0], misr_en',
    signalOut: 'actual_signature[N-1:0]',
  },
  {
    id: 'comparator',
    label: 'Signature Comparator',
    role: 'Compares final MISR signature against the pre-computed golden fault-free signature to drive PASS or FAIL.',
    signalIn: 'actual_signature, golden_signature, cmp_en',
    signalOut: 'bist_pass, bist_fail',
  },
];

export function LbistPage({ onNavigate, onRecordBistRun }: LbistPageProps) {
  const [width, setWidth] = useState<number>(4);
  const [polynomialId, setPolynomialId] = useState<string>('p4-max');
  const [seed, setSeed] = useState<number>(9);
  const [testCycles, setTestCycles] = useState<number>(15);
  const [cutFaultMode, setCutFaultMode] = useState<LbistCutFaultMode>('fault_free');
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [selectedBlockId, setSelectedBlockId] = useState<string>('lfsr');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const widthPolys = getPolynomialsForWidth(width);

  const sim = useMemo(
    () =>
      runLbistSimulation({
        width,
        seed,
        polynomialId,
        testCycles,
        cutFaultMode,
      }),
    [width, seed, polynomialId, testCycles, cutFaultMode],
  );

  const clampedIdx = Math.min(activeStepIdx, Math.max(0, sim.cycles.length - 1));
  const currentCycle = sim.cycles[clampedIdx] ?? null;
  const selectedBlock =
    LBIST_BLOCKS.find((b) => b.id === selectedBlockId) ?? LBIST_BLOCKS[0];

  const handleWidthChange = (nextW: number) => {
    setWidth(nextW);
    const defaultPoly = getPolynomialsForWidth(nextW)[0];
    if (defaultPoly) setPolynomialId(defaultPoly.id);
    setSeed(Math.min(Math.max(1, seed), (1 << nextW) - 1));
    setActiveStepIdx(0);
  };

  const handleRecordToResults = () => {
    if (!sim.valid) return;
    const record: BistRunRecord = {
      bistRunId: `lbist-${Date.now().toString(36)}`,
      projectId: null,
      designId: `edu-lbist-${width}b`,
      designTitle: `Educational ${width}-Bit LBIST (${cutFaultMode})`,
      sourceRtlRunId: 'edu-lbist-model',
      bistType: 'lbist',
      executionMode: 'educational_simulation',
      toolName: 'VLSI Studio Educational LBIST Simulator',
      toolVersion: 'stage-6.15',
      configuration: { width, seed, polynomialId, testCycles, cutFaultMode },
      cyclesExecuted: sim.totalCyclesExecuted,
      completionStatus: 'completed',
      passed: sim.passed,
      expectedSignature: sim.expectedSignatureHex,
      actualSignature: sim.actualSignatureHex,
      detectedFailureCount: sim.passed ? 0 : 1,
      failureAddresses: [],
      preBistSynthesisInvalidated: true,
      artifactRefs: [],
      notes: sim.passed
        ? `Educational LBIST matched golden signature ${sim.expectedSignatureHex}.`
        : `Educational LBIST detected CUT fault (${cutFaultMode}): actual ${sim.actualSignatureHex} != golden ${sim.expectedSignatureHex}.`,
      createdAt: new Date().toISOString(),
    };
    onRecordBistRun(record);
    setSavedNotice(`Recorded run ${record.bistRunId} to BIST Results Dashboard.`);
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <BistSubnavHeader
        currentPath="/dft/lbist"
        onNavigate={onNavigate}
        title="Logic Built-In Self-Test (LBIST) Architecture & Simulation"
        subtitle="Step through the complete LBIST loop: LFSR → Test Pattern → CUT → Response → MISR → Signature Comparison."
        mode="educational_simulation"
        rightSlot={
          <button
            type="button"
            onClick={handleRecordToResults}
            className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Log Run to BIST Results</span>
          </button>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        <div className="rounded border border-cyan-500/30 bg-cyan-500/5 px-4 py-2.5 text-xs text-cyan-100">
          <strong>Educational LBIST Simulation Model:</strong> This interactive workspace demonstrates LFSR pattern generation, combinational CUT response compaction in a MISR, and signature comparison. It is distinct from a gate-level synthesized or physically placed LBIST hardware circuit.
        </div>

        {savedNotice && (
          <div className="flex items-center justify-between rounded border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs text-emerald-200">
            <span>{savedNotice}</span>
            <button
              type="button"
              onClick={() => onNavigate('/dft/bist-results')}
              className="cursor-pointer font-semibold underline"
            >
              View BIST Results →
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Interactive LBIST Dataflow Diagram */}
          <div className="space-y-4 rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Interactive LBIST Datapath (Click Any Block to Inspect)
                </h2>
                <p className="text-xs text-slate-400">
                  Cycle {currentCycle?.cycle ?? 0} of {Math.max(0, sim.cycles.length - 1)} · FSM State:{' '}
                  <strong className="font-mono text-cyan-300">
                    {currentCycle?.fsmState ?? 'IDLE'}
                  </strong>
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveStepIdx(0)}
                  className="flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  disabled={clampedIdx >= sim.cycles.length - 1}
                  onClick={() => setActiveStepIdx((i) => Math.min(sim.cycles.length - 1, i + 1))}
                  className="flex cursor-pointer items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-40 whitespace-nowrap"
                >
                  <StepForward className="h-3.5 w-3.5" />
                  <span>Step +1 Cycle</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStepIdx(Math.max(0, sim.cycles.length - 1))}
                  className="flex cursor-pointer items-center gap-1 rounded bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
                >
                  <FastForward className="h-3.5 w-3.5" />
                  <span>Run to Completion</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded border border-slate-800 bg-[#0B0E14] p-3">
              <svg viewBox="0 0 860 270" className="h-auto w-full min-w-[680px]" role="img" aria-label="Interactive LBIST Dataflow Diagram">
                <defs>
                  <marker id="lbist-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
                  </marker>
                </defs>

                {/* BIST Controller Block (Top) */}
                <g onClick={() => setSelectedBlockId('controller')} className="cursor-pointer">
                  <rect
                    x={260}
                    y={14}
                    width={340}
                    height={58}
                    rx={6}
                    fill={selectedBlockId === 'controller' ? '#1E293B' : '#131926'}
                    stroke={selectedBlockId === 'controller' ? '#38BDF8' : '#334155'}
                    strokeWidth={selectedBlockId === 'controller' ? 2 : 1.2}
                  />
                  <text x={430} y={36} textAnchor="middle" fill="#93C5FD" fontSize="11" fontWeight="600">
                    BIST Controller FSM
                  </text>
                  <text x={430} y={56} textAnchor="middle" fill="#67E8F9" fontSize="11" fontFamily="monospace">
                    STATE: {currentCycle?.fsmState ?? 'IDLE'} · lfsr_en={currentCycle?.controls.lfsrEn ?? 0} · misr_en={currentCycle?.controls.misrEn ?? 0} · cmp_en={currentCycle?.controls.cmpEn ?? 0}
                  </text>
                </g>

                {/* Control lines down */}
                <line x1={320} y1={72} x2={110} y2={122} stroke="#FBBF24" strokeDasharray="3 3" strokeWidth={1.2} />
                <line x1={430} y1={72} x2={525} y2={122} stroke="#FBBF24" strokeDasharray="3 3" strokeWidth={1.2} />
                <line x1={540} y1={72} x2={745} y2={122} stroke="#FBBF24" strokeDasharray="3 3" strokeWidth={1.2} />

                {/* LFSR Block */}
                <g onClick={() => setSelectedBlockId('lfsr')} className="cursor-pointer">
                  <rect
                    x={20}
                    y={124}
                    width={175}
                    height={92}
                    rx={6}
                    fill={selectedBlockId === 'lfsr' ? '#132238' : '#121824'}
                    stroke={currentCycle?.controls.lfsrEn ? '#22D3EE' : '#334155'}
                    strokeWidth={selectedBlockId === 'lfsr' || currentCycle?.controls.lfsrEn ? 2 : 1.2}
                  />
                  <text x={107} y={148} textAnchor="middle" fill="#67E8F9" fontSize="11" fontWeight="600">
                    TPG (LFSR)
                  </text>
                  <text x={107} y={172} textAnchor="middle" fill="#FFFFFF" fontSize="14" fontFamily="monospace" fontWeight="700">
                    {currentCycle?.lfsrPatternBin ?? '0000'}
                  </text>
                  <text x={107} y={196} textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
                    Pseudo-Random Pattern
                  </text>
                </g>

                {/* Arrow LFSR -> CUT */}
                <line x1={195} y1={170} x2={232} y2={170} stroke="#38BDF8" strokeWidth={2} markerEnd="url(#lbist-arr)" />

                {/* CUT Block */}
                <g onClick={() => setSelectedBlockId('cut')} className="cursor-pointer">
                  <rect
                    x={236}
                    y={124}
                    width={175}
                    height={92}
                    rx={6}
                    fill={selectedBlockId === 'cut' ? '#172554' : '#121824'}
                    stroke={cutFaultMode !== 'fault_free' ? '#F43F5E' : '#3B82F6'}
                    strokeWidth={selectedBlockId === 'cut' ? 2.2 : 1.4}
                  />
                  <text x={323} y={148} textAnchor="middle" fill="#93C5FD" fontSize="11" fontWeight="600">
                    Circuit Under Test
                  </text>
                  <text x={323} y={172} textAnchor="middle" fill="#FFFFFF" fontSize="14" fontFamily="monospace" fontWeight="700">
                    {currentCycle?.actualCutResponseBin ?? '0000'}
                  </text>
                  <text x={323} y={196} textAnchor="middle" fill={cutFaultMode !== 'fault_free' ? '#FDA4AF' : '#94A3B8'} fontSize="9.5" fontFamily="monospace">
                    {cutFaultMode === 'fault_free' ? 'Fault-Free Model' : `Fault: ${cutFaultMode}`}
                  </text>
                </g>

                {/* Arrow CUT -> MISR */}
                <line x1={411} y1={170} x2={448} y2={170} stroke="#38BDF8" strokeWidth={2} markerEnd="url(#lbist-arr)" />

                {/* MISR Block */}
                <g onClick={() => setSelectedBlockId('misr')} className="cursor-pointer">
                  <rect
                    x={452}
                    y={124}
                    width={175}
                    height={92}
                    rx={6}
                    fill={selectedBlockId === 'misr' ? '#132238' : '#121824'}
                    stroke={currentCycle?.controls.misrEn ? '#22D3EE' : '#334155'}
                    strokeWidth={selectedBlockId === 'misr' || currentCycle?.controls.misrEn ? 2 : 1.2}
                  />
                  <text x={539} y={148} textAnchor="middle" fill="#67E8F9" fontSize="11" fontWeight="600">
                    MISR Compactor
                  </text>
                  <text x={539} y={172} textAnchor="middle" fill="#FFFFFF" fontSize="14" fontFamily="monospace" fontWeight="700">
                    {currentCycle?.misrStateHex ?? '0x0'}
                  </text>
                  <text x={539} y={196} textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
                    Running Signature
                  </text>
                </g>

                {/* Arrow MISR -> Comparator */}
                <line x1={627} y1={170} x2={664} y2={170} stroke="#38BDF8" strokeWidth={2} markerEnd="url(#lbist-arr)" />

                {/* Comparator & Pass/Fail */}
                <g onClick={() => setSelectedBlockId('comparator')} className="cursor-pointer">
                  <rect
                    x={668}
                    y={124}
                    width={172}
                    height={92}
                    rx={6}
                    fill={
                      currentCycle?.fsmState === 'PASS'
                        ? '#064E3B'
                        : currentCycle?.fsmState === 'FAIL'
                          ? '#4C0519'
                          : '#121824'
                    }
                    stroke={
                      currentCycle?.fsmState === 'PASS'
                        ? '#34D399'
                        : currentCycle?.fsmState === 'FAIL'
                          ? '#FB7185'
                          : '#475569'
                    }
                    strokeWidth={selectedBlockId === 'comparator' ? 2.2 : 1.5}
                  />
                  <text x={754} y={148} textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="600">
                    Signature Compare
                  </text>
                  <text x={754} y={170} textAnchor="middle" fill="#CBD5E1" fontSize="10" fontFamily="monospace">
                    Golden: {sim.expectedSignatureHex}
                  </text>
                  <text
                    x={754}
                    y={196}
                    textAnchor="middle"
                    fill={
                      currentCycle?.fsmState === 'PASS'
                        ? '#6EE7B7'
                        : currentCycle?.fsmState === 'FAIL'
                          ? '#FDA4AF'
                          : '#94A3B8'
                    }
                    fontSize="12"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {currentCycle?.fsmState === 'PASS'
                      ? 'PASS'
                      : currentCycle?.fsmState === 'FAIL'
                        ? 'FAIL'
                        : 'PENDING'}
                  </text>
                </g>
              </svg>
            </div>

            {/* Summary KPI Strip */}
            <div className="grid grid-cols-2 gap-3 font-mono text-xs sm:grid-cols-4">
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                <div className="text-[11px] text-slate-500">Expected Golden Sig</div>
                <div className="mt-1 text-base font-bold text-slate-100 tabular-nums">
                  {sim.expectedSignatureHex}
                </div>
              </div>
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                <div className="text-[11px] text-slate-500">Final Actual Sig</div>
                <div className="mt-1 text-base font-bold text-cyan-300 tabular-nums">
                  {sim.actualSignatureHex}
                </div>
              </div>
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                <div className="text-[11px] text-slate-500">Final Verdict</div>
                <div
                  className={`mt-1 flex items-center gap-1.5 text-base font-bold ${
                    sim.passed ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {sim.passed ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  {sim.finalState}
                </div>
              </div>
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                <div className="text-[11px] text-slate-500">Total Cycles</div>
                <div className="mt-1 text-base font-bold text-slate-100 tabular-nums">
                  {sim.totalCyclesExecuted}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Configuration & Block Inspector */}
          <div className="space-y-4 xl:col-span-4">
            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-3">
              <h2 className="border-b border-slate-800 pb-2.5 text-sm font-semibold text-slate-100">
                LBIST Simulation Parameters
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Bus Width</label>
                  <select
                    value={width}
                    onChange={(e) => handleWidthChange(Number(e.target.value))}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                  >
                    {[4, 5, 6, 8].map((w) => (
                      <option key={w} value={w}>
                        {w}-bit
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Test Cycles</label>
                  <input
                    type="number"
                    min={1}
                    max={64}
                    value={testCycles}
                    onChange={(e) => {
                      setTestCycles(Math.max(1, Math.min(64, Number(e.target.value) || 1)));
                      setActiveStepIdx(0);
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
                    setActiveStepIdx(0);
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
                  Initial Non-Zero LFSR Seed (1..{(1 << width) - 1})
                </label>
                <input
                  type="number"
                  min={1}
                  max={(1 << width) - 1}
                  value={seed}
                  onChange={(e) => {
                    setSeed(Math.max(1, Math.min((1 << width) - 1, Number(e.target.value) || 1)));
                    setActiveStepIdx(0);
                  }}
                  className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100 tabular-nums"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Educational CUT Condition
                </label>
                <select
                  value={cutFaultMode}
                  onChange={(e) => {
                    setCutFaultMode(e.target.value as LbistCutFaultMode);
                    setActiveStepIdx(0);
                  }}
                  className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                >
                  <option value="fault_free">Fault-Free Educational CUT</option>
                  <option value="cut_out0_sa0">Injected Fault: CUT Bit 0 Stuck-At-0</option>
                  <option value="cut_out1_sa1">Injected Fault: CUT Bit 1 Stuck-At-1</option>
                  <option value="cut_xor_invert">Injected Fault: Inverted CUT Output</option>
                </select>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-2.5">
                <Info className="h-4 w-4 text-cyan-400" />
                <h2 className="text-sm font-semibold text-slate-100">
                  Block Inspector: {selectedBlock.label}
                </h2>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                {selectedBlock.role}
              </p>
              <div className="mt-3 space-y-1 rounded border border-slate-800 bg-[#0B0E14] p-2.5 font-mono text-[11px]">
                <div className="text-slate-400">Inputs: {selectedBlock.signalIn}</div>
                <div className="text-cyan-300">Outputs: {selectedBlock.signalOut}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Cycle-by-Cycle Table */}
        <section className="rounded-lg border border-slate-800 bg-[#11151E]">
          <div className="border-b border-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-100">
            Cycle-by-Cycle LBIST Trace
          </div>
          <div className="max-h-72 overflow-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="sticky top-0 border-b border-slate-800 bg-[#0E121B] text-[11px] text-slate-400">
                <tr>
                  <th className="px-3 py-2">Cycle</th>
                  <th className="px-3 py-2">FSM State</th>
                  <th className="px-3 py-2">LFSR Pattern</th>
                  <th className="px-3 py-2">CUT Response</th>
                  <th className="px-3 py-2">MISR State</th>
                  <th className="px-3 py-2">Control Signals</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {sim.cycles.map((row, idx) => (
                  <tr
                    key={row.cycle}
                    onClick={() => setActiveStepIdx(idx)}
                    className={`cursor-pointer transition-colors ${
                      idx === clampedIdx
                        ? 'bg-blue-600/20 text-blue-100'
                        : 'text-slate-300 hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="px-3 py-1.5 tabular-nums text-slate-400">#{row.cycle}</td>
                    <td className="px-3 py-1.5 font-semibold text-cyan-300">{row.fsmState}</td>
                    <td className="px-3 py-1.5 tabular-nums">{row.lfsrPatternBin}</td>
                    <td className="px-3 py-1.5 tabular-nums">{row.actualCutResponseBin}</td>
                    <td className="px-3 py-1.5 tabular-nums text-emerald-300">{row.misrStateHex}</td>
                    <td className="px-3 py-1.5 text-[11px] text-slate-400">
                      lfsr_en={row.controls.lfsrEn} misr_en={row.controls.misrEn} cmp_en={row.controls.cmpEn} done={row.controls.bistDone}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
