import React, { useState } from 'react';
import { Database, FlaskConical, Plus, ShieldCheck } from 'lucide-react';
import type {
  PpaDesignRunRecord,
  PpaExperimentRecord,
  PpaOptimizationCategory,
  PpaOptimizationGoal,
} from '../types/ppa.ts';
import {
  PPA_GOAL_LABELS,
  PPA_OPTIMIZATION_CATEGORY_LABELS,
} from '../data/ppaReferenceDatasets.ts';
import { comparePpaRuns } from '../utils/ppaAnalytics.ts';
import { PpaSubnavHeader } from '../components/ppa/PpaSubnavHeader.tsx';
import { auth } from '../lib/firebase.ts';

interface PpaExperimentsPageProps {
  onNavigate: (path: string) => void;
  runs: PpaDesignRunRecord[];
  activeRun: PpaDesignRunRecord | null;
  onSelectRun: (runId: string) => void;
  experiments: PpaExperimentRecord[];
  onCreateExperiment: (exp: PpaExperimentRecord) => void;
  onUpdateExperiment: (exp: PpaExperimentRecord) => void;
  projectId: number | null;
  projectTitle: string;
}

export const PpaExperimentsPage: React.FC<PpaExperimentsPageProps> = ({
  onNavigate,
  runs,
  activeRun,
  onSelectRun,
  experiments,
  onCreateExperiment,
  onUpdateExperiment,
  projectId,
  projectTitle,
}) => {
  const [originalRunId, setOriginalRunId] = useState(activeRun?.runId ?? runs[0]?.runId ?? '');
  const [modifiedRunId, setModifiedRunId] = useState<string>('');
  const [category, setCategory] = useState<PpaOptimizationCategory>('boolean_simplification');
  const [goal, setGoal] = useState<PpaOptimizationGoal>('min_area');
  const [hypothesisTitle, setHypothesisTitle] = useState(
    'Area-focused ABC mapping & complex AOI/OAI cell restructuring',
  );
  const [toolConfig, setToolConfig] = useState('Yosys opt -full + OpenROAD post-route STA');
  const [dbStatus, setDbStatus] = useState<string | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const orig = runs.find((r) => r.runId === originalRunId) ?? activeRun;
    if (!orig) return;
    const mod = modifiedRunId ? runs.find((r) => r.runId === modifiedRunId) ?? null : null;
    const cmp = mod ? comparePpaRuns(orig, mod) : null;

    let summary = 'Planned experiment — awaiting post-change EDA run under identical constraints.';
    let status: PpaExperimentRecord['executionStatus'] = 'planned';
    if (cmp && mod) {
      if (!cmp.compatibility.compatible) {
        status = 'invalidated';
        summary = `Invalidated comparison: mismatched ${cmp.compatibility.mismatchedFields.join(', ')}.`;
      } else {
        status = 'measured';
        const areaDelta = cmp.deltas.find((d) => d.metricKey === 'area_um2');
        const delayDelta = cmp.deltas.find((d) => d.metricKey === 'critical_path_ns');
        const powerDelta = cmp.deltas.find((d) => d.metricKey === 'total_power_uw');
        summary = `Measured: Area ${areaDelta?.deltaPercent ?? 'N/A'}%, Delay ${delayDelta?.deltaPercent ?? 'N/A'}%, Power ${powerDelta?.deltaPercent ?? 'N/A'}%.`;
      }
    }

    const now = new Date().toISOString();
    const exp: PpaExperimentRecord = {
      experimentId: `exp-${Date.now().toString(36)}`,
      projectId,
      projectTitle,
      designName: orig.lineage.designName,
      originalRunId: orig.runId,
      modifiedRunId: mod?.runId ?? null,
      optimizationCategory: category,
      goal,
      hypothesisTitle: hypothesisTitle.trim() || 'Controlled PPA Experiment',
      toolConfiguration: toolConfig.trim() || orig.lineage.toolName,
      pdkId: orig.lineage.pdkId,
      libraryId: orig.lineage.libraryId,
      timingConstraints: orig.lineage.constraintRef,
      powerConfiguration: `${orig.power.method} (${orig.power.assumptions.activitySource})`,
      executionStatus: status,
      comparisonSummary: summary,
      comparison: cmp,
      originalDesignPreserved: true,
      createdAt: now,
      updatedAt: now,
    };
    onCreateExperiment(exp);
  };

  const handleLinkModifiedRun = (exp: PpaExperimentRecord, nextModifiedId: string) => {
    const orig = runs.find((r) => r.runId === exp.originalRunId);
    const mod = runs.find((r) => r.runId === nextModifiedId);
    if (!orig || !mod) return;
    const cmp = comparePpaRuns(orig, mod);
    const status: PpaExperimentRecord['executionStatus'] = cmp.compatibility.compatible
      ? 'measured'
      : 'invalidated';
    const areaDelta = cmp.deltas.find((d) => d.metricKey === 'area_um2');
    const delayDelta = cmp.deltas.find((d) => d.metricKey === 'critical_path_ns');
    const powerDelta = cmp.deltas.find((d) => d.metricKey === 'total_power_uw');

    onUpdateExperiment({
      ...exp,
      modifiedRunId: mod.runId,
      executionStatus: status,
      comparison: cmp,
      comparisonSummary: cmp.compatibility.compatible
        ? `Measured: Area ${areaDelta?.deltaPercent ?? 'N/A'}%, Delay ${delayDelta?.deltaPercent ?? 'N/A'}%, Power ${powerDelta?.deltaPercent ?? 'N/A'}%.`
        : `Invalidated: mismatched ${cmp.compatibility.mismatchedFields.join(', ')}.`,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSaveExperimentToDb = async (exp: PpaExperimentRecord) => {
    setDbStatus(null);
    const token = auth?.currentUser ? await auth.currentUser.getIdToken() : null;
    if (!token) {
      setDbStatus('Sign in to persist optimization experiments to PostgreSQL.');
      return;
    }
    try {
      const resp = await fetch('/api/ppa/experiments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ experiment: exp }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setDbStatus(data.error || 'Failed to persist experiment.');
        return;
      }
      setDbStatus(`Saved experiment ${data.experimentId} to PostgreSQL.`);
    } catch {
      setDbStatus('Network error while saving experiment.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100">
      <PpaSubnavHeader
        currentPath="/analysis/optimization-experiments"
        onNavigate={onNavigate}
        title="Optimization Experiment Manager"
        subtitle="Controlled A/B PPA experiments tracking original vs modified runs, PDK/constraint parity, and measured outcomes."
        runs={runs}
        activeRun={activeRun}
        onSelectRun={onSelectRun}
      />

      <div className="max-w-7xl mx-auto p-5 space-y-5">
        {dbStatus && (
          <div className="border border-cyan-500/30 bg-cyan-950/20 rounded-lg px-4 py-2 text-xs text-cyan-200">
            {dbStatus}
          </div>
        )}

        {/* New Controlled Experiment Form */}
        <form
          onSubmit={handleCreate}
          className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 space-y-3 text-xs"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <FlaskConical className="w-4 h-4 text-cyan-400" />
              <span>Create Controlled Optimization Experiment</span>
            </div>
            <span className="flex items-center gap-1 text-[11px] font-mono text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" /> Original design always preserved
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="space-y-1">
              <span className="text-slate-400">Original Baseline Run</span>
              <select
                value={originalRunId}
                onChange={(e) => setOriginalRunId(e.target.value)}
                className="w-full bg-[#0B0E14] border border-[#263042] rounded px-2.5 py-1.5 font-mono text-slate-100"
              >
                {runs.map((r) => (
                  <option key={r.runId} value={r.runId}>
                    {r.label} ({r.runId})
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Modified Run (Optional — Link After Measurement)</span>
              <select
                value={modifiedRunId}
                onChange={(e) => setModifiedRunId(e.target.value)}
                className="w-full bg-[#0B0E14] border border-[#263042] rounded px-2.5 py-1.5 font-mono text-slate-100"
              >
                <option value="">None (Pending Measurement)</option>
                {runs.map((r) => (
                  <option key={r.runId} value={r.runId}>
                    {r.label} ({r.runId})
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Optimization Goal &amp; Category</span>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as PpaOptimizationGoal)}
                  className="bg-[#0B0E14] border border-[#263042] rounded px-2 py-1.5 text-slate-100"
                >
                  {(Object.keys(PPA_GOAL_LABELS) as PpaOptimizationGoal[]).map((g) => (
                    <option key={g} value={g}>
                      {PPA_GOAL_LABELS[g]}
                    </option>
                  ))}
                </select>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PpaOptimizationCategory)}
                  className="bg-[#0B0E14] border border-[#263042] rounded px-2 py-1.5 text-slate-100"
                >
                  {(Object.keys(PPA_OPTIMIZATION_CATEGORY_LABELS) as PpaOptimizationCategory[]).map(
                    (cat) => (
                      <option key={cat} value={cat}>
                        {PPA_OPTIMIZATION_CATEGORY_LABELS[cat]}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-slate-400">Experiment Hypothesis / Change Description</span>
              <input
                type="text"
                value={hypothesisTitle}
                onChange={(e) => setHypothesisTitle(e.target.value)}
                className="w-full bg-[#0B0E14] border border-[#263042] rounded px-2.5 py-1.5 text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-400">Tool Configuration / Command Notes</span>
              <input
                type="text"
                value={toolConfig}
                onChange={(e) => setToolConfig(e.target.value)}
                className="w-full bg-[#0B0E14] border border-[#263042] rounded px-2.5 py-1.5 font-mono text-slate-100"
              />
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-medium rounded"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Record Controlled Experiment</span>
            </button>
          </div>
        </form>

        {/* Experiments Ledger */}
        <div className="border border-[#1E2430] bg-[#11151E] rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-[#1E2430] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100">
              Experiment History ({experiments.length})
            </h2>
            <span className="text-[11px] font-mono text-slate-400">
              Status transitions to &quot;measured&quot; only after compatible post-change run linkage
            </span>
          </div>
          {experiments.length === 0 ? (
            <div className="p-6 text-xs text-slate-400 text-center">
              No optimization experiments recorded yet. Create one above or approve a proposal from
              the PPA Optimizer.
            </div>
          ) : (
            <div className="divide-y divide-[#1A202C]">
              {experiments.map((exp) => (
                <div key={exp.experimentId} className="p-4 space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-cyan-300">{exp.experimentId}</span>
                      <span className="text-slate-500">·</span>
                      <span className="font-semibold text-slate-100">{exp.hypothesisTitle}</span>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-[11px]">
                      <span
                        className={
                          exp.executionStatus === 'measured'
                            ? 'text-emerald-400'
                            : exp.executionStatus === 'invalidated'
                              ? 'text-rose-400'
                              : 'text-amber-300'
                        }
                      >
                        {exp.executionStatus.toUpperCase()}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleSaveExperimentToDb(exp)}
                        className="flex items-center gap-1 px-2 py-1 bg-[#141A24] hover:bg-[#1E2838] border border-[#263042] rounded text-slate-200"
                      >
                        <Database className="w-3 h-3" />
                        <span>Persist</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 font-mono text-[11px] text-slate-400">
                    <div>
                      Original Run: <span className="text-slate-200">{exp.originalRunId}</span>
                    </div>
                    <div>
                      Modified Run:{' '}
                      <span className="text-slate-200">{exp.modifiedRunId ?? 'Not linked'}</span>
                    </div>
                    <div>
                      PDK / Lib: {exp.pdkId} / {exp.libraryId}
                    </div>
                  </div>

                  <div className="text-slate-300">{exp.comparisonSummary}</div>

                  {!exp.modifiedRunId && (
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-slate-500">Link measured run:</span>
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          if (e.target.value) handleLinkModifiedRun(exp, e.target.value);
                        }}
                        className="bg-[#0B0E14] border border-[#263042] rounded px-2 py-1 font-mono text-[11px] text-slate-200"
                      >
                        <option value="">Select post-change run…</option>
                        {runs
                          .filter((r) => r.runId !== exp.originalRunId)
                          .map((r) => (
                            <option key={r.runId} value={r.runId}>
                              {r.label} ({r.runId})
                            </option>
                          ))}
                      </select>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
