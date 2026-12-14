import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Cpu,
  Plus,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react';
import { LmsSubnavHeader } from '../components/lms/LmsSubnavHeader.tsx';
import {
  fetchAssessmentDetailApi,
  fetchLmsCatalog,
  submitAssessmentApi,
} from '../utils/lmsApi.ts';
import type {
  LmsAssessmentAttemptRecord,
  LmsAssessmentDetail,
  LmsAssessmentSummary,
} from '../types/lms.ts';
import type { CircuitGraph, GateType } from '../engine/digitalLogic/types.ts';
import { validateCircuit } from '../engine/digitalLogic/validator.ts';
import { getNodePins } from '../engine/digitalLogic/gates.ts';

interface AssessmentDashboardPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isAuthenticated: boolean;
  onSignIn: () => void;
  isAdminOrInstructor?: boolean;
}

const ALL_GATE_TYPES: GateType[] = ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'];

const TYPE_LABEL: Record<string, string> = {
  quiz: 'Topic Quiz',
  hdl_coding: 'HDL Coding',
  circuit_design: 'Circuit Design',
  concept: 'VLSI Concepts',
};

export function AssessmentDashboardPage({
  currentPath,
  onNavigate,
  isAuthenticated,
  onSignIn,
  isAdminOrInstructor = false,
}: AssessmentDashboardPageProps) {
  const [summaries, setSummaries] = useState<LmsAssessmentSummary[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('');
  const [detail, setDetail] = useState<LmsAssessmentDetail | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latestAttempt, setLatestAttempt] = useState<LmsAssessmentAttemptRecord | null>(null);

  // Answers state across all 4 assessment modes
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [hdlCode, setHdlCode] = useState('');
  const [circuitGraph, setCircuitGraph] = useState<CircuitGraph>({ nodes: [], wires: [] });
  const [wireSrc, setWireSrc] = useState('');
  const [wireDst, setWireDst] = useState('');

  const loadSummaries = () => {
    setLoadingList(true);
    fetchLmsCatalog()
      .then((res) => {
        setSummaries(res.assessments);
        if (res.assessments.length > 0 && !selectedSlug) {
          setSelectedSlug(res.assessments[0].slug);
        }
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Failed to load assessments.'),
      )
      .finally(() => setLoadingList(false));
  };

  useEffect(() => {
    loadSummaries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || !selectedSlug) {
      setDetail(null);
      return;
    }
    let cancelled = false;
    setLoadingDetail(true);
    setError(null);
    setLatestAttempt(null);
    setAnswers({});
    fetchAssessmentDetailApi(selectedSlug)
      .then((res) => {
        if (cancelled) return;
        setDetail(res);
        setHdlCode(res.config.starterVerilog ?? '');
        if (res.config.starterGraph) {
          setCircuitGraph(structuredClone(res.config.starterGraph));
        } else {
          setCircuitGraph({ nodes: [], wires: [] });
        }
        setWireSrc('');
        setWireDst('');
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load assessment details.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedSlug, isAuthenticated]);

  const handleAddGate = (gateType: GateType) => {
    const count = circuitGraph.nodes.filter((n) => n.kind === 'GATE').length + 1;
    const id = `g_${gateType.toLowerCase()}_${Date.now().toString(36)}_${count}`;
    setCircuitGraph((prev) => ({
      ...prev,
      nodes: [
        ...prev.nodes,
        {
          id,
          kind: 'GATE',
          label: `${gateType}_${count}`,
          gateType,
          position: { x: 240, y: 60 + (count - 1) * 70 },
        },
      ],
    }));
  };

  const handleRemoveGate = (nodeId: string) => {
    setCircuitGraph((prev) => ({
      nodes: prev.nodes.filter((n) => n.id !== nodeId),
      wires: prev.wires.filter((w) => w.sourceNodeId !== nodeId && w.targetNodeId !== nodeId),
    }));
  };

  const handleAddWire = () => {
    if (!wireSrc || !wireDst) return;
    const [sourceNodeId, sourcePinId] = wireSrc.split(':');
    const [targetNodeId, targetPinId] = wireDst.split(':');
    if (!sourceNodeId || !sourcePinId || !targetNodeId || !targetPinId) return;
    setCircuitGraph((prev) => ({
      ...prev,
      wires: [
        ...prev.wires.filter(
          (w) => !(w.targetNodeId === targetNodeId && w.targetPinId === targetPinId),
        ),
        {
          id: `w_${Date.now().toString(36)}_${prev.wires.length}`,
          sourceNodeId,
          sourcePinId,
          targetNodeId,
          targetPinId,
        },
      ],
    }));
    setWireSrc('');
    setWireDst('');
  };

  const handleRemoveWire = (wireId: string) => {
    setCircuitGraph((prev) => ({
      ...prev,
      wires: prev.wires.filter((w) => w.id !== wireId),
    }));
  };

  const handleSubmit = async () => {
    if (!detail) return;
    setSubmitting(true);
    setError(null);
    try {
      const payload =
        detail.assessment.assessmentType === 'hdl_coding'
          ? { verilogCode: hdlCode }
          : detail.assessment.assessmentType === 'circuit_design'
            ? { circuitGraph }
            : { answers };

      const res = await submitAssessmentApi(detail.assessment.slug, payload);
      setLatestAttempt(res.attempt);
      loadSummaries();
      const refreshed = await fetchAssessmentDetailApi(detail.assessment.slug);
      setDetail(refreshed);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const circuitSourcePins = circuitGraph.nodes.flatMap((node) =>
    getNodePins(node)
      .filter((p) => p.direction === 'output')
      .map((p) => ({ key: `${node.id}:${p.id}`, label: `${node.label}.${p.label}` })),
  );
  const circuitTargetPins = circuitGraph.nodes.flatMap((node) =>
    getNodePins(node)
      .filter((p) => p.direction === 'input')
      .map((p) => ({ key: `${node.id}:${p.id}`, label: `${node.label}.${p.label}` })),
  );
  const circuitValidation =
    detail?.assessment.assessmentType === 'circuit_design'
      ? validateCircuit(circuitGraph)
      : null;

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200 pb-12">
      <LmsSubnavHeader
        currentPath={currentPath}
        onNavigate={onNavigate}
        title="VLSI Assessments & Automated Verification"
        subtitle="Server-graded topic quizzes, Stage 6.3 HDL coding assessments, truth-table circuit design challenges, and VLSI concept checks."
        isAdminOrInstructor={isAdminOrInstructor}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {error && (
          <div className="mb-4 p-3 bg-[#1B1216] border border-red-900/60 text-red-300 text-xs rounded">
            {error}
          </div>
        )}

        {!isAuthenticated ? (
          <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-8 text-center max-w-xl mx-auto">
            <ClipboardCheck className="w-10 h-10 text-[#38BDF8] mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-slate-100">
              Sign In to Take Server-Graded Assessments
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              All quiz scores, HDL functional testbench results, circuit truth-table verifications,
              and retake histories are validated server-side and linked to your account.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="mt-5 px-4 py-2 text-xs font-medium bg-[#1D4ED8] hover:bg-[#2563EB] text-white rounded"
            >
              Sign In with Google
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Assessment Selector List */}
            <div className="lg:col-span-4 space-y-2.5">
              {loadingList ? (
                <div className="h-64 bg-[#11151E] border border-[#1E2534] rounded-md animate-pulse" />
              ) : (
                summaries.map((item) => {
                  const active = selectedSlug === item.slug;
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => setSelectedSlug(item.slug)}
                      className={`w-full text-left p-4 rounded-md border transition-colors ${
                        active
                          ? 'bg-[#131C2B] border-[#38BDF8]'
                          : 'bg-[#11151E] border-[#1E2534] hover:border-[#2E3A52]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                        <span className="text-[#38BDF8]">
                          {TYPE_LABEL[item.assessmentType] ?? item.assessmentType}
                        </span>
                        <span
                          className={
                            item.latestStatus === 'passed'
                              ? 'text-emerald-400'
                              : item.latestStatus === 'failed'
                                ? 'text-red-400'
                                : item.latestStatus === 'tool_unavailable'
                                  ? 'text-amber-400'
                                  : 'text-slate-500'
                          }
                        >
                          {item.latestStatus === 'not_started'
                            ? 'Not Attempted'
                            : item.latestStatus.toUpperCase()}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-slate-100 mt-1">{item.title}</h3>
                      <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span>Pass: {item.passingPercent}%</span>
                        <span>
                          Attempts: {item.attemptsUsed}/{item.maxAttempts}
                        </span>
                        <span>
                          Best: {item.bestScorePercent !== null ? `${item.bestScorePercent}%` : '—'}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Active Assessment Runner */}
            <div className="lg:col-span-8 space-y-5">
              {loadingDetail ? (
                <div className="h-80 bg-[#11151E] border border-[#1E2534] rounded-md animate-pulse" />
              ) : detail ? (
                <>
                  <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-6 space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1E2534] pb-4">
                      <div>
                        <div className="text-xs font-mono text-[#38BDF8]">
                          {TYPE_LABEL[detail.assessment.assessmentType]} •{' '}
                          {detail.assessment.difficulty} • Passing Threshold:{' '}
                          {detail.assessment.passingPercent}%
                        </div>
                        <h2 className="text-xl font-semibold text-slate-100 mt-1">
                          {detail.assessment.title}
                        </h2>
                        <p className="text-xs text-slate-400 mt-1">
                          Remaining retakes: {detail.assessment.attemptsRemaining} of{' '}
                          {detail.assessment.maxAttempts} • Graded strictly server-side (Automated
                          Verification).
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={submitting || detail.assessment.attemptsRemaining === 0}
                        onClick={handleSubmit}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1D4ED8] hover:bg-[#2563EB] disabled:opacity-50 text-white rounded shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {submitting ? 'Evaluating...' : 'Submit for Grading'}
                      </button>
                    </div>

                    {/* MODE A & D: Objective Quiz / VLSI Concept Runner */}
                    {(detail.assessment.assessmentType === 'quiz' ||
                      detail.assessment.assessmentType === 'concept') && (
                      <div className="space-y-4">
                        {detail.questions.map((q, idx) => (
                          <div
                            key={q.id}
                            className="p-4 bg-[#0D1119] border border-[#1E2534] rounded space-y-2.5"
                          >
                            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                              <span>
                                Q{idx + 1} • {q.topicTag}
                              </span>
                              <span>{q.points} pts</span>
                            </div>
                            <p className="text-sm text-slate-100">{q.prompt}</p>

                            {q.questionType === 'mcq' && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {q.options.map((opt, optIdx) => {
                                  const selected = answers[String(q.id)] === optIdx;
                                  return (
                                    <button
                                      key={optIdx}
                                      type="button"
                                      onClick={() =>
                                        setAnswers((prev) => ({ ...prev, [String(q.id)]: optIdx }))
                                      }
                                      className={`text-left px-3 py-2 text-xs rounded border transition-colors ${
                                        selected
                                          ? 'bg-[#162235] border-[#38BDF8] text-[#38BDF8]'
                                          : 'bg-[#11151E] border-[#253147] text-slate-300 hover:border-slate-500'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {q.questionType === 'true_false' && (
                              <div className="flex gap-2">
                                {[
                                  { label: 'True', val: true },
                                  { label: 'False', val: false },
                                ].map((item) => {
                                  const selected = answers[String(q.id)] === item.val;
                                  return (
                                    <button
                                      key={item.label}
                                      type="button"
                                      onClick={() =>
                                        setAnswers((prev) => ({
                                          ...prev,
                                          [String(q.id)]: item.val,
                                        }))
                                      }
                                      className={`px-4 py-2 text-xs rounded border ${
                                        selected
                                          ? 'bg-[#162235] border-[#38BDF8] text-[#38BDF8]'
                                          : 'bg-[#11151E] border-[#253147] text-slate-300'
                                      }`}
                                    >
                                      {item.label}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {(q.questionType === 'fill_blank' ||
                              q.questionType === 'numerical') && (
                              <input
                                type={q.questionType === 'numerical' ? 'number' : 'text'}
                                step="any"
                                value={String(answers[String(q.id)] ?? '')}
                                onChange={(e) =>
                                  setAnswers((prev) => ({
                                    ...prev,
                                    [String(q.id)]: e.target.value,
                                  }))
                                }
                                placeholder={
                                  q.questionType === 'numerical'
                                    ? 'Enter numeric answer...'
                                    : 'Type exact answer...'
                                }
                                className="w-full sm:w-72 bg-[#080B10] border border-[#243044] rounded px-3 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-[#38BDF8]"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* MODE B: HDL Coding Assessment Runner */}
                    {detail.assessment.assessmentType === 'hdl_coding' && (
                      <div className="space-y-3">
                        <div className="p-4 bg-[#0D1119] border border-[#1E2534] rounded space-y-1.5">
                          <div className="text-xs font-mono text-[#38BDF8] flex items-center gap-1.5">
                            <Code2 className="w-4 h-4" /> Specification (Module:{' '}
                            {detail.config.moduleName})
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {detail.config.specificationSummary}
                          </p>
                          <p className="text-[11px] text-amber-300">
                            Grading Policy: Compilation alone does NOT earn full credit. Your module
                            must pass all locked testbench output checks via Stage 6.3 Icarus Verilog.
                          </p>
                        </div>
                        <textarea
                          value={hdlCode}
                          onChange={(e) => setHdlCode(e.target.value)}
                          rows={14}
                          spellCheck={false}
                          className="w-full bg-[#080B10] border border-[#243044] rounded p-4 text-xs font-mono text-slate-200 focus:outline-none focus:border-[#38BDF8]"
                        />
                      </div>
                    )}

                    {/* MODE C: Circuit Design Assessment Builder */}
                    {detail.assessment.assessmentType === 'circuit_design' && (
                      <div className="space-y-4">
                        <div className="p-4 bg-[#0D1119] border border-[#1E2534] rounded space-y-1.5">
                          <div className="text-xs font-mono text-[#38BDF8] flex items-center gap-1.5">
                            <Cpu className="w-4 h-4" /> Circuit Specification
                          </div>
                          <p className="text-xs text-slate-300">
                            {detail.config.specificationSummary}
                          </p>
                          {detail.config.allowedGates && (
                            <p className="text-[11px] font-mono text-amber-300">
                              Constraint: Only [{detail.config.allowedGates.join(', ')}] gates
                              allowed.
                            </p>
                          )}
                        </div>

                        {/* Gate Palette */}
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs text-slate-400">Add Gate:</span>
                          {(detail.config.allowedGates ?? ALL_GATE_TYPES).map((gt) => (
                            <button
                              key={gt}
                              type="button"
                              onClick={() => handleAddGate(gt)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono bg-[#141C2B] hover:bg-[#1E2B42] border border-[#283854] text-slate-200 rounded"
                            >
                              <Plus className="w-3 h-3" /> {gt}
                            </button>
                          ))}
                        </div>

                        {/* Active Nodes & Gates */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="p-3 bg-[#0D1119] border border-[#1E2534] rounded space-y-2">
                            <h4 className="text-xs font-mono text-slate-400">
                              Circuit Nodes ({circuitGraph.nodes.length})
                            </h4>
                            <div className="space-y-1.5 max-h-48 overflow-y-auto">
                              {circuitGraph.nodes.map((node) => (
                                <div
                                  key={node.id}
                                  className="flex items-center justify-between px-2.5 py-1.5 bg-[#11151E] border border-[#1E2534] rounded text-xs font-mono"
                                >
                                  <span>
                                    <span className="text-[#38BDF8]">{node.kind}</span>{' '}
                                    {node.label}
                                  </span>
                                  {node.kind === 'GATE' && (
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveGate(node.id)}
                                      className="text-slate-500 hover:text-red-400"
                                      aria-label={`Remove ${node.label}`}
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Wire Connection Builder */}
                          <div className="p-3 bg-[#0D1119] border border-[#1E2534] rounded space-y-2.5">
                            <h4 className="text-xs font-mono text-slate-400">
                              Wire Connections ({circuitGraph.wires.length})
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              <select
                                value={wireSrc}
                                onChange={(e) => setWireSrc(e.target.value)}
                                className="flex-1 bg-[#080B10] border border-[#243044] rounded px-2 py-1 text-xs font-mono text-slate-200"
                              >
                                <option value="">Driver pin...</option>
                                {circuitSourcePins.map((p) => (
                                  <option key={p.key} value={p.key}>
                                    {p.label}
                                  </option>
                                ))}
                              </select>
                              <select
                                value={wireDst}
                                onChange={(e) => setWireDst(e.target.value)}
                                className="flex-1 bg-[#080B10] border border-[#243044] rounded px-2 py-1 text-xs font-mono text-slate-200"
                              >
                                <option value="">Target pin...</option>
                                {circuitTargetPins.map((p) => (
                                  <option key={p.key} value={p.key}>
                                    {p.label}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={handleAddWire}
                                className="px-2.5 py-1 text-xs bg-[#162235] border border-[#2B486B] text-[#38BDF8] rounded"
                              >
                                Wire
                              </button>
                            </div>
                            <div className="space-y-1 max-h-36 overflow-y-auto">
                              {circuitGraph.wires.map((w) => {
                                const srcNode = circuitGraph.nodes.find(
                                  (n) => n.id === w.sourceNodeId,
                                );
                                const dstNode = circuitGraph.nodes.find(
                                  (n) => n.id === w.targetNodeId,
                                );
                                return (
                                  <div
                                    key={w.id}
                                    className="flex items-center justify-between px-2 py-1 bg-[#11151E] border border-[#1E2534] rounded text-[11px] font-mono text-slate-300"
                                  >
                                    <span>
                                      {srcNode?.label}.{w.sourcePinId} -&gt; {dstNode?.label}.
                                      {w.targetPinId}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveWire(w.id)}
                                      className="text-slate-500 hover:text-red-400"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {circuitValidation && (
                          <div
                            className={`p-3 rounded border text-xs ${
                              circuitValidation.isValid
                                ? 'bg-[#10241D] border-emerald-800/70 text-emerald-300'
                                : 'bg-[#1F1A12] border-amber-900/60 text-amber-300'
                            }`}
                          >
                            {circuitValidation.isValid
                              ? 'Connectivity Check Passed: All gate inputs and primary outputs are cleanly driven. Ready to submit for exhaustive truth-table verification.'
                              : `Connectivity Issues (${circuitValidation.issues.length}): ${circuitValidation.issues
                                  .slice(0, 2)
                                  .map((i) => i.title)
                                  .join(' • ')}`}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Latest Submission Grading Report */}
                  {latestAttempt && (
                    <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {latestAttempt.status === 'passed' ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : latestAttempt.status === 'tool_unavailable' ? (
                            <AlertTriangle className="w-5 h-5 text-amber-400" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-400" />
                          )}
                          <div>
                            <h3 className="text-sm font-semibold text-slate-100">
                              Result: {latestAttempt.status.toUpperCase()} —{' '}
                              {latestAttempt.scorePercent}% ({latestAttempt.earnedPoints}/
                              {latestAttempt.totalPoints} pts)
                            </h3>
                            <p className="text-[11px] font-mono text-slate-400">
                              Evaluation Source: {latestAttempt.evaluationSource} • Attempt #
                              {latestAttempt.attemptNumber}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        {latestAttempt.feedback.map((f, idx) => (
                          <div
                            key={idx}
                            className="p-3 bg-[#0D1119] border border-[#1E2534] rounded text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between font-mono">
                              <span className={f.correct ? 'text-emerald-400' : 'text-red-400'}>
                                {f.correct ? 'PASS' : 'MISS'} • {f.label}
                              </span>
                              <span className="text-slate-400">
                                {f.earnedPoints}/{f.maxPoints} pts
                              </span>
                            </div>
                            <p className="text-slate-300">{f.explanation}</p>
                            {f.correctAnswerDisplay && (
                              <p className="text-cyan-300 font-mono text-[11px]">
                                Expected Answer: {f.correctAnswerDisplay}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>

                      {latestAttempt.executionLog && (
                        <pre className="p-3 bg-[#080B10] border border-[#1B2333] rounded text-[11px] font-mono text-slate-400 overflow-x-auto whitespace-pre-wrap">
                          {latestAttempt.executionLog}
                        </pre>
                      )}
                    </div>
                  )}

                  {/* Submission History */}
                  {detail.history.length > 0 && (
                    <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-5">
                      <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
                        Attempt History ({detail.history.length})
                      </h3>
                      <div className="divide-y divide-[#1E2534] text-xs">
                        {detail.history.map((h) => (
                          <div
                            key={h.id}
                            className="py-2 flex items-center justify-between gap-2 font-mono"
                          >
                            <span className="text-slate-300">Attempt #{h.attemptNumber}</span>
                            <span
                              className={
                                h.status === 'passed'
                                  ? 'text-emerald-400'
                                  : h.status === 'tool_unavailable'
                                    ? 'text-amber-400'
                                    : 'text-red-400'
                              }
                            >
                              {h.status.toUpperCase()} ({h.scorePercent}%)
                            </span>
                            <span className="text-slate-500 text-[11px]">
                              {new Date(h.createdAt).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
