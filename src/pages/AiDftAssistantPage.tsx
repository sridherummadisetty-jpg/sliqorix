import { useEffect, useMemo, useState } from 'react';
import { ScanLine, Send } from 'lucide-react';
import { AiSubnavHeader } from '../components/ai/AiSubnavHeader.tsx';
import { AiResponsePanel } from '../components/ai/AiResponsePanel.tsx';
import type {
  AiAssistantStructuredResponse,
  AiProviderStatusResponse,
  AiSharedProjectContext,
} from '../types/aiAssistant.ts';
import type { AtpgRunResult, ScanInsertionRunResult } from '../types/dft.ts';
import type { BistRunRecord } from '../types/bist.ts';
import type { FaultSimulationRunRecord } from '../types/faultAnalysis.ts';
import {
  callAiEndpoint,
  DEFAULT_AI_PRIVACY,
  fetchAiProviderStatus,
} from '../utils/aiClient.ts';

interface AiDftAssistantPageProps {
  onNavigate: (path: string) => void;
  projectContext: AiSharedProjectContext;
  scanRuns: ScanInsertionRunResult[];
  atpgRuns: AtpgRunResult[];
  bistRuns: BistRunRecord[];
  faultRuns: FaultSimulationRunRecord[];
}

interface SelectableDftArtifact {
  id: string;
  label: string;
  sourceModule: string;
  executionMode: 'educational_simulation' | 'eda_tool_backed';
  summaryText: string;
  payloadJson: string;
}

