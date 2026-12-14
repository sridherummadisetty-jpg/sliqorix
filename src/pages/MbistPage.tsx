import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FastForward,
  Info,
  RotateCcw,
  Save,
  StepForward,
  Terminal,
  XCircle,
} from 'lucide-react';
import { BistSubnavHeader } from '../components/bist/BistSubnavHeader.tsx';
import { BIST_VERILOG_EXAMPLES } from '../data/bistEducationalContent.ts';
import type {
  BistRunRecord,
  BistVerilogExample,
  DataBackgroundMode,
  MarchAlgorithmId,
  MemoryFaultKind,
} from '../types/bist.ts';
import {
  EDUCATIONAL_MEMORY_DISCLAIMER,
  MARCH_ALGORITHMS,
  formatHex,
  runMemoryMarchTest,
} from '../utils/bistEngine.ts';

interface MbistPageProps {
  onNavigate: (path: string) => void;
  onRecordBistRun: (run: BistRunRecord) => void;
  onLoadVerilogInStudio: (example: BistVerilogExample) => void;
}

interface MbistBlockInfo {
  id: string;
  label: string;
  role: string;
  signalIn: string;
  signalOut: string;
}

const MBIST_BLOCKS: MbistBlockInfo[] = [
  {
    id: 'controller',
    label: 'MBIST Controller FSM',
    role: 'Coordinates March elements, switches address direction (ascending/descending), issues read/write strobes, and latches pass/fail state.',
    signalIn: 'mbist_start, cmp_ok, addr_done',
    signalOut: 'addr_dir, mem_we, mem_re, cmp_en, mbist_done, mbist_fail',
  },
  {
    id: 'addr_gen',
    label: 'Address Generator',
    role: 'Produces sequential ascending (0 → N-1) or descending (N-1 → 0) memory addresses required by each March element.',
    signalIn: 'addr_load, addr_step, addr_dir',
    signalOut: 'mem_addr[A-1:0], addr_done',
  },
  {
    id: 'pat_gen',
    label: 'Data Pattern Generator',
    role: 'Synthesizes structured test backgrounds such as solid all-0/all-1 words or alternating checkerboard (0x55/0xAA) patterns.',
    signalIn: 'bg_sel, invert_bit',
    signalOut: 'wdata[W-1:0], exp_data[W-1:0]',
  },
  {
    id: 'memory',
    label: 'Educational Memory Under Test',
    role: 'Behavioral word array (depth × width) with optional educational fault injection. Explicitly NOT a foundry SRAM macro or bitcell SPICE model.',
    signalIn: 'mem_addr, wdata, mem_we, mem_re',
    signalOut: 'rdata[W-1:0]',
  },
  {
    id: 'comparator',
    label: 'Word Comparator & FAR',
    role: 'Compares each read word against the expected background word on every read cycle and records any mismatching address in the Failure Address Register (FAR).',
    signalIn: 'rdata, exp_data, mem_addr, cmp_en',
    signalOut: 'cmp_ok, far_addr, mbist_fail',
  },
];

