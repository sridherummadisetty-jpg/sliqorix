import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Box,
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
  MapPin,
  PanelBottomClose,
  PanelBottomOpen,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Play,
  RotateCw,
  Square,
  Terminal,
} from 'lucide-react';
import type {
  EdaCapabilitiesResponse,
  HdlBackendStatusResponse,
  HdlCompileResponse,
  HdlSimulateResponse,
  RtlGenerationResponse,
  RtlHierarchyNode,
  RtlModuleData,
} from '../types/platform.ts';
import type { ActiveWorkspaceProject, WorkspaceFile } from '../utils/hdlProjectSerialization.ts';
import { analyzeVerilogSource, formatVerilogIndentation, type HdlDiagnostic } from '../utils/hdlAnalyzer.ts';
import { STAGE6_RTL_EXAMPLES } from '../data/rtl/simulationExamples.ts';
import {
  findNetOrPortForVcdSignal,
  findVcdSignalForRtlNet,
} from '../engine/rtl/yosysToFlowGraph.ts';
import { parseVcdContent, type VcdSignal } from '../utils/vcdParser.ts';
import { CodeEditorPanel } from '../components/workspace/CodeEditorPanel.tsx';
import { ErrorConsole, type ExecutionHistoryRecord } from '../components/workspace/ErrorConsole.tsx';
import { WaveformPanel } from '../components/workspace/WaveformPanel.tsx';
import {
  RtlSchematicCanvas,
  type RtlSchematicSelection,
} from '../components/rtl/RtlSchematicCanvas.tsx';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';

export type Stage6InitialMode = 'rtl' | 'simulation' | 'waveform';
type CenterTab = 'split' | 'code' | 'schematic' | 'waveform' | 'console' | 'hierarchy';
type BottomTab = 'waveform' | 'console';

