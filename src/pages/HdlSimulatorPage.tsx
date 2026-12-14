import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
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
  PanelBottomClose,
  PanelBottomOpen,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Play,
  RefreshCw,
  RotateCw,
  Square,
  Terminal,
  Trash2,
} from 'lucide-react';
import type {
  EdaCapabilitiesResponse,
  HdlBackendStatusResponse,
  HdlCompileResponse,
  HdlSimulateResponse,
} from '../types/platform.ts';
import type { ActiveWorkspaceProject, WorkspaceFile } from '../utils/hdlProjectSerialization.ts';
import { analyzeVerilogSource, formatVerilogIndentation, type HdlDiagnostic } from '../utils/hdlAnalyzer.ts';
import { STAGE6_RTL_EXAMPLES } from '../data/rtl/simulationExamples.ts';
import { CodeEditorPanel } from '../components/workspace/CodeEditorPanel.tsx';
import { ErrorConsole, type ExecutionHistoryRecord } from '../components/workspace/ErrorConsole.tsx';
import { WaveformPanel } from '../components/workspace/WaveformPanel.tsx';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';

interface HdlSimulatorPageProps {
  project: ActiveWorkspaceProject;
  onUpdateProject: (next: ActiveWorkspaceProject) => void;
  onSaveProject: (project: ActiveWorkspaceProject) => Promise<void>;
  saving: boolean;
  saveStatusMessage: string | null;
  edaCapabilities: EdaCapabilitiesResponse | null;
  onNavigate: (path: string) => void;
}

