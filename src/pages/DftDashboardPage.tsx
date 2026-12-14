import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Cpu,
  Layers,
  RefreshCw,
  ScanLine,
  Terminal,
  XCircle,
} from 'lucide-react';
import { DftSubnavHeader } from '../components/dft/DftSubnavHeader.tsx';
import {
  DFT_LEARNING_EXAMPLES,
  DFT_LEARNING_TOPICS,
  type DftLearningExample,
} from '../data/dftEducationalContent.ts';
import type { DftCapabilitiesResponse } from '../types/dft.ts';

interface DftDashboardPageProps {
  onNavigate: (path: string) => void;
  onLoadExampleInStudio: (example: DftLearningExample) => void;
}

export function DftDashboardPage({
  onNavigate,
  onLoadExampleInStudio,
}: DftDashboardPageProps) {
  const [selectedTopicId, setSelectedTopicId] = useState<string>(DFT_LEARNING_TOPICS[0].id);
  const [selectedExampleId, setSelectedExampleId] = useState<string>(DFT_LEARNING_EXAMPLES[0].id);
  const [exampleCodeOverrides, setExampleCodeOverrides] = useState<Record<string, string>>({});
  const [codeTab, setCodeTab] = useState<'rtl' | 'tb'>('rtl');
  const [ctrlDepth, setCtrlDepth] = useState<number>(6);
  const [scanEnabledDemo, setScanEnabledDemo] = useState<boolean>(true);

  const [capabilities, setCapabilities] = useState<DftCapabilitiesResponse | null>(null);
  const [capsLoading, setCapsLoading] = useState<boolean>(true);
  const [capsError, setCapsError] = useState<string | null>(null);

  const loadCapabilities = async () => {
    setCapsLoading(true);
    setCapsError(null);
    try {
      const res = await fetch('/api/dft/capabilities');
      if (!res.ok) throw new Error('Unable to inspect host DFT capabilities.');
      const data: DftCapabilitiesResponse = await res.json();
      setCapabilities(data);
    } catch (err) {
      setCapsError(err instanceof Error ? err.message : 'Failed to load DFT capabilities.');
    } finally {
      setCapsLoading(false);
    }
  };

  useEffect(() => {
    void loadCapabilities();
  }, []);

  const activeTopic =
    DFT_LEARNING_TOPICS.find((t) => t.id === selectedTopicId) ?? DFT_LEARNING_TOPICS[0];
  const activeExample =
    DFT_LEARNING_EXAMPLES.find((e) => e.id === selectedExampleId) ?? DFT_LEARNING_EXAMPLES[0];

  const currentExampleRtl = exampleCodeOverrides[activeExample.id] ?? activeExample.verilogCode;

  // Educational controllability / observability estimate comparing non-scan sequential depth vs full scan
  const functionalCyclesToControl = Math.pow(2, ctrlDepth);
  const scanCyclesToControl = ctrlDepth + 1;

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <DftSubnavHeader
        currentPath="/dft/dashboard"
        onNavigate={onNavigate}
        title="DFT Learning Dashboard & Implementation Readiness"
        subtitle="Master Design for Testability from silicon fault physics to scan-chain insertion, ATPG, and post-DFT physical implementation."
        mode="educational"
        rightSlot={
          <>
            <button
              type="button"
              onClick={() => onNavigate('/dft/scan-chain-lab')}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
            >
              <ScanLine className="h-3.5 w-3.5" />
              <span>Open Scan-Chain Lab</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/dft/scan-insertion')}
              className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>Run Real Scan Insertion</span>
            </button>
          </>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-6 px-5 py-5">
        {/* Top Row: Honest Host Implementation Status + Quick Module Launcher */}
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-7">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Host DFT Toolchain &amp; Scan-Cell Library Status
                </h2>
                <p className="text-xs text-slate-400">
                  Live probe of real EDA executables and SkyWater SKY130A scan-cell Liberty files on this server.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadCapabilities()}
                className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-[#171C28] px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${capsLoading ? 'animate-spin' : ''}`} />
                <span>Re-Probe</span>
              </button>
            </div>

            {capsError && (
              <div className="mt-3 rounded border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                {capsError}
              </div>
            )}

            {capabilities && (
              <div className="mt-3 space-y-3">
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                  {capabilities.tools.map((tool) => (
                    <div
                      key={tool.id}
                      className="rounded border border-slate-800 bg-[#0B0E14] px-3 py-2"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-xs font-semibold text-slate-200">
                          {tool.binary}
                        </span>
                        {tool.installed ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                        )}
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-slate-400">
                        {tool.installed ? 'Installed' : 'Not Installed'}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {capabilities.capabilities.map((cap) => (
                    <div
                      key={cap.id}
                      className="rounded border border-slate-800 bg-[#0B0E14] p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-200">{cap.label}</span>
                        <span
                          className={`font-mono text-[10px] font-semibold uppercase whitespace-nowrap shrink-0 ${
                            cap.supportedOnHost ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {cap.supportedOnHost ? 'Available' : 'Host Missing'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                        {cap.supportedOnHost
                          ? `Engine: ${cap.engine}`
                          : cap.reasonIfUnsupported}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex items-start gap-2 rounded border border-amber-500/25 bg-amber-500/5 p-2.5 text-[11px] text-amber-200/90">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>
                    Educational interactive tools below run locally in the browser and are explicitly marked as{' '}
                    <strong className="text-cyan-300">Educational Mode</strong>. Real scan insertion, ATPG, and fault coverage strictly require installed host tools or genuine imported netlist/report artifacts—VLSI Studio never fabricates synthetic tool outputs.
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-5">
            <h2 className="border-b border-slate-800/80 pb-3 text-sm font-semibold text-slate-100">
              DFT Engineering Flow Navigation
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
                {
                  path: '/dft/architecture',
                  title: 'DFT Architecture Viewer',
                  desc: 'Compare Educational vs Implementation scan topology & pins.',
                  mode: 'Dual Mode',
                },
                {
                  path: '/dft/scan-chain-lab',
                  title: 'Interactive Scan-Chain Lab',
                  desc: 'Step SI/SO/SE/CLK shift & capture cycles interactively.',
                  mode: 'Educational',
                },
                {
                  path: '/dft/scan-insertion',
                  title: 'Real Scan Insertion',
                  desc: 'Stitch SKY130A muxed-D scan cells or import scan netlist.',
                  mode: 'Tool-Backed',
                },
                {
                  path: '/dft/scan-chain-viewer',
                  title: 'Scan Chain Viewer',
                  desc: 'Inspect ordered scan cells, nets, clocks & RTL hierarchy.',
                  mode: 'Tool-Backed',
                },
                {
                  path: '/dft/atpg',
                  title: 'ATPG Pattern Generator',
                  desc: 'Stuck-at ATPG execution, report import & educational cone.',
                  mode: 'Tool-Backed',
                },
                {
                  path: '/dft/fault-analysis',
                  title: 'Fault & Test Coverage',
                  desc: 'Exact Fault vs Test Coverage denominators & fault records.',
                  mode: 'Tool-Backed',
                },
              ].map((card) => (
                <button
                  key={card.path}
                  type="button"
                  onClick={() => onNavigate(card.path)}
                  className="group flex cursor-pointer flex-col justify-between rounded border border-slate-800 bg-[#0B0E14] p-3 text-left transition-colors hover:border-blue-500/40 hover:bg-[#141A26]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-100 group-hover:text-blue-200">
                        {card.title}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-blue-300 shrink-0" />
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-400">{card.desc}</p>
                  </div>
                  <div className="mt-2 font-mono text-[10px] uppercase tracking-wide text-slate-500">
                    {card.mode}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2: 10-Topic Structured DFT Curriculum */}
        <section className="rounded-lg border border-slate-800 bg-[#11151E]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-slate-100">
                DFT Curriculum — 10 Core Topics
              </h2>
            </div>
            <span className="font-mono text-[11px] text-slate-400">
              Select a topic to inspect engineering principles, formulas, and comparisons
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Topic List */}
            <div className="border-b border-slate-800 lg:col-span-4 lg:border-r lg:border-b-0">
              <div className="divide-y divide-slate-800/70">
                {DFT_LEARNING_TOPICS.map((topic) => {
                  const selected = topic.id === activeTopic.id;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => setSelectedTopicId(topic.id)}
                      className={`flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                        selected
                          ? 'bg-blue-600/15 text-blue-100'
                          : 'text-slate-300 hover:bg-slate-800/40'
                      }`}
                    >
                      <span
                        className={`font-mono text-[11px] font-semibold tabular-nums ${
                          selected ? 'text-cyan-300' : 'text-slate-500'
                        }`}
                      >
                        {topic.index}
                      </span>
                      <span className="text-xs font-medium">{topic.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Topic Detail */}
            <div className="space-y-4 p-5 lg:col-span-8">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                  TOPIC {activeTopic.index} OF 10
                </div>
                <h3 className="mt-1 text-base font-semibold text-slate-100">
                  {activeTopic.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {activeTopic.summary}
                </p>
              </div>

              <div className="rounded border border-blue-500/30 bg-blue-500/10 p-3 text-xs text-blue-100">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wide text-blue-300">
                  Key Engineering Takeaway:{' '}
                </span>
                {activeTopic.keyTakeaway}
              </div>

              {activeTopic.formula && (
                <div className="rounded border border-slate-800 bg-[#0B0E14] px-3.5 py-2.5 font-mono text-xs text-cyan-300">
                  {activeTopic.formula}
                </div>
              )}

              {activeTopic.comparison && (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                    <div className="text-xs font-semibold text-slate-200">
                      {activeTopic.comparison.leftTitle}
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-400">
                      {activeTopic.comparison.leftPoints.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 rounded-full bg-slate-500 shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded border border-cyan-500/30 bg-[#0B0E14] p-3">
                    <div className="text-xs font-semibold text-cyan-200">
                      {activeTopic.comparison.rightTitle}
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                      {activeTopic.comparison.rightPoints.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 rounded-full bg-cyan-400 shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Interactive Controllability & Observability Depth Explorer when on Topic 04 */}
              {activeTopic.id === 'ctrl-obs' && (
                <div className="rounded border border-slate-800 bg-[#0B0E14] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-slate-100">
                        Interactive Sequential Depth vs Scan Access Explorer (Educational Model)
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Compare worst-case clock cycles needed to set a {ctrlDepth}-bit internal counter/FSM state without scan vs with a full Muxed-D scan chain.
                      </p>
                    </div>
                    <label className="flex items-center gap-2 font-mono text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={scanEnabledDemo}
                        onChange={(e) => setScanEnabledDemo(e.target.checked)}
                        className="accent-cyan-400"
                      />
                      <span>Enable Full Scan</span>
                    </label>
                  </div>

                  <div className="mt-3 flex items-center gap-4">
                    <span className="font-mono text-xs text-slate-400 whitespace-nowrap">
                      Sequential Depth (N = {ctrlDepth} FFs)
                    </span>
                    <input
                      type="range"
                      min={2}
                      max={16}
                      value={ctrlDepth}
                      onChange={(e) => setCtrlDepth(Number(e.target.value))}
                      className="w-full accent-blue-500"
                    />
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded border border-slate-800 bg-[#11151E] p-3">
                      <div className="font-mono text-[10px] uppercase text-slate-400">
                        Without Scan (Worst-Case Functional)
                      </div>
                      <div className="mt-1 font-mono text-lg font-semibold text-amber-300 tabular-nums">
                        {functionalCyclesToControl.toLocaleString()} cycles
                      </div>
                      <div className="font-mono text-[10px] text-slate-500">O(2^N) state reachability</div>
                    </div>
                    <div className="rounded border border-cyan-500/30 bg-[#11151E] p-3">
                      <div className="font-mono text-[10px] uppercase text-slate-400">
                        With Full Scan (Shift + Capture)
                      </div>
                      <div className="mt-1 font-mono text-lg font-semibold text-cyan-300 tabular-nums">
                        {scanCyclesToControl} cycles
                      </div>
                      <div className="font-mono text-[10px] text-slate-500">O(N + 1) linear shift access</div>
                    </div>
                    <div className="rounded border border-slate-800 bg-[#11151E] p-3">
                      <div className="font-mono text-[10px] uppercase text-slate-400">
                        Active Mode Speedup
                      </div>
                      <div className="mt-1 font-mono text-lg font-semibold text-emerald-300 tabular-nums">
                        {scanEnabledDemo
                          ? `${(functionalCyclesToControl / scanCyclesToControl).toFixed(1)}x faster`
                          : '1.0x (Non-Scan)'}
                      </div>
                      <div className="font-mono text-[10px] text-slate-500">
                        {scanEnabledDemo ? 'Every FF acts as PPI/PPO' : 'Primary I/O access only'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Core Concepts Covered
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {activeTopic.concepts.map((c) => (
                    <span
                      key={c}
                      className="rounded border border-slate-700/80 bg-[#0B0E14] px-2.5 py-1 text-xs text-slate-300"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: 5 Editable Verilog DFT Learning Examples */}
        <section className="rounded-lg border border-slate-800 bg-[#11151E]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
            <div>
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-blue-400" />
                <h2 className="text-sm font-semibold text-slate-100">
                  Editable DFT Learning Examples (Verilog RTL + Testbench + Diagrams)
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                Inspect, edit, and launch 5 hands-on scan-enabled RTL circuits directly into the HDL Coding Studio.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onLoadExampleInStudio({
                  ...activeExample,
                  verilogCode: currentExampleRtl,
                })
              }
              className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              <Terminal className="h-3.5 w-3.5" />
              <span>Open in HDL Coding Studio</span>
            </button>
          </div>

          {/* Example Selector Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-800 bg-[#0E121B] px-4 py-2">
            {DFT_LEARNING_EXAMPLES.map((ex) => {
              const active = ex.id === activeExample.id;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setSelectedExampleId(ex.id)}
                  className={`cursor-pointer rounded border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-800 bg-[#11151E] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {ex.title}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 xl:grid-cols-12">
            {/* Left: Architecture Diagram + Mode Explanations + Truth/State Table */}
            <div className="space-y-4 xl:col-span-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-100">{activeExample.title}</h3>
                  <span className="font-mono text-[11px] text-slate-400">
                    module {activeExample.topModule} · {activeExample.registerCount} scan FF(s)
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">{activeExample.summary}</p>
              </div>

              {/* Educational SVG Block / Scan-Chain Diagram */}
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                <div className="mb-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-cyan-400" />
                    EDUCATIONAL SCAN ARCHITECTURE FLOW
                  </span>
                  <span className="text-cyan-300">SE = 1 (Shift) / SE = 0 (Capture)</span>
                </div>
                <svg
                  viewBox="0 0 680 118"
                  className="h-auto w-full"
                  role="img"
                  aria-label={`Scan architecture diagram for ${activeExample.title}`}
                >
                  <defs>
                    <marker
                      id="dft-arrow"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
                    </marker>
                  </defs>
                  {activeExample.scanArchitectureNodes.map((nodeLabel, idx) => {
                    const count = activeExample.scanArchitectureNodes.length;
                    const boxW = Math.min(180, Math.floor((640 - (count - 1) * 28) / count));
                    const totalW = count * boxW + (count - 1) * 28;
                    const startX = (680 - totalW) / 2;
                    const x = startX + idx * (boxW + 28);
                    return (
                      <g key={nodeLabel}>
                        <rect
                          x={x}
                          y={26}
                          width={boxW}
                          height={64}
                          rx={6}
                          fill="#131926"
                          stroke="#2563EB"
                          strokeWidth={1.2}
                        />
                        <text
                          x={x + boxW / 2}
                          y={48}
                          textAnchor="middle"
                          fill="#94A3B8"
                          fontSize="9"
                          fontFamily="monospace"
                        >
                          STAGE {idx + 1}
                        </text>
                        <text
                          x={x + boxW / 2}
                          y={68}
                          textAnchor="middle"
                          fill="#E2E8F0"
                          fontSize="10.5"
                          fontFamily="monospace"
                        >
                          {nodeLabel.length > 22 ? `${nodeLabel.slice(0, 21)}…` : nodeLabel}
                        </text>
                        {idx < count - 1 && (
                          <line
                            x1={x + boxW}
                            y1={58}
                            x2={x + boxW + 25}
                            y2={58}
                            stroke="#38BDF8"
                            strokeWidth={1.6}
                            markerEnd="url(#dft-arrow)"
                          />
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded border border-slate-800 bg-[#0B0E14] p-3 text-xs">
                  <div className="font-mono text-[10px] font-semibold uppercase text-blue-400">
                    Functional Mode (SE = 0)
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-300">
                    {activeExample.functionalModeExplanation}
                  </p>
                </div>
                <div className="rounded border border-cyan-500/30 bg-[#0B0E14] p-3 text-xs">
                  <div className="font-mono text-[10px] font-semibold uppercase text-cyan-400">
                    Scan Shift Mode (SE = 1)
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-300">
                    {activeExample.scanModeExplanation}
                  </p>
                </div>
              </div>

              <div className="rounded border border-slate-800 bg-[#0B0E14] px-3 py-2 font-mono text-[11px] text-slate-300">
                <span className="text-slate-500">I/O Trace: </span>
                {activeExample.exampleInputOutput}
              </div>

              {/* Truth / State Table */}
              <div className="overflow-x-auto rounded border border-slate-800 bg-[#0B0E14]">
                <table className="w-full text-left font-mono text-[11px]">
                  <thead className="border-b border-slate-800 bg-[#151A24] text-slate-400">
                    <tr>
                      {activeExample.tableHeaders.map((h) => (
                        <th key={h} className="px-3 py-2 font-semibold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-slate-300">
                    {activeExample.tableRows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-800/30">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="px-3 py-1.5 tabular-nums">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right: Editable Verilog RTL / Testbench Viewer */}
            <div className="flex flex-col rounded border border-slate-800 bg-[#0B0E14] xl:col-span-6">
              <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCodeTab('rtl')}
                    className={`cursor-pointer rounded px-2.5 py-1 font-mono text-xs ${
                      codeTab === 'rtl'
                        ? 'bg-blue-600/20 text-blue-200'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {activeExample.topModule}.v (Editable RTL)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeTab('tb')}
                    className={`cursor-pointer rounded px-2.5 py-1 font-mono text-xs ${
                      codeTab === 'tb'
                        ? 'bg-blue-600/20 text-blue-200'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    tb_{activeExample.topModule}.v
                  </button>
                </div>
                {exampleCodeOverrides[activeExample.id] && codeTab === 'rtl' && (
                  <button
                    type="button"
                    onClick={() =>
                      setExampleCodeOverrides((prev) => {
                        const copy = { ...prev };
                        delete copy[activeExample.id];
                        return copy;
                      })
                    }
                    className="cursor-pointer font-mono text-[11px] text-slate-400 hover:text-slate-200"
                  >
                    Reset Code
                  </button>
                )}
              </div>

              {codeTab === 'rtl' ? (
                <textarea
                  value={currentExampleRtl}
                  onChange={(e) =>
                    setExampleCodeOverrides((prev) => ({
                      ...prev,
                      [activeExample.id]: e.target.value,
                    }))
                  }
                  spellCheck={false}
                  className="min-h-[380px] flex-1 resize-none bg-[#0B0E14] p-4 font-mono text-xs leading-relaxed text-slate-200 focus:outline-none"
                />
              ) : (
                <pre className="min-h-[380px] flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-300">
                  {activeExample.testbenchCode}
                </pre>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