interface RtlSimulationPageProps {
  initialMode: Stage6InitialMode;
  project: ActiveWorkspaceProject;
  onUpdateProject: (next: ActiveWorkspaceProject) => void;
  onSaveProject: (project: ActiveWorkspaceProject) => Promise<void>;
  saving: boolean;
  saveStatusMessage: string | null;
  edaCapabilities: EdaCapabilitiesResponse | null;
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

export const RtlSimulationPage: React.FC<RtlSimulationPageProps> = ({
  initialMode,
  project,
  onUpdateProject,
  onSaveProject,
  saving,
  saveStatusMessage,
  edaCapabilities,
}) => {
  const [activeFileId, setActiveFileId] = useState<string>(
    () => project.files[0]?.id ?? 'rtl-main',
  );
  const [openFileIds, setOpenFileIds] = useState<string[]>(() =>
    project.files.map((f) => f.id),
  );
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [editorDiagnostics, setEditorDiagnostics] = useState<HdlDiagnostic[]>([]);

  const [centerTab, setCenterTab] = useState<CenterTab>(() =>
    initialMode === 'waveform'
      ? 'waveform'
      : initialMode === 'simulation'
        ? 'split'
        : 'split',
  );
  const [bottomTab, setBottomTab] = useState<BottomTab>(() =>
    initialMode === 'simulation' ? 'console' : 'waveform',
  );
  const [showLeft, setShowLeft] = useState(true);
  const [showRight, setShowRight] = useState(true);
  const [showBottom, setShowBottom] = useState(true);

  const [hdlStatus, setHdlStatus] = useState<HdlBackendStatusResponse | null>(null);
  const [flattened, setFlattened] = useState(false);

  // RTL State (keeps last valid schematic if subsequent edits break compilation)
  const [rtlLoading, setRtlLoading] = useState(false);
  const [lastValidRtl, setLastValidRtl] = useState<RtlGenerationResponse | null>(null);
  const [lastValidCodeHash, setLastValidCodeHash] = useState<string | null>(null);
  const [rtlErrorBanner, setRtlErrorBanner] = useState<string | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<{ instanceName: string; moduleName: string }[]>([]);

  // Simulation State
  const [compiling, setCompiling] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [activeSimJobId, setActiveSimJobId] = useState<string | null>(null);
  const [executionHistory, setExecutionHistory] = useState<ExecutionHistoryRecord[]>([]);
  const [liveVcd, setLiveVcd] = useState<{ content: string; fileName: string } | null>(null);

  // Cross-Linking Selection State
  const [highlightedSignal, setHighlightedSignal] = useState<string | null>(null);
  const [selectedSchematicItem, setSelectedSchematicItem] = useState<RtlSchematicSelection | null>(null);
  const [selectedVcdSignal, setSelectedVcdSignal] = useState<{
    signal: VcdSignal;
    valueAtCursor: string;
  } | null>(null);
  const [cursorSimValues, setCursorSimValues] = useState<Record<string, string>>({});
  const [cursorTime, setCursorTime] = useState<number>(0);

  const [selectedExampleId, setSelectedExampleId] = useState<string>('');
  const [templatesOpen, setTemplatesOpen] = useState(false);

  const lastAutoGenHashRef = useRef<string | null>(null);

  useEffect(() => {
    setCenterTab(initialMode === 'waveform' ? 'waveform' : 'split');
    setBottomTab(initialMode === 'simulation' ? 'console' : 'waveform');
  }, [initialMode]);

  useEffect(() => {
    fetch('/api/hdl/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HdlBackendStatusResponse | null) => {
        if (data) setHdlStatus(data);
      })
      .catch(() => {
        // Ignore transient status failure
      });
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

  const iverilogInstalled =
    hdlStatus?.iverilogInstalled ??
    edaCapabilities?.tools.find((t) => t.id === 'iverilog')?.installed ??
    false;
  const vvpInstalled =
    hdlStatus?.vvpInstalled ??
    edaCapabilities?.tools.find((t) => t.id === 'vvp')?.installed ??
    false;
  const yosysInstalled =
    hdlStatus?.yosysInstalled ??
    edaCapabilities?.tools.find((t) => t.id === 'yosys')?.installed ??
    false;

  // Client lint markers on active file
  useEffect(() => {
    if (!activeFile) return;
    const timer = window.setTimeout(() => {
      const res = analyzeVerilogSource(activeFile.content, activeFile.name);
      setEditorDiagnostics(res.diagnostics);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [activeFile]);

  const handleGenerateRtl = useCallback(
    async (overrideFiles?: WorkspaceFile[], overrideTop?: string, overrideFlatten?: boolean) => {
      const targetFiles = overrideFiles ?? project.files;
      const targetTop = overrideTop ?? effectiveTopModule;
      const targetFlat = overrideFlatten ?? flattened;
      const targetHash = computeClientRevisionHash(targetFiles, targetTop, targetFlat);

      setRtlLoading(true);
      setRtlErrorBanner(null);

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
        const payload = (await res.json()) as RtlGenerationResponse & { error?: string };

        if (!res.ok || payload.status === 'error' || !payload.available) {
          const errSummary =
            payload.errors?.[0]?.message ||
            payload.error ||
            payload.systemMessage ||
            'RTL elaboration failed.';
          setRtlErrorBanner(errSummary);
          setExecutionHistory((prev) => [
            {
              id: `rtl-${Date.now()}`,
              timestamp: payload.timestamp || new Date().toISOString(),
              action: 'compile',
              status: payload.available === false ? 'unavailable' : 'error',
              phase: 'elaboration',
              durationMs: payload.durationMs ?? 0,
              compilerEngine: payload.engine || 'Yosys Open Synthesis Suite',
              compileOutput: payload.rawOutput || errSummary,
              simulationOutput: '',
              errors: payload.errors ?? [],
              warnings: payload.warnings ?? [],
              systemMessage: payload.systemMessage || errSummary,
              missingTools: payload.missingTools ?? [],
              setupInstructions: payload.setupInstructions ?? [],
            },
            ...prev,
          ]);
          return;
        }

        setLastValidRtl(payload);
        setLastValidCodeHash(targetHash);
        setRtlErrorBanner(null);
        const topName = payload.topModule ?? payload.availableModules[0] ?? null;
        if (topName) {
          setBreadcrumbs([{ instanceName: topName, moduleName: topName }]);
        } else {
          setBreadcrumbs([]);
        }
        setExecutionHistory((prev) => [
          {
            id: `rtl-${Date.now()}`,
            timestamp: payload.timestamp,
            action: 'compile',
            status: 'success',
            phase: 'elaboration',
            durationMs: payload.durationMs,
            compilerEngine: payload.engine,
            compileOutput: payload.rawOutput || payload.systemMessage,
            simulationOutput: '',
            errors: payload.errors ?? [],
            warnings: payload.warnings ?? [],
            systemMessage: `${payload.systemMessage}${payload.cached ? ' (cached)' : ''}`,
            missingTools: [],
            setupInstructions: [],
          },
          ...prev,
        ]);
      } catch (err) {
        setRtlErrorBanner(
          err instanceof Error ? err.message : 'Unable to connect to Yosys RTL service.',
        );
      } finally {
        setRtlLoading(false);
      }
    },
    [project.files, effectiveTopModule, flattened],
  );

  // Debounced auto RTL regeneration whenever RTL files or flattened mode changes
  useEffect(() => {
    if (lastAutoGenHashRef.current === currentCodeHash) return;
    const delay = lastAutoGenHashRef.current === null ? 60 : 550;
    const timer = window.setTimeout(() => {
      lastAutoGenHashRef.current = currentCodeHash;
      void handleGenerateRtl();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [currentCodeHash, handleGenerateRtl]);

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
      const tbTop =
        parsedModulesList.find((m) => m.isTestbench)?.moduleName ||
        effectiveTopModule ||
        undefined;
      const res = await fetch('/api/hdl/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId,
          topModule: tbTop,
          files: project.files,
        }),
      });
      const payload = (await res.json()) as HdlSimulateResponse;

      if (payload.vcdContent) {
        setLiveVcd({
          content: payload.vcdContent,
          fileName: payload.vcdFileName || 'wave.vcd',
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
    } catch {
      // Ignore stop error
    }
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
    setSelectedSchematicItem(null);
    setSelectedVcdSignal(null);
    setHighlightedSignal(null);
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
    setTemplatesOpen(false);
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

  const portDirectionsMap = useMemo(() => {
    const map: Record<string, 'input' | 'output' | 'inout'> = {};
    if (!activeModuleData) return map;
    for (const p of activeModuleData.ports) {
      map[p.name] = p.direction;
    }
    return map;
  }, [activeModuleData]);

  const parsedVcdSignals = useMemo(() => {
    if (!liveVcd?.content) return [];
    const parsed = parseVcdContent(liveVcd.content);
    return parsed.valid ? parsed.signals : [];
  }, [liveVcd]);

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
      if (centerTab === 'schematic' || centerTab === 'waveform' || centerTab === 'hierarchy') {
        setCenterTab('split');
      }
    },
    [project.files, centerTab],
  );

  const handleSelectSchematicElement = (selection: RtlSchematicSelection) => {
    setSelectedSchematicItem(selection);
    setSelectedVcdSignal(null);
    if (selection.kind === 'port') {
      setHighlightedSignal(selection.port.name);
    } else if (selection.kind === 'net') {
      setHighlightedSignal(selection.edge.netName);
    } else {
      setHighlightedSignal(selection.cell.instanceName);
    }
  };

  const handleSelectWaveformSignal = (sig: VcdSignal, valueAtCursor: string) => {
    setSelectedVcdSignal({ signal: sig, valueAtCursor });
    setHighlightedSignal(sig.name);
    const { net, port } = findNetOrPortForVcdSignal(activeModuleData, sig);
    if (port && activeModuleData) {
      setSelectedSchematicItem({ kind: 'port', moduleName: activeModuleData.name, port });
    } else if (net && activeModuleData) {
      const edge = activeModuleData.edges.find((e) => e.netId === net.id);
      if (edge) {
        setSelectedSchematicItem({
          kind: 'net',
          moduleName: activeModuleData.name,
          edge,
          net,
        });
      }
    }
  };

  const handleCursorTimeChange = useCallback(
    (time: number, snapshot: Record<string, string>) => {
      setCursorTime(time);
      setCursorSimValues(snapshot);
    },
    [],
  );

  const renderHierarchyNode = (node: RtlHierarchyNode, depth = 0) => {
    const isCurrent = activeModuleName === node.moduleName;
    return (
      <div key={node.instancePath} className="space-y-0.5">
        <button
          type="button"
          onClick={() => {
            if (depth === 0) {
              setBreadcrumbs([{ instanceName: node.moduleName, moduleName: node.moduleName }]);
            } else {
              const parts = node.instancePath.split('.');
              const nextCrumbs: { instanceName: string; moduleName: string }[] = [];
              let cur = lastValidRtl?.hierarchy ?? null;
              for (let i = 0; i < parts.length; i++) {
                if (!cur) break;
                nextCrumbs.push({ instanceName: cur.instanceName, moduleName: cur.moduleName });
                const nextChildName = parts[i + 1];
                cur = cur.children.find((c) => c.instanceName === nextChildName) ?? null;
              }
              if (nextCrumbs.length > 0) setBreadcrumbs(nextCrumbs);
              else setBreadcrumbs([{ instanceName: node.instanceName, moduleName: node.moduleName }]);
            }
          }}
          style={{ paddingLeft: `${8 + depth * 12}px` }}
          className={`flex w-full cursor-pointer items-center justify-between rounded-md py-1.5 pr-2 text-left font-mono text-[11px] transition-colors ${
            isCurrent
              ? 'bg-blue-600/20 text-sky-300'
              : 'text-slate-300 hover:bg-slate-800/60'
          }`}
        >
          <span className="flex min-w-0 items-center gap-1.5 truncate">
            {node.children.length > 0 ? (
              <ChevronDown className="h-3 w-3 shrink-0 text-slate-500" />
            ) : (
              <ChevronRight className="h-3 w-3 shrink-0 text-slate-600" />
            )}
            <Box className="h-3 w-3 shrink-0 text-sky-400" />
            <span className="truncate">
              {node.instanceName === node.moduleName
                ? node.moduleName
                : `${node.instanceName}: ${node.moduleName}`}
            </span>
          </span>
          <span className="shrink-0 text-[10px] text-slate-500 tabular-nums">
            {node.cellCount}
          </span>
        </button>
        {node.children.map((child) => renderHierarchyNode(child, depth + 1))}
      </div>
    );
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col overflow-hidden bg-[#0B0E14] text-slate-100">
      {/* Top Studio Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#131720] px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 shrink-0 text-sky-400" />
            <h1 className="font-display text-sm font-bold text-white whitespace-nowrap">
              RTL &amp; Live Simulation Studio
            </h1>
          </div>

          <select
            value={selectedExampleId}
            onChange={(e) => {
              if (e.target.value) handleLoadExample(e.target.value);
            }}
            aria-label="Load verified Verilog example"
            className="rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="">Load 10 Verified Examples...</option>
            {STAGE6_RTL_EXAMPLES.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.title} ({ex.category})
              </option>
            ))}
          </select>

          <StatusIndicator
            kind={yosysInstalled && iverilogInstalled && vvpInstalled ? 'ready' : 'warning'}
            label={
              yosysInstalled && iverilogInstalled && vvpInstalled
                ? 'Yosys + Icarus Active'
                : 'Partial EDA Toolchain'
            }
          />

          <span
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] tabular-nums ${
              isSchematicOutdated
                ? 'border-amber-500/40 bg-amber-950/30 text-amber-300'
                : 'border-emerald-500/30 bg-emerald-950/25 text-emerald-300'
            }`}
          >
            {isSchematicOutdated ? 'Outdated' : 'In Sync'} · rev {currentCodeHash}
          </span>

          {saveStatusMessage && (
            <span className="text-[11px] text-emerald-300">{saveStatusMessage}</span>
          )}
        </div>

        {/* Execution & Layout Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleCompile()}
            disabled={compiling || simulating}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-sky-500/50 disabled:opacity-50 whitespace-nowrap"
          >
            {compiling ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
            ) : (
              <CheckSquare className="h-3.5 w-3.5 text-sky-400" />
            )}
            <span>Compile</span>
          </button>

          <button
            type="button"
            onClick={() => void handleGenerateRtl()}
            disabled={rtlLoading}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-sky-500/40 bg-sky-950/30 px-2.5 py-1 text-xs font-semibold text-sky-200 hover:bg-sky-950/50 disabled:opacity-50 whitespace-nowrap"
          >
            {rtlLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-300" />
            ) : (
              <Cpu className="h-3.5 w-3.5 text-sky-300" />
            )}
            <span>Generate RTL</span>
          </button>

          <button
            type="button"
            onClick={() => void handleRunSimulation()}
            disabled={simulating || compiling}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap"
          >
            {simulating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            <span>Run</span>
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
            title="Toggle Properties Inspector"
            className="cursor-pointer rounded border border-slate-800 p-1 text-slate-400 hover:text-white"
          >
            {showRight ? <PanelRightClose className="h-3.5 w-3.5" /> : <PanelRightOpen className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setShowBottom((v) => !v)}
            title="Toggle Waveform / Console Dock"
            className="cursor-pointer rounded border border-slate-800 p-1 text-slate-400 hover:text-white"
          >
            {showBottom ? <PanelBottomClose className="h-3.5 w-3.5" /> : <PanelBottomOpen className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Main 4-Zone Body */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Sidebar: Project Files + Module Hierarchy */}
        {showLeft && (
          <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-800/80 bg-[#11151E] lg:flex">
            <div className="border-b border-slate-800/80 px-3 py-2">
              <p className="truncate font-display text-xs font-semibold text-white">
                {project.title}
              </p>
              <p className="text-[10px] text-slate-500">Project Files &amp; Hierarchy</p>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-2.5 text-xs">
              <div>
                <p className="mb-1 px-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Design &amp; Testbench Files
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
                        if (centerTab === 'schematic' || centerTab === 'waveform') {
                          setCenterTab('split');
                        }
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
                  Module Hierarchy (Yosys)
                </p>
                {lastValidRtl?.hierarchy ? (
                  renderHierarchyNode(lastValidRtl.hierarchy)
                ) : (
                  <p className="px-1.5 text-[11px] text-slate-500">
                    Elaborate RTL to inspect module hierarchy.
                  </p>
                )}
              </div>

              <div>
                <p className="mb-1 px-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  10 Verified Labs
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

        {/* Center + Bottom Column */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Center Tabs Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#0E131D] px-3 py-1.5 text-xs">
            <div className="flex flex-wrap items-center gap-1" role="tablist">
              {(
                [
                  { id: 'split', label: 'Code + RTL Schematic', icon: Layers },
                  { id: 'code', label: 'HDL Code', icon: Code2 },
                  { id: 'schematic', label: 'RTL Schematic', icon: GitBranch },
                  { id: 'waveform', label: 'Waveform', icon: Activity },
                  { id: 'console', label: 'Simulation Console', icon: Terminal },
                  { id: 'hierarchy', label: 'Module Hierarchy', icon: Box },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCenterTab(tab.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      centerTab === tab.id
                        ? 'border-blue-500/50 bg-blue-600/20 text-sky-300'
                        : 'border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setTemplatesOpen((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#131720] px-2 py-1 text-[11px] text-sky-300 hover:border-sky-500/40"
            >
              <BookOpen className="h-3 w-3" />
              <span>Example Guide</span>
            </button>
          </div>

          {templatesOpen && (
            <div className="border-b border-slate-800 bg-[#131720] px-3 py-2 text-xs">
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                {STAGE6_RTL_EXAMPLES.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => handleLoadExample(ex.id)}
                    className="cursor-pointer rounded-lg border border-slate-800 bg-[#0B0E14] p-2 text-left hover:border-sky-500/50"
                  >
                    <div className="font-semibold text-slate-100">{ex.title}</div>
                    <div className="mt-0.5 text-[10px] text-slate-400">{ex.expectedBehavior}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Center Viewport */}
          <div className="min-h-0 flex-1 overflow-hidden">
            {centerTab === 'split' && activeFile && (
              <div className="grid h-full min-h-0 grid-cols-1 lg:grid-cols-12">
                <div className="min-h-0 border-b border-slate-800/80 lg:col-span-5 lg:border-b-0 lg:border-r">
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
                    onCompile={() => void handleCompile()}
                    onRun={() => void handleRunSimulation()}
                    onOpenTemplates={() => setTemplatesOpen(true)}
                    availableModules={rtlModuleNames}
                    topModule={effectiveTopModule}
                    onSelectTopModule={(modName) =>
                      onUpdateProject({ ...project, topModule: modName })
                    }
                    saving={saving}
                    compiling={compiling}
                    simulating={simulating}
                  />
                </div>
                <div className="min-h-0 lg:col-span-7">
                  <RtlSchematicCanvas
                    activeModule={activeModuleData}
                    availableModules={lastValidRtl?.availableModules ?? []}
                    breadcrumbs={breadcrumbs}
                    onNavigateBreadcrumb={(idx) =>
                      setBreadcrumbs((prev) => prev.slice(0, idx + 1))
                    }
                    onDrillIntoModule={(instName, modName) =>
                      setBreadcrumbs((prev) => [...prev, { instanceName: instName, moduleName: modName }])
                    }
                    flattened={flattened}
                    onToggleFlattened={setFlattened}
                    isOutdated={isSchematicOutdated}
                    schematicRevision={lastValidRtl?.revisionHash ?? null}
                    currentRevision={currentCodeHash}
                    lastErrorBanner={rtlErrorBanner}
                    highlightedSignal={highlightedSignal}
                    simValuesByName={cursorSimValues}
                    onSelectElement={handleSelectSchematicElement}
                    yosysAvailable={yosysInstalled}
                  />
                </div>
              </div>
            )}

            {centerTab === 'code' && activeFile && (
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
                onCompile={() => void handleCompile()}
                onRun={() => void handleRunSimulation()}
                onOpenTemplates={() => setTemplatesOpen(true)}
                availableModules={rtlModuleNames}
                topModule={effectiveTopModule}
                onSelectTopModule={(modName) =>
                  onUpdateProject({ ...project, topModule: modName })
                }
                saving={saving}
                compiling={compiling}
                simulating={simulating}
              />
            )}

            {centerTab === 'schematic' && (
              <RtlSchematicCanvas
                activeModule={activeModuleData}
                availableModules={lastValidRtl?.availableModules ?? []}
                breadcrumbs={breadcrumbs}
                onNavigateBreadcrumb={(idx) =>
                  setBreadcrumbs((prev) => prev.slice(0, idx + 1))
                }
                onDrillIntoModule={(instName, modName) =>
                  setBreadcrumbs((prev) => [...prev, { instanceName: instName, moduleName: modName }])
                }
                flattened={flattened}
                onToggleFlattened={setFlattened}
                isOutdated={isSchematicOutdated}
                schematicRevision={lastValidRtl?.revisionHash ?? null}
                currentRevision={currentCodeHash}
                lastErrorBanner={rtlErrorBanner}
                highlightedSignal={highlightedSignal}
                simValuesByName={cursorSimValues}
                onSelectElement={handleSelectSchematicElement}
                yosysAvailable={yosysInstalled}
              />
            )}

            {centerTab === 'waveform' && (
              <div className="h-full overflow-y-auto p-3">
                <WaveformPanel
                  externalVcdContent={liveVcd?.content}
                  externalVcdName={liveVcd?.fileName}
                  onClearExternalVcd={() => setLiveVcd(null)}
                  selectedSignalPath={selectedVcdSignal?.signal.fullPath ?? highlightedSignal}
                  onSelectSignal={handleSelectWaveformSignal}
                  onCursorTimeChange={handleCursorTimeChange}
                  portDirections={portDirectionsMap}
                />
              </div>
            )}

            {centerTab === 'console' && (
              <div className="h-full p-3">
                <ErrorConsole
                  editorDiagnostics={editorDiagnostics}
                  history={executionHistory}
                  onClearHistory={() => setExecutionHistory([])}
                  onJumpToLocation={jumpToLocation}
                />
              </div>
            )}

            {centerTab === 'hierarchy' && (
              <div className="h-full overflow-y-auto p-4 text-xs">
                <h2 className="mb-3 font-display text-sm font-semibold text-white">
                  Elaborated Module Hierarchy
                </h2>
                {lastValidRtl?.hierarchy ? (
                  <div className="max-w-xl rounded-xl border border-slate-800 bg-[#131720] p-3">
                    {renderHierarchyNode(lastValidRtl.hierarchy)}
                  </div>
                ) : (
                  <p className="text-slate-400">
                    Click Generate RTL to inspect Yosys module hierarchy.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Bottom Expandable Waveform & Console Dock */}
          {showBottom && centerTab !== 'waveform' && centerTab !== 'console' && (
            <div className="flex h-64 shrink-0 flex-col border-t border-slate-800/80 bg-[#11151E]">
              <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-1.5 text-xs">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setBottomTab('waveform')}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-[11px] font-medium ${
                      bottomTab === 'waveform'
                        ? 'bg-blue-600/20 text-sky-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Activity className="h-3.5 w-3.5" />
                    <span>Timing Waveform Viewer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBottomTab('console')}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-[11px] font-medium ${
                      bottomTab === 'console'
                        ? 'bg-blue-600/20 text-sky-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Terminal className="h-3.5 w-3.5" />
                    <span>Simulation &amp; Compiler Console</span>
                  </button>
                </div>

                {liveVcd && (
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-300 tabular-nums">
                    <CheckCircle2 className="h-3 w-3" />
                    {liveVcd.fileName} · cursor t={cursorTime}
                  </span>
                )}
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-2.5">
                {bottomTab === 'waveform' ? (
                  <WaveformPanel
                    externalVcdContent={liveVcd?.content}
                    externalVcdName={liveVcd?.fileName}
                    onClearExternalVcd={() => setLiveVcd(null)}
                    selectedSignalPath={selectedVcdSignal?.signal.fullPath ?? highlightedSignal}
                    onSelectSignal={handleSelectWaveformSignal}
                    onCursorTimeChange={handleCursorTimeChange}
                    portDirections={portDirectionsMap}
                  />
                ) : (
                  <ErrorConsole
                    editorDiagnostics={editorDiagnostics}
                    history={executionHistory}
                    onClearHistory={() => setExecutionHistory([])}
                    onJumpToLocation={jumpToLocation}
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Panel: Component, Signal & Source Cross-Link Inspector */}
        {showRight && (
          <aside className="hidden w-76 shrink-0 flex-col border-l border-slate-800/80 bg-[#11151E] xl:flex">
            <div className="border-b border-slate-800/80 px-3 py-2">
              <h2 className="font-display text-xs font-semibold text-white">
                Properties &amp; Cross-Probe
              </h2>
              <p className="text-[10px] text-slate-500">
                Click schematic nodes, wires, or waveform traces
              </p>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-3 text-xs">
              {selectedVcdSignal && (
                <div className="rounded-lg border border-sky-500/30 bg-sky-950/20 p-2.5 space-y-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                    Waveform Trace Selected
                  </div>
                  <div className="font-mono text-xs font-semibold text-white">
                    {selectedVcdSignal.signal.fullPath}
                  </div>
                  <div className="flex justify-between font-mono text-[11px] text-slate-300">
                    <span>Width: {selectedVcdSignal.signal.width}-bit</span>
                    <span className="text-sky-300">t={cursorTime}: {selectedVcdSignal.valueAtCursor}</span>
                  </div>
                </div>
              )}

              {!selectedSchematicItem ? (
                <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 text-[11px] text-slate-400 space-y-2">
                  <p className="font-medium text-slate-200">Interactive Cross-Probing</p>
                  <p>
                    Click any port, logic cell, sub-module instance, or net edge on the RTL schematic (or click a signal row in the Waveform Viewer) to inspect:
                  </p>
                  <ul className="list-disc space-y-1 pl-4">
                    <li>Pin directions and multi-bit bus widths</li>
                    <li>Connected nets &amp; simulation values at cursor t</li>
                    <li>HDL source line with one-click jump</li>
                  </ul>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedSchematicItem.kind === 'port' && (
                    <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-white">
                          {selectedSchematicItem.port.name}
                        </span>
                        <span className="rounded bg-blue-950/80 px-1.5 py-0.5 font-mono text-[10px] uppercase text-sky-300">
                          {selectedSchematicItem.port.direction} port
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-slate-300">
                        Width: {selectedSchematicItem.port.width}-bit
                        {cursorSimValues[selectedSchematicItem.port.name] && (
                          <span className="ml-2 text-sky-300">
                            · Value @ t={cursorTime}: {cursorSimValues[selectedSchematicItem.port.name]}
                          </span>
                        )}
                      </div>
                      {selectedSchematicItem.port.src ? (
                        <button
                          type="button"
                          onClick={() =>
                            jumpToLocation(
                              selectedSchematicItem.port.src!.fileName,
                              selectedSchematicItem.port.src!.line,
                            )
                          }
                          className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-blue-500/40 bg-blue-600/20 px-2.5 py-1.5 text-[11px] font-medium text-sky-200 hover:bg-blue-600/30"
                        >
                          <MapPin className="h-3 w-3" />
                          <span>
                            Jump to {selectedSchematicItem.port.src.fileName}:
                            {selectedSchematicItem.port.src.line}
                          </span>
                        </button>
                      ) : (
                        <p className="text-[11px] text-slate-500">
                          Exact HDL line metadata unavailable for this port.
                        </p>
                      )}
                    </div>
                  )}

                  {selectedSchematicItem.kind === 'cell' && (
                    <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-mono text-xs font-bold text-white">
                          {selectedSchematicItem.cell.label}
                        </span>
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                          {selectedSchematicItem.cell.kind}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-slate-400">
                        Instance: {selectedSchematicItem.cell.instanceName} ({selectedSchematicItem.cell.type})
                      </div>

                      <div className="space-y-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          Pin Connections
                        </p>
                        <div className="divide-y divide-slate-800/70 rounded border border-slate-800 bg-[#0B0E14]">
                          {selectedSchematicItem.cell.connections.map((conn) => (
                            <div
                              key={conn.portName}
                              className="flex items-center justify-between px-2 py-1 font-mono text-[10.5px]"
                            >
                              <span className="text-slate-300">
                                {conn.portName} ({conn.direction === 'input' ? 'IN' : 'OUT'})
                              </span>
                              <span className="text-sky-300">
                                {conn.constantValue ??
                                  conn.netIds.map((id) => id.replace(/^net:/, '')).join(', ')}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {selectedSchematicItem.cell.kind === 'instance' &&
                        lastValidRtl?.availableModules.includes(selectedSchematicItem.cell.type) && (
                          <button
                            type="button"
                            onClick={() =>
                              setBreadcrumbs((prev) => [
                                ...prev,
                                {
                                  instanceName: selectedSchematicItem.cell.instanceName,
                                  moduleName: selectedSchematicItem.cell.type,
                                },
                              ])
                            }
                            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md bg-blue-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-500"
                          >
                            <span>Drill Into {selectedSchematicItem.cell.type}</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </button>
                        )}

                      {selectedSchematicItem.cell.src ? (
                        <button
                          type="button"
                          onClick={() =>
                            jumpToLocation(
                              selectedSchematicItem.cell.src!.fileName,
                              selectedSchematicItem.cell.src!.line,
                            )
                          }
                          className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-blue-500/40 bg-blue-600/20 px-2.5 py-1.5 text-[11px] font-medium text-sky-200 hover:bg-blue-600/30"
                        >
                          <MapPin className="h-3 w-3" />
                          <span>
                            Jump to {selectedSchematicItem.cell.src.fileName}:
                            {selectedSchematicItem.cell.src.line}
                          </span>
                        </button>
                      ) : (
                        <p className="text-[11px] text-slate-500">
                          Compiler-synthesized cell without direct user source line mapping.
                        </p>
                      )}
                    </div>
                  )}

                  {selectedSchematicItem.kind === 'net' && (
                    <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="truncate font-mono text-xs font-bold text-white">
                          {selectedSchematicItem.edge.netName}
                        </span>
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                          {selectedSchematicItem.edge.width}-bit wire
                        </span>
                      </div>

                      <div className="font-mono text-[11px] text-slate-300">
                        {selectedSchematicItem.edge.sourcePin} → {selectedSchematicItem.edge.targetPin}
                      </div>

                      {(() => {
                        const matchedSig = findVcdSignalForRtlNet(
                          parsedVcdSignals,
                          selectedSchematicItem.edge.netName,
                          activeModuleName,
                        );
                        const simVal =
                          cursorSimValues[selectedSchematicItem.edge.netName] ?? null;
                        if (simVal || matchedSig) {
                          return (
                            <div className="rounded border border-sky-500/30 bg-sky-950/20 px-2 py-1.5 font-mono text-[11px] text-sky-200">
                              Waveform @ t={cursorTime}: {simVal ?? 'active'}
                            </div>
                          );
                        }
                        return null;
                      })()}

                      {selectedSchematicItem.net?.isInternalSynthesized ? (
                        <p className="text-[11px] text-amber-300/90">
                          Internal Yosys-elaborated net — exact user-declared HDL line mapping is unavailable.
                        </p>
                      ) : selectedSchematicItem.net?.src ? (
                        <button
                          type="button"
                          onClick={() =>
                            jumpToLocation(
                              selectedSchematicItem.net!.src!.fileName,
                              selectedSchematicItem.net!.src!.line,
                            )
                          }
                          className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-blue-500/40 bg-blue-600/20 px-2.5 py-1.5 text-[11px] font-medium text-sky-200 hover:bg-blue-600/30"
                        >
                          <MapPin className="h-3 w-3" />
                          <span>
                            Jump to {selectedSchematicItem.net.src.fileName}:
                            {selectedSchematicItem.net.src.line}
                          </span>
                        </button>
                      ) : null}
                    </div>
                  )}
                </div>
              )}

              {/* Module Netlist Summary */}
              {activeModuleData && (
                <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Elaborated RTL Stats ({activeModuleData.name})
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px] text-slate-300 tabular-nums">
                    <div>Ports: {activeModuleData.stats.portCount}</div>
                    <div>Cells: {activeModuleData.stats.cellCount}</div>
                    <div>Gates: {activeModuleData.stats.gateCount}</div>
                    <div>Registers: {activeModuleData.stats.registerCount}</div>
                    <div>MUXes: {activeModuleData.stats.muxCount}</div>
                    <div>Submodules: {activeModuleData.stats.instanceCount}</div>
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
