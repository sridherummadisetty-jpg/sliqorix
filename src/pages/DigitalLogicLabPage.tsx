import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { BookOpen, Cpu } from 'lucide-react';
import type {
  ChallengeSpec,
  ChallengeVerificationResult,
  CircuitGraph,
  GateType,
  SavedCircuitRecord,
} from '../engine/digitalLogic/index.ts';
import { PREBUILT_EXPERIMENTS } from '../data/digitalLogic/experiments.ts';
import { DIGITAL_LOGIC_CHALLENGES } from '../data/digitalLogic/challenges.ts';
import { authFetch } from '../lib/firebase.ts';
import { PageHeader } from '../components/ui/PageHeader.tsx';
import { LearnModeView } from '../components/digitalLogic/LearnModeView.tsx';
import { BuildModeWorkspace } from '../components/digitalLogic/BuildModeWorkspace.tsx';

export interface ImportedLogicLabCircuit {
  id: number;
  title: string;
  graph: CircuitGraph;
}

interface DigitalLogicLabPageProps {
  fbUser: User | null;
  onSignIn: () => void;
  onOpenInCircuitStudio?: (graph: CircuitGraph, title: string) => void;
  importedCircuit?: ImportedLogicLabCircuit | null;
  onConsumeImportedCircuit?: () => void;
}

type LabMode = 'learn' | 'build';

const LOCAL_SAVED_KEY = 'vlsi_studio_logic_circuits_v1';
const LOCAL_COMPLETED_KEY = 'vlsi_studio_logic_challenges_v1';

function cloneGraph(graph: CircuitGraph): CircuitGraph {
  return {
    nodes: graph.nodes.map((n) => ({ ...n, position: { ...n.position } })),
    wires: graph.wires.map((w) => ({ ...w })),
  };
}

