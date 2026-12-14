import React, { useMemo, useState } from 'react';
import { CheckSquare, FlaskConical, ShieldCheck, Sliders } from 'lucide-react';
import type {
  PpaDesignRunRecord,
  PpaExperimentRecord,
  PpaOptimizationCategory,
  PpaOptimizationGoal,
} from '../types/ppa.ts';
import {
  PPA_BENCHMARK_CIRCUITS,
  PPA_GOAL_LABELS,
  PPA_OPTIMIZATION_CATALOG,
  PPA_OPTIMIZATION_CATEGORY_LABELS,
} from '../data/ppaReferenceDatasets.ts';
import { PpaSubnavHeader } from '../components/ppa/PpaSubnavHeader.tsx';
import { PpaAiExplainPanel } from '../components/ppa/PpaAiExplainPanel.tsx';

interface PpaOptimizerPageProps {
  onNavigate: (path: string) => void;
  runs: PpaDesignRunRecord[];
  activeRun: PpaDesignRunRecord | null;
  onSelectRun: (runId: string) => void;
  onCreateExperiment: (exp: PpaExperimentRecord) => void;
  projectId: number | null;
  projectTitle: string;
}

export const PpaOptimizerPage: React.FC<PpaOptimizerPageProps> = ({
  onNavigate,
  runs,
  activeRun,
  onSelectRun,
  onCreateExperiment,
  projectId,
  projectTitle,
}) => {
  const [selectedGoal, setSelectedGoal] = useState<PpaOptimizationGoal | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<PpaOptimizationCategory | 'all'>('all');
  const [approvedNotice, setApprovedNotice] = useState<string | null>(null);

  const filteredProposals = useMemo(() => {
    return PPA_OPTIMIZATION_CATALOG.filter((item) => {
      if (selectedGoal !== 'all' && item.goal !== selectedGoal) return false;
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      return true;
    });
  }, [selectedGoal, selectedCategory]);

  const handleApproveProposal = (
    item: (typeof PPA_OPTIMIZATION_CATALOG)[number],
  ) => {
    if (!activeRun) return;
    const now = new Date().toISOString();
    const exp: PpaExperimentRecord = {
      experimentId: `exp-${Date.now().toString(36)}`,
      projectId,
      projectTitle,
      designName: activeRun.lineage.designName,
      originalRunId: activeRun.runId,
      modifiedRunId: null,
      optimizationCategory: item.category,
      goal: item.goal,
      hypothesisTitle: item.title,
      toolConfiguration: item.requiredToolOrConfig,
      pdkId: activeRun.lineage.pdkId,
      libraryId: activeRun.lineage.libraryId,
      timingConstraints: activeRun.lineage.constraintRef,
      powerConfiguration: `${activeRun.power.method} (${activeRun.power.assumptions.activitySource})`,
      executionStatus: 'planned',
      comparisonSummary:
        'Pending post-change EDA measurement run under identical PDK, library, and SDC constraints.',
      comparison: null,
      originalDesignPreserved: true,
      createdAt: now,
      updatedAt: now,
    };
    onCreateExperiment(exp);
    setApprovedNotice(
      `Created controlled experiment ${exp.experimentId} preserving baseline ${activeRun.runId}. Attach a measured post-change run in Optimization Experiments to verify impact.`,
    );
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100">
      <PpaSubnavHeader
        currentPath="/analysis/ppa-optimizer"
        onNavigate={onNavigate}
        title="Multi-Objective PPA Optimization"
        subtitle="Structured optimization hypotheses with explicit trade-offs, validation gates, and original-design preservation."
        runs={runs}
        activeRun={activeRun}
        onSelectRun={onSelectRun}
      />

      <div className="max-w-7xl mx-auto p-5 space-y-5">
        {/* Strict Measurement Gate Banner */}
        <div className="border border-cyan-500/25 bg-[#101724] rounded-lg px-4 py-3 text-xs text-slate-300 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <span>
            Every optimization proposal below is an <strong className="text-slate-100">unverified engineering hypothesis</strong>{' '}
            until you approve an experiment, execute the modified RTL/flow on the same PDK &amp;
            constraints, and compare measured tool reports. Original designs are never overwritten.
          </span>
        </div>

        {approvedNotice && (
          <div className="border border-emerald-500/35 bg-emerald-950/20 rounded-lg px-4 py-3 text-xs text-emerald-200 flex flex-wrap items-center justify-between gap-2">
            <span>{approvedNotice}</span>
            <button
              type="button"
              onClick={() => onNavigate('/analysis/optimization-experiments')}
              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-medium rounded"
            >
              Open Experiment Manager
            </button>
          </div>
        )}

        {/* Goal & Category Filter Controls */}
        <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400 mr-1" />
            <span className="text-xs text-slate-400 mr-1">Goal:</span>
            {(['all', 'min_area', 'max_performance', 'low_power', 'balanced'] as const).map(
              (goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => setSelectedGoal(goal)}
                  className={`px-2.5 py-1 text-xs rounded border whitespace-nowrap ${
                    selectedGoal === goal
                      ? 'bg-[#172133] text-cyan-300 border-cyan-500/40'
                      : 'bg-[#0D1119] text-slate-400 border-[#222B3B] hover:text-slate-200'
                  }`}
                >
                  {goal === 'all' ? 'All Goals' : PPA_GOAL_LABELS[goal]}
                </button>
              ),
            )}
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-400">
            <span>Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) =>
                setSelectedCategory(e.target.value as PpaOptimizationCategory | 'all')
              }
              className="bg-[#0B0E14] border border-[#263042] rounded px-2.5 py-1 text-xs text-slate-100"
            >
              <option value="all">All 9 Categories</option>
              {(Object.keys(PPA_OPTIMIZATION_CATEGORY_LABELS) as PpaOptimizationCategory[]).map(
                (cat) => (
                  <option key={cat} value={cat}>
                    {PPA_OPTIMIZATION_CATEGORY_LABELS[cat]}
                  </option>
                ),
              )}
            </select>
          </label>
        </div>

        {/* Optimization Proposal Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredProposals.map((item, idx) => (
            <div
              key={`${item.category}-${idx}`}
              className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="text-cyan-300">{PPA_GOAL_LABELS[item.goal]}</span>
                  <span className="text-slate-400">
                    {PPA_OPTIMIZATION_CATEGORY_LABELS[item.category]} · Baseline:{' '}
                    {activeRun?.runId ?? 'None'}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-100">{item.title}</h3>
                <div className="space-y-1.5 text-xs text-slate-300">
                  <div>
                    <span className="text-slate-500">Proposed Change:</span> {item.proposedChange}
                  </div>
                  <div>
                    <span className="text-slate-500">Engineering Reason:</span> {item.reason}
                  </div>
                  <div>
                    <span className="text-amber-300">Expected Benefit (Hypothesis):</span>{' '}
                    {item.expectedBenefit}
                  </div>
                  <div>
                    <span className="text-rose-300">Possible Trade-Offs:</span>{' '}
                    {item.possibleTradeOffs}
                  </div>
                  <div className="font-mono text-[11px] text-slate-400">
                    Tool / Config: {item.requiredToolOrConfig}
                  </div>
                </div>
                <div className="pt-2 border-t border-[#1A202C]">
                  <div className="text-[11px] font-semibold text-slate-400 mb-1 flex items-center gap-1">
                    <CheckSquare className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Validation Requirements</span>
                  </div>
                  <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-300">
                    {item.validationRequirements.map((req, rIdx) => (
                      <li key={rIdx}>{req}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-2 border-t border-[#1A202C] flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-slate-500">
                  Requires user approval · Preserves baseline
                </span>
                <button
                  type="button"
                  disabled={!activeRun}
                  onClick={() => handleApproveProposal(item)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-cyan-600 hover:bg-cyan-500 text-slate-950 rounded disabled:opacity-50"
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>Approve &amp; Create Experiment</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* 6 Standard Benchmark Test Circuits */}
        <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4">
          <h2 className="text-sm font-semibold text-slate-100 mb-3">
            Stage 6.18 Standard PPA Benchmark Circuits (Combinational &amp; Sequential)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {PPA_BENCHMARK_CIRCUITS.map((c) => (
              <div
                key={c.id}
                className="border border-[#1E2430] bg-[#0D1119] rounded p-3 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between font-mono">
                  <span className="text-slate-100 font-medium">{c.name}</span>
                  <span className="text-[10px] text-cyan-400">{c.category}</span>
                </div>
                <p className="text-slate-400 text-[11px]">{c.summary}</p>
                <pre className="bg-[#0B0E14] border border-[#1A202C] rounded p-2 text-[10px] font-mono text-slate-300 overflow-x-auto max-h-28">
                  {c.verilogCode}
                </pre>
              </div>
            ))}
          </div>
        </div>

        <PpaAiExplainPanel run={activeRun} />
      </div>
    </div>
  );
};
