import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Code2,
  Cpu,
  FileCode2,
  FlaskConical,
  GitBranch,
  Layers,
  Loader2,
  Maximize2,
  Play,
  RefreshCw,
  Search,
  ShieldAlert,
  Terminal,
  Zap,
} from 'lucide-react';
import type {
  EdaCapabilitiesResponse,
  HdlBackendStatusResponse,
  RtlGenerationResponse,
  RtlModuleData,
} from '../types/platform.ts';
import type { ActiveWorkspaceProject, WorkspaceFile } from '../utils/hdlProjectSerialization.ts';
import { analyzeVerilogSource, formatVerilogIndentation, type HdlDiagnostic } from '../utils/hdlAnalyzer.ts';
import { STAGE6_RTL_EXAMPLES } from '../data/rtl/simulationExamples.ts';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';

interface RtlSynthesisPageProps {
  project: ActiveWorkspaceProject;
  onUpdateProject: (next: ActiveWorkspaceProject) => void;
  onSaveProject: (project: ActiveWorkspaceProject) => Promise<void>;
  saving: boolean;
  saveStatusMessage: string | null;
  edaCapabilities: EdaCapabilitiesResponse | null;
  onNavigate: (path: string) => void;
}

export const RtlSynthesisPage: React.FC<RtlSynthesisPageProps> = ({
  project,
  onUpdateProject,
  onSaveProject,
  saving,
  saveStatusMessage,
  edaCapabilities,
  onNavigate,
}) => {
  const [activeFileId, setActiveFileId] = useState<string>(
    () => project.files[0]?.id ?? 'rtl-main',
  );
  const [openFileIds, setOpenFileIds] = useState<string[]>(() =>
    project.files.map((f) => f.id),
  );
  const [selectedLine, setSelectedLine] = useState<number | null>(null);

  const [hdlStatus, setHdlStatus] = useState<HdlBackendStatusResponse | null>(null);
  const [synthesizing, setSynthesizing] = useState(false);
  const [flattened, setFlattened] = useState(false);
  const [synthesisResult, setSynthesisResult] = useState<RtlGenerationResponse | null>(null);
  const [selectedExampleId, setSelectedExampleId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'results' | 'comparison' | 'area' | 'logs'>('results');

  useEffect(() => {
    fetch('/api/hdl/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HdlBackendStatusResponse | null) => {
        if (data) setHdlStatus(data);
      })
      .catch(() => {});
  }, []);

  const activeFile = project.files.find((f) => f.id === activeFileId) ?? project.files[0];

  const parsedModulesList = useMemo(() => {
    const list: { moduleName: string; isTestbench: boolean }[] = [];
    for (const file of project.files) {
      const res = analyzeVerilogSource(file.content, file.name);
      for (const m of res.modules) {
        list.push({ moduleName: m.moduleName, isTestbench: m.isTestbench });
      }
    }
    return list;
  }, [project.files]);

  const rtlModuleNames = useMemo(
    () => parsedModulesList.filter((m) => !m.isTestbench).map((m) => m.moduleName),
    [parsedModulesList],
  );

  const effectiveTopModule = useMemo(() => {
    if (project.topModule && rtlModuleNames.includes(project.topModule)) {
      return project.topModule;
    }
    return rtlModuleNames[0] ?? parsedModulesList[0]?.moduleName ?? '';
  }, [project.topModule, rtlModuleNames, parsedModulesList]);

  const yosysInstalled =
    hdlStatus?.yosysInstalled ??
    edaCapabilities?.tools.find((t) => t.id === 'yosys')?.installed ??
    false;

  const handleRunSynthesis = async () => {
    setSynthesizing(true);
    try {
      const res = await fetch('/api/hdl/rtl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topModule: effectiveTopModule || undefined,
          files: project.files,
          flatten: flattened,
        }),
      });
      const data = (await res.json()) as RtlGenerationResponse;
      setSynthesisResult(data);
    } finally {
      setSynthesizing(false);
    }
  };

  const handleLoadExample = (exampleId: string) => {
    const ex = STAGE6_RTL_EXAMPLES.find((e) => e.id === exampleId);
    if (!ex) return;
    setSelectedExampleId(ex.id);
    setSynthesisResult(null);
    const nextProject: ActiveWorkspaceProject = {
      ...project,
      title: ex.title,
      description: ex.description,
      topModule: ex.topModule,
      files: ex.files.map((f) => ({ ...f })),
    };
    onUpdateProject(nextProject);
    setOpenFileIds(nextProject.files.map((f) => f.id));
    setActiveFileId(nextProject.files[0].id);
  };

  const topModuleData: RtlModuleData | null =
    (effectiveTopModule && synthesisResult?.modules[effectiveTopModule]) ||
    (synthesisResult?.topModule ? synthesisResult.modules[synthesisResult.topModule] : null) ||
    null;

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col overflow-hidden bg-[#0B0E14] text-slate-100">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#131720] px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 shrink-0 text-sky-400" />
            <h1 className="font-display text-sm font-bold text-white whitespace-nowrap">
              RTL Synthesis &amp; Gate-Level Analysis (Yosys)
            </h1>
          </div>

          <select
            value={selectedExampleId}
            onChange={(e) => {
              if (e.target.value) handleLoadExample(e.target.value);
            }}
            aria-label="Load verified Verilog synthesis example"
            className="rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="">Load 10 Verified Synthesis Examples...</option>
            {STAGE6_RTL_EXAMPLES.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.title} ({ex.category})
              </option>
            ))}
          </select>

          <StatusIndicator
            kind={yosysInstalled ? 'ready' : 'unavailable'}
            label={yosysInstalled ? 'Yosys Engine Ready' : 'Yosys Unavailable'}
          />

          {synthesisResult && (
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] tabular-nums ${
                synthesisResult.status === 'success'
                  ? 'border-emerald-500/30 bg-emerald-950/25 text-emerald-300'
                  : 'border-rose-500/40 bg-rose-950/30 text-rose-300'
              }`}
            >
              Synthesis {synthesisResult.status} · rev {synthesisResult.revisionHash}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleRunSynthesis()}
            disabled={synthesizing}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap"
          >
            {synthesizing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            <span>Run Synthesis</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/synthesis/gate-level-viewer')}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-sky-500/40 bg-sky-950/30 px-2.5 py-1 text-xs font-semibold text-sky-200 hover:bg-sky-950/50 whitespace-nowrap"
          >
            <GitBranch className="h-3.5 w-3.5 text-sky-300" />
            <span>Gate-Level Viewer</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Synthesis Workspace */}
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
        {/* Left Column: Synthesis Controls & Configuration (4 cols) */}
        <div className="flex min-h-0 flex-col border-r border-slate-800/80 bg-[#11151E] lg:col-span-4">
          <div className="border-b border-slate-800/80 px-3 py-2">
            <h2 className="font-display text-xs font-semibold text-white">Synthesis Controls</h2>
            <p className="text-[10px] text-slate-500">Top-level module, options &amp; optimization flow</p>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-3 text-xs">
            <div className="space-y-1.5">
              <label className="block font-medium text-slate-300">Top-Level Module</label>
              <select
                value={effectiveTopModule}
                onChange={(e) => onUpdateProject({ ...project, topModule: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
              >
                {rtlModuleNames.length === 0 ? (
                  <option value="">No RTL modules detected</option>
                ) : (
                  rtlModuleNames.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block font-medium text-slate-300">Synthesis Options</label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={flattened}
                  onChange={(e) => setFlattened(e.target.checked)}
                  className="rounded border-slate-700 bg-[#0B0E14] text-blue-600 focus:ring-0"
                />
                <span className="text-slate-300">Flatten Hierarchy (`flatten`)</span>
              </label>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-2">
              <div className="font-semibold text-white">Yosys Flow Pipeline</div>
              <p className="text-[11px] text-slate-400 font-mono">
                read_verilog → hierarchy → proc → opt_expr → memory_dff → write_json
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Synthesis Results, Comparison & Area Analysis (8 cols) */}
        <div className="flex min-h-0 flex-col bg-[#0B0E14] lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between border-b border-slate-800/80 bg-[#0E131D] px-3 py-1 text-xs">
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'results', label: 'Synthesis Statistics', icon: Cpu },
                  { id: 'comparison', label: 'RTL vs Gate-Level Comparison', icon: Layers },
                  { id: 'area', label: 'Area & Cell Breakdown', icon: Zap },
                  { id: 'logs', label: 'Synthesis Logs', icon: Terminal },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-600/20 text-sky-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-3 text-xs">
            {activeTab === 'results' && (
              <div className="space-y-3">
                {!synthesisResult ? (
                  <div className="rounded-lg border border-slate-800 bg-[#131720] p-6 text-center text-slate-400">
                    <p className="font-medium text-slate-200">No Synthesis Run Executed Yet</p>
                    <p className="mt-1 text-[11px]">Click &quot;Run Synthesis&quot; to elaborate and generate a gate-level netlist via Yosys.</p>
                  </div>
                ) : synthesisResult.status === 'error' ? (
                  <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-4 space-y-2 text-rose-200">
                    <p className="font-semibold">Synthesis Elaboration Failed</p>
                    {synthesisResult.errors.map((err, idx) => (
                      <div key={idx} className="font-mono text-[11px]">
                        {err.fileName}:{err.line ?? '?'}: {err.message}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono text-[11px]">
                      <div className="rounded-lg border border-slate-800 bg-[#131720] p-3">
                        <div className="text-slate-400">Total Cells</div>
                        <div className="mt-1 text-xl font-bold text-sky-300 tabular-nums">
                          {topModuleData?.stats.cellCount ?? 0}
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-[#131720] p-3">
                        <div className="text-slate-400">Logic Gates</div>
                        <div className="mt-1 text-xl font-bold text-emerald-300 tabular-nums">
                          {topModuleData?.stats.gateCount ?? 0}
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-[#131720] p-3">
                        <div className="text-slate-400">Flip-Flops / Registers</div>
                        <div className="mt-1 text-xl font-bold text-violet-300 tabular-nums">
                          {topModuleData?.stats.registerCount ?? 0}
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-800 bg-[#131720] p-3">
                        <div className="text-slate-400">Total Wires</div>
                        <div className="mt-1 text-xl font-bold text-amber-300 tabular-nums">
                          {topModuleData?.stats.netCount ?? 0}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-2">
                      <h3 className="font-semibold text-white">Synthesized Cells Breakdown</h3>
                      <div className="divide-y divide-slate-800 rounded border border-slate-800 bg-[#0B0E14] overflow-hidden font-mono text-[11px]">
                        {topModuleData?.cells.map((cell) => (
                          <div key={cell.id} className="flex items-center justify-between px-3 py-1.5">
                            <span className="text-slate-300">
                              {cell.instanceName} <strong className="text-sky-300">({cell.type})</strong>
                            </span>
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                              {cell.kind}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'comparison' && (
              <div className="space-y-3">
                <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-2">
                  <h3 className="font-semibold text-white">RTL vs Synthesized Gate-Level Metric Comparison</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left font-mono text-[11px]">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400">
                          <th className="pb-2">Metric</th>
                          <th className="pb-2 text-right">RTL Source</th>
                          <th className="pb-2 text-right">Synthesized Gate Netlist</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800 text-slate-300">
                        <tr>
                          <td className="py-2">Modules</td>
                          <td className="py-2 text-right text-sky-300">{synthesisResult?.availableModules.length ?? 0}</td>
                          <td className="py-2 text-right text-sky-300">{synthesisResult?.availableModules.length ?? 0}</td>
                        </tr>
                        <tr>
                          <td className="py-2">Logic Cells</td>
                          <td className="py-2 text-right text-emerald-300">Behavioral / RTL</td>
                          <td className="py-2 text-right text-emerald-300">{topModuleData?.stats.cellCount ?? 0}</td>
                        </tr>
                        <tr>
                          <td className="py-2">Registers</td>
                          <td className="py-2 text-right text-violet-300">always @(posedge clk)</td>
                          <td className="py-2 text-right text-violet-300">{topModuleData?.stats.registerCount ?? 0}</td>
                        </tr>
                        <tr>
                          <td className="py-2">Internal Wires</td>
                          <td className="py-2 text-right text-amber-300">nets / assigns</td>
                          <td className="py-2 text-right text-amber-300">{topModuleData?.stats.netCount ?? 0}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'area' && (
              <div className="space-y-3">
                <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-2 font-mono text-[11px]">
                  <h3 className="font-semibold text-white">Generic Netlist Area &amp; Complexity Statistics</h3>
                  <p className="text-slate-400">
                    Generic gate-level netlist synthesized without a specific technology Liberty (.lib) foundry target. Standard-cell area metrics become available when technology mapping is configured.
                  </p>
                  <div className="space-y-1 text-slate-300">
                    <div>Gate Count: <strong className="text-sky-300">{topModuleData?.stats.gateCount ?? 0}</strong></div>
                    <div>Multiplexer Count: <strong className="text-sky-300">{topModuleData?.stats.muxCount ?? 0}</strong></div>
                    <div>Register Count: <strong className="text-sky-300">{topModuleData?.stats.registerCount ?? 0}</strong></div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'logs' && (
              <div className="space-y-3">
                <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-2">
                  <h3 className="font-semibold text-white">Yosys Execution Log</h3>
                  <pre className="max-h-72 overflow-x-auto rounded bg-[#080B10] p-2.5 font-mono text-[11px] text-slate-300">
                    {synthesisResult?.rawOutput || 'No synthesis logs available.'}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
