import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Box,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Code2,
  Cpu,
  Download,
  FileCode2,
  Filter,
  FlaskConical,
  FolderOpen,
  GitBranch,
  Layers,
  Loader2,
  MapPin,
  Maximize2,
  PanelBottomClose,
  PanelBottomOpen,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Square,
  Terminal,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  EdaCapabilitiesResponse,
  HdlBackendStatusResponse,
  RtlCellInfo,
  RtlEdgeInfo,
  RtlGenerationResponse,
  RtlHierarchyNode,
  RtlModuleData,
  RtlNetInfo,
  RtlPortInfo,
} from '../types/platform.ts';
import type { ActiveWorkspaceProject, WorkspaceFile } from '../utils/hdlProjectSerialization.ts';
import { analyzeVerilogSource, formatVerilogIndentation, type HdlDiagnostic } from '../utils/hdlAnalyzer.ts';
import { STAGE6_RTL_EXAMPLES } from '../data/rtl/simulationExamples.ts';
import {
  RtlSchematicCanvas,
  type RtlSchematicSelection,
} from '../components/rtl/RtlSchematicCanvas.tsx';
import { CodeEditorPanel } from '../components/workspace/CodeEditorPanel.tsx';
import { ErrorConsole, type ExecutionHistoryRecord } from '../components/workspace/ErrorConsole.tsx';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';

