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
  CheckCircle2,
  Copy,
  FolderOpen,
  HelpCircle,
  Lightbulb,
  Maximize2,
  Plus,
  Redo2,
  Save,
  ShieldCheck,
  ToggleLeft,
  Trash2,
  Trophy,
  Undo2,
  Workflow,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ALL_GATE_TYPES,
  GATE_LIBRARY,
  evaluateCircuit,
  generateBooleanExpressions,
  generateTruthTable,
  getNodePins,
  type ChallengeSpec,
  type ChallengeVerificationResult,
  type CircuitGraph,
  type CircuitNode,
  type CircuitWire,
  type GateType,
  type LogicBit,
  type SavedCircuitRecord,
} from '../../engine/digitalLogic/index.ts';
import { PREBUILT_EXPERIMENTS } from '../../data/digitalLogic/experiments.ts';
import { DIGITAL_LOGIC_CHALLENGES, verifyChallenge } from '../../data/digitalLogic/challenges.ts';
import { CIRCUIT_NODE_TYPES, type DigitalFlowNode } from './CircuitNodes.tsx';
import { GateSymbolSvg } from './GateSymbolSvg.tsx';
import { Modal } from '../ui/Modal.tsx';
import { EmptyState } from '../ui/EmptyState.tsx';

interface BuildModeWorkspaceProps {
  graph: CircuitGraph;
  onChangeGraph: (next: CircuitGraph, recordHistory?: boolean) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  activeExperimentId: string | null;
  activeChallengeId: string | null;
  onLoadExperiment: (experimentId: string) => void;
  onLoadChallenge: (challengeId: string) => void;
  onExitChallenge: () => void;
  completedChallengeIds: string[];
  onChallengePassed: (challenge: ChallengeSpec, graph: CircuitGraph, result: ChallengeVerificationResult) => void;
  savedCircuits: SavedCircuitRecord[];
  onSaveCircuit: (title: string, description: string, formulaSummary: string) => Promise<void>;
  onLoadSavedCircuit: (record: SavedCircuitRecord) => void;
  onDeleteSavedCircuit: (record: SavedCircuitRecord) => Promise<void>;
  savingCircuit: boolean;
  saveStatusMessage: string | null;
  fbUser: User | null;
  onSignIn: () => void;
  onOpenInCircuitStudio?: (graph: CircuitGraph, title: string) => void;
}

type BottomDockTab = 'truth-table' | 'validation' | 'challenge';
type MobileWorkspaceTab = 'palette' | 'canvas' | 'properties' | 'results';

