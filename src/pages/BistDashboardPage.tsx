import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Play,
  RefreshCw,
  Terminal,
  XCircle,
} from 'lucide-react';
import { BistSubnavHeader } from '../components/bist/BistSubnavHeader.tsx';
import {
  BIST_LEARNING_TOPICS,
  BIST_VERILOG_EXAMPLES,
} from '../data/bistEducationalContent.ts';
import type {
  BistCapabilitiesResponse,
  BistVerilogExample,
} from '../types/bist.ts';

interface BistDashboardPageProps {
  onNavigate: (path: string) => void;
  onLoadVerilogInStudio: (example: BistVerilogExample) => void;
}

interface HostVerilogRunStatus {
  loading: boolean;
  message: string | null;
  compileAvailable: boolean | null;
  compileStatus: string | null;
  simStatus: string | null;
  vcdAvailable: boolean;
  rawLog: string | null;
}

export function BistDashboardPage({
  onNavigate,
  onLoadVerilogInStudio,
}: BistDashboardPageProps) {
  const [selectedTopicId, setSelectedTopicId] = useState<string>(BIST_LEARNING_TOPICS[0].id);
  const [selectedExampleId, setSelectedExampleId] = useState<string>(BIST_VERILOG_EXAMPLES[0].id);
  const [codeOverrides, setCodeOverrides] = useState<Record<string, string>>({});
  const [codeTab, setCodeTab] = useState<'rtl' | 'tb'>('rtl');

  const [capabilities, setCapabilities] = useState<BistCapabilitiesResponse | null>(null);
  const [capsLoading, setCapsLoading] = useState<boolean>(true);
  const [verilogRun, setVerilogRun] = useState<HostVerilogRunStatus>({
    loading: false,
    message: null,
    compileAvailable: null,
    compileStatus: null,
    simStatus: null,
    vcdAvailable: false,
    rawLog: null,
  });

  const loadCapabilities = async () => {
    setCapsLoading(true);
    try {
      const res = await fetch('/api/bist/capabilities');
      if (res.ok) setCapabilities(await res.json());
    } catch {
      // Handled gracefully
    } finally {
      setCapsLoading(false);
    }
  };

  useEffect(() => {
    void loadCapabilities();
  }, []);

  const activeTopic =
    BIST_LEARNING_TOPICS.find((t) => t.id === selectedTopicId) ?? BIST_LEARNING_TOPICS[0];
  const activeExample =
    BIST_VERILOG_EXAMPLES.find((e) => e.id === selectedExampleId) ?? BIST_VERILOG_EXAMPLES[0];
  const currentRtl = codeOverrides[activeExample.id] ?? activeExample.verilogCode;

  const handleRunRealVerilogCompileSim = async () => {
    setVerilogRun({
      loading: true,
      message: null,
      compileAvailable: null,
      compileStatus: null,
      simStatus: null,
      vcdAvailable: false,
      rawLog: null,
    });
    try {
      const res = await fetch('/api/bist/verilog/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          exampleId: activeExample.id,
          topModule: activeExample.topModule,
          verilogCode: currentRtl,
          testbenchCode: activeExample.testbenchCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setVerilogRun({
          loading: false,
          message: data.error ?? 'HDL compilation request failed.',
          compileAvailable: false,
          compileStatus: 'error',
          simStatus: null,
          vcdAvailable: false,
          rawLog: null,
        });
        return;
      }

      const compile = data.compile;
      const simulate = data.simulate;
      setVerilogRun({
        loading: false,
        message: !compile.available
          ? compile.systemMessage ??
            'Icarus Verilog (iverilog / vvp) is not installed on this host. Zero synthetic compiler or waveform output was generated.'
          : simulate
            ? `Compiled and simulated ${activeExample.topModule} via real Icarus Verilog worker.`
            : `Compilation finished with status: ${compile.status}.`,
        compileAvailable: compile.available,
        compileStatus: compile.status,
        simStatus: simulate?.status ?? null,
        vcdAvailable: Boolean(simulate?.vcdContent),
        rawLog:
          simulate?.rawLog ||
          compile.rawLog ||
          compile.systemMessage ||
          'No compiler output emitted.',
      });
    } catch (err) {
      setVerilogRun({
        loading: false,
        message: err instanceof Error ? err.message : 'Unable to reach HDL worker.',
        compileAvailable: false,
        compileStatus: 'error',
        simStatus: null,
        vcdAvailable: false,
        rawLog: null,
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <BistSubnavHeader
        currentPath="/dft/bist-dashboard"
        onNavigate={onNavigate}
        title="Built-In Self-Test (BIST) & Memory BIST Learning Dashboard"
        subtitle="Explore LBIST, MBIST, LFSR pattern generation, MISR response compaction, March algorithms, and real Verilog BIST testbenches."
        mode="educational_simulation"
        rightSlot={
          <>
            <button
              type="button"
              onClick={() => onNavigate('/dft/lfsr-simulator')}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
            >
              <span>Open LFSR Lab</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/dft/memory-test-lab')}
              className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              <span>Open Memory Test Lab</span>
            </button>
          </>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-6 px-5 py-5">
        {/* Top Row: Honest Host Readiness + Interactive Module Launcher */}
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-6">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Educational Simulators vs Host EDA Toolchain Readiness
                </h2>
                <p className="text-xs text-slate-400">
                  Clear separation between interactive browser/server learning models and real EDA tool execution.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadCapabilities()}
                className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-[#171C28] px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${capsLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            {capabilities && (
              <div className="mt-3 space-y-2.5">
                {capabilities.capabilities.map((cap) => (
                  <div
                    key={cap.id}
                    className="rounded border border-slate-800 bg-[#0B0E14] px-3 py-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-100">{cap.label}</span>
                      <span
                        className={`flex items-center gap-1 font-mono text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                          cap.available ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {cap.available ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        {cap.available ? 'Available' : 'Unavailable on Host'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                      {cap.available ? `Engine: ${cap.engine}` : cap.reasonIfUnavailable}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-6">
            <h2 className="border-b border-slate-800 pb-3 text-sm font-semibold text-slate-100">
              Interactive BIST &amp; MBIST Workspaces
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
                {
                  path: '/dft/lbist',
                  title: 'Logic BIST (LBIST)',
                  desc: 'End-to-end LFSR → CUT → MISR → Comparator architecture & step trace.',
                },
                {
                  path: '/dft/lfsr-simulator',
                  title: 'Interactive LFSR Lab',
                  desc: 'Compare primitive maximal-length vs non-primitive short-cycle polynomials.',
                },
                {
                  path: '/dft/misr-simulator',
                  title: 'MISR Signature Lab',
                  desc: 'Compact parallel CUT responses and demonstrate signature aliasing.',
                },
                {
                  path: '/dft/lbist-controller',
                  title: 'LBIST Controller FSM',
                  desc: 'Step through IDLE, INITIALIZE, TEST, SIGNATURE_ANALYSIS, PASS/FAIL.',
                },
                {
                  path: '/dft/mbist',
                  title: 'Memory BIST (MBIST)',
                  desc: 'Inspect MBIST controller, address/pattern generators, FAR, and RAM model.',
                },
                {
                  path: '/dft/memory-test-algorithms',
                  title: 'March Algorithms',
                  desc: 'Run March C-, March A, March B, March X, and March Y step-by-step.',
                },
                {
                  path: '/dft/memory-test-lab',
                  title: 'Interactive Memory Lab',
                  desc: 'Compare fault-free vs educational SAF/TF/CF fault-injected arrays.',
                },
                {
                  path: '/dft/bist-results',
                  title: 'BIST Results & Reports',
                  desc: 'Audit signatures, failure addresses, PDF/JSON export, and PnR handoff.',
                },
              ].map((card) => (
                <button
                  key={card.path}
                  type="button"
                  onClick={() => onNavigate(card.path)}
                  className="group flex cursor-pointer items-start justify-between gap-2 rounded border border-slate-800 bg-[#0B0E14] p-3 text-left transition-colors hover:border-blue-500/40 hover:bg-[#141A26]"
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-100 group-hover:text-blue-200">
                      {card.title}
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-400">{card.desc}</p>
                  </div>
                  <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500 group-hover:text-blue-300" />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2: 9-Topic BIST Curriculum */}
        <section className="rounded-lg border border-slate-800 bg-[#11151E]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-slate-100">
                BIST &amp; MBIST Fundamentals — 9 Core Topics
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              Select a topic to study architecture, formulas, and engineering trade-offs
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="border-b border-slate-800 lg:col-span-4 lg:border-r lg:border-b-0">
              <div className="divide-y divide-slate-800/70">
                {BIST_LEARNING_TOPICS.map((topic) => {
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
                        className={`font-mono text-xs tabular-nums ${
                          selected ? 'text-cyan-300 font-semibold' : 'text-slate-500'
                        }`}
                      >
                        {topic.index}.
                      </span>
                      <span className="text-xs font-medium">{topic.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4 p-5 lg:col-span-8">
              <div>
                <div className="text-xs text-cyan-400">
                  Topic {activeTopic.index} of {BIST_LEARNING_TOPICS.length}
                </div>
                <h3 className="mt-1 text-base font-semibold text-slate-100">
                  {activeTopic.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {activeTopic.summary}
                </p>
              </div>

              <div className="rounded border border-blue-500/30 bg-blue-500/10 p-3 text-xs text-blue-100">
                <span className="font-semibold text-blue-300">Key Engineering Takeaway: </span>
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
                        <li key={pt}>• {pt}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded border border-cyan-500/30 bg-[#0B0E14] p-3">
                    <div className="text-xs font-semibold text-cyan-200">
                      {activeTopic.comparison.rightTitle}
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                      {activeTopic.comparison.rightPoints.map((pt) => (
                        <li key={pt}>• {pt}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="text-slate-500">Key Concepts:</span>
                {activeTopic.highlights.map((h, idx) => (
                  <span key={h}>
                    {idx > 0 && <span className="mr-2 text-slate-600">·</span>}
                    <span className="text-slate-200">{h}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: 8 Editable BIST / MBIST Verilog Examples + Real HDL Compiler Integration */}
        <section className="rounded-lg border border-slate-800 bg-[#11151E]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
            <div>
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-blue-400" />
                <h2 className="text-sm font-semibold text-slate-100">
                  BIST &amp; MBIST Verilog Integration (8 Synthesizable Examples)
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                Edit any module, open it directly in the Stage 5 HDL Coding Studio, or run compilation and simulation through the real backend Icarus Verilog worker.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={verilogRun.loading}
                onClick={() => void handleRunRealVerilogCompileSim()}
                className="flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Play className="h-3.5 w-3.5" />
                <span>
                  {verilogRun.loading ? 'Running Host HDL Worker...' : 'Compile & Simulate on Host'}
                </span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onLoadVerilogInStudio({
                    ...activeExample,
                    verilogCode: currentRtl,
                  })
                }
                className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>Open in HDL Coding Studio</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto border-b border-slate-800 bg-[#0E121B] px-4 py-2">
            {BIST_VERILOG_EXAMPLES.map((ex) => {
              const active = ex.id === activeExample.id;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    setSelectedExampleId(ex.id);
                    setVerilogRun({
                      loading: false,
                      message: null,
                      compileAvailable: null,
                      compileStatus: null,
                      simStatus: null,
                      vcdAvailable: false,
                      rawLog: null,
                    });
                  }}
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

          <div className="grid grid-cols-1 gap-4 p-4 xl:grid-cols-12">
            <div className="space-y-3 xl:col-span-4">
              <div className="rounded border border-slate-800 bg-[#0B0E14] p-3.5">
                <div className="text-xs text-cyan-400">
                  {activeExample.category} · module {activeExample.topModule}
                </div>
                <h3 className="mt-1 text-sm font-semibold text-slate-100">
                  {activeExample.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {activeExample.summary}
                </p>
                <div className="mt-3 border-t border-slate-800 pt-2.5 font-mono text-[11px] text-slate-400">
                  Ports: {activeExample.keySignals.join(', ')}
                </div>
              </div>

              {verilogRun.message && (
                <div
                  className={`rounded border p-3 text-xs ${
                    verilogRun.compileAvailable === false
                      ? 'border-amber-500/40 bg-amber-500/10 text-amber-100'
                      : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <div className="space-y-1">
                      <div className="font-semibold">
                        Host HDL Worker Result ({verilogRun.compileStatus ?? 'checked'})
                      </div>
                      <p className="leading-relaxed">{verilogRun.message}</p>
                      {verilogRun.vcdAvailable && (
                        <button
                          type="button"
                          onClick={() => onNavigate('/simulation/waveform')}
                          className="mt-1 cursor-pointer font-semibold text-cyan-300 hover:underline"
                        >
                          Inspect VCD Waveform →
                        </button>
                      )}
                    </div>
                  </div>
                  {verilogRun.rawLog && (
                    <pre className="mt-2 max-h-36 overflow-auto rounded border border-slate-800 bg-[#0B0E14] p-2 font-mono text-[11px] text-slate-300">
                      {verilogRun.rawLog}
                    </pre>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col rounded border border-slate-800 bg-[#0B0E14] xl:col-span-8">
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
                    {activeExample.topModule}.v (Editable)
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
                {codeOverrides[activeExample.id] && codeTab === 'rtl' && (
                  <button
                    type="button"
                    onClick={() =>
                      setCodeOverrides((prev) => {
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
                  value={currentRtl}
                  onChange={(e) =>
                    setCodeOverrides((prev) => ({
                      ...prev,
                      [activeExample.id]: e.target.value,
                    }))
                  }
                  spellCheck={false}
                  className="min-h-[340px] flex-1 resize-none bg-[#0B0E14] p-4 font-mono text-xs leading-relaxed text-slate-200 focus:outline-none"
                />
              ) : (
                <pre className="min-h-[340px] flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-300">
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