interface RtlViewerPageProps {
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

export const RtlViewerPage: React.FC<RtlViewerPageProps> = ({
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

  const [showLeft, setShowLeft] = useState(true);
  const [showRight, setShowRight] = useState(true);
  const [showBottom, setShowBottom] = useState(true);
  const [bottomTab, setBottomTab] = useState<'messages' | 'statistics' | 'console'>('messages');

  const [hdlStatus, setHdlStatus] = useState<HdlBackendStatusResponse | null>(null);
  const [flattened, setFlattened] = useState(false);
  const [showSignalNames, setShowSignalNames] = useState(true);

  // RTL State
  const [rtlLoading, setRtlLoading] = useState(false);
  const [lastValidRtl, setLastValidRtl] = useState<RtlGenerationResponse | null>(null);
  const [lastValidCodeHash, setLastValidCodeHash] = useState<string | null>(null);
  const [rtlErrorBanner, setRtlErrorBanner] = useState<string | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<{ instanceName: string; moduleName: string }[]>([]);

  // Selection & Cross-Probe
  const [highlightedSignal, setHighlightedSignal] = useState<string | null>(null);
  const [selectedSchematicItem, setSelectedSchematicItem] = useState<RtlSchematicSelection | null>(null);
  const [signalSearchQuery, setSignalSearchQuery] = useState('');

  const [selectedExampleId, setSelectedExampleId] = useState<string>('');
  const [executionHistory, setExecutionHistory] = useState<ExecutionHistoryRecord[]>([]);

  const lastAutoGenHashRef = useRef<string | null>(null);

  useEffect(() => {
    fetch('/api/hdl/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HdlBackendStatusResponse | null) => {
        if (data) setHdlStatus(data);
      })
      .catch(() => {
        // Ignore transient probe failure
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

  const yosysInstalled =
    hdlStatus?.yosysInstalled ??
    edaCapabilities?.tools.find((t) => t.id === 'yosys')?.installed ??
    false;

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

  useEffect(() => {
    if (lastAutoGenHashRef.current === currentCodeHash) return;
    const delay = lastAutoGenHashRef.current === null ? 50 : 450;
    const timer = window.setTimeout(() => {
      lastAutoGenHashRef.current = currentCodeHash;
      void handleGenerateRtl();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [currentCodeHash, handleGenerateRtl]);

  const activeModuleName =
    breadcrumbs[breadcrumbs.length - 1]?.moduleName ??
    lastValidRtl?.topModule ??
    effectiveTopModule;

  const activeModuleData: RtlModuleData | null =
    (activeModuleName && lastValidRtl?.modules[activeModuleName]) ||
    (lastValidRtl?.topModule ? lastValidRtl.modules[lastValidRtl.topModule] : null) ||
    null;

  // Design Statistics calculations
  const designStats = useMemo(() => {
    if (!activeModuleData) {
      return {
        totalCells: 0,
        totalPorts: 0,
        inputPorts: 0,
        outputPorts: 0,
        internalNets: 0,
        logicCells: 0,
        sequentialCells: 0,
        busCount: 0,
      };
    }
    const ports = activeModuleData.ports;
    const cells = activeModuleData.cells;
    const nets = activeModuleData.nets;

    const inputPorts = ports.filter((p) => p.direction === 'input').length;
    const outputPorts = ports.filter((p) => p.direction !== 'input').length;
    const logicCells = cells.filter((c) => c.kind === 'gate' || c.kind === 'mux' || c.kind === 'adder' || c.kind === 'comparator').length;
    const sequentialCells = cells.filter((c) => c.kind === 'register' || c.kind === 'memory').length;
    const busCount = nets.filter((n) => n.width > 1).length;

    return {
      totalCells: cells.length,
      totalPorts: ports.length,
      inputPorts,
      outputPorts,
      internalNets: nets.length,
      logicCells,
      sequentialCells,
      busCount,
    };
  }, [activeModuleData]);

  const handleLoadExample = (exampleId: string) => {
    const ex = STAGE6_RTL_EXAMPLES.find((e) => e.id === exampleId);
    if (!ex) return;
    setSelectedExampleId(ex.id);
    setSelectedSchematicItem(null);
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
    lastAutoGenHashRef.current = computeClientRevisionHash(
      nextProject.files,
      ex.topModule,
      flattened,
    );
    void handleGenerateRtl(nextProject.files, ex.topModule, flattened);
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

  const handleSelectSchematicElement = (selection: RtlSchematicSelection) => {
    setSelectedSchematicItem(selection);
    if (selection.kind === 'port') {
      setHighlightedSignal(selection.port.name);
    } else if (selection.kind === 'net') {
      setHighlightedSignal(selection.edge.netName);
    } else {
      setHighlightedSignal(selection.cell.instanceName);
    }
  };

  // Export Schematic as JSON graph data
  const handleExportJson = () => {
    if (!activeModuleData) return;
    const blob = new Blob([JSON.stringify(activeModuleData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeModuleData.name}_rtl_graph.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export Schematic as SVG / HTML snapshot
  const handleExportSvg = () => {
    const svgEl = document.querySelector('.react-flow__renderer svg');
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgEl);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeModuleName}_schematic.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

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
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#131720] px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 shrink-0 text-sky-400" />
            <h1 className="font-display text-sm font-bold text-white whitespace-nowrap">
              RTL Schematic Viewer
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
            kind={yosysInstalled ? 'ready' : 'warning'}
            label={yosysInstalled ? 'Yosys RTL Active' : 'Yosys Unavailable'}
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
        </div>

        {/* Toolbar Action Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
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
            onClick={() => void handleGenerateRtl()}
            disabled={rtlLoading}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-slate-600 hover:text-white whitespace-nowrap"
          >
            <RefreshCw className="h-3.5 w-3.5 text-sky-400" />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSignalNames((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
              showSignalNames
                ? 'border-blue-500/50 bg-blue-600/20 text-sky-300'
                : 'border-slate-700 bg-[#0B0E14] text-slate-400'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{showSignalNames ? 'Signals On' : 'Signals Off'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportSvg}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-slate-600 hover:text-white whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 text-emerald-400" />
            <span>Export SVG</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-slate-600 hover:text-white whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 text-amber-400" />
            <span>Export JSON</span>
          </button>

          <div className="mx-1 h-4 w-px bg-slate-800" />

          <button
            type="button"
            onClick={() => setShowLeft((v) => !v)}
            title="Toggle Left Hierarchy Panel"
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
            title="Toggle Bottom Statistics & Messages Panel"
            className="cursor-pointer rounded border border-slate-800 p-1 text-slate-400 hover:text-white"
          >
            {showBottom ? <PanelBottomClose className="h-3.5 w-3.5" /> : <PanelBottomOpen className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Main 4-Zone Layout */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Panel: Design Hierarchy & Signal Search */}
        {showLeft && (
          <aside className="hidden w-68 shrink-0 flex-col border-r border-slate-800/80 bg-[#11151E] lg:flex">
            <div className="border-b border-slate-800/80 px-3 py-2 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-display text-xs font-semibold text-white">
                  Design Hierarchy
                </span>
                <span className="rounded bg-blue-600/20 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                  {activeModuleName}
                </span>
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute left-2 top-2 h-3.5 w-3.5 text-slate-500" />
                <input
                  type="text"
                  value={signalSearchQuery}
                  onChange={(e) => setSignalSearchQuery(e.target.value)}
                  placeholder="Search port / signal / cell..."
                  className="w-full rounded-md border border-slate-800 bg-[#0B0E14] py-1 pl-7 pr-2 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-2.5 text-xs">
              <div>
                <p className="mb-1 px-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Hierarchy Tree
                </p>
                {lastValidRtl?.hierarchy ? (
                  renderHierarchyNode(lastValidRtl.hierarchy)
                ) : (
                  <p className="px-1.5 text-[11px] text-slate-500">
                    Elaborate RTL to view hierarchy.
                  </p>
                )}
              </div>

              {activeModuleData && (
                <>
                  <div>
                    <p className="mb-1 px-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Input Ports ({activeModuleData.ports.filter((p) => p.direction === 'input').length})
                    </p>
                    <div className="space-y-0.5">
                      {activeModuleData.ports
                        .filter((p) => p.direction === 'input')
                        .map((p) => (
                          <button
                            key={p.name}
                            type="button"
                            onClick={() => {
                              setSelectedSchematicItem({
                                kind: 'port',
                                moduleName: activeModuleData.name,
                                port: p,
                              });
                              setHighlightedSignal(p.name);
                            }}
                            className="flex w-full cursor-pointer items-center justify-between rounded px-2 py-1 font-mono text-[11px] text-slate-300 hover:bg-slate-800/60"
                          >
                            <span className="truncate">{p.name}</span>
                            <span className="text-[10px] text-slate-500">{p.width}-bit</span>
                          </button>
                        ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-1 px-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Output Ports ({activeModuleData.ports.filter((p) => p.direction !== 'input').length})
                    </p>
                    <div className="space-y-0.5">
                      {activeModuleData.ports
                        .filter((p) => p.direction !== 'input')
                        .map((p) => (
                          <button
                            key={p.name}
                            type="button"
                            onClick={() => {
                              setSelectedSchematicItem({
                                kind: 'port',
                                moduleName: activeModuleData.name,
                                port: p,
                              });
                              setHighlightedSignal(p.name);
                            }}
                            className="flex w-full cursor-pointer items-center justify-between rounded px-2 py-1 font-mono text-[11px] text-sky-300 hover:bg-slate-800/60"
                          >
                            <span className="truncate">{p.name}</span>
                            <span className="text-[10px] text-slate-500">{p.width}-bit</span>
                          </button>
                        ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </aside>
        )}

        {/* Center: Schematic Canvas + Bottom Panel */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <div className="min-h-0 flex-1 overflow-hidden bg-[#0B0E14]">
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
              lastErrorBanner={rtlErrorBanner}
              highlightedSignal={highlightedSignal || signalSearchQuery}
              simValuesByName={{}}
              onSelectElement={handleSelectSchematicElement}
              yosysAvailable={yosysInstalled}
            />
          </div>

          {/* Bottom Panel: Messages, Statistics, Warnings, Errors */}
          {showBottom && (
            <div className="flex h-56 shrink-0 flex-col border-t border-slate-800/80 bg-[#11151E]">
              <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-1.5 text-xs">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setBottomTab('messages')}
                    className={`cursor-pointer rounded px-2.5 py-1 text-[11px] font-medium ${
                      bottomTab === 'messages'
                        ? 'bg-blue-600/20 text-sky-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Processing Messages &amp; Warnings
                  </button>
                  <button
                    type="button"
                    onClick={() => setBottomTab('statistics')}
                    className={`cursor-pointer rounded px-2.5 py-1 text-[11px] font-medium ${
                      bottomTab === 'statistics'
                        ? 'bg-blue-600/20 text-sky-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Design Statistics
                  </button>
                  <button
                    type="button"
                    onClick={() => setBottomTab('console')}
                    className={`cursor-pointer rounded px-2.5 py-1 text-[11px] font-medium ${
                      bottomTab === 'console'
                        ? 'bg-blue-600/20 text-sky-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Compiler Console ({executionHistory.length})
                  </button>
                </div>

                <span className="font-mono text-[10px] text-slate-500">
                  Yosys v0.23 + ELK.js
                </span>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto p-3 text-xs">
                {bottomTab === 'messages' && (
                  <div className="space-y-2">
                    {lastValidRtl?.errors && lastValidRtl.errors.length > 0 && (
                      <div className="rounded border border-rose-500/30 bg-rose-950/20 p-2 text-rose-300">
                        {lastValidRtl.errors.map((e, idx) => (
                          <div key={idx}>[{e.phase}] {e.fileName}:{e.line ?? '?'}: {e.message}</div>
                        ))}
                      </div>
                    )}
                    {lastValidRtl?.warnings && lastValidRtl.warnings.length > 0 ? (
                      <div className="space-y-1">
                        {lastValidRtl.warnings.map((w, idx) => (
                          <div key={idx} className="font-mono text-[11px] text-amber-300">
                            [warning] {w.fileName}:{w.line ?? '?'}: {w.message}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-emerald-300">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>RTL elaboration completed successfully with zero syntax errors.</span>
                      </div>
                    )}
                  </div>
                )}

                {bottomTab === 'statistics' && (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono text-[11px]">
                    <div className="rounded border border-slate-800 bg-[#131720] p-2.5">
                      <div className="text-slate-400">Total Cells</div>
                      <div className="mt-1 text-base font-bold text-sky-300 tabular-nums">
                        {designStats.totalCells}
                      </div>
                    </div>
                    <div className="rounded border border-slate-800 bg-[#131720] p-2.5">
                      <div className="text-slate-400">Logic Cells (Gates/MUX)</div>
                      <div className="mt-1 text-base font-bold text-emerald-300 tabular-nums">
                        {designStats.logicCells}
                      </div>
                    </div>
                    <div className="rounded border border-slate-800 bg-[#131720] p-2.5">
                      <div className="text-slate-400">Sequential (Registers)</div>
                      <div className="mt-1 text-base font-bold text-violet-300 tabular-nums">
                        {designStats.sequentialCells}
                      </div>
                    </div>
                    <div className="rounded border border-slate-800 bg-[#131720] p-2.5">
                      <div className="text-slate-400">Ports (In / Out)</div>
                      <div className="mt-1 text-base font-bold text-amber-300 tabular-nums">
                        {designStats.inputPorts} in / {designStats.outputPorts} out
                      </div>
                    </div>
                  </div>
                )}

                {bottomTab === 'console' && (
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

        {/* Right Panel: Properties & Source Code Mapping Inspector */}
        {showRight && (
          <aside className="hidden w-80 shrink-0 flex-col border-l border-slate-800/80 bg-[#11151E] xl:flex">
            <div className="border-b border-slate-800/80 px-3 py-2">
              <h2 className="font-display text-xs font-semibold text-white">
                Component Properties
              </h2>
              <p className="text-[10px] text-slate-500">
                Detailed pin directions, parameters &amp; HDL code link
              </p>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-3 text-xs">
              {!selectedSchematicItem ? (
                <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 text-[11px] text-slate-400 space-y-2">
                  <p className="font-medium text-slate-200">Interactive Inspector</p>
                  <p>
                    Select any logic gate, register, port, or net connection on the schematic canvas to inspect its parameters, pin connections, Yosys reference, and jump directly to the HDL source line.
                  </p>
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

                      {selectedSchematicItem.net?.src ? (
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
                      ) : (
                        <p className="text-[11px] text-slate-500">
                          Internal Yosys wire without explicit user source line.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