export function AiDftAssistantPage({
  onNavigate,
  projectContext,
  scanRuns,
  atpgRuns,
  bistRuns,
  faultRuns,
}: AiDftAssistantPageProps) {
  const [providerStatus, setProviderStatus] = useState<AiProviderStatusResponse | null>(null);
  const [selectedId, setSelectedId] = useState<string>('custom');
  const [customMode, setCustomMode] = useState<'educational_simulation' | 'eda_tool_backed'>(
    'educational_simulation',
  );
  const [customReport, setCustomReport] = useState('');
  const [question, setQuestion] = useState(
    'Explain these DFT / BIST / Fault Simulation results clearly, distinguishing modeled fault coverage from actual silicon defects and identifying concrete testability improvements.',
  );
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AiAssistantStructuredResponse | null>(null);

  useEffect(() => {
    void fetchAiProviderStatus().then(setProviderStatus);
  }, []);

  const artifacts = useMemo<SelectableDftArtifact[]>(() => {
    const list: SelectableDftArtifact[] = [];

    for (const run of scanRuns) {
      list.push({
        id: `scan:${run.jobId}`,
        label: `Stage 6.14 Scan Insertion — ${run.lineage.topModule} (${run.chains.length} chains, ${run.insertedScanCellCount} scan FFs)`,
        sourceModule: 'Stage 6.14 Scan Insertion',
        executionMode: 'eda_tool_backed',
        summaryText: `Status=${run.status}, Tool=${run.toolName ?? 'unavailable'}, Chains=${run.chains.length}, InsertedScanCells=${run.insertedScanCellCount}, OrigSeq=${run.originalSequentialCount}`,
        payloadJson: JSON.stringify(
          {
            source: 'Stage 6.14 Scan Insertion (EDA Tool-Backed)',
            jobId: run.jobId,
            status: run.status,
            toolName: run.toolName,
            topModule: run.lineage.topModule,
            originalSequentialCount: run.originalSequentialCount,
            insertedScanCellCount: run.insertedScanCellCount,
            chainCount: run.chains.length,
            estimatedAreaDeltaUm2: run.estimatedAreaDeltaUm2,
            systemMessage: run.systemMessage,
          },
          null,
          2,
        ),
      });
    }

    for (const run of atpgRuns) {
      list.push({
        id: `atpg:${run.jobId}`,
        label: `Stage 6.14 ATPG — ${run.lineage.topModule} (${run.patternCount} patterns, FC=${run.coverage.faultCoveragePercent ?? 'N/A'}%)`,
        sourceModule: 'Stage 6.14 ATPG',
        executionMode: 'eda_tool_backed',
        summaryText: `Status=${run.status}, Tool=${run.toolName ?? 'unavailable'}, Model=${run.config.faultModel}, Patterns=${run.patternCount}, FC=${run.coverage.faultCoveragePercent ?? 'N/A'}%, TC=${run.coverage.testCoveragePercent ?? 'N/A'}%`,
        payloadJson: JSON.stringify(
          {
            source: 'Stage 6.14 ATPG (EDA Tool-Backed)',
            jobId: run.jobId,
            status: run.status,
            toolName: run.toolName,
            faultModel: run.config.faultModel,
            patternCount: run.patternCount,
            coverage: {
              totalModeledFaults: run.coverage.totalModeledFaults,
              detectedFaults: run.coverage.detectedFaults,
              undetectedFaults: run.coverage.undetectedFaults,
              abortedFaults: run.coverage.abortedFaults,
              untestableFaults: run.coverage.untestableFaults,
              faultCoveragePercent: run.coverage.faultCoveragePercent,
              testCoveragePercent: run.coverage.testCoveragePercent,
            },
          },
          null,
          2,
        ),
      });
    }

    for (const run of bistRuns) {
      const mode: 'educational_simulation' | 'eda_tool_backed' =
        run.executionMode === 'eda_implementation' ? 'eda_tool_backed' : 'educational_simulation';
      list.push({
        id: `bist:${run.bistRunId}`,
        label: `Stage 6.15 ${run.bistType.toUpperCase()} — ${run.designTitle} (${run.cyclesExecuted} cycles, ${run.passed === null ? run.completionStatus : run.passed ? 'PASS' : 'FAIL'})`,
        sourceModule: `Stage 6.15 ${run.bistType.toUpperCase()}`,
        executionMode: mode,
        summaryText: `Mode=${mode}, Type=${run.bistType}, Tool=${run.toolName}, Cycles=${run.cyclesExecuted}, Passed=${String(run.passed)}, Failures=${run.detectedFailureCount}`,
        payloadJson: JSON.stringify(
          {
            source: `Stage 6.15 ${run.bistType.toUpperCase()}`,
            executionMode: mode,
            bistRunId: run.bistRunId,
            designTitle: run.designTitle,
            toolName: run.toolName,
            cyclesExecuted: run.cyclesExecuted,
            passed: run.passed,
            expectedSignature: run.expectedSignature,
            actualSignature: run.actualSignature,
            detectedFailureCount: run.detectedFailureCount,
            failureAddresses: run.failureAddresses,
            configuration: run.configuration,
            notes: run.notes,
          },
          null,
          2,
        ),
      });
    }

    for (const run of faultRuns) {
      list.push({
        id: `fault:${run.runId}`,
        label: `Stage 6.16 Fault Sim (${run.faultCategory}) — ${run.lineage.designTitle} (FC=${run.coverage.faultCoveragePercent ?? 'N/A'}%)`,
        sourceModule: 'Stage 6.16 Fault Simulation',
        executionMode: run.executionMode,
        summaryText: `Mode=${run.executionMode}, Category=${run.faultCategory}, Total=${run.coverage.totalModeledFaults}, Detected=${run.coverage.detectedFaults}, Undetected=${run.coverage.undetectedFaults}, Aborted=${run.coverage.abortedFaults}, FC=${run.coverage.faultCoveragePercent ?? 'N/A'}%`,
        payloadJson: JSON.stringify(
          {
            source: 'Stage 6.16 Fault Simulation',
            executionMode: run.executionMode,
            runId: run.runId,
            designTitle: run.lineage.designTitle,
            faultCategory: run.faultCategory,
            toolName: run.toolName,
            coverage: {
              totalModeledFaults: run.coverage.totalModeledFaults,
              totalSimulatedFaults: run.coverage.totalSimulatedFaults,
              detectedFaults: run.coverage.detectedFaults,
              undetectedFaults: run.coverage.undetectedFaults,
              untestableFaults: run.coverage.untestableFaults,
              abortedFaults: run.coverage.abortedFaults,
              notSimulatedFaults: run.coverage.notSimulatedFaults,
              unsupportedFaults: run.coverage.unsupportedFaults,
              faultCoveragePercent: run.coverage.faultCoveragePercent,
              testCoveragePercent: run.coverage.testCoveragePercent,
            },
            limitations: run.limitations,
          },
          null,
          2,
        ),
      });
    }

    return list;
  }, [scanRuns, atpgRuns, bistRuns, faultRuns]);

  const edaArtifacts = artifacts.filter((a) => a.executionMode === 'eda_tool_backed');
  const educationalArtifacts = artifacts.filter(
    (a) => a.executionMode === 'educational_simulation',
  );
  const activeArtifact = artifacts.find((a) => a.id === selectedId) ?? null;

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const reportText = activeArtifact ? activeArtifact.payloadJson : customReport.trim();
    if (!reportText && !question.trim()) return;
    setLoading(true);
    try {
      const mode = activeArtifact ? activeArtifact.executionMode : customMode;
      const sourceModule = activeArtifact
        ? activeArtifact.sourceModule
        : 'Manual / Pasted DFT Report';

      const res = await callAiEndpoint('/api/ai/dft/analyze', {
        prompt: question.trim(),
        code: reportText || undefined,
        context: {
          ...projectContext,
          dftSummary: {
            executionMode: mode,
            sourceModule,
            summaryText: activeArtifact
              ? activeArtifact.summaryText
              : `User-supplied DFT data (${mode})`,
          },
        },
        privacy: {
          ...DEFAULT_AI_PRIVACY,
          shareDftSummary: true,
        },
      });
      setResponse(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <AiSubnavHeader
        currentPath="/ai/dft-assistant"
        onNavigate={onNavigate}
        title="AI DFT, BIST & Fault Analysis Assistant"
        subtitle="Explain Stage 6.14 Scan/ATPG, Stage 6.15 LBIST/MBIST/March, and Stage 6.16 Fault Coverage results while strictly separating educational simulations from real EDA tool outputs."
        projectTitle={projectContext.projectTitle}
        providerConfigured={providerStatus?.configured ?? null}
        rightSlot={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('/dft/dashboard')}
              className="flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <ScanLine className="h-3.5 w-3.5 text-cyan-400" />
              <span>DFT Suite</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/dft/fault-analysis-dashboard')}
              className="flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <span>Fault Analysis</span>
            </button>
          </div>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Strictly Separated Stored Runs */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <h2 className="font-semibold text-emerald-300">
                  Real EDA Tool-Backed Runs ({edaArtifacts.length})
                </h2>
                <span className="font-mono text-[10px] text-slate-500">eda_tool_backed</span>
              </div>
              {edaArtifacts.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No real EDA tool-backed Scan, ATPG, BIST, or Fault Simulation runs recorded in
                  this session yet.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-44 overflow-y-auto">
                  {edaArtifacts.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setSelectedId(a.id)}
                      className={`w-full cursor-pointer rounded-md border p-2.5 text-left text-xs ${
                        selectedId === a.id
                          ? 'border-emerald-500/60 bg-emerald-950/20 text-emerald-100'
                          : 'border-slate-800 bg-[#0D1119] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="font-medium">{a.label}</div>
                      <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                        {a.summaryText}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <h2 className="font-semibold text-cyan-300">
                  Educational Simulation Runs ({educationalArtifacts.length})
                </h2>
                <span className="font-mono text-[10px] text-slate-500">
                  educational_simulation
                </span>
              </div>
              {educationalArtifacts.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Run a Stage 6.15 LBIST/MBIST lab or Stage 6.16 Fault Simulator run to inspect
                  its metrics directly here.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-44 overflow-y-auto">
                  {educationalArtifacts.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setSelectedId(a.id)}
                      className={`w-full cursor-pointer rounded-md border p-2.5 text-left text-xs ${
                        selectedId === a.id
                          ? 'border-cyan-500/60 bg-cyan-950/20 text-cyan-100'
                          : 'border-slate-800 bg-[#0D1119] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="font-medium">{a.label}</div>
                      <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                        {a.summaryText}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSelectedId('custom')}
              className={`w-full cursor-pointer rounded-md border px-3 py-2 text-left text-xs font-medium ${
                selectedId === 'custom'
                  ? 'border-blue-500/60 bg-blue-600/15 text-blue-200'
                  : 'border-slate-800 bg-[#11151E] text-slate-300 hover:border-slate-700'
              }`}
            >
              Use Pasted Report / Conceptual DFT Question
            </button>
          </div>

          {/* Right: Selected Artifact Inspector + Question Form */}
          <div className="space-y-4 lg:col-span-7">
            <form
              onSubmit={(e) => void handleAnalyze(e)}
              className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-3"
            >
              {activeArtifact ? (
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-100">{activeArtifact.label}</span>
                    <span className="font-mono text-[11px] text-cyan-300">
                      {activeArtifact.executionMode === 'eda_tool_backed'
                        ? 'EDA Tool-Backed Artifact'
                        : 'Educational Simulation Artifact'}
                    </span>
                  </div>
                  <pre className="max-h-48 overflow-auto rounded-md border border-slate-800 bg-[#0B0E14] p-3 font-mono text-[11px] text-slate-300">
                    {activeArtifact.payloadJson}
                  </pre>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-100">
                      Paste DFT / ATPG / BIST / Fault Report (Optional)
                    </span>
                    <select
                      value={customMode}
                      onChange={(e) =>
                        setCustomMode(
                          e.target.value as 'educational_simulation' | 'eda_tool_backed',
                        )
                      }
                      className="rounded border border-slate-700 bg-[#0B0E14] px-2 py-1 font-mono text-[11px] text-slate-200"
                    >
                      <option value="educational_simulation">Label: Educational Simulation</option>
                      <option value="eda_tool_backed">Label: Real EDA Tool Output</option>
                    </select>
                  </div>
                  <textarea
                    value={customReport}
                    onChange={(e) => setCustomReport(e.target.value)}
                    rows={6}
                    placeholder="Paste real Fault/Atalanta/HOPE report, scan chain log, LFSR/MISR signature output, or March failure log..."
                    className="w-full rounded-md border border-slate-800 bg-[#0B0E14] p-2.5 font-mono text-xs text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {[
                  'Explain why Fault Coverage and Test Coverage differ on this run.',
                  'Why do undetected or aborted faults occur and how can controllability/observability be improved?',
                  'Explain how LFSR primitive polynomials and MISR signature aliasing affect LBIST quality.',
                  'Explain which memory fault classes March C- detects vs misses.',
                  'Explain how Muxed-D scan chains trade shift time and area for ATPG controllability.',
                ].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuestion(q)}
                    className="cursor-pointer rounded border border-slate-800 bg-[#0D1119] px-2.5 py-1 text-[11px] text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <div className="flex items-end gap-2">
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  rows={2}
                  className="flex-1 resize-none rounded-md border border-slate-700 bg-[#0B0E14] px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !question.trim()}
                  className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{loading ? 'Analyzing...' : 'Analyze DFT Data'}</span>
                </button>
              </div>
            </form>

            <AiResponsePanel response={response} loading={loading} />
          </div>
        </div>
      </div>
    </div>
  );
}