function createUniqueId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const InnerCanvasWorkspace: React.FC<BuildModeWorkspaceProps> = ({
  graph,
  onChangeGraph,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  activeExperimentId,
  activeChallengeId,
  onLoadExperiment,
  onLoadChallenge,
  onExitChallenge,
  completedChallengeIds,
  onChallengePassed,
  savedCircuits,
  onSaveCircuit,
  onLoadSavedCircuit,
  onDeleteSavedCircuit,
  savingCircuit,
  saveStatusMessage,
  fbUser,
  onSignIn,
  onOpenInCircuitStudio,
}) => {
  const reactFlow = useReactFlow();
  const canvasWrapperRef = useRef<HTMLDivElement | null>(null);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [includeIntermediates, setIncludeIntermediates] = useState(false);

  const [bottomTab, setBottomTab] = useState<BottomDockTab>(() =>
    activeChallengeId ? 'challenge' : 'truth-table',
  );
  const [mobileTab, setMobileTab] = useState<MobileWorkspaceTab>('canvas');

  // Challenge state
  const [revealedHintsCount, setRevealedHintsCount] = useState(0);
  const [challengeResult, setChallengeResult] = useState<ChallengeVerificationResult | null>(null);

  // Modals
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [loadModalOpen, setLoadModalOpen] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');
  const [saveDescription, setSaveDescription] = useState('');

  const activeChallenge = useMemo(
    () => DIGITAL_LOGIC_CHALLENGES.find((c) => c.id === activeChallengeId) ?? null,
    [activeChallengeId],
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

  // Reset challenge UI whenever challenge selection changes
  useEffect(() => {
    setRevealedHintsCount(0);
    setChallengeResult(null);
    if (activeChallengeId) {
      setBottomTab('challenge');
    }
  }, [activeChallengeId]);

  // Fit view whenever an experiment or challenge loads and canvas is visible
  useEffect(() => {
    if (!canvasReady) return;
    const t = window.setTimeout(() => {
      safeFitView(0);
    }, 60);
    return () => window.clearTimeout(t);
  }, [activeExperimentId, activeChallengeId, canvasReady, safeFitView]);

  // Real-time graph evaluation, validation, truth table & Boolean expressions
  const evaluation = useMemo(() => evaluateCircuit(graph), [graph]);
  const truthTable = useMemo(
    () => generateTruthTable(graph, includeIntermediates),
    [graph, includeIntermediates],
  );
  const booleanResult = useMemo(() => generateBooleanExpressions(graph), [graph]);

  const errorWireIds = useMemo(
    () =>
      new Set(
        evaluation.validation.issues
          .filter((i) => i.severity === 'error' && i.wireId)
          .map((i) => i.wireId!),
      ),
    [evaluation.validation.issues],
  );

  const errorNodeIds = useMemo(
    () =>
      new Set(
        evaluation.validation.issues
          .filter((i) => i.severity === 'error' && i.nodeId)
          .map((i) => i.nodeId!),
      ),
    [evaluation.validation.issues],
  );

  const handleToggleInput = useCallback(
    (nodeId: string) => {
      const nextNodes = graph.nodes.map((n) =>
        n.id === nodeId && n.kind === 'INPUT'
          ? { ...n, value: (n.value === 1 ? 0 : 1) as LogicBit }
          : n,
      );
      onChangeGraph({ ...graph, nodes: nextNodes }, false);
    },
    [graph, onChangeGraph],
  );

  // Convert pure CircuitGraph into React Flow nodes & edges
  const flowNodes: DigitalFlowNode[] = useMemo(() => {
    return graph.nodes.map((n) => {
      const nodeType =
        n.kind === 'INPUT'
          ? 'inputSwitch'
          : n.kind === 'OUTPUT'
            ? 'outputIndicator'
            : 'logicGate';

      const errorPins = evaluation.validation.issues
        .filter((iss) => iss.severity === 'error' && iss.nodeId === n.id && iss.pinId)
        .map((iss) => iss.pinId!);

      return {
        id: n.id,
        type: nodeType,
        position: n.position,
        selected: n.id === selectedNodeId,
        data: {
          kind: n.kind,
          label: n.label,
          gateType: n.gateType,
          value: n.value,
          evaluatedOutput: evaluation.nodeOutputValues[n.id] ?? null,
          pinValues: evaluation.pinValues[n.id] ?? {},
          hasNodeError: errorNodeIds.has(n.id),
          errorPins,
          onToggleInput: handleToggleInput,
        },
      };
    });
  }, [graph.nodes, evaluation, errorNodeIds, selectedNodeId, handleToggleInput]);

  const flowEdges: Edge[] = useMemo(() => {
    return graph.wires.map((w) => {
      const isErr = errorWireIds.has(w.id);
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
        source: w.sourceNodeId,
        sourceHandle: w.sourcePinId,
        target: w.targetNodeId,
        targetHandle: w.targetPinId,
        selected: isSel,
        animated: !isErr && val === 1,
        style: {
          stroke,
          strokeWidth: isSel ? 3.2 : isErr || val === 1 ? 2.4 : 1.9,
          strokeDasharray: isErr || val === null ? '6 4' : undefined,
        },
      };
    });
  }, [graph.wires, errorWireIds, evaluation.wireValues, selectedEdgeId]);

  const onNodesChange: OnNodesChange<DigitalFlowNode> = useCallback(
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
          nextNodes = nextNodes.filter((n) => n.id !== ch.id);
          nextWires = nextWires.filter(
            (w) => w.sourceNodeId !== ch.id && w.targetNodeId !== ch.id,
          );
          if (selectedNodeId === ch.id) setSelectedNodeId(null);
        } else if (ch.type === 'select' && ch.selected) {
          setSelectedNodeId(ch.id);
          setSelectedEdgeId(null);
        }
      }

      if (changed) {
        onChangeGraph({ nodes: nextNodes, wires: nextWires }, recordHist);
      }
    },
    [graph, onChangeGraph, selectedNodeId],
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
        } else if (ch.type === 'select' && ch.selected) {
          setSelectedEdgeId(ch.id);
          setSelectedNodeId(null);
        }
      }

      if (changed) {
        onChangeGraph({ ...graph, wires: nextWires }, recordHist);
      }
    },
    [graph, onChangeGraph, selectedEdgeId],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;

      // Prevent duplicate identical wire
      const duplicate = graph.wires.some(
        (w) =>
          w.sourceNodeId === connection.source &&
          w.sourcePinId === (connection.sourceHandle ?? 'out') &&
          w.targetNodeId === connection.target &&
          w.targetPinId === (connection.targetHandle ?? 'in'),
      );
      if (duplicate) return;

      const newWire: CircuitWire = {
        id: createUniqueId('wire'),
        sourceNodeId: connection.source,
        sourcePinId: connection.sourceHandle ?? 'out',
        targetNodeId: connection.target,
        targetPinId: connection.targetHandle ?? 'in',
      };

      onChangeGraph({ ...graph, wires: [...graph.wires, newWire] }, true);
      setSelectedEdgeId(newWire.id);
      setSelectedNodeId(null);
    },
    [graph, onChangeGraph],
  );

  const addNodeAtPosition = useCallback(
    (
      kind: 'INPUT' | 'OUTPUT' | 'GATE',
      gateType: GateType | undefined,
      position: { x: number; y: number },
    ) => {
      let label = '';
      if (kind === 'INPUT') {
        const count = graph.nodes.filter((n) => n.kind === 'INPUT').length;
        const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
        label = letters[count] ?? `IN_${count + 1}`;
      } else if (kind === 'OUTPUT') {
        const count = graph.nodes.filter((n) => n.kind === 'OUTPUT').length;
        const letters = ['Y', 'Y1', 'Y2', 'Y3', 'OUT4'];
        label = count === 0 ? 'Y' : letters[count] ?? `Y${count}`;
      } else {
        const count = graph.nodes.filter((n) => n.kind === 'GATE' && n.gateType === gateType).length;
        label = `${gateType}_${count + 1}`;
      }

      const newNode: CircuitNode = {
        id: createUniqueId(kind.toLowerCase()),
        kind,
        gateType,
        label,
        value: kind === 'INPUT' ? 0 : undefined,
        position,
      };

      onChangeGraph({ ...graph, nodes: [...graph.nodes, newNode] }, true);
      setSelectedNodeId(newNode.id);
      setSelectedEdgeId(null);
    },
    [graph, onChangeGraph],
  );

  const handleQuickAdd = (kind: 'INPUT' | 'OUTPUT' | 'GATE', gateType?: GateType) => {
    const offset = (graph.nodes.length % 5) * 28;
    const baseX = kind === 'INPUT' ? 80 : kind === 'OUTPUT' ? 560 : 310;
    addNodeAtPosition(kind, gateType, { x: baseX + offset, y: 90 + offset });
    setMobileTab('canvas');
  };

  const handleDragStart = (
    event: React.DragEvent<HTMLButtonElement>,
    kind: 'INPUT' | 'OUTPUT' | 'GATE',
    gateType?: GateType,
  ) => {
    event.dataTransfer.setData(
      'application/vlsi-studio-node',
      JSON.stringify({ kind, gateType }),
    );
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const raw = event.dataTransfer.getData('application/vlsi-studio-node');
      if (!raw) return;
      try {
        const payload = JSON.parse(raw) as {
          kind: 'INPUT' | 'OUTPUT' | 'GATE';
          gateType?: GateType;
        };
        const pos = reactFlow.screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });
        addNodeAtPosition(payload.kind, payload.gateType, pos);
      } catch {
        // Ignore invalid drop payloads
      }
    },
    [reactFlow, addNodeAtPosition],
  );

  const handleDeleteSelected = () => {
    if (selectedNodeId) {
      onChangeGraph(
        {
          nodes: graph.nodes.filter((n) => n.id !== selectedNodeId),
          wires: graph.wires.filter(
            (w) => w.sourceNodeId !== selectedNodeId && w.targetNodeId !== selectedNodeId,
          ),
        },
        true,
      );
      setSelectedNodeId(null);
      return;
    }
    if (selectedEdgeId) {
      onChangeGraph(
        {
          ...graph,
          wires: graph.wires.filter((w) => w.id !== selectedEdgeId),
        },
        true,
      );
      setSelectedEdgeId(null);
    }
  };

  const handleDuplicateSelected = () => {
    if (!selectedNodeId) return;
    const orig = graph.nodes.find((n) => n.id === selectedNodeId);
    if (!orig) return;
    const clone: CircuitNode = {
      ...orig,
      id: createUniqueId(orig.kind.toLowerCase()),
      label: `${orig.label}_copy`,
      position: { x: orig.position.x + 36, y: orig.position.y + 36 },
    };
    onChangeGraph({ ...graph, nodes: [...graph.nodes, clone] }, true);
    setSelectedNodeId(clone.id);
  };

  const handleClearCanvas = () => {
    onChangeGraph({ nodes: [], wires: [] }, true);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  };

  const handleRemoveWireById = (wireId: string) => {
    onChangeGraph(
      { ...graph, wires: graph.wires.filter((w) => w.id !== wireId) },
      true,
    );
    if (selectedEdgeId === wireId) setSelectedEdgeId(null);
  };

  const handleCheckChallenge = () => {
    if (!activeChallenge) return;
    const res = verifyChallenge(activeChallenge, graph);
    setChallengeResult(res);
    setBottomTab('challenge');
    setMobileTab('results');
    if (res.passed) {
      onChallengePassed(activeChallenge, graph, res);
    }
  };

  const handleOpenSaveModal = () => {
    const activeExp = PREBUILT_EXPERIMENTS.find((e) => e.id === activeExperimentId);
    setSaveTitle(activeExp ? `${activeExp.title} (Custom)` : 'My Digital Circuit');
    setSaveDescription(
      booleanResult.ok && booleanResult.expressions[0]
        ? booleanResult.expressions[0].symbolicExpression
        : 'Custom combinational logic circuit',
    );
    setSaveModalOpen(true);
  };

  const handleConfirmSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const formulaSummary = booleanResult.ok
      ? booleanResult.expressions.map((ex) => ex.symbolicExpression).join(' ; ')
      : '';
    await onSaveCircuit(saveTitle.trim() || 'Untitled Circuit', saveDescription.trim(), formulaSummary);
    setSaveModalOpen(false);
  };

  const selectedNode = graph.nodes.find((n) => n.id === selectedNodeId) ?? null;
  const selectedWire = graph.wires.find((w) => w.id === selectedEdgeId) ?? null;

  const errorCount = evaluation.validation.issues.filter((i) => i.severity === 'error').length;
  const warningCount = evaluation.validation.issues.filter((i) => i.severity === 'warning').length;

  const renderPalettePanel = () => (
    <div className="flex h-full min-h-[300px] min-w-0 flex-col overflow-hidden rounded-xl border border-slate-800/80 bg-[#131720]">
      <div className="border-b border-slate-800/80 px-3 py-2">
        <p className="font-display text-xs font-semibold text-slate-100">Gate Library</p>
        <p className="text-[11px] text-slate-400">Drag or click to add</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-2.5 text-xs">
        <div>
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            I/O Terminals
          </p>
          <div className="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
            <button
              type="button"
              draggable
              onDragStart={(e) => handleDragStart(e, 'INPUT')}
              onClick={() => handleQuickAdd('INPUT')}
              className="flex cursor-grab items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#0B0E14] px-2.5 py-2 text-left text-slate-200 transition-colors hover:border-sky-500/50 active:cursor-grabbing"
            >
              <span className="flex items-center gap-2 font-medium">
                <ToggleLeft className="h-3.5 w-3.5 text-sky-400" />
                Input Switch
              </span>
              <Plus className="h-3 w-3 text-slate-500" />
            </button>

            <button
              type="button"
              draggable
              onDragStart={(e) => handleDragStart(e, 'OUTPUT')}
              onClick={() => handleQuickAdd('OUTPUT')}
              className="flex cursor-grab items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#0B0E14] px-2.5 py-2 text-left text-slate-200 transition-colors hover:border-emerald-500/50 active:cursor-grabbing"
            >
              <span className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Output Lamp
              </span>
              <Plus className="h-3 w-3 text-slate-500" />
            </button>
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
            Logic Gates (8)
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {ALL_GATE_TYPES.map((gate) => {
              const disallowedInChallenge =
                activeChallenge?.allowedGates &&
                !activeChallenge.allowedGates.includes(gate);
              return (
                <button
                  key={gate}
                  type="button"
                  draggable
                  onDragStart={(e) => handleDragStart(e, 'GATE', gate)}
                  onClick={() => handleQuickAdd('GATE', gate)}
                  title={
                    disallowedInChallenge
                      ? `Challenge requires ${activeChallenge?.allowedGates?.join(', ')} only`
                      : `Add ${GATE_LIBRARY[gate].name}`
                  }
                  className={`flex cursor-grab flex-col items-center gap-1 rounded-lg border px-2 py-2 transition-colors active:cursor-grabbing ${
                    disallowedInChallenge
                      ? 'border-slate-800/50 bg-[#0B0E14]/50 opacity-55 hover:border-amber-500/40'
                      : 'border-slate-800 bg-[#0B0E14] hover:border-sky-500/50'
                  }`}
                >
                  <GateSymbolSvg gateType={gate} className="h-6 w-11" />
                  <span className="font-mono text-[11px] font-semibold text-slate-200">
                    {GATE_LIBRARY[gate].shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  const renderPropertiesPanel = () => (
    <div className="flex h-full min-h-[300px] min-w-0 flex-col overflow-hidden rounded-xl border border-slate-800/80 bg-[#131720]">
      <div className="border-b border-slate-800/80 px-3 py-2">
        <p className="font-display text-xs font-semibold text-slate-100">
          Properties &amp; Expressions
        </p>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-3 text-xs">
        {/* Selected Node or Wire Inspector */}
        {selectedNode ? (
          <div className="space-y-2.5 rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-sky-400">
                Selected {selectedNode.kind === 'GATE' ? `${selectedNode.gateType} Gate` : selectedNode.kind}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleDuplicateSelected}
                  title="Duplicate component"
                  className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleDeleteSelected}
                  title="Delete component"
                  className="cursor-pointer rounded p-1 text-rose-400 hover:bg-rose-950/50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] text-slate-400">Label</label>
              <input
                type="text"
                value={selectedNode.label}
                onChange={(e) => {
                  const val = e.target.value.slice(0, 24);
                  onChangeGraph(
                    {
                      ...graph,
                      nodes: graph.nodes.map((n) =>
                        n.id === selectedNode.id ? { ...n, label: val } : n,
                      ),
                    },
                    false,
                  );
                }}
                className="w-full rounded border border-slate-700 bg-[#131720] px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {selectedNode.kind === 'INPUT' && (
              <button
                type="button"
                onClick={() => handleToggleInput(selectedNode.id)}
                className="w-full cursor-pointer rounded border border-sky-500/40 bg-sky-950/30 py-1.5 font-mono text-xs font-semibold text-sky-300 hover:bg-sky-950/50"
              >
                Toggle Input: {selectedNode.value === 1 ? '1 (HIGH)' : '0 (LOW)'}
              </button>
            )}

            {selectedNode.kind === 'GATE' && (
              <div>
                <label className="mb-1 block text-[11px] text-slate-400">Gate Type</label>
                <select
                  value={selectedNode.gateType}
                  onChange={(e) => {
                    const nextGate = e.target.value as GateType;
                    onChangeGraph(
                      {
                        ...graph,
                        nodes: graph.nodes.map((n) =>
                          n.id === selectedNode.id ? { ...n, gateType: nextGate } : n,
                        ),
                      },
                      true,
                    );
                  }}
                  className="w-full rounded border border-slate-700 bg-[#131720] px-2 py-1.5 font-mono text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
                >
                  {ALL_GATE_TYPES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-1 pt-1">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Pin States
              </p>
              {getNodePins(selectedNode).map((pin) => {
                const val = evaluation.pinValues[selectedNode.id]?.[pin.id] ?? null;
                return (
                  <div
                    key={pin.id}
                    className="flex items-center justify-between font-mono text-[11px] text-slate-300"
                  >
                    <span>
                      {pin.label} ({pin.direction})
                    </span>
                    <span
                      className={
                        val === 1
                          ? 'font-bold text-emerald-300'
                          : val === 0
                            ? 'text-slate-400'
                            : 'text-amber-300'
                      }
                    >
                      {val === 1 ? '1' : val === 0 ? '0' : '?'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : selectedWire ? (
          <div className="space-y-2 rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-400">
              Selected Wire
            </p>
            <p className="font-mono text-[11px] text-slate-300">
              {graph.nodes.find((n) => n.id === selectedWire.sourceNodeId)?.label ?? selectedWire.sourceNodeId}
              .{selectedWire.sourcePinId} →{' '}
              {graph.nodes.find((n) => n.id === selectedWire.targetNodeId)?.label ?? selectedWire.targetNodeId}
              .{selectedWire.targetPinId}
            </p>
            <button
              type="button"
              onClick={handleDeleteSelected}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded border border-rose-500/40 bg-rose-950/30 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-950/50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Wire</span>
            </button>
          </div>
        ) : (
          <p className="rounded-lg border border-slate-800/80 bg-[#0B0E14] px-3 py-2 text-[11px] text-slate-400">
            Select any node or wire on the canvas to inspect or edit its properties.
          </p>
        )}

        {/* Quick Live Inputs & Outputs */}
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Live Circuit Signals
          </p>
          {evaluation.primaryInputs.length === 0 ? (
            <p className="text-[11px] text-slate-500">No Input Switches placed.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {evaluation.primaryInputs.map((inp) => (
                <button
                  key={inp.nodeId}
                  type="button"
                  onClick={() => handleToggleInput(inp.nodeId)}
                  className={`cursor-pointer rounded border px-2 py-1 font-mono text-[11px] font-semibold ${
                    inp.value === 1
                      ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                      : 'border-slate-700 bg-[#0B0E14] text-slate-300'
                  }`}
                >
                  {inp.label}: {inp.value}
                </button>
              ))}
            </div>
          )}

          {evaluation.primaryOutputs.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {evaluation.primaryOutputs.map((out) => (
                <div
                  key={out.nodeId}
                  className={`rounded border px-2 py-1 font-mono text-[11px] font-semibold ${
                    out.value === 1
                      ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300'
                      : out.value === 0
                        ? 'border-slate-700 bg-[#0B0E14] text-slate-300'
                        : 'border-amber-500/50 bg-amber-950/30 text-amber-300'
                  }`}
                >
                  {out.label} = {out.value === 1 ? '1' : out.value === 0 ? '0' : '?'}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Boolean Expression Generator */}
        <div className="space-y-2 border-t border-slate-800/80 pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Boolean Expressions
          </p>
          {!booleanResult.ok ? (
            <p className="rounded border border-slate-800 bg-[#0B0E14] p-2.5 text-[11px] text-slate-400">
              {booleanResult.error}
            </p>
          ) : (
            <div className="space-y-2.5">
              {booleanResult.expressions.map((exp) => (
                <div
                  key={exp.outputNodeId}
                  className="space-y-1.5 rounded-lg border border-slate-800 bg-[#0B0E14] p-2.5"
                >
                  <p className="font-mono text-xs font-bold text-sky-300">
                    {exp.symbolicExpression}
                  </p>
                  <p className="font-mono text-[11px] text-slate-300">{exp.wordExpression}</p>
                  {exp.simplifiedExpression && (
                    <div className="border-t border-slate-800/80 pt-1">
                      <span className="text-[10px] text-emerald-400">
                        Simplified ({exp.simplificationMethod}):{' '}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-emerald-300">
                        {exp.simplifiedExpression}
                      </span>
                    </div>
                  )}
                </div>
              ))}

              {booleanResult.intermediateSignals.length > 0 && (
                <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-2.5">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    Gate-by-Gate Intermediate Signals
                  </p>
                  <div className="space-y-0.5 font-mono text-[11px] text-slate-300">
                    {booleanResult.intermediateSignals.map((sig) => (
                      <div key={sig.nodeId} className="truncate" title={sig.wordExpression}>
                        {sig.wordExpression}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderBottomResultsPanel = () => (
    <div className="flex h-full min-h-[210px] min-w-0 flex-col overflow-hidden rounded-xl border border-slate-800/80 bg-[#131720]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-3 py-1.5">
        <div className="flex flex-wrap items-center gap-1" role="tablist">
          <button
            type="button"
            onClick={() => setBottomTab('truth-table')}
            className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
              bottomTab === 'truth-table'
                ? 'bg-blue-600/20 text-sky-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Truth Table {truthTable.ok ? `(${truthTable.rows.length})` : ''}
          </button>

          <button
            type="button"
            onClick={() => setBottomTab('validation')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
              bottomTab === 'validation'
                ? 'bg-blue-600/20 text-sky-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Connection Validation</span>
            {errorCount > 0 ? (
              <span className="rounded bg-rose-500/20 px-1.5 font-mono text-[10px] text-rose-300">
                {errorCount} err
              </span>
            ) : warningCount > 0 ? (
              <span className="rounded bg-amber-500/20 px-1.5 font-mono text-[10px] text-amber-300">
                {warningCount} warn
              </span>
            ) : (
              <span className="rounded bg-emerald-500/20 px-1.5 font-mono text-[10px] text-emerald-300">
                OK
              </span>
            )}
          </button>

          {activeChallenge && (
            <button
              type="button"
              onClick={() => setBottomTab('challenge')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                bottomTab === 'challenge'
                  ? 'bg-blue-600/20 text-sky-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Trophy className="h-3.5 w-3.5 text-amber-400" />
              <span>Challenge Verifier</span>
            </button>
          )}
        </div>

        {bottomTab === 'truth-table' && (
          <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-300">
            <input
              type="checkbox"
              checked={includeIntermediates}
              onChange={(e) => setIncludeIntermediates(e.target.checked)}
              className="rounded border-slate-700 bg-[#0B0E14]"
            />
            <span>Include intermediate gates</span>
          </label>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 text-xs">
        {bottomTab === 'truth-table' && (
          <>
            {!truthTable.ok ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500/30 bg-rose-950/20 p-3 text-rose-200">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>{truthTable.error}</span>
                </div>
                {errorCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setBottomTab('validation')}
                    className="cursor-pointer rounded bg-rose-500/20 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/30"
                  >
                    Inspect {errorCount} Error(s)
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      {truthTable.inputHeaders.map((h) => (
                        <th key={`in-${h}`} className="py-1.5 pr-4 text-sky-300">
                          {h}
                        </th>
                      ))}
                      {truthTable.intermediateHeaders.map((h) => (
                        <th key={`mid-${h}`} className="py-1.5 pr-4 text-slate-400">
                          [{h}]
                        </th>
                      ))}
                      {truthTable.outputHeaders.map((h) => (
                        <th key={`out-${h}`} className="py-1.5 pr-4 text-emerald-300">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {truthTable.rows.map((row, rIdx) => {
                      const matchesCurrentInputs = evaluation.primaryInputs.every(
                        (inp, i) => inp.value === row.inputValues[i],
                      );
                      return (
                        <tr
                          key={rIdx}
                          className={`border-b border-slate-800/50 ${
                            matchesCurrentInputs ? 'bg-blue-600/15' : ''
                          }`}
                        >
                          {row.inputValues.map((v, i) => (
                            <td key={`iv-${i}`} className="py-1 pr-4 text-slate-200">
                              {v}
                            </td>
                          ))}
                          {row.intermediateValues.map((v, i) => (
                            <td key={`mv-${i}`} className="py-1 pr-4 text-slate-400">
                              {v ?? '?'}
                            </td>
                          ))}
                          {row.outputValues.map((v, i) => (
                            <td
                              key={`ov-${i}`}
                              className={`py-1 pr-4 font-bold ${
                                v === 1
                                  ? 'text-emerald-300'
                                  : v === 0
                                    ? 'text-slate-400'
                                    : 'text-amber-300'
                              }`}
                            >
                              {v ?? '?'}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {bottomTab === 'validation' && (
          <>
            {evaluation.validation.issues.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-3 text-emerald-300">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>
                  All connections validated: no floating inputs, invalid directions, multiple
                  drivers, or combinational loops detected.
                </span>
              </div>
            ) : (
              <div className="space-y-2">
                {evaluation.validation.issues.map((issue) => (
                  <div
                    key={issue.id}
                    className={`rounded-lg border p-3 ${
                      issue.severity === 'error'
                        ? 'border-rose-500/40 bg-rose-950/20'
                        : 'border-amber-500/40 bg-amber-950/20'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {issue.severity === 'error' ? (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                        )}
                        <span
                          className={`font-semibold ${
                            issue.severity === 'error' ? 'text-rose-200' : 'text-amber-200'
                          }`}
                        >
                          {issue.severity === 'error' ? 'ERROR: ' : 'WARNING: '}
                          {issue.title}
                        </span>
                      </div>

                      {issue.wireId && (
                        <button
                          type="button"
                          onClick={() => handleRemoveWireById(issue.wireId!)}
                          className="cursor-pointer rounded border border-rose-400/50 bg-rose-950/50 px-2 py-0.5 text-[11px] font-semibold text-rose-200 hover:bg-rose-900/60"
                        >
                          Remove Invalid Wire
                        </button>
                      )}
                    </div>

                    <p className="mt-1.5 text-slate-200">{issue.explanation}</p>
                    <p className="mt-1 font-mono text-[11px] text-slate-300">
                      Expected: {issue.expectedConnection}
                    </p>
                    <p className="mt-1 text-[11px] text-sky-300">Hint: {issue.hint}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {bottomTab === 'challenge' && activeChallenge && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-sm font-bold text-slate-100">
                    {activeChallenge.title}
                  </h3>
                  {completedChallengeIds.includes(activeChallenge.id) && (
                    <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-950/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      Completed
                    </span>
                  )}
                </div>
                <p className="mt-1 text-slate-300">{activeChallenge.problemStatement}</p>
                {activeChallenge.constraintNote && (
                  <p className="mt-1 font-mono text-[11px] text-amber-300">
                    Constraint: {activeChallenge.constraintNote}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setRevealedHintsCount((c) => Math.min(activeChallenge.hints.length, c + 1))
                  }
                  disabled={revealedHintsCount >= activeChallenge.hints.length}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-500/50 disabled:opacity-50"
                >
                  <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                  <span>
                    Hint ({revealedHintsCount}/{activeChallenge.hints.length})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleCheckChallenge}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Check My Circuit</span>
                </button>
                <button
                  type="button"
                  onClick={onExitChallenge}
                  className="cursor-pointer rounded-md border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                >
                  Exit Challenge
                </button>
              </div>
            </div>

            {revealedHintsCount > 0 && (
              <div className="space-y-1.5 rounded-lg border border-amber-500/30 bg-amber-950/20 p-2.5">
                {activeChallenge.hints.slice(0, revealedHintsCount).map((hint, idx) => (
                  <p key={idx} className="text-[11px] text-amber-200">
                    <HelpCircle className="mr-1 inline h-3 w-3" />
                    <strong>Hint {idx + 1}:</strong> {hint}
                  </p>
                ))}
              </div>
            )}

            {challengeResult && (
              <div
                className={`rounded-lg border p-3 ${
                  challengeResult.passed
                    ? 'border-emerald-500/40 bg-emerald-950/25 text-emerald-200'
                    : 'border-rose-500/40 bg-rose-950/25 text-rose-200'
                }`}
              >
                <p className="font-semibold">
                  {challengeResult.feedbackTitle} ({challengeResult.passedRows}/{challengeResult.totalRows})
                </p>
                <p className="mt-0.5 text-[11px]">{challengeResult.feedbackMessage}</p>
                {challengeResult.mismatches.length > 0 && (
                  <div className="mt-2 overflow-x-auto">
                    <table className="w-full text-left font-mono text-[11px]">
                      <thead>
                        <tr className="border-b border-rose-500/30 text-rose-300">
                          <th className="py-1 pr-3">Inputs</th>
                          <th className="py-1 pr-3">Expected</th>
                          <th className="py-1 pr-3">Actual</th>
                        </tr>
                      </thead>
                      <tbody>
                        {challengeResult.mismatches.slice(0, 4).map((m, idx) => (
                          <tr key={idx} className="border-b border-rose-500/20">
                            <td className="py-1 pr-3">{JSON.stringify(m.rowInputs)}</td>
                            <td className="py-1 pr-3 text-emerald-300">{JSON.stringify(m.expected)}</td>
                            <td className="py-1 pr-3 text-rose-300">{JSON.stringify(m.actual)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-2.5">
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Expected Behavior Specification
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-[11px] tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      {activeChallenge.inputNames.map((n) => (
                        <th key={n} className="py-1 pr-3 text-sky-300">
                          {n}
                        </th>
                      ))}
                      {activeChallenge.outputNames.map((n) => (
                        <th key={n} className="py-1 pr-3 text-emerald-300">
                          {n}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {activeChallenge.expectedRows.map((r, idx) => (
                      <tr key={idx} className="border-b border-slate-800/50 text-slate-300">
                        {activeChallenge.inputNames.map((n) => (
                          <td key={n} className="py-1 pr-3">
                            {r.inputs[n]}
                          </td>
                        ))}
                        {activeChallenge.outputNames.map((n) => (
                          <td key={n} className="py-1 pr-3 font-bold text-emerald-300">
                            {r.outputs[n]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderCanvasPanel = () => (
    <div className="flex h-full min-h-[380px] min-w-0 flex-col overflow-hidden rounded-xl border border-slate-800/80 bg-[#0B0E14]">
      {/* Canvas Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#131720] px-3 py-1.5">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo"
            aria-label="Undo"
            className="cursor-pointer rounded p-1.5 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo"
            aria-label="Redo"
            className="cursor-pointer rounded p-1.5 text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>

          <span className="mx-1 h-4 w-px bg-slate-800" />

          <button
            type="button"
            onClick={() => canvasReady && void reactFlow.zoomIn({ duration: 150 })}
            title="Zoom in"
            aria-label="Zoom in"
            className="cursor-pointer rounded p-1.5 text-slate-300 hover:bg-slate-800"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => canvasReady && void reactFlow.zoomOut({ duration: 150 })}
            title="Zoom out"
            aria-label="Zoom out"
            className="cursor-pointer rounded p-1.5 text-slate-300 hover:bg-slate-800"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => safeFitView(180)}
            title="Fit to screen"
            aria-label="Fit to screen"
            className="cursor-pointer rounded p-1.5 text-slate-300 hover:bg-slate-800"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>

          <span className="mx-1 h-4 w-px bg-slate-800" />

          <button
            type="button"
            onClick={handleDuplicateSelected}
            disabled={!selectedNodeId}
            title="Duplicate component"
            className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800 disabled:opacity-40"
          >
            <Copy className="h-3 w-3" />
            <span className="hidden sm:inline">Duplicate</span>
          </button>
          <button
            type="button"
            onClick={handleDeleteSelected}
            disabled={!selectedNodeId && !selectedEdgeId}
            title="Delete selected"
            className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-[11px] text-rose-300 hover:bg-rose-950/40 disabled:opacity-40"
          >
            <Trash2 className="h-3 w-3" />
            <span className="hidden sm:inline">Delete</span>
          </button>
          <button
            type="button"
            onClick={handleClearCanvas}
            className="cursor-pointer rounded px-2 py-1 text-[11px] text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          >
            Clear
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {saveStatusMessage && (
            <span className="text-[11px] text-sky-300">{saveStatusMessage}</span>
          )}
          <button
            type="button"
            onClick={() => setLoadModalOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-slate-600"
          >
            <FolderOpen className="h-3 w-3 text-sky-400" />
            <span>Saved ({savedCircuits.length})</span>
          </button>
          {onOpenInCircuitStudio && (
            <button
              type="button"
              disabled={graph.nodes.length === 0}
              onClick={() => {
                const expTitle = PREBUILT_EXPERIMENTS.find(
                  (e) => e.id === activeExperimentId,
                )?.title;
                const chTitle = DIGITAL_LOGIC_CHALLENGES.find(
                  (c) => c.id === activeChallengeId,
                )?.title;
                const derivedName = (
                  expTitle ??
                  chTitle ??
                  'Logic Lab Circuit'
                ).replace(/^\d+\.\s*/, '');
                onOpenInCircuitStudio(graph, derivedName);
              }}
              title="Open this circuit in Circuit Design Studio"
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-cyan-500/50 bg-cyan-950/30 px-2.5 py-1 text-[11px] font-medium text-cyan-200 hover:bg-cyan-900/40 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Workflow className="h-3 w-3 text-cyan-400" />
              <span>Open in Studio</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleOpenSaveModal}
            disabled={savingCircuit}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
          >
            <Save className="h-3 w-3" />
            <span>Save Circuit</span>
          </button>
        </div>
      </div>

      {/* Interactive React Flow Canvas */}
      <div
        ref={canvasWrapperRef}
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
        }}
        onDrop={handleDrop}
        className="relative min-h-[340px] flex-1"
      >
        {canvasReady && (
          <ReactFlow
            nodes={flowNodes}
            edges={flowEdges}
            nodeTypes={CIRCUIT_NODE_TYPES}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            connectionMode={ConnectionMode.Loose}
            deleteKeyCode={['Backspace', 'Delete']}
            fitView
            fitViewOptions={{ padding: '18%' }}
            minZoom={0.25}
            maxZoom={2}
            proOptions={{ hideAttribution: true }}
            style={{ backgroundColor: '#0B0E14' }}
          >
            <Background color="#1E293B" gap={20} size={1} />
          </ReactFlow>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      {/* Top Experiment & Challenge Selector Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-[#131720] px-3 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <label className="font-semibold text-slate-300" htmlFor="exp-select">
            Prebuilt Experiments:
          </label>
          <select
            id="exp-select"
            value={activeExperimentId ?? ''}
            onChange={(e) => {
              if (e.target.value) onLoadExperiment(e.target.value);
            }}
            className="rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="">Custom / Free Build</option>
            {PREBUILT_EXPERIMENTS.map((exp) => (
              <option key={exp.id} value={exp.id}>
                {exp.title}
              </option>
            ))}
          </select>

          <label className="ml-1 font-semibold text-slate-300" htmlFor="chal-select">
            Challenges:
          </label>
          <select
            id="chal-select"
            value={activeChallengeId ?? ''}
            onChange={(e) => {
              if (e.target.value) onLoadChallenge(e.target.value);
              else onExitChallenge();
            }}
            className="rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="">Select a Challenge...</option>
            {DIGITAL_LOGIC_CHALLENGES.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {completedChallengeIds.includes(ch.id) ? '✓ ' : ''}
                {ch.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <span>
            Completed Challenges:{' '}
            <strong className="font-mono text-emerald-300">
              {completedChallengeIds.length}/{DIGITAL_LOGIC_CHALLENGES.length}
            </strong>
          </span>
        </div>
      </div>

      {/* Tablet & Mobile Tab Switcher (< lg) */}
      <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-slate-800/80 bg-[#131720] p-1 lg:hidden">
        {(
          [
            { id: 'palette', label: 'Gate Library' },
            { id: 'canvas', label: 'Circuit Canvas' },
            { id: 'properties', label: 'Properties & Logic' },
            { id: 'results', label: `Truth Table (${errorCount} err)` },
          ] as { id: MobileWorkspaceTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMobileTab(tab.id)}
            className={`flex-1 cursor-pointer rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              mobileTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Unified Responsive 4-Region EDA Layout (single mounted canvas instance) */}
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-1 gap-3 lg:h-[500px] lg:grid-cols-12">
          <div
            className={`${
              mobileTab === 'palette' ? 'block h-[460px]' : 'hidden'
            } min-w-0 lg:col-span-2 lg:block lg:h-full`}
          >
            {renderPalettePanel()}
          </div>
          <div
            className={`${
              mobileTab === 'canvas' ? 'block h-[480px]' : 'hidden'
            } min-w-0 lg:col-span-7 lg:block lg:h-full`}
          >
            {renderCanvasPanel()}
          </div>
          <div
            className={`${
              mobileTab === 'properties' ? 'block h-[460px]' : 'hidden'
            } min-w-0 lg:col-span-3 lg:block lg:h-full`}
          >
            {renderPropertiesPanel()}
          </div>
        </div>
        <div
          className={`${
            mobileTab === 'results' ? 'block h-[420px]' : 'hidden'
          } min-w-0 lg:block lg:h-[250px]`}
        >
          {renderBottomResultsPanel()}
        </div>
      </div>

      {/* Save Circuit Modal */}
      <Modal
        isOpen={saveModalOpen}
        title="Save Digital Logic Circuit"
        subtitle={
          fbUser
            ? 'Saves circuit schematic and Boolean summary to PostgreSQL.'
            : 'Saves locally in your browser. Sign in with Google to save to PostgreSQL.'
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
              value={saveTitle}
              onChange={(e) => setSaveTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 text-slate-100 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-slate-300">Notes (optional)</label>
            <input
              type="text"
              value={saveDescription}
              onChange={(e) => setSaveDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 text-slate-100 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {!fbUser && (
            <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B0E14] px-3 py-2">
              <span className="text-[11px] text-slate-400">Want cloud persistence?</span>
              <button
                type="button"
                onClick={onSignIn}
                className="cursor-pointer text-[11px] font-semibold text-sky-400 hover:underline"
              >
                Sign in with Google
              </button>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSaveModalOpen(false)}
              className="cursor-pointer rounded-lg border border-slate-700 px-3.5 py-2 font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingCircuit}
              className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500"
            >
              {savingCircuit ? 'Saving...' : 'Save Circuit'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Load Saved Circuits Modal */}
      <Modal
        isOpen={loadModalOpen}
        title="Saved Digital Circuits"
        subtitle="Load a previously saved circuit schematic onto the interactive canvas."
        onClose={() => setLoadModalOpen(false)}
      >
        {savedCircuits.length === 0 ? (
          <EmptyState
            title="No saved circuits yet"
            description="Click Save Circuit in the canvas toolbar to store your custom designs."
          />
        ) : (
          <div className="max-h-72 space-y-2 overflow-y-auto text-xs">
            {savedCircuits.map((rec) => (
              <div
                key={rec.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#0B0E14] p-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-100">{rec.title}</p>
                  <p className="truncate font-mono text-[11px] text-sky-300">
                    {rec.formulaSummary || `${rec.graph.nodes.length} nodes · ${rec.graph.wires.length} wires`}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {rec.source === 'postgresql' ? 'PostgreSQL' : 'Browser Local'} ·{' '}
                    {new Date(rec.updatedAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onLoadSavedCircuit(rec);
                      setLoadModalOpen(false);
                    }}
                    className="cursor-pointer rounded bg-blue-600 px-2.5 py-1 font-semibold text-white hover:bg-blue-500"
                  >
                    Load
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteSavedCircuit(rec)}
                    title="Delete saved circuit"
                    className="cursor-pointer rounded border border-slate-700 p-1 text-rose-400 hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
};

export const BuildModeWorkspace: React.FC<BuildModeWorkspaceProps> = (props) => (
  <ReactFlowProvider>
    <InnerCanvasWorkspace {...props} />
  </ReactFlowProvider>
);
