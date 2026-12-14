import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import type {
  SavedStudioProject,
  StudioActivityEntry,
  StudioCircuitGraph,
} from '../engine/circuitStudio/types.ts';
import type { CircuitGraph } from '../engine/digitalLogic/types.ts';
import { STUDIO_EXAMPLES } from '../data/circuitStudio/examples.ts';
import {
  STUDIO_GUIDED_EXPERIMENTS,
  type GuidedVerificationResult,
} from '../data/circuitStudio/guidedLabs.ts';
import { authFetch } from '../lib/firebase.ts';
import { CircuitStudioWorkspace } from '../components/circuitStudio/CircuitStudioWorkspace.tsx';

export interface ImportedStudioCircuit {
  id: number;
  name: string;
  description: string;
  graph: StudioCircuitGraph;
}

interface CircuitDesignStudioPageProps {
  fbUser: User | null;
  onSignIn: () => void;
  importedCircuit?: ImportedStudioCircuit | null;
  onConsumeImportedCircuit?: () => void;
  onOpenInLogicLab?: (graph: CircuitGraph, title: string) => void;
}

const LOCAL_PROJECTS_KEY = 'vlsi_studio_circuit_studio_projects_v1';
const LOCAL_LABS_KEY = 'vlsi_studio_circuit_studio_labs_v1';

function cloneStudioGraph(graph: StudioCircuitGraph): StudioCircuitGraph {
  return {
    nodes: graph.nodes.map((n) => ({
      ...n,
      position: { ...n.position },
      properties: { ...n.properties },
    })),
    wires: graph.wires.map((w) => ({ ...w })),
  };
}

