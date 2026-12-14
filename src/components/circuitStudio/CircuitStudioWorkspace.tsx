import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Background,
  ConnectionMode,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Connection,
  type Edge,
  type OnEdgesChange,
  type OnNodesChange,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Copy,
  Download,
  FilePlus2,
  FolderOpen,
  GraduationCap,
  Maximize2,
  Pause,
  Pencil,
  Play,
  Plus,
  Redo2,
  RotateCw,
  Save,
  Search,
  Trash2,
  Undo2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  STUDIO_COMPONENT_CATALOG,
  STUDIO_COMPONENT_CATEGORIES,
  convertStudioGraphToLogicGraph,
  evaluateStudioCircuit,
  generateStudioCircuitSummary,
  getComponentDefinition,
  isBasicGateType,
  parseStudioCircuitJson,
  serializeStudioCircuitJson,
  type RotationDegrees,
  type SavedStudioProject,
  type StudioActivityEntry,
  type StudioCircuitGraph,
  type StudioComponentCategory,
  type StudioComponentNode,
  type StudioComponentType,
  type StudioWire,
} from '../../engine/circuitStudio/index.ts';
import type { CircuitGraph, LogicBit, SignalState } from '../../engine/digitalLogic/types.ts';
import { STUDIO_EXAMPLES } from '../../data/circuitStudio/examples.ts';
import {
  STUDIO_GUIDED_EXPERIMENTS,
  verifyGuidedExperiment,
  type GuidedVerificationResult,
} from '../../data/circuitStudio/guidedLabs.ts';
import { GateSymbolSvg } from '../digitalLogic/GateSymbolSvg.tsx';
import { Modal } from '../ui/Modal.tsx';
import { STUDIO_NODE_TYPES, type StudioFlowNode } from './StudioNodes.tsx';

export interface CircuitStudioWorkspaceProps {
  circuitName: string;
  circuitDescription: string;
  activeProjectId: string | null;
  graph: StudioCircuitGraph;
  onChangeGraph: (next: StudioCircuitGraph, recordHistory?: boolean) => void;
  onUpdateMeta: (name: string, description: string) => void;
  onNewCircuit: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  activeExampleId: string | null;
  onLoadExample: (exampleId: string) => void;
  activeLabId: string | null;
  onSelectLab: (labId: string | null) => void;
  completedLabIds: string[];
  onLabPassed: (labId: string, graph: StudioCircuitGraph, result: GuidedVerificationResult) => void;
  savedProjects: SavedStudioProject[];
  onSaveProject: (name: string, description: string, asNew?: boolean) => Promise<void>;
  onOpenSavedProject: (proj: SavedStudioProject) => void;
  onRenameSavedProject: (proj: SavedStudioProject, newName: string) => Promise<void>;
  onDuplicateSavedProject: (proj: SavedStudioProject) => Promise<void>;
  onDeleteSavedProject: (proj: SavedStudioProject) => Promise<void>;
  savingProject: boolean;
  statusBanner: string | null;
  activityLog: StudioActivityEntry[];
  onLogActivity: (action: string, detail: string) => void;
  onClearActivity: () => void;
  fbUser: User | null;
  onSignIn: () => void;
  onOpenInLogicLab?: (graph: CircuitGraph, title: string) => void;
}

type BottomTabId = 'info' | 'validation' | 'components' | 'outputs' | 'activity';
type MobileTabId = 'library' | 'canvas' | 'properties' | 'bottom';

function makeUid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function signalLabel(val: SignalState): string {
  if (val === 1) return '1 (HIGH)';
  if (val === 0) return '0 (LOW)';
  return '? (ERR)';
}