export const HdlSimulatorPage: React.FC<HdlSimulatorPageProps> = ({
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
  const [editorDiagnostics, setEditorDiagnostics] = useState<HdlDiagnostic[]>([]);

  const [showLeft, setShowLeft] = useState(true);
  const [showRight, setShowRight] = useState(true);
  const [showBottom, setShowBottom] = useState(true);
  const [bottomTab, setBottomTab] = useState<'console' | 'waveform'>('console');
  const [centerTab, setCenterTab] = useState<'editor' | 'waveform'>('editor');

  const [hdlStatus, setHdlStatus] = useState<HdlBackendStatusResponse | null>(null);
  const [compiling, setCompiling] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [activeSimJobId, setActiveSimJobId] = useState<string | null>(null);
  const [executionHistory, setExecutionHistory] = useState<ExecutionHistoryRecord[]>([]);
  const [liveVcd, setLiveVcd] = useState<{ content: string; fileName: string } | null>(null);

  const [selectedExampleId, setSelectedExampleId] = useState<string>('');
  const [selectedTestbenchModule, setSelectedTestbenchModule] = useState<string>('');
  const [simulationTimeoutMs, setSimulationTimeoutMs] = useState<number>(10000);

  useEffect(() => {
    fetch('/api/hdl/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HdlBackendStatusResponse | null) => {
        if (data) setHdlStatus(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const validIds = new Set(project.files.map((f) => f.id));
    setOpenFileIds((prev) => {
      const kept = prev.filter((id) => validIds.has(id));
      return kept.length > 0 ? kept : project.files.map((f) => f.id);
    });
    if (!validIds.has(activeFileId) && project.files[0]) {
      setActiveFileId(project.files[0].id);
    }
  }, [project.files, activeFileId]);

  const activeFile = project.files.find((f) => f.id === activeFileId) ?? project.files[0];
  const openFiles = useMemo(() => {
    const map = new Map(project.files.map((f) => [f.id, f]));
    const resolved = openFileIds
      .map((id) => map.get(id))
      .filter((f): f is WorkspaceFile => Boolean(f));
    return resolved.length > 0 ? resolved : activeFile ? [activeFile] : [];
  }, [project.files, openFileIds, activeFile]);

  const parsedModulesList = useMemo(() => {
    const list: { fileId: string; fileName: string; moduleName: string; isTestbench: boolean }[] = [];
    for (const file of project.files) {
      const res = analyzeVerilogSource(file.content, file.name);
      for (const m of res.modules) {
        list.push({
          fileId: file.id,
          fileName: file.name,
          moduleName: m.moduleName,
          isTestbench: m.isTestbench,
        });
      }
    }
    return list;
  }, [project.files]);

  const rtlModuleNames = useMemo(
    () => parsedModulesList.filter((m) => !m.isTestbench).map((m) => m.moduleName),
    [parsedModulesList],
  );

  const testbenchModuleNames = useMemo(
    () => parsedModulesList.filter((m) => m.isTestbench).map((m) => m.moduleName),
    [parsedModulesList],
  );

  const effectiveTopModule = useMemo(() => {
    if (project.topModule && rtlModuleNames.includes(project.topModule)) {
      return project.topModule;
    }
    return rtlModuleNames[0] ?? parsedModulesList[0]?.moduleName ?? '';
  }, [project.topModule, rtlModuleNames, parsedModulesList]);

  const effectiveTestbench = useMemo(() => {
    if (selectedTestbenchModule && testbenchModuleNames.includes(selectedTestbenchModule)) {
      return selectedTestbenchModule;
    }
    return testbenchModuleNames[0] ?? 'testbench';
  }, [selectedTestbenchModule, testbenchModuleNames]);

  const iverilogInstalled =
    hdlStatus?.iverilogInstalled ??
    edaCapabilities?.tools.find((t) => t.id === 'iverilog')?.installed ??
    false;
  const vvpInstalled =
    hdlStatus?.vvpInstalled ??
    edaCapabilities?.tools.find((t) => t.id === 'vvp')?.installed ??
    false;

  useEffect(() => {
    if (!activeFile) return;
    const timer = window.setTimeout(() => {
      const res = analyzeVerilogSource(activeFile.content, activeFile.name);
      setEditorDiagnostics(res.diagnostics);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [activeFile]);

  const handleCompile = async () => {
    setCompiling(true);
    setShowBottom(true);
    setBottomTab('console');
    try {
      const res = await fetch('/api/hdl/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topModule: effectiveTopModule || undefined,
          files: project.files,
        }),
      });
      const payload = (await res.json()) as HdlCompileResponse;
      setExecutionHistory((prev) => [
        {
          id: `cmp-${Date.now()}`,
          timestamp: payload.timestamp || new Date().toISOString(),
          action: 'compile',
          status: payload.status,
          phase: payload.phase,
          durationMs: payload.durationMs ?? 0,
          compilerEngine: payload.compilerEngine || 'Icarus Verilog (iverilog)',
          compileOutput: payload.rawOutput || payload.systemMessage,
          simulationOutput: '',
          errors: payload.errors ?? [],
          warnings: payload.warnings ?? [],
          systemMessage: payload.systemMessage,
          missingTools: payload.missingTools ?? [],
          setupInstructions: payload.setupInstructions ?? [],
        },
        ...prev,
      ]);
    } finally {
      setCompiling(false);
    }
  };

  const handleRunSimulation = async () => {
    const jobId = `job-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setActiveSimJobId(jobId);
    setSimulating(true);
    setShowBottom(true);

    try {
      const res = await fetch('/api/hdl/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId,
          topModule: effectiveTestbench || effectiveTopModule || undefined,
          files: project.files,
        }),
      });
      const payload = (await res.json()) as HdlSimulateResponse;

      if (payload.vcdContent) {
        setLiveVcd({
          content: payload.vcdContent,
          fileName: payload.vcdFileName || 'simulation.vcd',
        });
        setBottomTab('waveform');
      } else {
        setBottomTab('console');
      }

      setExecutionHistory((prev) => [
        {
          id: `sim-${Date.now()}`,
          timestamp: payload.timestamp || new Date().toISOString(),
          action: 'simulate',
          status: payload.status,
          phase: payload.phase,
          durationMs: payload.durationMs ?? 0,
          compilerEngine: payload.compilerEngine || 'Icarus Verilog (iverilog + vvp)',
          compileOutput: payload.rawOutput || payload.systemMessage,
          simulationOutput: payload.simulationOutput || '',
          errors: payload.errors ?? [],
          warnings: payload.warnings ?? [],
          systemMessage: payload.systemMessage,
          missingTools: payload.missingTools ?? [],
          setupInstructions: payload.setupInstructions ?? [],
        },
        ...prev,
      ]);
    } finally {
      setSimulating(false);
      setActiveSimJobId(null);
    }
  };

  const handleStopSimulation = async () => {
    if (!activeSimJobId) return;
    try {
      await fetch('/api/hdl/simulate/stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: activeSimJobId }),
      });
    } catch {}
  };

  const handleRestartSimulation = async () => {
    if (simulating && activeSimJobId) {
      await handleStopSimulation();
    }
    setLiveVcd(null);
    await handleRunSimulation();
  };

  const handleLoadExample = (exampleId: string) => {
    const ex = STAGE6_RTL_EXAMPLES.find((e) => e.id === exampleId);
    if (!ex) return;
    setSelectedExampleId(ex.id);
    setLiveVcd(null);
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

  const jumpToLocation = useCallback(
    (fileName: string | undefined, line: number) => {
      if (fileName) {
        const target = project.files.find(
          (f) => f.name.toLowerCase() === fileName.toLowerCase(),
        );
        if (target) {
          setOpenFileIds((prev) => (prev.includes(target.id) ? prev : [...prev, target.id]));
          setActiveFileId(target.id);
        }
      }
      setSelectedLine(null);
      window.requestAnimationFrame(() => setSelectedLine(line));
    },
    [project.files],
  );

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col overflow-hidden bg-[#0B0E14] text-slate-100">
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#131720] px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <Play className="h-4 w-4 shrink-0 text-sky-400" />
            <h1 className="font-display text-sm font-bold text-white whitespace-nowrap">
              Live HDL Simulation Engine (Icarus Verilog)
            </h1>
          </div>

          <select
            value={selectedExampleId}
            onChange={(e) => {
              if (e.target.value) handleLoadExample(e.target.value);
            }}
            aria-label="Load verified Verilog testbench example"
            className="rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="">Load 10 Verified Testbench Examples...</option>
            {STAGE6_RTL_EXAMPLES.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.title} ({ex.category})
              </option>
            ))}
          </select>

          <StatusIndicator
            kind={iverilogInstalled && vvpInstalled ? 'ready' : 'warning'}
            label={iverilogInstalled && vvpInstalled ? 'Icarus Verilog + VVP Active' : 'Sandbox Unavailable'}
          />

          {saveStatusMessage && (
            <span className="text-[11px] text-emerald-300">{saveStatusMessage}</span>
          )}
        </div>

        {/* Top Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleCompile()}
            disabled={compiling || simulating}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-sky-500/50 disabled:opacity-50 whitespace-nowrap"
          >
            {compiling ? <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" /> : <CheckSquare className="h-3.5 w-3.5 text-sky-400" />}
            <span>Compile HDL</span>
          </button>

          <button
            type="button"
            onClick={() => void handleRunSimulation()}
            disabled={simulating || compiling}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap"
          >
            {simulating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            <span>Run Simulation</span>
          </button>

          <button
            type="button"
            onClick={() => void handleStopSimulation()}
            disabled={!simulating || !activeSimJobId}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-500/40 bg-rose-950/30 px-2.5 py-1 text-xs font-medium text-rose-200 hover:bg-rose-950/50 disabled:opacity-40 whitespace-nowrap"
          >
            <Square className="h-3 w-3" />
            <span>Stop</span>
          </button>

          <button
            type="button"
            onClick={() => void handleRestartSimulation()}
            disabled={compiling}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white disabled:opacity-50 whitespace-nowrap"
          >
            <RotateCw className="h-3 w-3" />
            <span>Restart</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/design/rtl-viewer')}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-sky-500/40 bg-sky-950/30 px-2.5 py-1 text-xs font-semibold text-sky-200 hover:bg-sky-950/50 whitespace-nowrap"
          >
            <GitBranch className="h-3.5 w-3.5 text-sky-300" />
            <span>Open RTL Schematic</span>
          </button>

          <div className="mx-1 h-4 w-px bg-slate-800" />

          <button
            type="button"
            onClick={() => setShowLeft((v) => !v)}
            title="Toggle Explorer"
            className="cursor-pointer rounded border border-slate-800 p-1 text-slate-400 hover:text-white"
          >
            {showLeft ? <PanelLeftClose className="h-3.5 w-3.5" /> : <PanelLeftOpen className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setShowRight((v) => !v)}
            title="Toggle Configuration"
            className="cursor-pointer rounded border border-slate-800 p-1 text-slate-400 hover:text-white"
          >
            {showRight ? <PanelRightClose className="h-3.5 w-3.5" /> : <PanelRightOpen className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setShowBottom((v) => !v)}
            title="Toggle Console & Waveform"
            className="cursor-pointer rounded border border-slate-800 p-1 text-slate-400 hover:text-white"
          >
            {showBottom ? <PanelBottomClose className="h-3.5 w-3.5" /> : <PanelBottomOpen className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Main 4-Zone Workspace Layout */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Panel: Project Explorer */}
        {showLeft && (
          <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800/80 bg-[#11151E] lg:flex">
            <div className="border-b border-slate-800/80 px-3 py-2">
              <p className="truncate font-display text-xs font-semibold text-white">
                {project.title}
              </p>
              <p className="text-[10px] text-slate-500">Project Explorer &amp; Modules</p>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-2.5 text-xs">
              <div>
                <p className="mb-1 px-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  HDL Source Files (.v)
                </p>
                <div className="space-y-0.5">
                  {project.files.map((file) => (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => {
                        setOpenFileIds((prev) =>
                          prev.includes(file.id) ? prev : [...prev, file.id],
                        );
                        setActiveFileId(file.id);
                        setCenterTab('editor');
                      }}
                      className={`flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left font-mono text-xs ${
                        activeFile?.id === file.id
                          ? 'bg-blue-600/15 text-sky-300'
                          : 'text-slate-300 hover:bg-slate-800/60'
                      }`}
                    >
                      {file.kind === 'testbench' ? (
                        <FlaskConical className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                      ) : (
                        <FileCode2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                      )}
                      <span className="truncate">{file.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1 px-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Detected Modules &amp; Testbenches
                </p>
                <div className="space-y-1 px-1.5 font-mono text-[11px]">
                  {parsedModulesList.map((m, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-slate-300 py-0.5"
                    >
                      <span className="truncate">{m.moduleName}</span>
                      <span
                        className={`rounded px-1.5 py-0.2 text-[9px] uppercase ${
                          m.isTestbench
                            ? 'bg-amber-950/60 text-amber-300'
                            : 'bg-sky-950/60 text-sky-300'
                        }`}
                      >
                        {m.isTestbench ? 'TB' : 'RTL'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-1 px-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Verified Testbench Labs
                </p>
                <div className="space-y-0.5">
                  {STAGE6_RTL_EXAMPLES.map((ex) => (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => handleLoadExample(ex.id)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-left text-[11px] ${
                        selectedExampleId === ex.id
                          ? 'bg-blue-600/20 text-sky-300'
                          : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                      }`}
                    >
                      <span className="truncate">{ex.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* Center Panel: Code Editors */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#0E131D] px-3 py-1.5 text-xs">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCenterTab('editor')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                  centerTab === 'editor'
                    ? 'border-blue-500/50 bg-blue-600/20 text-sky-300'
                    : 'border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>HDL Code &amp; Testbench Editor</span>
              </button>
              {liveVcd && (
                <button
                  type="button"
                  onClick={() => setCenterTab('waveform')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                    centerTab === 'waveform'
                      ? 'border-blue-500/50 bg-blue-600/20 text-sky-300'
                      : 'border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <Activity className="h-3.5 w-3.5 text-emerald-400" />
                  <span>VCD Waveform Viewer ({liveVcd.fileName})</span>
                </button>
              )}
            </div>

            <span className="font-mono text-[10px] text-slate-400">
              Icarus Verilog (`iverilog -Wall -g2005`)
            </span>
          </div>

          <div className="min-h-0 flex-1 overflow-hidden">
            {centerTab === 'editor' && activeFile ? (
              <CodeEditorPanel
                openFiles={openFiles}
                activeFile={activeFile}
                onSelectFile={setActiveFileId}
                onCloseTab={(id) =>
                  setOpenFileIds((prev) => (prev.length > 1 ? prev.filter((x) => x !== id) : prev))
                }
                onChange={(nextVal) =>
                  onUpdateProject({
                    ...project,
                    files: project.files.map((f) =>
                      f.id === activeFile.id ? { ...f, content: nextVal } : f,
                    ),
                  })
                }
                diagnostics={editorDiagnostics}
                selectedLine={selectedLine}
                onCursorTokenChange={() => {}}
                onFormat={() =>
                  onUpdateProject({
                    ...project,
                    files: project.files.map((f) =>
                      f.id === activeFile.id
                        ? { ...f, content: formatVerilogIndentation(activeFile.content) }
                        : f,
                    ),
                  })
                }
                onSave={() => void onSaveProject(project)}
                onCompile={() => void handleCompile()}
                onRun={() => void handleRunSimulation()}
                onOpenTemplates={() => {}}
                availableModules={rtlModuleNames}
                topModule={effectiveTopModule}
                onSelectTopModule={(modName) =>
                  onUpdateProject({ ...project, topModule: modName })
                }
                saving={saving}
                compiling={compiling}
                simulating={simulating}
              />
            ) : (
              <div className="h-full overflow-y-auto p-3 bg-[#0B0E14]">
                <WaveformPanel
                  externalVcdContent={liveVcd?.content}
                  externalVcdName={liveVcd?.fileName}
                  onClearExternalVcd={() => setLiveVcd(null)}
                />
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Simulation Configuration */}
        {showRight && (
          <aside className="hidden w-80 shrink-0 flex-col border-l border-slate-800/80 bg-[#11151E] xl:flex">
            <div className="border-b border-slate-800/80 px-3 py-2">
              <h2 className="font-display text-xs font-semibold text-white">
                Simulation Configuration
              </h2>
              <p className="text-[10px] text-slate-500">
                Top module, testbench &amp; sandbox execution parameters
              </p>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-3 text-xs">
              <div className="space-y-1.5">
                <label className="block font-medium text-slate-300">Top Design Module</label>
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

              <div className="space-y-1.5">
                <label className="block font-medium text-slate-300">Testbench Module (`-s`)</label>
                <select
                  value={effectiveTestbench}
                  onChange={(e) => setSelectedTestbenchModule(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
                >
                  {testbenchModuleNames.length === 0 ? (
                    <option value="testbench">testbench (default)</option>
                  ) : (
                    testbenchModuleNames.map((tb) => (
                      <option key={tb} value={tb}>
                        {tb}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block font-medium text-slate-300">Simulation Timeout (ms)</label>
                <select
                  value={simulationTimeoutMs}
                  onChange={(e) => setSimulationTimeoutMs(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
                >
                  <option value={5000}>5 seconds (Fast)</option>
                  <option value={10000}>10 seconds (Standard)</option>
                  <option value={20000}>20 seconds (Long)</option>
                </select>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-2 text-[11px] text-slate-300">
                <div className="font-semibold text-white">VCD Dump Requirement</div>
                <p className="text-slate-400">
                  To generate genuine waveforms in VVP, include these lines in your testbench initial block:
                </p>
                <pre className="overflow-x-auto rounded bg-[#080B10] p-2 font-mono text-[10px] text-sky-300">
                  {`initial begin\n  $dumpfile("simulation.vcd");\n  $dumpvars(0, testbench);\nend`}
                </pre>
              </div>

              <div className="rounded-lg border border-blue-500/30 bg-blue-950/20 p-3 space-y-2">
                <div className="font-semibold text-sky-200">Stage 6.2 RTL Link</div>
                <p className="text-[11px] text-slate-300">
                  Synthesize and inspect elaborated netlists and hierarchical logic diagrams in the dedicated RTL Viewer.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('/design/rtl-viewer')}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-500"
                >
                  <GitBranch className="h-3.5 w-3.5" />
                  <span>Open RTL Viewer</span>
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Bottom Panel: Simulation Console & Output */}
      {showBottom && (
        <div className="flex h-60 shrink-0 flex-col border-t border-slate-800/80 bg-[#11151E]">
          <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-1.5 text-xs">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setBottomTab('console')}
                className={`cursor-pointer rounded px-2.5 py-1 text-[11px] font-medium ${
                  bottomTab === 'console'
                    ? 'bg-blue-600/20 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Terminal className="h-3.5 w-3.5 inline mr-1" />
                Simulation &amp; Compiler Console ({executionHistory.length})
              </button>
              <button
                type="button"
                onClick={() => setBottomTab('waveform')}
                className={`cursor-pointer rounded px-2.5 py-1 text-[11px] font-medium ${
                  bottomTab === 'waveform'
                    ? 'bg-blue-600/20 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Activity className="h-3.5 w-3.5 inline mr-1" />
                VCD Waveform Analyzer
              </button>
            </div>

            {liveVcd && (
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-300 tabular-nums">
                <CheckCircle2 className="h-3 w-3" />
                {liveVcd.fileName} captured
              </span>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-2.5 text-xs">
            {bottomTab === 'console' ? (
              <ErrorConsole
                editorDiagnostics={editorDiagnostics}
                history={executionHistory}
                onClearHistory={() => setExecutionHistory([])}
                onJumpToLocation={jumpToLocation}
              />
            ) : (
              <WaveformPanel
                externalVcdContent={liveVcd?.content}
                externalVcdName={liveVcd?.fileName}
                onClearExternalVcd={() => setLiveVcd(null)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