function loadLocalProjects(): SavedStudioProject[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedStudioProject[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalProjects(list: SavedStudioProject[]) {
  try {
    window.localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(list.slice(0, 40)));
  } catch {
    // Ignore quota errors
  }
}

function loadLocalCompletedLabs(): string[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_LABS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const CircuitDesignStudioPage: React.FC<CircuitDesignStudioPageProps> = ({
  fbUser,
  onSignIn,
  importedCircuit,
  onConsumeImportedCircuit,
  onOpenInLogicLab,
}) => {
  const starter = STUDIO_EXAMPLES[5]; // Half Adder default showcase example
  const [circuitName, setCircuitName] = useState(() =>
    importedCircuit ? importedCircuit.name : starter.title.replace(/^\d+\.\s*/, ''),
  );
  const [circuitDescription, setCircuitDescription] = useState(() =>
    importedCircuit ? importedCircuit.description : starter.description,
  );
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeExampleId, setActiveExampleId] = useState<string | null>(() =>
    importedCircuit ? null : starter.id,
  );
  const [activeLabId, setActiveLabId] = useState<string | null>(null);

  const [graph, setGraph] = useState<StudioCircuitGraph>(() =>
    importedCircuit ? cloneStudioGraph(importedCircuit.graph) : cloneStudioGraph(starter.graph),
  );
  const [pastHistory, setPastHistory] = useState<StudioCircuitGraph[]>([]);
  const [futureHistory, setFutureHistory] = useState<StudioCircuitGraph[]>([]);

  const [savedProjects, setSavedProjects] = useState<SavedStudioProject[]>(loadLocalProjects);
  const [completedLabIds, setCompletedLabIds] = useState<string[]>(loadLocalCompletedLabs);
  const [savingProject, setSavingProject] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(() =>
    importedCircuit
      ? `Imported "${importedCircuit.name}" from Digital Logic Design Lab — edit, evaluate, or save below.`
      : null,
  );

  const [activityLog, setActivityLog] = useState<StudioActivityEntry[]>(() => [
    {
      id: `act-init-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action: importedCircuit ? 'Import from Logic Lab' : 'Studio Ready',
      detail: importedCircuit
        ? `Loaded "${importedCircuit.name}" (${importedCircuit.graph.nodes.length} components, ${importedCircuit.graph.wires.length} wires)`
        : `Loaded example "${starter.title}"`,
    },
  ]);

  const consumedImportIdRef = useRef<number | null>(null);

  const logActivity = useCallback((action: string, detail: string) => {
    setActivityLog((prev) => [
      {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        action,
        detail,
      },
      ...prev.slice(0, 59),
    ]);
  }, []);

  const fetchServerRecords = useCallback(async () => {
    if (!fbUser) {
      setSavedProjects(loadLocalProjects());
      setCompletedLabIds(loadLocalCompletedLabs());
      return;
    }
    try {
      const [circRes, labsRes] = await Promise.all([
        authFetch('/api/circuit-studio/circuits'),
        authFetch('/api/circuit-studio/labs'),
      ]);
      if (circRes.ok) {
        const data = (await circRes.json()) as { circuits: SavedStudioProject[] };
        setSavedProjects([...(data.circuits ?? []), ...loadLocalProjects()]);
      }
      if (labsRes.ok) {
        const data = (await labsRes.json()) as { completedIds: string[] };
        const merged = Array.from(
          new Set([...(data.completedIds ?? []), ...loadLocalCompletedLabs()]),
        );
        setCompletedLabIds(merged);
      }
    } catch {
      // Keep local storage records if offline
    }
  }, [fbUser]);

  useEffect(() => {
    void fetchServerRecords();
  }, [fetchServerRecords]);

  useEffect(() => {
    if (!importedCircuit || consumedImportIdRef.current === importedCircuit.id) return;
    consumedImportIdRef.current = importedCircuit.id;
    setActiveProjectId(null);
    setActiveExampleId(null);
    setActiveLabId(null);
    setCircuitName(importedCircuit.name);
    setCircuitDescription(importedCircuit.description);
    setGraph(cloneStudioGraph(importedCircuit.graph));
    setPastHistory([]);
    setFutureHistory([]);
    setStatusBanner(
      `Imported "${importedCircuit.name}" from Digital Logic Design Lab — edit, evaluate, or save below.`,
    );
    logActivity(
      'Import from Logic Lab',
      `Loaded "${importedCircuit.name}" (${importedCircuit.graph.nodes.length} components, ${importedCircuit.graph.wires.length} wires)`,
    );
    onConsumeImportedCircuit?.();
  }, [importedCircuit, onConsumeImportedCircuit, logActivity]);

  const handleChangeGraph = useCallback((next: StudioCircuitGraph, recordHistory = true) => {
    setGraph((prev) => {
      if (recordHistory) {
        setPastHistory((h) => [...h.slice(-39), cloneStudioGraph(prev)]);
        setFutureHistory([]);
      }
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setPastHistory((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const target = prevPast[prevPast.length - 1];
      setGraph((curr) => {
        setFutureHistory((f) => [cloneStudioGraph(curr), ...f.slice(0, 39)]);
        return cloneStudioGraph(target);
      });
      return prevPast.slice(0, -1);
    });
    logActivity('Undo', 'Reverted last schematic action');
  }, [logActivity]);

  const handleRedo = useCallback(() => {
    setFutureHistory((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const target = prevFuture[0];
      setGraph((curr) => {
        setPastHistory((p) => [...p.slice(-39), cloneStudioGraph(curr)]);
        return cloneStudioGraph(target);
      });
      return prevFuture.slice(1);
    });
    logActivity('Redo', 'Reapplied schematic action');
  }, [logActivity]);

  const handleNewCircuit = useCallback(() => {
    setActiveProjectId(null);
    setActiveExampleId(null);
    setActiveLabId(null);
    setCircuitName('Untitled Circuit');
    setCircuitDescription('');
    setStatusBanner(null);
    handleChangeGraph({ nodes: [], wires: [] }, true);
    logActivity('New Circuit', 'Started a blank schematic');
  }, [handleChangeGraph, logActivity]);

  const handleLoadExample = useCallback(
    (exampleId: string) => {
      const ex = STUDIO_EXAMPLES.find((e) => e.id === exampleId);
      if (!ex) return;
      setActiveProjectId(null);
      setActiveLabId(null);
      setActiveExampleId(ex.id);
      setCircuitName(ex.title.replace(/^\d+\.\s*/, ''));
      setCircuitDescription(ex.description);
      setStatusBanner(`Loaded editable example: ${ex.title}`);
      handleChangeGraph(cloneStudioGraph(ex.graph), true);
      logActivity('Load Example', ex.title);
    },
    [handleChangeGraph, logActivity],
  );

  const handleSelectLab = useCallback(
    (labId: string | null) => {
      if (!labId) {
        setActiveLabId(null);
        setStatusBanner(null);
        logActivity('Guided Mode', 'Exited guided experiment');
        return;
      }
      const lab = STUDIO_GUIDED_EXPERIMENTS.find((l) => l.id === labId);
      if (!lab) return;
      setActiveProjectId(null);
      setActiveExampleId(null);
      setActiveLabId(lab.id);
      setCircuitName(lab.title);
      setCircuitDescription(lab.objective);
      setStatusBanner(`Guided Experiment active: ${lab.title}`);
      handleChangeGraph(cloneStudioGraph(lab.starterGraph), true);
      logActivity('Start Guided Lab', lab.title);
    },
    [handleChangeGraph, logActivity],
  );

  const handleLabPassed = useCallback(
    async (labId: string, submittedGraph: StudioCircuitGraph, result: GuidedVerificationResult) => {
      setCompletedLabIds((prev) => {
        const next = Array.from(new Set([...prev, labId]));
        try {
          window.localStorage.setItem(LOCAL_LABS_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota errors
        }
        return next;
      });
      if (fbUser) {
        try {
          await authFetch('/api/circuit-studio/labs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              labId,
              circuitJson: JSON.stringify(submittedGraph),
              passed: result.passed,
              passedCases: result.passedRows,
              totalCases: result.totalRows,
            }),
          });
        } catch {
          // Non-fatal if offline
        }
      }
    },
    [fbUser],
  );

  const handleSaveProject = async (name: string, description: string, asNew = false) => {
    setSavingProject(true);
    setCircuitName(name);
    setCircuitDescription(description);
    const snapshot = cloneStudioGraph(graph);
    const existing = !asNew && activeProjectId
      ? savedProjects.find((p) => p.id === activeProjectId)
      : undefined;

    if (fbUser) {
      try {
        const res = await authFetch('/api/circuit-studio/circuits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: existing?.source === 'postgresql' ? existing.dbId : undefined,
            name,
            description,
            graph: snapshot,
          }),
        });
        if (!res.ok) throw new Error('Save failed');
        const data = (await res.json()) as { id: number; name: string };
        setActiveProjectId(`pg-${data.id}`);
        setStatusBanner(`Saved "${name}" to PostgreSQL`);
        logActivity('Save Circuit', `Saved "${name}" to PostgreSQL`);
        await fetchServerRecords();
        setSavingProject(false);
        return;
      } catch {
        setStatusBanner('Cloud save failed — saved to Browser Local storage');
      }
    }

    const now = new Date().toISOString();
    const locals = loadLocalProjects();
    let targetId = !asNew && existing?.source === 'local' ? existing.id : `local-${Date.now()}`;
    const nextRec: SavedStudioProject = {
      id: targetId,
      name,
      description,
      graph: snapshot,
      updatedAt: now,
      source: 'local',
    };
    const filtered = locals.filter((p) => p.id !== targetId);
    const updatedLocals = [nextRec, ...filtered];
    saveLocalProjects(updatedLocals);
    setActiveProjectId(targetId);
    setSavedProjects((prev) => [nextRec, ...prev.filter((p) => p.source === 'postgresql' && p.id !== targetId && !updatedLocals.some((l) => l.id === p.id)), ...filtered]);
    if (!fbUser) {
      setStatusBanner(`Saved "${name}" locally in browser`);
    }
    logActivity('Save Circuit', `Saved "${name}" (Browser Local)`);
    setSavingProject(false);
  };

  const handleOpenSavedProject = (proj: SavedStudioProject) => {
    setActiveProjectId(proj.id);
    setActiveExampleId(null);
    setActiveLabId(null);
    setCircuitName(proj.name);
    setCircuitDescription(proj.description);
    setStatusBanner(`Opened saved circuit "${proj.name}"`);
    handleChangeGraph(cloneStudioGraph(proj.graph), true);
    logActivity('Open Circuit', `Loaded "${proj.name}"`);
  };

  const handleRenameSavedProject = async (proj: SavedStudioProject, newName: string) => {
    if (proj.source === 'postgresql' && proj.dbId && fbUser) {
      try {
        const res = await authFetch(`/api/circuit-studio/circuits/${proj.dbId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: newName }),
        });
        if (res.ok) {
          if (activeProjectId === proj.id) setCircuitName(newName);
          logActivity('Rename Circuit', `"${proj.name}" -> "${newName}"`);
          await fetchServerRecords();
          return;
        }
      } catch {
        // Ignore network error
      }
    }

    const locals = loadLocalProjects().map((p) =>
      p.id === proj.id ? { ...p, name: newName, updatedAt: new Date().toISOString() } : p,
    );
    saveLocalProjects(locals);
    setSavedProjects((prev) =>
      prev.map((p) => (p.id === proj.id ? { ...p, name: newName } : p)),
    );
    if (activeProjectId === proj.id) setCircuitName(newName);
    logActivity('Rename Circuit', `"${proj.name}" -> "${newName}"`);
  };

  const handleDuplicateSavedProject = async (proj: SavedStudioProject) => {
    const copyName = `${proj.name} Copy`;
    if (fbUser) {
      try {
        const res = await authFetch('/api/circuit-studio/circuits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: copyName,
            description: proj.description,
            graph: proj.graph,
          }),
        });
        if (res.ok) {
          logActivity('Duplicate Circuit', `Created "${copyName}"`);
          await fetchServerRecords();
          return;
        }
      } catch {
        // Fallback to local copy
      }
    }
    const copy: SavedStudioProject = {
      id: `local-${Date.now()}`,
      name: copyName,
      description: proj.description,
      graph: cloneStudioGraph(proj.graph),
      updatedAt: new Date().toISOString(),
      source: 'local',
    };
    const nextLocals = [copy, ...loadLocalProjects()];
    saveLocalProjects(nextLocals);
    setSavedProjects((prev) => [copy, ...prev]);
    logActivity('Duplicate Circuit', `Created "${copyName}"`);
  };

  const handleDeleteSavedProject = async (proj: SavedStudioProject) => {
    if (proj.source === 'postgresql' && proj.dbId && fbUser) {
      try {
        await authFetch(`/api/circuit-studio/circuits/${proj.dbId}`, { method: 'DELETE' });
        if (activeProjectId === proj.id) setActiveProjectId(null);
        logActivity('Delete Circuit', `Deleted "${proj.name}"`);
        await fetchServerRecords();
        return;
      } catch {
        // Ignore network error
      }
    }
    const nextLocals = loadLocalProjects().filter((p) => p.id !== proj.id);
    saveLocalProjects(nextLocals);
    setSavedProjects((prev) => prev.filter((p) => p.id !== proj.id));
    if (activeProjectId === proj.id) setActiveProjectId(null);
    logActivity('Delete Circuit', `Deleted "${proj.name}"`);
  };

  return (
    <div className="flex h-[calc(100vh-5.5rem)] min-h-[680px] flex-col overflow-hidden rounded-xl border border-slate-800 shadow-2xl">
      <CircuitStudioWorkspace
        circuitName={circuitName}
        circuitDescription={circuitDescription}
        activeProjectId={activeProjectId}
        graph={graph}
        onChangeGraph={handleChangeGraph}
        onUpdateMeta={(n, d) => {
          setCircuitName(n);
          setCircuitDescription(d);
        }}
        onNewCircuit={handleNewCircuit}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={pastHistory.length > 0}
        canRedo={futureHistory.length > 0}
        activeExampleId={activeExampleId}
        onLoadExample={handleLoadExample}
        activeLabId={activeLabId}
        onSelectLab={handleSelectLab}
        completedLabIds={completedLabIds}
        onLabPassed={(id, g, res) => void handleLabPassed(id, g, res)}
        savedProjects={savedProjects}
        onSaveProject={handleSaveProject}
        onOpenSavedProject={handleOpenSavedProject}
        onRenameSavedProject={handleRenameSavedProject}
        onDuplicateSavedProject={handleDuplicateSavedProject}
        onDeleteSavedProject={handleDeleteSavedProject}
        savingProject={savingProject}
        statusBanner={statusBanner}
        activityLog={activityLog}
        onLogActivity={logActivity}
        onClearActivity={() => setActivityLog([])}
        fbUser={fbUser}
        onSignIn={onSignIn}
        onOpenInLogicLab={onOpenInLogicLab}
      />
    </div>
  );
};
