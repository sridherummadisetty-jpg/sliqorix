import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Play,
  RefreshCw,
  RotateCw,
  Search,
  Square,
  Terminal,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  EdaCapabilitiesResponse,
  HdlBackendStatusResponse,
  HdlCompileResponse,
  HdlSimulateResponse,
  RtlGenerationResponse,
  RtlModuleData,
} from '../types/platform.ts';
import type { RtlSchematicSelection } from '../components/rtl/RtlSchematicCanvas.tsx';
import type { ActiveWorkspaceProject, WorkspaceFile } from '../utils/hdlProjectSerialization.ts';
import { analyzeVerilogSource, formatVerilogIndentation, type HdlDiagnostic } from '../utils/hdlAnalyzer.ts';
import { STAGE6_RTL_EXAMPLES } from '../data/rtl/simulationExamples.ts';
import {
  parseVcdContent,
  getSignalValueAtTime,
  formatVectorDisplay,
  type ParsedVcdResult,
  type VcdSignal,
} from '../utils/vcdParser.ts';
import { CodeEditorPanel } from '../components/workspace/CodeEditorPanel.tsx';
import { RtlSchematicCanvas } from '../components/rtl/RtlSchematicCanvas.tsx';
import { WaveformPanel } from '../components/workspace/WaveformPanel.tsx';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';

interface SynchronizedDebugPageProps {
  project: ActiveWorkspaceProject;
  onUpdateProject: (next: ActiveWorkspaceProject) => void;
  onSaveProject: (project: ActiveWorkspaceProject) => Promise<void>;
  saving: boolean;
  saveStatusMessage: string | null;
  edaCapabilities: EdaCapabilitiesResponse | null;
  onNavigate: (path: string) => void;
}