const InnerStudioWorkspace: React.FC<CircuitStudioWorkspaceProps> = ({
  circuitName,
  circuitDescription,
  activeProjectId,
  graph,
  onChangeGraph,
  onUpdateMeta,
  onNewCircuit,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  activeExampleId,
  onLoadExample,
  activeLabId,
  onSelectLab,
  completedLabIds,
  onLabPassed,
  savedProjects,
  onSaveProject,
  onOpenSavedProject,
  onRenameSavedProject,
  onDuplicateSavedProject,
  onDeleteSavedProject,
  savingProject,
  statusBanner,
  activityLog,
  onLogActivity,
  onClearActivity,
  fbUser,
  onSignIn,
  onOpenInLogicLab,
}) => {
  const reactFlow = useReactFlow();
  const canvasWrapperRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [signalAnimationOn, setSignalAnimationOn] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<StudioComponentCategory | 'ALL'>('ALL');
  const [bottomTab, setBottomTab] = useState<BottomTabId>('info');
  const [mobileTab, setMobileTab] = useState<MobileTabId>('canvas');

  // Modals
  const [clearModalOpen, setClearModalOpen] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [projectsModalOpen, setProjectsModalOpen] = useState(false);
  const [saveAsNew, setSaveAsNew] = useState(false);
  const [modalName, setModalName] = useState(circuitName);
  const [modalDesc, setModalDesc] = useState(circuitDescription);

  const [projectToDelete, setProjectToDelete] = useState<SavedStudioProject | null>(null);
  const [renamingProjectId, setRenamingProjectId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  // Guided lab verification state
  const [labResult, setLabResult] = useState<GuidedVerificationResult | null>(null);
  const [guidedDrawerExpanded, setGuidedDrawerExpanded] = useState(true);

  const activeLab = useMemo(
    () => STUDIO_GUIDED_EXPERIMENTS.find((l) => l.id === activeLabId) ?? null,
    [activeLabId],
  );

  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    const el = canvasWrapperRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setCanvasReady(rect.width > 0 && rect.height > 0);
    };
    updateSize();
    if (typeof ResizeObserver === 'undefined') {
      setCanvasReady(true);
      return;
    }
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      setCanvasReady(entry.contentRect.width > 0 && entry.contentRect.height > 0);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [mobileTab]);

  const safeFitView = useCallback(
    (duration = 0) => {
      const el = canvasWrapperRef.current;
      if (!el || el.clientWidth <= 0 || el.clientHeight <= 0) return;
      void reactFlow.fitView({ padding: '18%', duration });
    },
    [reactFlow],
  );

  useEffect(() => {
    setLabResult(null);
    if (activeLabId) setGuidedDrawerExpanded(true);
  }, [activeLabId]);

  useEffect(() => {
    if (!canvasReady) return;
    const timer = window.setTimeout(() => {
      safeFitView(0);
    }, 60);
    return () => window.clearTimeout(timer);
  }, [activeExampleId, activeLabId, activeProjectId, canvasReady, safeFitView]);

  // Real-time evaluation and circuit summary
  const evaluation = useMemo(() => evaluateStudioCircuit(graph), [graph]);
  const summary = useMemo(
    () => generateStudioCircuitSummary(graph, evaluation),
    [graph, evaluation],
  );

  const errorWireSet = useMemo(
    () => new Set(evaluation.validation.errorWireIds),
    [evaluation.validation.errorWireIds],
  );
  const errorNodeSet = useMemo(
    () => new Set(evaluation.validation.errorComponentIds),
    [evaluation.validation.errorComponentIds],
  );

  const handleToggleSwitch = useCallback(
    (nodeId: string) => {
      const target = graph.nodes.find((n) => n.id === nodeId);
      if (!target || target.componentType !== 'INPUT_SWITCH') return;
      const nextVal: LogicBit = target.properties.switchValue === 1 ? 0 : 1;
      const nextNodes = graph.nodes.map((n) =>
        n.id === nodeId ? { ...n, properties: { ...n.properties, switchValue: nextVal } } : n,
      );
      onChangeGraph({ ...graph, nodes: nextNodes }, false);
      onLogActivity('Toggle Input', `${target.name} switched to ${nextVal}`);
    },
    [graph, onChangeGraph, onLogActivity],
  );

  const flowNodes: StudioFlowNode[] = useMemo(() => {
    return graph.nodes.map((n) => {
      const errorPins = evaluation.validation.errorPins
        .filter((ep) => ep.componentId === n.id)
        .map((ep) => ep.pinId);

      return {
        id: n.id,
        type: 'studioComponent',
        position: n.position,
        selected: n.id === selectedNodeId,
        data: {
          componentType: n.componentType,
          name: n.name,
          rotation: n.rotation,
          properties: n.properties,
          pinValues: evaluation.pinValues[n.id] ?? {},
          hasNodeError: errorNodeSet.has(n.id),
          errorPins,
          onToggleSwitch: handleToggleSwitch,
        },
      };
    });
  }, [graph.nodes, evaluation, errorNodeSet, selectedNodeId, handleToggleSwitch]);

  const flowEdges: Edge[] = useMemo(() => {
    return graph.wires.map((w) => {
      const isErr = errorWireSet.has(w.id);
      const val = evaluation.wireValues[w.id] ?? null;
      const isSel = w.id === selectedEdgeId;

      const stroke = isErr
        ? '#F43F5E'
        : val === 1
          ? '#38BDF8'
          : val === 0
            ? '#64748B'
            : '#F59E0B';

      return {
        id: w.id,
        source: w.sourceComponentId,
        sourceHandle: w.sourcePinId,
        target: w.targetComponentId,
        targetHandle: w.targetPinId,
        selected: isSel,
        animated: signalAnimationOn && !isErr && val === 1,
        style: {
          stroke,
          strokeWidth: isSel ? 3.2 : isErr || val === 1 ? 2.4 : 1.9,
          strokeDasharray: isErr || val === null ? '6 4' : undefined,
        },
      };
    });
  }, [graph.wires, errorWireSet, evaluation.wireValues, selectedEdgeId, signalAnimationOn]);

  const onNodesChange: OnNodesChange<StudioFlowNode> = useCallback(
    (changes) => {
      let changed = false;
      let recordHist = false;
      let nextNodes = [...graph.nodes];
      let nextWires = [...graph.wires];

      for (const ch of changes) {
        if (ch.type === 'position' && ch.position) {
          changed = true;
          if (ch.dragging === false) recordHist = true;
          nextNodes = nextNodes.map((n) =>
            n.id === ch.id ? { ...n, position: ch.position! } : n,
          );
        } else if (ch.type === 'remove') {
          changed = true;
          recordHist = true;
          const removed = nextNodes.find((n) => n.id === ch.id);
          nextNodes = nextNodes.filter((n) => n.id !== ch.id);
          nextWires = nextWires.filter(
            (w) => w.sourceComponentId !== ch.id && w.targetComponentId !== ch.id,
          );
          if (selectedNodeId === ch.id) setSelectedNodeId(null);
          if (removed) onLogActivity('Delete Component', `Removed ${removed.name}`);
        } else if (ch.type === 'select' && ch.selected) {
          setSelectedNodeId(ch.id);
          setSelectedEdgeId(null);
        }
      }

      if (changed) {
        onChangeGraph({ nodes: nextNodes, wires: nextWires }, recordHist);
      }
    },
    [graph, onChangeGraph, selectedNodeId, onLogActivity],
  );

  const onEdgesChange: OnEdgesChange<Edge> = useCallback(
    (changes) => {
      let changed = false;
      let recordHist = false;
      let nextWires = [...graph.wires];

      for (const ch of changes) {
        if (ch.type === 'remove') {
          changed = true;
          recordHist = true;
          nextWires = nextWires.filter((w) => w.id !== ch.id);
          if (selectedEdgeId === ch.id) setSelectedEdgeId(null);
          onLogActivity('Delete Wire', `Removed wire ${ch.id}`);
        } else if (ch.type === 'select' && ch.selected) {
          setSelectedEdgeId(ch.id);
          setSelectedNodeId(null);
        }
      }

      if (changed) {
        onChangeGraph({ ...graph, wires: nextWires }, recordHist);
      }
    },
    [graph, onChangeGraph, selectedEdgeId, onLogActivity],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;
      const newWire: StudioWire = {
        id: makeUid('wire'),
        sourceComponentId: connection.source,
        sourcePinId: connection.sourceHandle ?? 'out',
        targetComponentId: connection.target,
        targetPinId: connection.targetHandle ?? 'in',
      };
      onChangeGraph({ ...graph, wires: [...graph.wires, newWire] }, true);
      onLogActivity(
        'Connect Wire',
        `${connection.source}.${newWire.sourcePinId} -> ${connection.target}.${newWire.targetPinId}`,
      );
    },
    [graph, onChangeGraph, onLogActivity],
  );

  const addComponentAt = useCallback(
    (componentType: StudioComponentType, position?: { x: number; y: number }) => {
      const def = getComponentDefinition(componentType);
      const count = graph.nodes.filter((n) => n.componentType === componentType).length + 1;

      let defaultName = `${def.shortLabel}_${count}`;
      if (componentType === 'INPUT_SWITCH') {
        const used = new Set(graph.nodes.map((n) => n.name));
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const free = letters.split('').find((l) => !used.has(l));
        defaultName = free ?? `IN_${count}`;
      } else if (componentType === 'LED' || componentType === 'OUTPUT_INDICATOR') {
        defaultName = count === 1 ? 'Y' : `Y${count}`;
      }

      const fallbackPos = {
        x: 160 + ((graph.nodes.length * 42) % 260),
        y: 90 + ((graph.nodes.length * 38) % 220),
      };

      const newNode: StudioComponentNode = {
        id: makeUid(componentType.toLowerCase()),
        componentType,
        name: defaultName,
        position: position ?? fallbackPos,
        rotation: 0,
        properties: {
          switchValue: 0,
          ledColor: 'emerald',
          note: '',
        },
      };

      onChangeGraph({ ...graph, nodes: [...graph.nodes, newNode] }, true);
      setSelectedNodeId(newNode.id);
      setSelectedEdgeId(null);
      onLogActivity('Add Component', `Placed ${def.name} (${newNode.name})`);
    },
    [graph, onChangeGraph, onLogActivity],
  );

  const onDragOverCanvas = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDropCanvas = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const rawType = event.dataTransfer.getData('application/vlsi-studio-component');
      if (!rawType) return;
      const componentType = rawType as StudioComponentType;
      if (!getComponentDefinition(componentType)) return;
      const flowPos = reactFlow.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      addComponentAt(componentType, flowPos);
    },
    [reactFlow, addComponentAt],
  );

  const selectedNode = useMemo(
    () => graph.nodes.find((n) => n.id === selectedNodeId) ?? null,
    [graph.nodes, selectedNodeId],
  );

  const selectedEdge = useMemo(
    () => graph.wires.find((w) => w.id === selectedEdgeId) ?? null,
    [graph.wires, selectedEdgeId],
  );

  const handleDeleteSelected = useCallback(() => {
    if (selectedNodeId) {
      const target = graph.nodes.find((n) => n.id === selectedNodeId);
      onChangeGraph(
        {
          nodes: graph.nodes.filter((n) => n.id !== selectedNodeId),
          wires: graph.wires.filter(
            (w) => w.sourceComponentId !== selectedNodeId && w.targetComponentId !== selectedNodeId,
          ),
        },
        true,
      );
      if (target) onLogActivity('Delete Component', `Deleted ${target.name}`);
      setSelectedNodeId(null);
    } else if (selectedEdgeId) {
      onChangeGraph(
        {
          ...graph,
          wires: graph.wires.filter((w) => w.id !== selectedEdgeId),
        },
        true,
      );
      onLogActivity('Delete Wire', `Deleted wire ${selectedEdgeId}`);
      setSelectedEdgeId(null);
    }
  }, [graph, onChangeGraph, selectedNodeId, selectedEdgeId, onLogActivity]);

  const handleDuplicateSelected = useCallback(() => {
    if (!selectedNode) return;
    const copy: StudioComponentNode = {
      ...selectedNode,
      id: makeUid(selectedNode.componentType.toLowerCase()),
      name: `${selectedNode.name}_copy`,
      position: {
        x: selectedNode.position.x + 36,
        y: selectedNode.position.y + 36,
      },
      properties: { ...selectedNode.properties },
    };
    onChangeGraph({ ...graph, nodes: [...graph.nodes, copy] }, true);
    setSelectedNodeId(copy.id);
    onLogActivity('Duplicate Component', `Duplicated ${selectedNode.name} -> ${copy.name}`);
  }, [graph, onChangeGraph, selectedNode, onLogActivity]);

  const handleRotateSelected = useCallback(
    (targetRotation?: RotationDegrees) => {
      if (!selectedNode) return;
      const def = getComponentDefinition(selectedNode.componentType);
      if (!def.rotatable) return;
      const nextRot: RotationDegrees =
        targetRotation !== undefined
          ? targetRotation
          : (((selectedNode.rotation + 90) % 360) as RotationDegrees);
      const nextNodes = graph.nodes.map((n) =>
        n.id === selectedNode.id ? { ...n, rotation: nextRot } : n,
      );
      onChangeGraph({ ...graph, nodes: nextNodes }, true);
      onLogActivity('Rotate Component', `${selectedNode.name} rotated to ${nextRot}°`);
    },
    [graph, onChangeGraph, selectedNode, onLogActivity],
  );

  const handleRemoveInvalidWire = useCallback(
    (wireId: string) => {
      onChangeGraph(
        { ...graph, wires: graph.wires.filter((w) => w.id !== wireId) },
        true,
      );
      onLogActivity('Fix Connection', `Removed invalid wire ${wireId}`);
    },
    [graph, onChangeGraph, onLogActivity],
  );

  // Keyboard shortcuts (Ctrl+Z Undo, Ctrl+Y Redo, Delete)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (canUndo) onUndo();
      } else if (
        (e.ctrlKey || e.metaKey) &&
        (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))
      ) {
        e.preventDefault();
        if (canRedo) onRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canUndo, canRedo, onUndo, onRedo]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STUDIO_COMPONENT_CATALOG.filter((item) => {
      const catOk = activeCategory === 'ALL' || item.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.shortLabel.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, activeCategory]);

  const handleExportJson = () => {
    const json = serializeStudioCircuitJson(circuitName, circuitDescription, graph);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${circuitName.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'circuit'}.vlsi-studio.json`;
    a.click();
    URL.revokeObjectURL(url);
    onLogActivity('Export JSON', `Exported "${circuitName}" as JSON`);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseStudioCircuitJson(text);
      if (!parsed.ok) {
        setImportError(parsed.error);
        return;
      }
      setImportError(null);
      onUpdateMeta(parsed.name, parsed.description);
      onChangeGraph(parsed.graph, true);
      onLogActivity('Import JSON', `Loaded "${parsed.name}" (${parsed.graph.nodes.length} components)`);
      setProjectsModalOpen(false);
    };
    reader.readAsText(file);
  };

  const openSaveDialog = (asCopy = false) => {
    setSaveAsNew(asCopy);
    setModalName(asCopy ? `${circuitName} Copy` : circuitName);
    setModalDesc(circuitDescription);
    setSaveModalOpen(true);
  };

  const handleConfirmSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalName.trim()) return;
    await onSaveProject(modalName.trim(), modalDesc.trim(), saveAsNew);
    setSaveModalOpen(false);
  };

  const handleVerifyLab = () => {
    if (!activeLab) return;
    const res = verifyGuidedExperiment(activeLab, graph);
    setLabResult(res);
    onLogActivity(
      'Verify Experiment',
      `${activeLab.title}: ${res.passed ? 'PASSED' : 'FAILED'} (${res.passedRows}/${res.totalRows})`,
    );
    if (res.passed) {
      onLabPassed(activeLab.id, graph, res);
    }
  };

  const selectedNodeDef = selectedNode ? getComponentDefinition(selectedNode.componentType) : null;
  const selectedNodeIssues = selectedNode
    ? evaluation.validation.issues.filter((i) => i.componentId === selectedNode.id)
    : [];

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#0B0E14] text-slate-200">
      {/* Top Studio Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#131720] px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-1 flex items-center gap-2 border-r border-slate-800 pr-3">
            <h1 className="font-display text-sm font-bold text-slate-100">
              Circuit Design Studio
            </h1>
            <span className="hidden rounded border border-slate-700 bg-[#0B0E14] px-2 py-0.5 font-mono text-[11px] text-sky-300 sm:inline">
              {circuitName}
            </span>
          </div>

          <button
            type="button"
            onClick={onNewCircuit}
            className="inline-flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#0B0E14] px-2 py-1 text-xs font-medium text-slate-200 hover:border-slate-500"
            title="Start a blank circuit"
          >
            <FilePlus2 className="h-3.5 w-3.5 text-sky-400" />
            <span className="hidden xl:inline">New</span>
          </button>

          {/* Undo / Redo */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!canUndo}
              onClick={onUndo}
              className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] p-1.5 text-slate-300 hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={!canRedo}
              onClick={onRedo}
              className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] p-1.5 text-slate-300 hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Zoom & View Controls */}
          <div className="flex items-center gap-1 border-l border-slate-800 pl-2">
            <button
              type="button"
              onClick={() => canvasReady && void reactFlow.zoomIn({ duration: 150 })}
              className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] p-1.5 text-slate-300 hover:border-slate-500"
              title="Zoom In"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => canvasReady && void reactFlow.zoomOut({ duration: 150 })}
              className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] p-1.5 text-slate-300 hover:border-slate-500"
              title="Zoom Out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => safeFitView(180)}
              className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] p-1.5 text-slate-300 hover:border-slate-500"
              title="Fit to Screen"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Selection Actions */}
          <div className="flex items-center gap-1 border-l border-slate-800 pl-2">
            <button
              type="button"
              disabled={!selectedNode || !selectedNodeDef?.rotatable}
              onClick={() => handleRotateSelected()}
              className="inline-flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#0B0E14] px-2 py-1 text-xs text-slate-300 hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
              title="Rotate Selected 90°"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Rotate</span>
            </button>
            <button
              type="button"
              disabled={!selectedNode}
              onClick={handleDuplicateSelected}
              className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] p-1.5 text-slate-300 hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
              title="Duplicate Component"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={!selectedNodeId && !selectedEdgeId}
              onClick={handleDeleteSelected}
              className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] p-1.5 text-rose-300 hover:border-rose-500/60 disabled:cursor-not-allowed disabled:opacity-40"
              title="Delete Selected"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={graph.nodes.length === 0}
              onClick={() => setClearModalOpen(true)}
              className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] px-2 py-1 text-xs text-slate-300 hover:border-rose-500/50 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear
            </button>
          </div>

          {/* Signal Animation Toggle */}
          <button
            type="button"
            onClick={() => setSignalAnimationOn((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-1 text-xs font-medium ${
              signalAnimationOn
                ? 'border-sky-500/50 bg-sky-500/10 text-sky-300'
                : 'border-slate-700 bg-[#0B0E14] text-slate-400'
            }`}
            title="Toggle signal flow animation on active HIGH wires"
          >
            {signalAnimationOn ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span className="hidden md:inline">
              {signalAnimationOn ? 'Live Flow' : 'Paused Flow'}
            </span>
          </button>
        </div>

        {/* Right Toolbar: Examples, Guided Labs, Save/Projects */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Load Prebuilt Circuit Example"
            value={activeExampleId ?? ''}
            onChange={(e) => {
              if (e.target.value) onLoadExample(e.target.value);
            }}
            className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
          >
            <option value="">Examples (10)...</option>
            <optgroup label="Basic Gates">
              {STUDIO_EXAMPLES.filter((e) => e.category === 'Basic Gates').map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title}
                </option>
              ))}
            </optgroup>
            <optgroup label="Combinational Circuits">
              {STUDIO_EXAMPLES.filter((e) => e.category === 'Combinational Circuits').map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title}
                </option>
              ))}
            </optgroup>
          </select>

          <select
            aria-label="Guided Learning Mode"
            value={activeLabId ?? ''}
            onChange={(e) => onSelectLab(e.target.value || null)}
            className={`cursor-pointer rounded border px-2.5 py-1 text-xs focus:outline-none ${
              activeLabId
                ? 'border-cyan-500/70 bg-cyan-950/30 text-cyan-200'
                : 'border-slate-700 bg-[#0B0E14] text-slate-200'
            }`}
          >
            <option value="">Guided Labs (6)...</option>
            {STUDIO_GUIDED_EXPERIMENTS.map((lab) => {
              const done = completedLabIds.includes(lab.id);
              return (
                <option key={lab.id} value={lab.id}>
                  {done ? `✓ ${lab.title}` : lab.title}
                </option>
              );
            })}
          </select>

          <button
            type="button"
            onClick={() => openSaveDialog(false)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save</span>
          </button>

          <button
            type="button"
            onClick={() => setProjectsModalOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-slate-500"
          >
            <FolderOpen className="h-3.5 w-3.5 text-sky-400" />
            <span>Projects ({savedProjects.length})</span>
          </button>
        </div>
      </div>

      {/* Mobile Tab Switcher (< lg) */}
      <div className="flex border-b border-slate-800 bg-[#131720] lg:hidden">
        {(
          [
            ['library', 'Library'],
            ['canvas', 'Canvas'],
            ['properties', 'Properties'],
            ['bottom', 'Details'],
          ] as Array<[MobileTabId, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMobileTab(id)}
            className={`flex-1 cursor-pointer border-b-2 py-2 text-xs font-semibold ${
              mobileTab === id
                ? 'border-sky-400 text-sky-300'
                : 'border-transparent text-slate-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Main 4-Zone EDA Layout */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* LEFT PANEL: Searchable Component Library */}
        <aside
          className={`${
            mobileTab === 'library' ? 'flex' : 'hidden'
          } w-full shrink-0 flex-col border-r border-slate-800 bg-[#131720] lg:flex lg:w-64 xl:w-72`}
        >
          <div className="border-b border-slate-800 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Component Library
              </span>
              <span className="font-mono text-[10px] text-slate-500">
                {STUDIO_COMPONENT_CATALOG.length} items
              </span>
            </div>

            <div className="relative mt-2">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search gates, adders, LEDs..."
                className="w-full rounded-md border border-slate-700 bg-[#0B0E14] py-1.5 pl-8 pr-7 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-2 cursor-pointer text-slate-500 hover:text-slate-300"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              aria-label="Filter component category"
              value={activeCategory}
              onChange={(e) => setActiveCategory(e.target.value as StudioComponentCategory | 'ALL')}
              className="mt-2 w-full cursor-pointer rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 text-xs text-slate-200 focus:border-sky-500 focus:outline-none"
            >
              <option value="ALL">All Categories ({STUDIO_COMPONENT_CATALOG.length})</option>
              {STUDIO_COMPONENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-3">
            {filteredCatalog.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No components match "{searchQuery}".
              </p>
            ) : (
              STUDIO_COMPONENT_CATEGORIES.filter(
                (cat) => activeCategory === 'ALL' || activeCategory === cat,
              ).map((cat) => {
                const items = filteredCatalog.filter((c) => c.category === cat);
                if (items.length === 0) return null;
                return (
                  <div key={cat}>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {cat}
                      </span>
                      <span className="font-mono text-[10px] text-slate-600">{items.length}</span>
                    </div>
                    <div className="space-y-1.5">
                      {items.map((comp) => (
                        <div
                          key={comp.type}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('application/vlsi-studio-component', comp.type);
                            e.dataTransfer.effectAllowed = 'move';
                          }}
                          className={`group rounded-md border px-2.5 py-2 transition-colors ${
                            comp.supported
                              ? 'border-slate-800 bg-[#0B0E14] hover:border-sky-500/50'
                              : 'border-amber-500/30 bg-[#17130d] hover:border-amber-500/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2">
                              {isBasicGateType(comp.type) ? (
                                <GateSymbolSvg gateType={comp.type} className="h-5 w-8 shrink-0" />
                              ) : (
                                <span
                                  className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                                    comp.supported
                                      ? 'border-slate-700 bg-[#131720] text-cyan-300'
                                      : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                                  }`}
                                >
                                  {comp.shortLabel}
                                </span>
                              )}
                              <div className="min-w-0">
                                <div className="truncate text-xs font-semibold text-slate-100">
                                  {comp.name}
                                </div>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                              {!comp.supported && (
                                <span className="rounded border border-amber-500/40 bg-amber-500/10 px-1 py-0.5 text-[9px] font-semibold uppercase text-amber-300">
                                  Planned
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => addComponentAt(comp.type)}
                                className="cursor-pointer rounded border border-slate-700 bg-[#131720] p-1 text-slate-300 hover:border-sky-500 hover:text-sky-300"
                                title={`Place ${comp.name} onto canvas`}
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                          <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-slate-500">
                            {comp.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* CENTER COLUMN: Guided Mode Banner + Canvas + Bottom 5-Tab Panel */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Guided Learning Mode Panel (only shown when activeLab is chosen) */}
          {activeLab && (
            <div className="border-b border-cyan-500/30 bg-[#101826] px-4 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-cyan-400" />
                  <span className="font-display text-xs font-bold text-cyan-200">
                    Guided Experiment: {activeLab.title}
                  </span>
                  {completedLabIds.includes(activeLab.id) && (
                    <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" /> Completed
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGuidedDrawerExpanded((v) => !v)}
                    className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-500"
                  >
                    {guidedDrawerExpanded ? 'Hide Brief' : 'Show Brief'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectLab(activeLab.id)}
                    className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] px-2 py-1 text-[11px] text-slate-300 hover:border-slate-500"
                  >
                    Reset Starter
                  </button>
                  <button
                    type="button"
                    onClick={handleVerifyLab}
                    className="inline-flex cursor-pointer items-center gap-1 rounded bg-emerald-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verify Experiment
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectLab(null)}
                    className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] px-2 py-1 text-[11px] text-slate-400 hover:text-slate-200"
                  >
                    Exit Guided
                  </button>
                </div>
              </div>

              {guidedDrawerExpanded && (
                <div className="mt-2.5 grid gap-3 border-t border-slate-800/80 pt-2.5 text-[11px] md:grid-cols-3">
                  <div>
                    <div className="font-semibold text-slate-200">Objective &amp; Required Parts</div>
                    <p className="mt-0.5 text-slate-400">{activeLab.objective}</p>
                    <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-sky-300">
                      {activeLab.requiredComponents.map((req) => (
                        <li key={req}>{req}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-200">Step-by-Step Instructions</div>
                    <ol className="mt-0.5 list-decimal space-y-0.5 pl-4 text-slate-300">
                      {activeLab.instructions.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-200">Expected Behavior &amp; Pitfalls</div>
                    <p className="mt-0.5 text-emerald-300">{activeLab.expectedBehavior}</p>
                    <p className="mt-1 text-slate-400">
                      <span className="font-semibold text-slate-300">Test:</span> {activeLab.testingInstructions}
                    </p>
                    {activeLab.commonMistakes.length > 0 && (
                      <p className="mt-1 text-amber-300/90">
                        <span className="font-semibold">Watch out:</span> {activeLab.commonMistakes[0]}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {labResult && (
                <div
                  className={`mt-2 flex items-center gap-2 rounded border px-3 py-1.5 text-xs ${
                    labResult.passed
                      ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                      : 'border-rose-500/40 bg-rose-950/30 text-rose-200'
                  }`}
                >
                  {labResult.passed ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                  )}
                  <span>{labResult.message}</span>
                </div>
              )}
            </div>
          )}

          {/* Status Banner if present */}
          {statusBanner && (
            <div className="border-b border-slate-800 bg-[#111722] px-4 py-1.5 text-xs text-sky-300">
              {statusBanner}
            </div>
          )}

          {/* CENTRAL CIRCUIT CANVAS */}
          <div
            ref={canvasWrapperRef}
            onDragOver={onDragOverCanvas}
            onDrop={onDropCanvas}
            className={`${
              mobileTab === 'canvas' ? 'flex' : 'hidden'
            } relative min-h-[340px] flex-1 flex-col lg:flex`}
          >
            {canvasReady && (
              <ReactFlow
                nodes={flowNodes}
                edges={flowEdges}
                nodeTypes={STUDIO_NODE_TYPES}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                connectionMode={ConnectionMode.Loose}
                onPaneClick={() => {
                  setSelectedNodeId(null);
                  setSelectedEdgeId(null);
                }}
                deleteKeyCode={['Backspace', 'Delete']}
                fitView
                fitViewOptions={{ padding: '18%' }}
                minZoom={0.25}
                maxZoom={2}
                style={{ backgroundColor: '#0B0E14' }}
                proOptions={{ hideAttribution: true }}
              >
                <Background color="#1E293B" gap={20} size={1} />
              </ReactFlow>
            )}

            {/* Floating Live Validation Badge */}
            <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2">
              <div
                className={`pointer-events-auto flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold shadow-md ${
                  evaluation.validation.hasBlockingErrors
                    ? 'border-rose-500/50 bg-[#1A1015]/95 text-rose-300'
                    : summary.validationStatus === 'Warnings'
                      ? 'border-amber-500/50 bg-[#1A160E]/95 text-amber-300'
                      : 'border-emerald-500/40 bg-[#0F1B17]/95 text-emerald-300'
                }`}
              >
                {evaluation.validation.hasBlockingErrors ? (
                  <AlertCircle className="h-3.5 w-3.5" />
                ) : summary.validationStatus === 'Warnings' ? (
                  <AlertTriangle className="h-3.5 w-3.5" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                <span>{evaluation.validation.statusLabel}</span>
              </div>
            </div>

            {graph.nodes.length === 0 && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
                <div className="max-w-sm rounded-xl border border-slate-800 bg-[#131720]/95 p-5 text-center shadow-xl">
                  <BookOpen className="mx-auto h-6 w-6 text-sky-400" />
                  <h2 className="mt-2 font-display text-sm font-bold text-slate-100">
                    Blank Schematic Canvas
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Drag components from the left Component Library, click <strong className="text-slate-200">+</strong> to add parts, or load one of the 10 prebuilt Examples.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* BOTTOM 5-TAB PANEL */}
          <div
            className={`${
              mobileTab === 'bottom' ? 'flex' : 'hidden'
            } h-64 shrink-0 flex-col border-t border-slate-800 bg-[#131720] lg:flex`}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-3">
              <div className="flex overflow-x-auto">
                {(
                  [
                    ['info', 'Circuit Information'],
                    [
                      'validation',
                      `Connection Validation (${
                        evaluation.validation.issues.filter((i) => i.code !== 'READY').length
                      })`,
                    ],
                    ['components', `Component List (${graph.nodes.length})`],
                    ['outputs', `Output Status (${evaluation.outputSignals.length})`],
                    ['activity', `Activity Log (${activityLog.length})`],
                  ] as Array<[BottomTabId, string]>
                ).map(([tabId, label]) => (
                  <button
                    key={tabId}
                    type="button"
                    onClick={() => setBottomTab(tabId)}
                    className={`cursor-pointer whitespace-nowrap border-b-2 px-3 py-2 text-xs font-semibold transition-colors ${
                      bottomTab === tabId
                        ? 'border-sky-400 text-sky-300'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-3 text-xs">
              {/* TAB 1: Circuit Information */}
              {bottomTab === 'info' && (
                <div className="grid gap-4 lg:grid-cols-12">
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:col-span-7">
                    {[
                      ['Total Parts', summary.totalComponents],
                      ['Logic Gates', summary.logicGateCount],
                      ['Input Signals', summary.inputSignalCount],
                      ['Output Signals', summary.outputSignalCount],
                      ['Connections', summary.connectionCount],
                      ['Validation', summary.validationStatus],
                    ].map(([label, val]) => (
                      <div
                        key={String(label)}
                        className="rounded-lg border border-slate-800 bg-[#0B0E14] px-2.5 py-2"
                      >
                        <div className="text-[10px] uppercase tracking-wide text-slate-500">
                          {label}
                        </div>
                        <div
                          className={`mt-1 font-mono text-sm font-bold ${
                            label === 'Validation'
                              ? summary.validationStatus === 'Errors'
                                ? 'text-rose-300'
                                : summary.validationStatus === 'Warnings'
                                  ? 'text-amber-300'
                                  : 'text-emerald-300'
                              : 'text-slate-100'
                          }`}
                        >
                          {val}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-2.5 lg:col-span-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Derived Output Expressions
                      </span>
                      {onOpenInLogicLab && graph.nodes.length > 0 && (() => {
                        const conv = convertStudioGraphToLogicGraph(graph);
                        if (!conv.ok) return null;
                        return (
                          <button
                            type="button"
                            onClick={() => onOpenInLogicLab(conv.graph, circuitName)}
                            className="cursor-pointer rounded border border-sky-500/40 bg-sky-950/30 px-2 py-0.5 text-[10px] font-semibold text-sky-300 hover:bg-sky-900/40"
                          >
                            Truth Table in Logic Lab →
                          </button>
                        );
                      })()}
                    </div>
                    {summary.derivedExpressions.length === 0 ? (
                      <p className="mt-1.5 text-[11px] text-slate-500">
                        Connect valid inputs through logic gates to an LED, Output Indicator, or Probe to view derived Boolean equations.
                      </p>
                    ) : (
                      <div className="mt-1.5 space-y-1.5">
                        {summary.derivedExpressions.map((expr) => (
                          <div key={expr.componentId} className="font-mono text-[11px]">
                            <div className="text-sky-300">{expr.symbolicExpression}</div>
                            {expr.simplifiedExpression && (
                              <div className="text-[10px] text-emerald-300">
                                Simplified ({expr.simplificationMethod}): {expr.simplifiedExpression}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: Connection Validation */}
              {bottomTab === 'validation' && (
                <div className="space-y-2">
                  {evaluation.validation.issues.length === 0 ? (
                    <p className="text-slate-500">Add components to begin connection validation.</p>
                  ) : (
                    evaluation.validation.issues.map((issue) => (
                      <div
                        key={issue.id}
                        className={`flex flex-wrap items-start justify-between gap-2 rounded-lg border p-2.5 ${
                          issue.severity === 'error'
                            ? 'border-rose-500/40 bg-rose-950/20'
                            : issue.severity === 'warning'
                              ? 'border-amber-500/40 bg-amber-950/20'
                              : 'border-emerald-500/40 bg-emerald-950/20'
                        }`}
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-semibold ${
                                issue.severity === 'error'
                                  ? 'text-rose-300'
                                  : issue.severity === 'warning'
                                    ? 'text-amber-300'
                                    : 'text-emerald-300'
                              }`}
                            >
                              {issue.whatIsWrong}
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">
                              [{issue.affectedItem}]
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300">{issue.whyItMatters}</p>
                          <p className="text-[11px] text-sky-300">Fix: {issue.howToFix}</p>
                        </div>

                        {issue.wireId && (
                          <button
                            type="button"
                            onClick={() => handleRemoveInvalidWire(issue.wireId!)}
                            className="cursor-pointer rounded border border-rose-500/50 bg-rose-950/40 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-900/50"
                          >
                            Remove Invalid Wire
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 3: Component List & Netlist */}
              {bottomTab === 'components' && (
                <div className="grid gap-4 lg:grid-cols-2">
                  <div>
                    <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Placed Components ({graph.nodes.length})
                    </div>
                    {graph.nodes.length === 0 ? (
                      <p className="text-slate-500">No components placed yet.</p>
                    ) : (
                      <table className="w-full border-collapse text-left font-mono text-[11px]">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-500">
                            <th className="py-1 pr-2">Name</th>
                            <th className="py-1 pr-2">Type</th>
                            <th className="py-1 pr-2">Rot</th>
                            <th className="py-1">ID</th>
                          </tr>
                        </thead>
                        <tbody>
                          {graph.nodes.map((n) => (
                            <tr
                              key={n.id}
                              onClick={() => setSelectedNodeId(n.id)}
                              className={`cursor-pointer border-b border-slate-800/60 hover:bg-slate-800/40 ${
                                n.id === selectedNodeId ? 'bg-sky-500/10 text-sky-200' : ''
                              }`}
                            >
                              <td className="py-1 pr-2 font-semibold">{n.name}</td>
                              <td className="py-1 pr-2 text-slate-400">
                                {getComponentDefinition(n.componentType).name}
                              </td>
                              <td className="py-1 pr-2 text-slate-400">{n.rotation}°</td>
                              <td className="truncate py-1 text-slate-500">{n.id}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>

                  <div>
                    <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Connections ({summary.connectionList.length})
                    </div>
                    {summary.connectionList.length === 0 ? (
                      <p className="text-slate-500">No wires connected yet.</p>
                    ) : (
                      <table className="w-full border-collapse text-left font-mono text-[11px]">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-500">
                            <th className="py-1 pr-2">From</th>
                            <th className="py-1 pr-2">To</th>
                            <th className="py-1">State</th>
                          </tr>
                        </thead>
                        <tbody>
                          {summary.connectionList.map((c) => (
                            <tr
                              key={c.wireId}
                              onClick={() => setSelectedEdgeId(c.wireId)}
                              className="cursor-pointer border-b border-slate-800/60 hover:bg-slate-800/40"
                            >
                              <td className="py-1 pr-2 text-slate-200">{c.fromLabel}</td>
                              <td className="py-1 pr-2 text-slate-200">{c.toLabel}</td>
                              <td
                                className={`py-1 font-bold ${
                                  c.hasError
                                    ? 'text-rose-400'
                                    : c.signalState === 1
                                      ? 'text-sky-300'
                                      : c.signalState === 0
                                        ? 'text-slate-400'
                                        : 'text-amber-300'
                                }`}
                              >
                                {c.hasError ? 'ERR' : signalLabel(c.signalState)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: Output Status */}
              {bottomTab === 'outputs' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Input Sources ({evaluation.inputSignals.length})
                    </div>
                    {evaluation.inputSignals.length === 0 ? (
                      <p className="text-slate-500">No Input Switches or Logic 0/1 constants placed.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {evaluation.inputSignals.map((sig) => {
                          const node = graph.nodes.find((n) => n.id === sig.componentId);
                          const isSwitch = node?.componentType === 'INPUT_SWITCH';
                          return (
                            <div
                              key={sig.componentId}
                              className="flex items-center justify-between rounded-md border border-slate-800 bg-[#0B0E14] px-3 py-1.5"
                            >
                              <span className="font-mono font-semibold text-slate-200">
                                {sig.name}
                              </span>
                              <div className="flex items-center gap-2">
                                <span
                                  className={`font-mono font-bold ${
                                    sig.value === 1 ? 'text-sky-300' : 'text-slate-400'
                                  }`}
                                >
                                  {sig.value === 1 ? '1 (HIGH)' : '0 (LOW)'}
                                </span>
                                {isSwitch && (
                                  <button
                                    type="button"
                                    onClick={() => handleToggleSwitch(sig.componentId)}
                                    className="cursor-pointer rounded border border-slate-700 bg-[#131720] px-2 py-0.5 text-[10px] font-semibold text-sky-300 hover:border-sky-500"
                                  >
                                    Toggle
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Output Indicators, LEDs &amp; Probes ({evaluation.outputSignals.length})
                    </div>
                    {evaluation.outputSignals.length === 0 ? (
                      <p className="text-slate-500">No LED, Output Indicator, or Digital Probe placed.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {evaluation.outputSignals.map((out) => (
                          <div
                            key={out.componentId}
                            className="flex items-center justify-between rounded-md border border-slate-800 bg-[#0B0E14] px-3 py-1.5"
                          >
                            <div>
                              <span className="font-mono font-semibold text-slate-100">
                                {out.name}
                              </span>
                              <span className="ml-2 text-[10px] text-slate-500">
                                ({getComponentDefinition(out.componentType).shortLabel})
                              </span>
                            </div>
                            <span
                              className={`font-mono font-bold ${
                                out.value === 1
                                  ? 'text-emerald-300'
                                  : out.value === 0
                                    ? 'text-slate-400'
                                    : 'text-rose-300'
                              }`}
                            >
                              {signalLabel(out.value)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 5: Activity Log */}
              {bottomTab === 'activity' && (
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Recent Studio Activity
                    </span>
                    {activityLog.length > 0 && (
                      <button
                        type="button"
                        onClick={onClearActivity}
                        className="cursor-pointer text-[11px] text-slate-400 hover:text-slate-200"
                      >
                        Clear Log
                      </button>
                    )}
                  </div>
                  {activityLog.length === 0 ? (
                    <p className="text-slate-500">No activity recorded yet.</p>
                  ) : (
                    <div className="space-y-1">
                      {activityLog.map((entry) => (
                        <div
                          key={entry.id}
                          className="flex items-center justify-between gap-2 rounded border border-slate-800/80 bg-[#0B0E14] px-2.5 py-1.5"
                        >
                          <div className="min-w-0 truncate">
                            <span className="font-semibold text-sky-300">{entry.action}:</span>{' '}
                            <span className="text-slate-300">{entry.detail}</span>
                          </div>
                          <span className="shrink-0 font-mono text-[10px] text-slate-500">
                            {new Date(entry.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Properties Inspector */}
        <aside
          className={`${
            mobileTab === 'properties' ? 'flex' : 'hidden'
          } w-full shrink-0 flex-col border-l border-slate-800 bg-[#131720] p-3 text-xs lg:flex lg:w-64 xl:w-72`}
        >
          <div className="border-b border-slate-800 pb-2">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Properties Inspector
            </h2>
          </div>

          <div className="mt-3 flex-1 space-y-3 overflow-y-auto">
            {selectedNode && selectedNodeDef ? (
              <>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-400">
                    Component Name
                  </label>
                  <input
                    type="text"
                    value={selectedNode.name}
                    maxLength={28}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      onChangeGraph(
                        {
                          ...graph,
                          nodes: graph.nodes.map((n) =>
                            n.id === selectedNode.id ? { ...n, name: nextName } : n,
                          ),
                        },
                        false,
                      );
                    }}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-800 bg-[#0B0E14] p-2.5">
                  <div>
                    <div className="text-[10px] text-slate-500">Type</div>
                    <div className="font-semibold text-slate-200">{selectedNodeDef.name}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">Unique ID</div>
                    <div className="truncate font-mono text-[10px] text-slate-400">
                      {selectedNode.id}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">Input Pins</div>
                    <div className="font-mono font-bold text-slate-200">
                      {selectedNodeDef.pins.filter((p) => p.direction === 'input').length}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">Output Pins</div>
                    <div className="font-mono font-bold text-slate-200">
                      {selectedNodeDef.pins.filter((p) => p.direction === 'output').length}
                    </div>
                  </div>
                </div>

                {/* Pin Values */}
                <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-2.5">
                  <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Current Pin Values
                  </div>
                  <div className="space-y-1 font-mono text-[11px]">
                    {selectedNodeDef.pins.map((p) => {
                      const val = evaluation.pinValues[selectedNode.id]?.[p.id] ?? null;
                      return (
                        <div key={p.id} className="flex items-center justify-between">
                          <span className="text-slate-400">
                            {p.label} ({p.direction})
                          </span>
                          <span
                            className={`font-bold ${
                              val === 1
                                ? 'text-sky-300'
                                : val === 0
                                  ? 'text-slate-300'
                                  : 'text-amber-300'
                            }`}
                          >
                            {signalLabel(val)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Editable Component-Specific Properties */}
                {selectedNode.componentType === 'INPUT_SWITCH' && (
                  <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-2.5">
                    <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Switch Output State
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {([0, 1] as LogicBit[]).map((bit) => (
                        <button
                          key={bit}
                          type="button"
                          onClick={() => {
                            onChangeGraph(
                              {
                                ...graph,
                                nodes: graph.nodes.map((n) =>
                                  n.id === selectedNode.id
                                    ? { ...n, properties: { ...n.properties, switchValue: bit } }
                                    : n,
                                ),
                              },
                              true,
                            );
                          }}
                          className={`cursor-pointer rounded border py-1 font-mono text-xs font-bold ${
                            (selectedNode.properties.switchValue ?? 0) === bit
                              ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                              : 'border-slate-700 bg-[#131720] text-slate-400'
                          }`}
                        >
                          {bit === 1 ? '1 (HIGH)' : '0 (LOW)'}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {selectedNode.componentType === 'LED' && (
                  <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-2.5">
                    <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      LED Color
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['emerald', 'cyan', 'amber'] as const).map((col) => (
                        <button
                          key={col}
                          type="button"
                          onClick={() => {
                            onChangeGraph(
                              {
                                ...graph,
                                nodes: graph.nodes.map((n) =>
                                  n.id === selectedNode.id
                                    ? { ...n, properties: { ...n.properties, ledColor: col } }
                                    : n,
                                ),
                              },
                              true,
                            );
                          }}
                          className={`cursor-pointer rounded border py-1 text-[11px] font-semibold capitalize ${
                            (selectedNode.properties.ledColor ?? 'emerald') === col
                              ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                              : 'border-slate-700 bg-[#131720] text-slate-400'
                          }`}
                        >
                          {col}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Position & Rotation */}
                <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-2.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Position</span>
                    <span className="font-mono text-slate-200">
                      ({Math.round(selectedNode.position.x)}, {Math.round(selectedNode.position.y)})
                    </span>
                  </div>
                  {selectedNodeDef.rotatable && (
                    <div className="mt-2">
                      <div className="mb-1 text-[10px] uppercase tracking-wider text-slate-500">
                        Rotation
                      </div>
                      <div className="grid grid-cols-4 gap-1">
                        {([0, 90, 180, 270] as RotationDegrees[]).map((deg) => (
                          <button
                            key={deg}
                            type="button"
                            onClick={() => handleRotateSelected(deg)}
                            className={`cursor-pointer rounded border py-1 font-mono text-[11px] ${
                              selectedNode.rotation === deg
                                ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                                : 'border-slate-700 bg-[#131720] text-slate-400'
                            }`}
                          >
                            {deg}°
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Note */}
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-400">
                    Design Note
                  </label>
                  <input
                    type="text"
                    value={selectedNode.properties.note ?? ''}
                    maxLength={100}
                    placeholder="Optional net or role note..."
                    onChange={(e) => {
                      const val = e.target.value;
                      onChangeGraph(
                        {
                          ...graph,
                          nodes: graph.nodes.map((n) =>
                            n.id === selectedNode.id
                              ? { ...n, properties: { ...n.properties, note: val } }
                              : n,
                          ),
                        },
                        false,
                      );
                    }}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
                  />
                </div>

                {/* Validation Status for this node */}
                <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-2.5">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Validation Status
                  </div>
                  {selectedNodeIssues.length === 0 ? (
                    <div className="flex items-center gap-1.5 text-[11px] text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>No errors on this component</span>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {selectedNodeIssues.map((iss) => (
                        <div
                          key={iss.id}
                          className={`text-[11px] ${
                            iss.severity === 'error' ? 'text-rose-300' : 'text-amber-300'
                          }`}
                        >
                          • {iss.whatIsWrong}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleDuplicateSelected}
                    className="flex-1 cursor-pointer rounded border border-slate-700 bg-[#0B0E14] py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500"
                  >
                    Duplicate
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteSelected}
                    className="flex-1 cursor-pointer rounded border border-rose-500/40 bg-rose-950/30 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-950/50"
                  >
                    Delete
                  </button>
                </div>
              </>
            ) : selectedEdge ? (
              <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
                <div className="font-semibold text-slate-100">Selected Wire</div>
                <div className="font-mono text-[11px] text-slate-400">ID: {selectedEdge.id}</div>
                <div className="font-mono text-[11px] text-slate-300">
                  From: {selectedEdge.sourceComponentId}.{selectedEdge.sourcePinId}
                </div>
                <div className="font-mono text-[11px] text-slate-300">
                  To: {selectedEdge.targetComponentId}.{selectedEdge.targetPinId}
                </div>
                <div className="font-mono text-[11px]">
                  Signal:{' '}
                  <span className="font-bold text-sky-300">
                    {signalLabel(evaluation.wireValues[selectedEdge.id] ?? null)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleDeleteSelected}
                  className="w-full cursor-pointer rounded border border-rose-500/40 bg-rose-950/30 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-950/50"
                >
                  Delete Wire
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3 text-slate-400">
                  Select any component or wire on the canvas to inspect pin values, rename, rotate, or adjust settings.
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
                  <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Quick Tips
                  </div>
                  <ul className="space-y-1 text-[11px] text-slate-400">
                    <li>• Drag from an output pin (right) to an input pin (left).</li>
                    <li>• Click Input Switch buttons directly to toggle 0/1.</li>
                    <li>• One output pin can branch to multiple gate inputs.</li>
                    <li>• Export or import circuits using documented JSON.</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Clear Canvas Confirmation Modal */}
      <Modal
        isOpen={clearModalOpen}
        title="Clear Circuit Canvas?"
        subtitle="All components and wires on the current canvas will be removed (you can Undo if needed)."
        onClose={() => setClearModalOpen(false)}
      >
        <div className="flex justify-end gap-2 text-xs">
          <button
            type="button"
            onClick={() => setClearModalOpen(false)}
            className="cursor-pointer rounded-lg border border-slate-700 px-3.5 py-2 text-slate-300 hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeGraph({ nodes: [], wires: [] }, true);
              setSelectedNodeId(null);
              setSelectedEdgeId(null);
              onLogActivity('Clear Canvas', 'Cleared all components and wires');
              setClearModalOpen(false);
            }}
            className="cursor-pointer rounded-lg bg-rose-600 px-4 py-2 font-semibold text-white hover:bg-rose-500"
          >
            Clear Canvas
          </button>
        </div>
      </Modal>

      {/* Save Circuit Modal */}
      <Modal
        isOpen={saveModalOpen}
        title={saveAsNew ? 'Save As New Circuit' : 'Save Circuit Project'}
        subtitle={
          fbUser
            ? 'Saves to your authenticated VLSI Studio PostgreSQL workspace.'
            : 'Saves locally in your browser. Sign in with Google to sync to PostgreSQL.'
        }
        onClose={() => setSaveModalOpen(false)}
      >
        <form onSubmit={(e) => void handleConfirmSave(e)} className="space-y-4 text-xs">
          <div>
            <label className="mb-1 block font-medium text-slate-300">Circuit Name</label>
            <input
              type="text"
              required
              autoFocus
              value={modalName}
              onChange={(e) => setModalName(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-300">Description</label>
            <input
              type="text"
              value={modalDesc}
              onChange={(e) => setModalDesc(e.target.value)}
              placeholder="e.g. Verified 2:1 mux prototype"
              className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 text-slate-100 focus:border-sky-500 focus:outline-none"
            />
          </div>
          {!fbUser && (
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B0E14] px-3 py-2">
              <span className="text-slate-400">Want cloud persistence in PostgreSQL?</span>
              <button
                type="button"
                onClick={onSignIn}
                className="cursor-pointer font-semibold text-sky-400 hover:text-sky-300"
              >
                Sign in with Google
              </button>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSaveModalOpen(false)}
              className="cursor-pointer rounded-lg border border-slate-700 px-3.5 py-2 text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingProject}
              className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              {savingProject ? 'Saving...' : 'Save Circuit'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Saved Projects & JSON Export/Import Modal */}
      <Modal
        isOpen={projectsModalOpen}
        title="Saved Circuits &amp; JSON Import / Export"
        subtitle="Reopen, rename, duplicate, delete saved circuits, or exchange documented JSON schematics."
        onClose={() => {
          setProjectsModalOpen(false);
          setProjectToDelete(null);
          setRenamingProjectId(null);
        }}
      >
        <div className="space-y-4 text-xs">
          {/* JSON Import/Export Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#0B0E14] p-2.5">
            <span className="text-slate-400">Documented JSON (`vlsi-studio-circuit-studio/v1`)</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#131720] px-2.5 py-1 font-medium text-slate-200 hover:border-sky-500"
              >
                <Download className="h-3.5 w-3.5 text-sky-400" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#131720] px-2.5 py-1 font-medium text-slate-200 hover:border-sky-500"
              >
                <Upload className="h-3.5 w-3.5 text-emerald-400" />
                Import JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
          </div>

          {importError && (
            <div className="rounded border border-rose-500/40 bg-rose-950/30 px-3 py-2 text-rose-200">
              {importError}
            </div>
          )}

          {/* Delete Confirmation Inline Box */}
          {projectToDelete && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500/50 bg-rose-950/30 p-3">
              <span className="text-rose-200">
                Permanently delete <strong>{projectToDelete.name}</strong>?
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setProjectToDelete(null)}
                  className="cursor-pointer rounded border border-slate-700 px-2.5 py-1 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void onDeleteSavedProject(projectToDelete);
                    setProjectToDelete(null);
                  }}
                  className="cursor-pointer rounded bg-rose-600 px-3 py-1 font-semibold text-white hover:bg-rose-500"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          )}

          {/* Saved List */}
          <div className="max-h-72 space-y-2 overflow-y-auto">
            {savedProjects.length === 0 ? (
              <p className="py-6 text-center text-slate-500">
                No saved studio circuits yet. Click Save in the toolbar to store your current schematic.
              </p>
            ) : (
              savedProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#0B0E14] p-2.5"
                >
                  <div className="min-w-0 flex-1">
                    {renamingProjectId === proj.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          className="w-44 rounded border border-sky-500 bg-[#131720] px-2 py-1 text-xs text-slate-100 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (renameDraft.trim()) {
                              void onRenameSavedProject(proj, renameDraft.trim());
                            }
                            setRenamingProjectId(null);
                          }}
                          className="cursor-pointer rounded bg-sky-600 px-2 py-1 text-[11px] font-semibold text-white"
                        >
                          Apply
                        </button>
                        <button
                          type="button"
                          onClick={() => setRenamingProjectId(null)}
                          className="cursor-pointer rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-400"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2">
                          <span className="truncate font-semibold text-slate-100">{proj.name}</span>
                          <span className="rounded border border-slate-700 px-1.5 py-0.5 text-[10px] text-slate-400">
                            {proj.source === 'postgresql' ? 'PostgreSQL' : 'Browser Local'}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {proj.graph.nodes.length} parts · {proj.graph.wires.length} wires · Updated{' '}
                          {new Date(proj.updatedAt).toLocaleDateString()}
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onOpenSavedProject(proj);
                        setProjectsModalOpen(false);
                      }}
                      className="cursor-pointer rounded bg-blue-600 px-2.5 py-1 font-semibold text-white hover:bg-blue-500"
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRenamingProjectId(proj.id);
                        setRenameDraft(proj.name);
                      }}
                      className="cursor-pointer rounded border border-slate-700 p-1.5 text-slate-300 hover:border-slate-500"
                      title="Rename"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDuplicateSavedProject(proj)}
                      className="cursor-pointer rounded border border-slate-700 p-1.5 text-slate-300 hover:border-slate-500"
                      title="Duplicate"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setProjectToDelete(proj)}
                      className="cursor-pointer rounded border border-slate-700 p-1.5 text-rose-300 hover:border-rose-500"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export const CircuitStudioWorkspace: React.FC<CircuitStudioWorkspaceProps> = (props) => (
  <ReactFlowProvider>
    <InnerStudioWorkspace {...props} />
  </ReactFlowProvider>
);
