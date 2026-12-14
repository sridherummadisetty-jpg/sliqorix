import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, FlaskConical, Play, Sparkles } from 'lucide-react';
import { AiSubnavHeader } from '../components/ai/AiSubnavHeader.tsx';
import { AiResponsePanel } from '../components/ai/AiResponsePanel.tsx';
import { AI_TESTBENCH_PRESETS } from '../data/aiLearningCatalog.ts';
import type {
  AiAssistantStructuredResponse,
  AiProviderStatusResponse,
  AiSharedProjectContext,
} from '../types/aiAssistant.ts';
import type { HdlCompileResponse, HdlSimulateResponse } from '../types/platform.ts';
import { callAiEndpoint, fetchAiProviderStatus } from '../utils/aiClient.ts';

interface AiTestbenchGeneratorPageProps {
  onNavigate: (path: string) => void;
  projectContext: AiSharedProjectContext;
  onInsertTestbenchIntoWorkspace: (code: string, filename?: string) => void;
}

export function AiTestbenchGeneratorPage({
  onNavigate,
  projectContext,
  onInsertTestbenchIntoWorkspace,
}: AiTestbenchGeneratorPageProps) {
  const [providerStatus, setProviderStatus] = useState<AiProviderStatusResponse | null>(null);
  const [presetId, setPresetId] = useState<string>(AI_TESTBENCH_PRESETS[2].id);
  const [rtlCode, setRtlCode] = useState<string>(AI_TESTBENCH_PRESETS[2].rtlCode);
  const [portsSummary, setPortsSummary] = useState<string>(AI_TESTBENCH_PRESETS[2].portsSummary);
  const [clockReset, setClockReset] = useState<string>(AI_TESTBENCH_PRESETS[2].clockReset);
  const [scenarios, setScenarios] = useState<string>(AI_TESTBENCH_PRESETS[2].scenarios);

  const [loadingAi, setLoadingAi] = useState(false);
  const [aiResponse, setAiResponse] = useState<AiAssistantStructuredResponse | null>(null);
  const [testbenchCode, setTestbenchCode] = useState('');
  const [insertedIntoWorkspace, setInsertedIntoWorkspace] = useState(false);

  const [compiling, setCompiling] = useState(false);
  const [compileRes, setCompileRes] = useState<HdlCompileResponse | null>(null);
  const [simulating, setSimulating] = useState(false);
  const [simRes, setSimRes] = useState<HdlSimulateResponse | null>(null);
  const [failureAnalysis, setFailureAnalysis] = useState<AiAssistantStructuredResponse | null>(null);

  useEffect(() => {
    void fetchAiProviderStatus().then((st) => setProviderStatus(st));
  }, []);

  const handleSelectPreset = (id: string) => {
    setPresetId(id);
    const p = AI_TESTBENCH_PRESETS.find((x) => x.id === id);
    if (!p) return;
    setRtlCode(p.rtlCode);
    setPortsSummary(p.portsSummary);
    setClockReset(p.clockReset);
    setScenarios(p.scenarios);
    setCompileRes(null);
    setSimRes(null);
    setInsertedIntoWorkspace(false);
  };

  const handleLoadWorkspaceRtl = () => {
    setPresetId('workspace');
    setRtlCode(projectContext.activeFileContent ?? '');
    setPortsSummary(`Top module: ${projectContext.topModule ?? 'design_top'}`);
    setClockReset('Infer from RTL ports (e.g., 10ns clk, active-high rst)');
    setScenarios('Reset scenario, normal operation, boundary cases, expected output checks');
  };

  const handleGenerate = async () => {
    setLoadingAi(true);
    setCompileRes(null);
    setSimRes(null);
    setFailureAnalysis(null);
    setInsertedIntoWorkspace(false);
    try {
      const res = await callAiEndpoint('/api/ai/testbench/generate', {
        prompt: [
          'Generate an editable, self-checking Verilog-2001 testbench for the provided DUT.',
          `Ports: ${portsSummary}`,
          `Clock & Reset: ${clockReset}`,
          `Required Test Scenarios: ${scenarios}`,
          'Include $dumpfile("wave.vcd"), $dumpvars(0, testbench), normal cases, boundary cases, and clear PASS/FAIL display lines. Never claim the testbench already passed.',
        ].join('\n'),
        code: rtlCode,
        context: projectContext,
        privacy: { shareActiveHdlFile: false },
      });
      setAiResponse(res);
      if (res.ok && res.generatedCode) {
        setTestbenchCode(res.generatedCode);
      }
    } finally {
      setLoadingAi(false);
    }
  };

  const handleCompileAndSimulate = async (runSim: boolean) => {
    if (!testbenchCode.trim()) return;
    const files = [
      { id: 'dut', name: 'design.v', kind: 'rtl' as const, content: rtlCode },
      { id: 'tb', name: 'testbench.v', kind: 'testbench' as const, content: testbenchCode },
    ];
    if (!runSim) {
      setCompiling(true);
      setCompileRes(null);
      try {
        const res = await fetch('/api/hdl/compile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ files }),
        });
        setCompileRes((await res.json()) as HdlCompileResponse);
      } finally {
        setCompiling(false);
      }
      return;
    }

    setSimulating(true);
    setSimRes(null);
    try {
      const res = await fetch('/api/hdl/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ files }),
      });
      setSimRes((await res.json()) as HdlSimulateResponse);
    } finally {
      setSimulating(false);
    }
  };

  const handleExplainFailure = async () => {
    const log =
      simRes?.simulationOutput ||
      simRes?.rawOutput ||
      compileRes?.rawOutput ||
      simRes?.systemMessage ||
      compileRes?.systemMessage ||
      'No failure log recorded.';
    setLoadingAi(true);
    try {
      const res = await callAiEndpoint('/api/ai/error-explain', {
        prompt: `Explain the real compilation/simulation output below for this DUT and testbench:\n${log}`,
        code: `${rtlCode}\n\n// --- TESTBENCH ---\n${testbenchCode}`,
        context: projectContext,
        privacy: { shareActiveHdlFile: false },
      });
      setFailureAnalysis(res);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <AiSubnavHeader
        currentPath="/ai/testbench-generator"
        onNavigate={onNavigate}
        title="AI Testbench Generator & Real Simulator Validation"
        subtitle="Generate editable self-checking testbenches and validate them step-by-step through the real HDL compiler and simulator. Never claims pass prior to execution."
        projectTitle={projectContext.projectTitle}
        providerConfigured={providerStatus?.configured ?? null}
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {/* 7-Step Validation Workflow Bar */}
        <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-800 bg-[#11151E] p-3 text-[11px] sm:grid-cols-4 lg:grid-cols-7">
          {[
            { n: '1. Generate', done: Boolean(testbenchCode) },
            { n: '2. Review', done: Boolean(testbenchCode) },
            { n: '3. Insert', done: insertedIntoWorkspace },
            { n: '4. Real Compile', done: compileRes?.status === 'success' },
            { n: '5. Real Simulate', done: simRes?.status === 'success' },
            { n: '6. Genuine Output', done: Boolean(simRes) },
            { n: '7. Explain Fails', done: Boolean(failureAnalysis) },
          ].map((s) => (
            <div
              key={s.n}
              className={`rounded border px-2.5 py-1.5 font-mono ${
                s.done
                  ? 'border-emerald-500/40 bg-emerald-950/25 text-emerald-300'
                  : 'border-slate-800 bg-[#0D1119] text-slate-400'
              }`}
            >
              {s.n}
            </div>
          ))}
        </div>

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          {AI_TESTBENCH_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectPreset(p.id)}
              className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs whitespace-nowrap ${
                presetId === p.id
                  ? 'border-blue-500/50 bg-blue-600/15 text-blue-200'
                  : 'border-slate-800 bg-[#11151E] text-slate-400 hover:text-slate-200'
              }`}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleLoadWorkspaceRtl}
            className="cursor-pointer rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap"
          >
            Use Active Workspace Module
          </button>
        </div>

        {/* DUT + Requirements */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2.5">
            <label className="block text-xs font-semibold text-slate-100">
              Verilog Module Under Test (DUT)
            </label>
            <textarea
              value={rtlCode}
              onChange={(e) => setRtlCode(e.target.value)}
              rows={11}
              className="w-full rounded-md border border-slate-800 bg-[#0B0E14] p-3 font-mono text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-3 text-xs">
            <div>
              <label className="block font-medium text-slate-300">Module Ports</label>
              <input
                type="text"
                value={portsSummary}
                onChange={(e) => setPortsSummary(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-800 bg-[#0B0E14] px-3 py-1.5 font-mono text-xs text-slate-200"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-300">Clock &amp; Reset Requirements</label>
              <input
                type="text"
                value={clockReset}
                onChange={(e) => setClockReset(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-800 bg-[#0B0E14] px-3 py-1.5 text-xs text-slate-200"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-300">
                Test Scenarios (Normal, Boundary, Reset, Assertions)
              </label>
              <textarea
                value={scenarios}
                onChange={(e) => setScenarios(e.target.value)}
                rows={4}
                className="mt-1 w-full rounded-md border border-slate-800 bg-[#0B0E14] p-2.5 text-xs text-slate-200"
              />
            </div>
            <button
              type="button"
              onClick={() => void handleGenerate()}
              disabled={loadingAi}
              className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{loadingAi ? 'Generating Testbench...' : '1. Generate Editable Testbench'}</span>
            </button>
          </div>
        </div>

        {/* Editable Testbench + Validation Actions */}
        <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
              <FlaskConical className="h-4 w-4 text-cyan-400" />
              <span>Editable Testbench (Unverified Until Executed in Real Simulator)</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!testbenchCode.trim()}
                onClick={() => {
                  onInsertTestbenchIntoWorkspace(testbenchCode, 'testbench.v');
                  setInsertedIntoWorkspace(true);
                }}
                className="cursor-pointer rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-40 whitespace-nowrap"
              >
                3. Insert into HDL Workspace
              </button>
              <button
                type="button"
                disabled={!testbenchCode.trim() || compiling}
                onClick={() => void handleCompileAndSimulate(false)}
                className="flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-40 whitespace-nowrap"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{compiling ? 'Compiling...' : '4. Compile (Real)'}</span>
              </button>
              <button
                type="button"
                disabled={!testbenchCode.trim() || simulating}
                onClick={() => void handleCompileAndSimulate(true)}
                className="flex cursor-pointer items-center gap-1 rounded border border-emerald-500/45 bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25 disabled:opacity-40 whitespace-nowrap"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{simulating ? 'Simulating...' : '5. Simulate (Real)'}</span>
              </button>
            </div>
          </div>

          <textarea
            value={testbenchCode}
            onChange={(e) => setTestbenchCode(e.target.value)}
            rows={12}
            placeholder="Generated testbench will appear here (or paste your own Verilog testbench to validate with steps 3–7)..."
            className="w-full rounded-md border border-slate-800 bg-[#0B0E14] p-3 font-mono text-xs text-cyan-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />

          {/* Genuine Compile / Simulation Results */}
          {(compileRes || simRes) && (
            <div className="space-y-2 rounded-md border border-slate-800 bg-[#0D1119] p-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold">
                  {(simRes ?? compileRes)?.status === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-400" />
                  )}
                  <span>
                    {simRes ? 'Real Simulation Execution Output' : 'Real Compiler Output'}
                  </span>
                </div>
                {((compileRes && compileRes.status !== 'success') ||
                  (simRes && simRes.status !== 'success')) && (
                  <button
                    type="button"
                    onClick={() => void handleExplainFailure()}
                    className="cursor-pointer rounded border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs text-amber-200 hover:bg-amber-500/20"
                  >
                    7. Explain Failure with AI
                  </button>
                )}
              </div>
              <pre className="max-h-48 overflow-auto rounded bg-[#0B0E14] p-2.5 font-mono text-[11px] text-slate-300">
                {(simRes?.simulationOutput ||
                  simRes?.rawOutput ||
                  simRes?.systemMessage ||
                  compileRes?.rawOutput ||
                  compileRes?.systemMessage) ??
                  'No output.'}
              </pre>
            </div>
          )}
        </div>

        <AiResponsePanel response={failureAnalysis ?? aiResponse} loading={loadingAi} />
      </div>
    </div>
  );
}