function computeClientRevisionHash(files: WorkspaceFile[], topModule: string, flattened: boolean): string {
  const payload = [
    topModule,
    flattened ? 'flat' : 'hier',
    ...[...files]
      .filter((f) => f.kind === 'rtl')
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((f) => `${f.name}:${f.content}`),
  ].join('\n');
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export const SynchronizedDebugPage: React.FC<SynchronizedDebugPageProps> = ({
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

  const [hdlStatus, setHdlStatus] = useState<HdlBackendStatusResponse | null>(null);
  const [flattened, setFlattened] = useState(false);

  // RTL State
  const [rtlLoading, setRtlLoading] = useState(false);
  const [lastValidRtl, setLastValidRtl] = useState<RtlGenerationResponse | null>(null);
  const [lastValidCodeHash, setLastValidCodeHash] = useState<string | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<{ instanceName: string; moduleName: string }[]>([]);

  // Simulation State
  const [simulating, setSimulating] = useState(false);
  const [liveVcd, setLiveVcd] = useState<{ content: string; fileName: string } | null>(null);

  // Synchronization State
  const [highlightedSignal, setHighlightedSignal] = useState<string | null>(null);
  const [selectedSchematicItem, setSelectedSchematicItem] = useState<RtlSchematicSelection | null>(null);
  const [selectedVcdSignal, setSelectedVcdSignal] = useState<VcdSignal | null>(null);
  const [cursorTime, setCursorTime] = useState<number>(0);
  const [simulationRunId, setSimulationRunId] = useState<string>('run-init-001');

  const [selectedExampleId, setSelectedExampleId] = useState<string>('');
  const lastAutoGenHashRef = useRef<string | null>(null);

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

  const effectiveTopModule = useMemo(() => {
    if (project.topModule && rtlModuleNames.includes(project.topModule)) {
      return project.topModule;
    }
    return rtlModuleNames[0] ?? parsedModulesList[0]?.moduleName ?? '';
  }, [project.topModule, rtlModuleNames, parsedModulesList]);

  const currentCodeHash = useMemo(
    () => computeClientRevisionHash(project.files, effectiveTopModule, flattened),
    [project.files, effectiveTopModule, flattened],
  );

  const isSchematicOutdated = Boolean(
    lastValidCodeHash !== null && lastValidCodeHash !== currentCodeHash,
  );

  const yosysInstalled =
    hdlStatus?.yosysInstalled ??
    edaCapabilities?.tools.find((t) => t.id === 'yosys')?.installed ??
    false;

  // Lint active file
  useEffect(() => {
    if (!activeFile) return;
    const timer = window.setTimeout(() => {
      const res = analyzeVerilogSource(activeFile.content, activeFile.name);
      setEditorDiagnostics(res.diagnostics);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [activeFile]);

  const handleGenerateRtl = useCallback(
    async (overrideFiles?: WorkspaceFile[], overrideTop?: string, overrideFlatten?: boolean) => {
      const targetFiles = overrideFiles ?? project.files;
      const targetTop = overrideTop ?? effectiveTopModule;
      const targetFlat = overrideFlatten ?? flattened;
      const targetHash = computeClientRevisionHash(targetFiles, targetTop, targetFlat);

      setRtlLoading(true);

      try {
        const res = await fetch('/api/hdl/rtl', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topModule: targetTop || undefined,
            files: targetFiles,
            flatten: targetFlat,
          }),
        });
        const payload = (await res.json()) as RtlGenerationResponse;
        if (res.ok && payload.status === 'success' && payload.available) {
          setLastValidRtl(payload);
          setLastValidCodeHash(targetHash);
          const topName = payload.topModule ?? payload.availableModules[0] ?? null;
          if (topName) {
            setBreadcrumbs([{ instanceName: topName, moduleName: topName }]);
          }
        }
      } finally {
        setRtlLoading(false);
      }
    },
    [project.files, effectiveTopModule, flattened],
  );

  useEffect(() => {
    if (lastAutoGenHashRef.current === currentCodeHash) return;
    const delay = lastAutoGenHashRef.current === null ? 50 : 450;
    const timer = window.setTimeout(() => {
      lastAutoGenHashRef.current = currentCodeHash;
      void handleGenerateRtl();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [currentCodeHash, handleGenerateRtl]);

  const handleRunSimulation = async () => {
    const runId = `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setSimulationRunId(runId);
    setSimulating(true);

    try {
      const tbTop =
        parsedModulesList.find((m) => m.isTestbench)?.moduleName ||
        effectiveTopModule ||
        undefined;
      const res = await fetch('/api/hdl/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: runId,
          topModule: tbTop,
          files: project.files,
        }),
      });
      const payload = (await res.json()) as HdlSimulateResponse;
      if (payload.vcdContent) {
        setLiveVcd({
          content: payload.vcdContent,
          fileName: payload.vcdFileName || 'simulation.vcd',
        });
      }
    } finally {
      setSimulating(false);
    }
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
    lastAutoGenHashRef.current = computeClientRevisionHash(
      nextProject.files,
      ex.topModule,
      flattened,
    );
    void handleGenerateRtl(nextProject.files, ex.topModule, flattened);
  };

  const activeModuleName =
    breadcrumbs[breadcrumbs.length - 1]?.moduleName ??
    lastValidRtl?.topModule ??
    effectiveTopModule;

  const activeModuleData: RtlModuleData | null =
    (activeModuleName && lastValidRtl?.modules[activeModuleName]) ||
    (lastValidRtl?.topModule ? lastValidRtl.modules[lastValidRtl.topModule] : null) ||
    null;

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

  // Synchronized Selection Handlers
  const handleSelectSchematicElement = (selection: RtlSchematicSelection) => {
    setSelectedSchematicItem(selection);
    if (selection.kind === 'port') {
      setHighlightedSignal(selection.port.name);
    } else if (selection.kind === 'net') {
      setHighlightedSignal(selection.edge.netName);
    } else {
      setHighlightedSignal(selection.cell.instanceName);
      if (selection.cell.src) {
        jumpToLocation(selection.cell.src.fileName, selection.cell.src.line);
      }
    }
  };

  const parsedVcdSignals = useMemo(() => {
    if (!liveVcd?.content) return [];
    const parsed = parseVcdContent(liveVcd.content);
    return parsed.valid ? parsed.signals : [];
  }, [liveVcd]);

  const handleSelectWaveformSignal = (sig: VcdSignal) => {
    setSelectedVcdSignal(sig);
    setHighlightedSignal(sig.name);
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col overflow-hidden bg-[#0B0E14] text-slate-100">
      {/* Top Synchronization Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#131720] px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 shrink-0 text-sky-400" />
            <h1 className="font-display text-sm font-bold text-white whitespace-nowrap">
              Code, RTL &amp; Waveform Synchronization
            </h1>
          </div>

          <select
            value={selectedExampleId}
            onChange={(e) => {
              if (e.target.value) handleLoadExample(e.target.value);
            }}
            aria-label="Load verified Verilog debug example"
            className="rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="">Load 10 Verified Debug Examples...</option>
            {STAGE6_RTL_EXAMPLES.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.title} ({ex.category})
              </option>
            ))}
          </select>

          <StatusIndicator kind={yosysInstalled ? 'ready' : 'warning'} label={`Run ID: ${simulationRunId}`} />

          <span
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] tabular-nums ${
              isSchematicOutdated
                ? 'border-amber-500/40 bg-amber-950/30 text-amber-300'
                : 'border-emerald-500/30 bg-emerald-950/25 text-emerald-300'
            }`}
          >
            {isSchematicOutdated ? 'Outdated' : 'In Sync'} · rev {currentCodeHash}
          </span>
        </div>

        {/* Top Actions */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleRunSimulation()}
            disabled={simulating}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap"
          >
            {simulating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            <span>Run Simulation &amp; Sync</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/simulation/hdl-simulator')}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white whitespace-nowrap"
          >
            <span>HDL Simulator</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/design/rtl-viewer')}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white whitespace-nowrap"
          >
            <span>RTL Viewer</span>
          </button>
        </div>
      </div>

      {/* Unified Three-Panel Workspace */}
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-3">
        {/* Panel A — HDL Code Editor */}
        <div className="flex min-h-0 flex-col border-r border-slate-800/80 bg-[#11151E]">
          <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-1.5 text-xs bg-[#0E131D]">
            <span className="flex items-center gap-1.5 font-semibold text-slate-200">
              <Code2 className="h-3.5 w-3.5 text-sky-400" />
              <span>Panel A — Verilog Source Code</span>
            </span>
            <span className="font-mono text-[10px] text-slate-400">{activeFile?.name}</span>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden">
            {activeFile && (
              <CodeEditorPanel
                openFiles={openFiles}
                activeFile={activeFile}
                onSelectFile={setActiveFileId}
                onCloseTab={() => {}}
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
                onCursorTokenChange={(tok) => {
                  if (tok) setHighlightedSignal(tok);
                }}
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
                onCompile={() => {}}
                onRun={() => void handleRunSimulation()}
                onOpenTemplates={() => {}}
                availableModules={rtlModuleNames}
                topModule={effectiveTopModule}
                onSelectTopModule={(modName) =>
                  onUpdateProject({ ...project, topModule: modName })
                }
                saving={saving}
                compiling={false}
                simulating={simulating}
              />
            )}
          </div>
        </div>

        {/* Panel B — RTL Schematic Viewer */}
        <div className="flex min-h-0 flex-col border-r border-slate-800/80 bg-[#0B0E14]">
          <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-1.5 text-xs bg-[#0E131D]">
            <span className="flex items-center gap-1.5 font-semibold text-slate-200">
              <GitBranch className="h-3.5 w-3.5 text-emerald-400" />
              <span>Panel B — RTL Schematic ({activeModuleName})</span>
            </span>
            <span className="font-mono text-[10px] text-slate-400">Yosys Netlist</span>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden">
            <RtlSchematicCanvas
              activeModule={activeModuleData}
              availableModules={lastValidRtl?.availableModules ?? []}
              breadcrumbs={breadcrumbs}
              onNavigateBreadcrumb={(idx) => setBreadcrumbs((prev) => prev.slice(0, idx + 1))}
              onDrillIntoModule={(instName, modName) =>
                setBreadcrumbs((prev) => [...prev, { instanceName: instName, moduleName: modName }])
              }
              flattened={flattened}
              onToggleFlattened={setFlattened}
              isOutdated={isSchematicOutdated}
              schematicRevision={lastValidRtl?.revisionHash ?? null}
              currentRevision={currentCodeHash}
              lastErrorBanner={null}
              highlightedSignal={highlightedSignal}
              simValuesByName={{}}
              onSelectElement={handleSelectSchematicElement}
              yosysAvailable={yosysInstalled}
            />
          </div>
        </div>

        {/* Panel C — Waveform Viewer */}
        <div className="flex min-h-0 flex-col bg-[#0B0E14]">
          <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-1.5 text-xs bg-[#0E131D]">
            <span className="flex items-center gap-1.5 font-semibold text-slate-200">
              <Activity className="h-3.5 w-3.5 text-amber-400" />
              <span>Panel C — Simulation Waveform</span>
            </span>
            <span className="font-mono text-[10px] text-slate-400">
              {liveVcd ? liveVcd.fileName : 'No VCD loaded'}
            </span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            <WaveformPanel
              externalVcdContent={liveVcd?.content}
              externalVcdName={liveVcd?.fileName}
              onClearExternalVcd={() => setLiveVcd(null)}
              selectedSignalPath={selectedVcdSignal?.fullPath || highlightedSignal}
              onSelectSignal={handleSelectWaveformSignal}
              onCursorTimeChange={(time) => setCursorTime(time)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