export function MbistPage({
  onNavigate,
  onRecordBistRun,
  onLoadVerilogInStudio,
}: MbistPageProps) {
  const [depth, setDepth] = useState<number>(8);
  const [wordWidth, setWordWidth] = useState<number>(8);
  const [algorithmId, setAlgorithmId] = useState<MarchAlgorithmId>('march-c-minus');
  const [dataBackground, setDataBackground] = useState<DataBackgroundMode>('solid_0_1');
  const [faultKind, setFaultKind] = useState<MemoryFaultKind>('none');
  const [faultAddr, setFaultAddr] = useState<number>(3);
  const [faultBit, setFaultBit] = useState<number>(2);
  const [selectedBlockId, setSelectedBlockId] = useState<string>('memory');
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const eduMemExample = BIST_VERILOG_EXAMPLES.find((e) => e.id === 'ex-edu-mem');

  const safeFaultAddr = Math.min(faultAddr, depth - 1);
  const safeFaultBit = Math.min(faultBit, wordWidth - 1);

  const sim = useMemo(
    () =>
      runMemoryMarchTest({
        depth,
        wordWidth,
        algorithmId,
        dataBackground,
        initialFill: 0,
        faultInjection: {
          kind: faultKind,
          targetAddress: safeFaultAddr,
          bitIndex: safeFaultBit,
          aggressorAddress: safeFaultAddr === 0 ? 1 : 0,
        },
        stopOnFirstFailure: false,
      }),
    [depth, wordWidth, algorithmId, dataBackground, faultKind, safeFaultAddr, safeFaultBit],
  );

  const clampedIdx = Math.min(activeStepIdx, Math.max(0, sim.operations.length - 1));
  const currentOp = sim.operations[clampedIdx] ?? null;
  const selectedBlock = MBIST_BLOCKS.find((b) => b.id === selectedBlockId) ?? MBIST_BLOCKS[0];

  const handleRecordToResults = () => {
    if (!sim.valid) return;
    const record: BistRunRecord = {
      bistRunId: `mbist-${Date.now().toString(36)}`,
      projectId: null,
      designId: `edu-mbist-${depth}x${wordWidth}`,
      designTitle: `Educational MBIST ${depth}×${wordWidth} (${sim.algorithm?.name ?? algorithmId})`,
      sourceRtlRunId: 'edu-mbist-model',
      bistType: 'mbist',
      executionMode: 'educational_simulation',
      toolName: 'VLSI Studio Educational MBIST Simulator',
      toolVersion: 'stage-6.15',
      configuration: {
        depth,
        wordWidth,
        algorithmId,
        dataBackground,
        faultKind,
        faultTargetAddress: safeFaultAddr,
        faultBitIndex: safeFaultBit,
      },
      cyclesExecuted: sim.totalOperations,
      completionStatus: 'completed',
      passed: sim.passed,
      expectedSignature: null,
      actualSignature: null,
      detectedFailureCount: sim.failures.length,
      failureAddresses: sim.failureAddresses,
      preBistSynthesisInvalidated: true,
      artifactRefs: [],
      notes: sim.passed
        ? `${sim.algorithm?.name ?? algorithmId} completed ${sim.totalOperations} ops with 0 mismatches.`
        : `${sim.algorithm?.name ?? algorithmId} detected ${sim.failures.length} mismatch(es) at address(es): ${sim.failureAddresses.join(', ')}.`,
      createdAt: new Date().toISOString(),
    };
    onRecordBistRun(record);
    setSavedNotice(`Recorded MBIST run ${record.bistRunId} to BIST Results Dashboard.`);
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <BistSubnavHeader
        currentPath="/dft/mbist"
        onNavigate={onNavigate}
        title="Memory Built-In Self-Test (MBIST) Architecture"
        subtitle="Explore how an MBIST Controller, Address Generator, Pattern Generator, Comparator, and Failure Address Register test an embedded memory array."
        mode="educational_simulation"
        rightSlot={
          <div className="flex items-center gap-2">
            {eduMemExample && (
              <button
                type="button"
                onClick={() => onLoadVerilogInStudio(eduMemExample)}
                className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-[#171C28] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Terminal className="h-3.5 w-3.5 text-cyan-400" />
                <span>Open edu_memory_16x8.v</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleRecordToResults}
              className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Log Run to BIST Results</span>
            </button>
          </div>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        <div className="flex items-start gap-2.5 rounded border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div>
            <strong>Educational Memory Model Disclaimer:</strong> {EDUCATIONAL_MEMORY_DISCLAIMER}
          </div>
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
          {/* Interactive MBIST Architecture SVG */}
          <div className="space-y-4 rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Interactive MBIST Architecture Diagram (Click Any Block)
                </h2>
                <p className="text-xs text-slate-400">
                  Step {currentOp?.stepIndex ?? 0} of {sim.totalOperations} · Element{' '}
                  <strong className="font-mono text-cyan-300">
                    {currentOp?.elementNotation ?? '—'}
                  </strong>{' '}
                  · Addr{' '}
                  <strong className="font-mono text-slate-100">
                    {currentOp ? `0x${currentOp.address.toString(16).toUpperCase()}` : '—'}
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
                  disabled={clampedIdx >= sim.operations.length - 1}
                  onClick={() =>
                    setActiveStepIdx((i) => Math.min(sim.operations.length - 1, i + 1))
                  }
                  className="flex cursor-pointer items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-40 whitespace-nowrap"
                >
                  <StepForward className="h-3.5 w-3.5" />
                  <span>Step +1 Op</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStepIdx(Math.max(0, sim.operations.length - 1))}
                  className="flex cursor-pointer items-center gap-1 rounded bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
                >
                  <FastForward className="h-3.5 w-3.5" />
                  <span>Run to End</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded border border-slate-800 bg-[#0B0E14] p-3">
              <svg
                viewBox="0 0 880 300"
                className="h-auto w-full min-w-[700px]"
                role="img"
                aria-label="Interactive MBIST Architecture Diagram"
              >
                <defs>
                  <marker
                    id="mbist-arr"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
                  </marker>
                </defs>

                {/* MBIST Controller (Top Center) */}
                <g onClick={() => setSelectedBlockId('controller')} className="cursor-pointer">
                  <rect
                    x={250}
                    y={14}
                    width={380}
                    height={60}
                    rx={6}
                    fill={selectedBlockId === 'controller' ? '#1E293B' : '#131926'}
                    stroke={selectedBlockId === 'controller' ? '#38BDF8' : '#334155'}
                    strokeWidth={selectedBlockId === 'controller' ? 2 : 1.2}
                  />
                  <text x={440} y={36} textAnchor="middle" fill="#93C5FD" fontSize="11.5" fontWeight="600">
                    MBIST Controller FSM
                  </text>
                  <text x={440} y={56} textAnchor="middle" fill="#67E8F9" fontSize="10.5" fontFamily="monospace">
                    STATE: {currentOp?.controllerState ?? 'IDLE'} · R/W: {currentOp?.op === 'W' ? 'WE=1 RE=0' : 'WE=0 RE=1'} · DIR: {currentOp?.direction ?? 'up'}
                  </text>
                </g>

                {/* Dashed control lines */}
                <line x1={320} y1={74} x2={120} y2={116} stroke="#FBBF24" strokeDasharray="3 3" strokeWidth={1.2} />
                <line x1={375} y1={74} x2={120} y2={208} stroke="#FBBF24" strokeDasharray="3 3" strokeWidth={1.2} />
                <line x1={440} y1={74} x2={440} y2={124} stroke="#FBBF24" strokeDasharray="3 3" strokeWidth={1.2} />
                <line x1={555} y1={74} x2={750} y2={124} stroke="#FBBF24" strokeDasharray="3 3" strokeWidth={1.2} />

                {/* Address Generator (Left Top) */}
                <g onClick={() => setSelectedBlockId('addr_gen')} className="cursor-pointer">
                  <rect
                    x={22}
                    y={116}
                    width={210}
                    height={74}
                    rx={6}
                    fill={selectedBlockId === 'addr_gen' ? '#132238' : '#121824'}
                    stroke={selectedBlockId === 'addr_gen' ? '#22D3EE' : '#334155'}
                    strokeWidth={selectedBlockId === 'addr_gen' ? 2 : 1.2}
                  />
                  <text x={127} y={139} textAnchor="middle" fill="#67E8F9" fontSize="11" fontWeight="600">
                    Address Generator
                  </text>
                  <text x={127} y={162} textAnchor="middle" fill="#FFFFFF" fontSize="13.5" fontFamily="monospace" fontWeight="700">
                    ADDR = {currentOp ? `${currentOp.address} (0x${currentOp.address.toString(16).toUpperCase()})` : '0'}
                  </text>
                  <text x={127} y={180} textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
                    Depth: 0..{depth - 1}
                  </text>
                </g>

                {/* Data Pattern Generator (Left Bottom) */}
                <g onClick={() => setSelectedBlockId('pat_gen')} className="cursor-pointer">
                  <rect
                    x={22}
                    y={208}
                    width={210}
                    height={76}
                    rx={6}
                    fill={selectedBlockId === 'pat_gen' ? '#132238' : '#121824'}
                    stroke={selectedBlockId === 'pat_gen' ? '#22D3EE' : '#334155'}
                    strokeWidth={selectedBlockId === 'pat_gen' ? 2 : 1.2}
                  />
                  <text x={127} y={230} textAnchor="middle" fill="#67E8F9" fontSize="11" fontWeight="600">
                    Data Pattern Generator
                  </text>
                  <text x={127} y={253} textAnchor="middle" fill="#FFFFFF" fontSize="13.5" fontFamily="monospace" fontWeight="700">
                    {currentOp?.op === 'W'
                      ? `WDATA = ${formatHex(currentOp.writeValue ?? 0, wordWidth)}`
                      : `EXP = ${formatHex(currentOp?.expectedValue ?? 0, wordWidth)}`}
                  </text>
                  <text x={127} y={272} textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
                    {dataBackground === 'solid_0_1' ? 'Solid 0x00 / 0xFF' : 'Checkerboard 0x55 / 0xAA'}
                  </text>
                </g>

                {/* Arrows into Memory */}
                <line x1={232} y1={153} x2={316} y2={175} stroke="#38BDF8" strokeWidth={1.8} markerEnd="url(#mbist-arr)" />
                <line x1={232} y1={246} x2={316} y2={220} stroke="#38BDF8" strokeWidth={1.8} markerEnd="url(#mbist-arr)" />

                {/* Expected data bypass line to Comparator */}
                <path d="M 232 264 L 600 264 L 600 232 L 642 232" fill="none" stroke="#64748B" strokeDasharray="4 3" strokeWidth={1.4} markerEnd="url(#mbist-arr)" />

                {/* Educational Memory Under Test (Center) */}
                <g onClick={() => setSelectedBlockId('memory')} className="cursor-pointer">
                  <rect
                    x={320}
                    y={124}
                    width={240}
                    height={118}
                    rx={6}
                    fill={selectedBlockId === 'memory' ? '#172554' : '#121824'}
                    stroke={faultKind !== 'none' ? '#F43F5E' : '#3B82F6'}
                    strokeWidth={selectedBlockId === 'memory' ? 2.2 : 1.5}
                  />
                  <text x={440} y={148} textAnchor="middle" fill="#93C5FD" fontSize="11.5" fontWeight="600">
                    Educational Memory ({depth}×{wordWidth})
                  </text>
                  <text x={440} y={175} textAnchor="middle" fill="#FFFFFF" fontSize="14" fontFamily="monospace" fontWeight="700">
                    {currentOp?.op === 'W'
                      ? `WRITE [${currentOp.address}] ← ${formatHex(currentOp.writeValue ?? 0, wordWidth)}`
                      : `READ [${currentOp?.address ?? 0}] → ${formatHex(currentOp?.actualValue ?? 0, wordWidth)}`}
                  </text>
                  <text x={440} y={200} textAnchor="middle" fill={faultKind !== 'none' ? '#FDA4AF' : '#94A3B8'} fontSize="10" fontFamily="monospace">
                    {faultKind === 'none'
                      ? 'Fault-Free Educational Array'
                      : `Fault: ${faultKind} @ addr ${safeFaultAddr}, bit ${safeFaultBit}`}
                  </text>
                  <text x={440} y={224} textAnchor="middle" fill="#64748B" fontSize="9" fontFamily="monospace">
                    Behavioral Model (Not Foundry SRAM)
                  </text>
                </g>

                {/* Arrow Memory -> Comparator */}
                <line x1={560} y1={182} x2={642} y2={182} stroke="#38BDF8" strokeWidth={2} markerEnd="url(#mbist-arr)" />

                {/* Comparator & FAR (Right) */}
                <g onClick={() => setSelectedBlockId('comparator')} className="cursor-pointer">
                  <rect
                    x={646}
                    y={124}
                    width={212}
                    height={128}
                    rx={6}
                    fill={
                      currentOp?.comparatorPass === false
                        ? '#4C0519'
                        : sim.passed
                          ? '#064E3B'
                          : '#121824'
                    }
                    stroke={
                      currentOp?.comparatorPass === false
                        ? '#FB7185'
                        : sim.passed
                          ? '#34D399'
                          : '#475569'
                    }
                    strokeWidth={selectedBlockId === 'comparator' ? 2.2 : 1.5}
                  />
                  <text x={752} y={148} textAnchor="middle" fill="#E2E8F0" fontSize="11.5" fontWeight="600">
                    Comparator &amp; FAR
                  </text>
                  <text x={752} y={174} textAnchor="middle" fill="#CBD5E1" fontSize="10.5" fontFamily="monospace">
                    {currentOp?.op === 'R'
                      ? currentOp.comparatorPass
                        ? 'CMP: MATCH'
                        : 'CMP: MISMATCH'
                      : 'CMP: IDLE (WRITE)'}
                  </text>
                  <text x={752} y={202} textAnchor="middle" fill="#FDE68A" fontSize="10" fontFamily="monospace">
                    FAR: {sim.failureAddresses.length > 0 ? sim.failureAddresses.map((a) => `0x${a.toString(16).toUpperCase()}`).join(', ') : 'Empty'}
                  </text>
                  <text
                    x={752}
                    y={232}
                    textAnchor="middle"
                    fill={sim.passed ? '#6EE7B7' : '#FDA4AF'}
                    fontSize="12"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    RUN: {sim.passed ? 'PASS' : 'FAIL'}
                  </text>
                </g>
              </svg>
            </div>

            {/* Live Memory Snapshot Array */}
            <div>
              <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-slate-200">
                  Live Educational Memory Contents (Step #{currentOp?.stepIndex ?? 0})
                </span>
                <span className="font-mono text-[11px]">
                  Reads: {sim.readCount} · Writes: {sim.writeCount} · Failures: {sim.failures.length}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                {(currentOp?.memoryAfter ?? sim.initialMemory).map((val, addr) => {
                  const isActive = currentOp?.address === addr;
                  const isFaultTarget = faultKind !== 'none' && addr === safeFaultAddr;
                  const hasFailed = sim.failureAddresses.includes(addr);
                  return (
                    <div
                      key={addr}
                      className={`rounded border p-2 font-mono text-xs ${
                        isActive
                          ? 'border-cyan-400 bg-cyan-500/15 text-white'
                          : hasFailed
                            ? 'border-rose-500/50 bg-rose-500/10 text-rose-200'
                            : 'border-slate-800 bg-[#0B0E14] text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-500">
                        <span>A{addr}</span>
                        {isFaultTarget && <span className="text-rose-400">FLT</span>}
                      </div>
                      <div className="mt-1 font-bold tabular-nums">{formatHex(val, wordWidth)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Quick Controls + Block Inspector */}
          <div className="space-y-4 xl:col-span-4">
            <div className="space-y-3 rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <h2 className="border-b border-slate-800 pb-2.5 text-sm font-semibold text-slate-100">
                MBIST Configuration
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Memory Depth</label>
                  <select
                    value={depth}
                    onChange={(e) => {
                      setDepth(Number(e.target.value));
                      setActiveStepIdx(0);
                    }}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                  >
                    {[4, 8, 16].map((d) => (
                      <option key={d} value={d}>
                        {d} words
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Word Width</label>
                  <select
                    value={wordWidth}
                    onChange={(e) => {
                      setWordWidth(Number(e.target.value));
                      setActiveStepIdx(0);
                    }}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                  >
                    {[4, 8, 16].map((w) => (
                      <option key={w} value={w}>
                        {w}-bit
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">March Algorithm</label>
                <select
                  value={algorithmId}
                  onChange={(e) => {
                    setAlgorithmId(e.target.value as MarchAlgorithmId);
                    setActiveStepIdx(0);
                  }}
                  className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                >
                  {MARCH_ALGORITHMS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.complexity})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Data Background</label>
                <select
                  value={dataBackground}
                  onChange={(e) => {
                    setDataBackground(e.target.value as DataBackgroundMode);
                    setActiveStepIdx(0);
                  }}
                  className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                >
                  <option value="solid_0_1">Solid (0x00 / 0xFF)</option>
                  <option value="checkerboard_5_a">Checkerboard (0x55 / 0xAA)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Educational Fault Injection
                </label>
                <select
                  value={faultKind}
                  onChange={(e) => {
                    setFaultKind(e.target.value as MemoryFaultKind);
                    setActiveStepIdx(0);
                  }}
                  className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                >
                  <option value="none">Fault-Free Reference</option>
                  <option value="saf0">Stuck-At-0 (SAF0)</option>
                  <option value="saf1">Stuck-At-1 (SAF1)</option>
                  <option value="tf_up">Transition Fault 0→1 (TF↑)</option>
                  <option value="tf_down">Transition Fault 1→0 (TF↓)</option>
                  <option value="cf_inv">Inversion Coupling Fault (CFin)</option>
                </select>
              </div>

              {faultKind !== 'none' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">Target Addr</label>
                    <input
                      type="number"
                      min={0}
                      max={depth - 1}
                      value={safeFaultAddr}
                      onChange={(e) => {
                        setFaultAddr(
                          Math.max(0, Math.min(depth - 1, Number(e.target.value) || 0)),
                        );
                        setActiveStepIdx(0);
                      }}
                      className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">Bit Index</label>
                    <input
                      type="number"
                      min={0}
                      max={wordWidth - 1}
                      value={safeFaultBit}
                      onChange={(e) => {
                        setFaultBit(
                          Math.max(0, Math.min(wordWidth - 1, Number(e.target.value) || 0)),
                        );
                        setActiveStepIdx(0);
                      }}
                      className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100 tabular-nums"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-slate-800 pt-2.5 font-mono text-xs">
                <span className="text-slate-400">MBIST Verdict</span>
                <span
                  className={`flex items-center gap-1 font-bold ${
                    sim.passed ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {sim.passed ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" />
                  )}
                  {sim.passed ? 'PASS (0 Failures)' : `FAIL (${sim.failures.length} mismatches)`}
                </span>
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
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/dft/memory-test-algorithms')}
                  className="cursor-pointer rounded border border-slate-700 bg-[#171C28] px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                >
                  Study March Algorithms →
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/dft/memory-test-lab')}
                  className="cursor-pointer rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap"
                >
                  Open Memory Lab →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