function loadLocalCircuits(): SavedCircuitRecord[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedCircuitRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadLocalCompletedChallenges(): string[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_COMPLETED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const DigitalLogicLabPage: React.FC<DigitalLogicLabPageProps> = ({
  fbUser,
  onSignIn,
  onOpenInCircuitStudio,
  importedCircuit,
  onConsumeImportedCircuit,
}) => {
  const [mode, setMode] = useState<LabMode>('build');
  const [graph, setGraph] = useState<CircuitGraph>(() =>
    importedCircuit ? cloneGraph(importedCircuit.graph) : cloneGraph(PREBUILT_EXPERIMENTS[0].graph),
  );
  const [pastHistory, setPastHistory] = useState<CircuitGraph[]>([]);
  const [futureHistory, setFutureHistory] = useState<CircuitGraph[]>([]);

  const [activeExperimentId, setActiveExperimentId] = useState<string | null>(() =>
    importedCircuit ? null : PREBUILT_EXPERIMENTS[0].id,
  );
  const [activeChallengeId, setActiveChallengeId] = useState<string | null>(null);

  const [savedCircuits, setSavedCircuits] = useState<SavedCircuitRecord[]>(loadLocalCircuits);
  const [completedChallengeIds, setCompletedChallengeIds] = useState<string[]>(
    loadLocalCompletedChallenges,
  );
  const [savingCircuit, setSavingCircuit] = useState(false);
  const [saveStatusMessage, setSaveStatusMessage] = useState<string | null>(null);
  const consumedImportIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!importedCircuit || consumedImportIdRef.current === importedCircuit.id) return;
    consumedImportIdRef.current = importedCircuit.id;
    setMode('build');
    setActiveExperimentId(null);
    setActiveChallengeId(null);
    setGraph(cloneGraph(importedCircuit.graph));
    setSaveStatusMessage(`Loaded "${importedCircuit.title}" from Circuit Design Studio`);
    onConsumeImportedCircuit?.();
  }, [importedCircuit, onConsumeImportedCircuit]);

  const fetchServerRecords = useCallback(async () => {
    if (!fbUser) {
      setSavedCircuits(loadLocalCircuits());
      setCompletedChallengeIds(loadLocalCompletedChallenges());
      return;
    }

    try {
      const [circRes, chalRes] = await Promise.all([
        authFetch('/api/logic-lab/circuits'),
        authFetch('/api/logic-lab/challenges'),
      ]);
      if (circRes.ok) {
        const data = (await circRes.json()) as { circuits: SavedCircuitRecord[] };
        setSavedCircuits([...(data.circuits ?? []), ...loadLocalCircuits()]);
      }
      if (chalRes.ok) {
        const data = (await chalRes.json()) as { completedIds: string[] };
        const merged = Array.from(
          new Set([...(data.completedIds ?? []), ...loadLocalCompletedChallenges()]),
        );
        setCompletedChallengeIds(merged);
      }
    } catch {
      // Fallback gracefully to local storage
    }
  }, [fbUser]);

  useEffect(() => {
    void fetchServerRecords();
  }, [fetchServerRecords]);

  const handleChangeGraph = useCallback(
    (next: CircuitGraph, recordHistory = true) => {
      setGraph((prev) => {
        if (recordHistory) {
          setPastHistory((h) => [...h.slice(-39), cloneGraph(prev)]);
          setFutureHistory([]);
        }
        return next;
      });
    },
    [],
  );

  const handleUndo = useCallback(() => {
    setPastHistory((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const target = prevPast[prevPast.length - 1];
      setGraph((curr) => {
        setFutureHistory((f) => [cloneGraph(curr), ...f.slice(0, 39)]);
        return cloneGraph(target);
      });
      return prevPast.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFutureHistory((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const target = prevFuture[0];
      setGraph((curr) => {
        setPastHistory((p) => [...p.slice(-39), cloneGraph(curr)]);
        return cloneGraph(target);
      });
      return prevFuture.slice(1);
    });
  }, []);

  const handleLoadExperiment = useCallback(
    (experimentId: string) => {
      const exp = PREBUILT_EXPERIMENTS.find((e) => e.id === experimentId);
      if (!exp) return;
      setActiveChallengeId(null);
      setActiveExperimentId(exp.id);
      handleChangeGraph(cloneGraph(exp.graph), true);
      setMode('build');
    },
    [handleChangeGraph],
  );

  const handleOpenGateInBuilder = useCallback(
    (gateType: GateType) => {
      const mapping: Partial<Record<GateType, string>> = {
        AND: 'exp-and',
        OR: 'exp-or',
        NOT: 'exp-not',
        NAND: 'exp-nand',
        NOR: 'exp-nor',
        XOR: 'exp-xor',
        XNOR: 'exp-xnor',
      };
      const expId = mapping[gateType];
      if (expId) {
        handleLoadExperiment(expId);
        return;
      }
      // BUFFER experiment graph
      setActiveChallengeId(null);
      setActiveExperimentId(null);
      handleChangeGraph(
        {
          nodes: [
            { id: 'in-a', kind: 'INPUT', label: 'A', value: 1, position: { x: 80, y: 130 } },
            { id: 'g1', kind: 'GATE', gateType: 'BUFFER', label: 'BUF_1', position: { x: 310, y: 125 } },
            { id: 'out-y', kind: 'OUTPUT', label: 'Y', position: { x: 540, y: 130 } },
          ],
          wires: [
            { id: 'w1', sourceNodeId: 'in-a', sourcePinId: 'out', targetNodeId: 'g1', targetPinId: 'a' },
            { id: 'w2', sourceNodeId: 'g1', sourcePinId: 'y', targetNodeId: 'out-y', targetPinId: 'in' },
          ],
        },
        true,
      );
      setMode('build');
    },
    [handleLoadExperiment, handleChangeGraph],
  );

  const handleLoadChallenge = useCallback(
    (challengeId: string) => {
      const ch = DIGITAL_LOGIC_CHALLENGES.find((c) => c.id === challengeId);
      if (!ch) return;
      setActiveExperimentId(null);
      setActiveChallengeId(ch.id);
      handleChangeGraph(cloneGraph(ch.starterGraph), true);
      setMode('build');
    },
    [handleChangeGraph],
  );

  const handleChallengePassed = useCallback(
    async (
      challenge: ChallengeSpec,
      submittedGraph: CircuitGraph,
      result: ChallengeVerificationResult,
    ) => {
      setCompletedChallengeIds((prev) => {
        const next = Array.from(new Set([...prev, challenge.id]));
        try {
          window.localStorage.setItem(LOCAL_COMPLETED_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota errors
        }
        return next;
      });

      if (fbUser) {
        try {
          await authFetch('/api/logic-lab/challenges', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              challengeId: challenge.id,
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

  const handleSaveCircuit = async (
    title: string,
    description: string,
    formulaSummary: string,
  ) => {
    setSavingCircuit(true);
    setSaveStatusMessage(null);
    const snapshot = cloneGraph(graph);

    if (fbUser) {
      try {
        const res = await authFetch('/api/logic-lab/circuits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            description,
            formulaSummary,
            graph: snapshot,
          }),
        });
        if (!res.ok) throw new Error('Save failed');
        setSaveStatusMessage('Circuit saved to PostgreSQL');
        await fetchServerRecords();
        setSavingCircuit(false);
        return;
      } catch {
        setSaveStatusMessage('Cloud save failed — saved locally');
      }
    }

    const localRec: SavedCircuitRecord = {
      id: `local-${Date.now()}`,
      title,
      description,
      formulaSummary,
      graph: snapshot,
      updatedAt: new Date().toISOString(),
      source: 'local',
    };
    const nextLocal = [localRec, ...loadLocalCircuits()].slice(0, 30);
    window.localStorage.setItem(LOCAL_SAVED_KEY, JSON.stringify(nextLocal));
    setSavedCircuits((prev) => [localRec, ...prev.filter((r) => r.source === 'postgresql')]);
    if (!fbUser) setSaveStatusMessage('Saved locally in browser');
    setSavingCircuit(false);
  };

  const handleLoadSavedCircuit = (record: SavedCircuitRecord) => {
    setActiveExperimentId(null);
    setActiveChallengeId(null);
    handleChangeGraph(cloneGraph(record.graph), true);
    setMode('build');
  };

  const handleDeleteSavedCircuit = async (record: SavedCircuitRecord) => {
    if (record.source === 'postgresql' && record.dbId && fbUser) {
      try {
        await authFetch(`/api/logic-lab/circuits/${record.dbId}`, { method: 'DELETE' });
        await fetchServerRecords();
        return;
      } catch {
        // Ignore network error
      }
    }
    const nextLocal = loadLocalCircuits().filter((r) => r.id !== record.id);
    window.localStorage.setItem(LOCAL_SAVED_KEY, JSON.stringify(nextLocal));
    setSavedCircuits((prev) => prev.filter((r) => r.id !== record.id));
  };

  return (
    <div className="space-y-4">
      <PageHeader
        kicker="Stage 3 · Interactive Lab"
        title="Digital Logic Design Lab"
        description="Design digital circuits, explore logic gates, generate truth tables and understand how hardware works."
        statusKind="ready"
        statusLabel="Active"
        actions={
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#131720] p-1">
            <button
              type="button"
              onClick={() => setMode('learn')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'learn'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Learn Mode</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('build')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'build'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>Build Mode</span>
            </button>
          </div>
        }
      />

      {mode === 'learn' ? (
        <LearnModeView
          onOpenGateInBuilder={handleOpenGateInBuilder}
          onOpenExperimentInBuilder={handleLoadExperiment}
        />
      ) : (
        <BuildModeWorkspace
          graph={graph}
          onChangeGraph={handleChangeGraph}
          onUndo={handleUndo}
          onRedo={handleRedo}
          canUndo={pastHistory.length > 0}
          canRedo={futureHistory.length > 0}
          activeExperimentId={activeExperimentId}
          activeChallengeId={activeChallengeId}
          onLoadExperiment={handleLoadExperiment}
          onLoadChallenge={handleLoadChallenge}
          onExitChallenge={() => setActiveChallengeId(null)}
          completedChallengeIds={completedChallengeIds}
          onChallengePassed={handleChallengePassed}
          savedCircuits={savedCircuits}
          onSaveCircuit={handleSaveCircuit}
          onLoadSavedCircuit={handleLoadSavedCircuit}
          onDeleteSavedCircuit={handleDeleteSavedCircuit}
          savingCircuit={savingCircuit}
          saveStatusMessage={saveStatusMessage}
          fbUser={fbUser}
          onSignIn={onSignIn}
          onOpenInCircuitStudio={onOpenInCircuitStudio}
        />
      )}
    </div>
  );
};
