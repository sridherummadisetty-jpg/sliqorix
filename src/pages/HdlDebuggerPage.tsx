import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  CheckSquare,
  Code2,
  Cpu,
  FileCode2,
  FlaskConical,
  GitBranch,
  Layers,
  Loader2,
  Play,
  Search,
  ShieldAlert,
  Terminal,
  Zap,
} from 'lucide-react';
import type {
  EdaCapabilitiesResponse,
  HdlBackendStatusResponse,
  HdlCompileResponse,
  HdlSimulateResponse,
  RtlGenerationResponse,
  RtlModuleData,
} from '../types/platform.ts';
import type { RtlSchematicSelection } from '../components/rtl/RtlSchematicCanvas.tsx';
import type { ActiveWorkspaceProject, WorkspaceFile } from '../utils/hdlProjectSerialization.ts';
import { analyzeVerilogSource, formatVerilogIndentation, type HdlDiagnostic } from '../utils/hdlAnalyzer.ts';
import { STAGE6_RTL_EXAMPLES } from '../data/rtl/simulationExamples.ts';
import { parseVcdContent, type ParsedVcdResult, type VcdSignal } from '../utils/vcdParser.ts';
import { CodeEditorPanel } from '../components/workspace/CodeEditorPanel.tsx';
import { RtlSchematicCanvas } from '../components/rtl/RtlSchematicCanvas.tsx';
import { WaveformPanel } from '../components/workspace/WaveformPanel.tsx';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';

interface HdlDebuggerPageProps {
  project: ActiveWorkspaceProject;
  onUpdateProject: (next: ActiveWorkspaceProject) => void;
  onSaveProject: (project: ActiveWorkspaceProject) => Promise<void>;
  saving: boolean;
  saveStatusMessage: string | null;
  edaCapabilities: EdaCapabilitiesResponse | null;
  onNavigate: (path: string) => void;
}

interface TestResultItem {
  id: string;
  name: string;
  expected: string;
  actual: string;
  passed: boolean;
  timestamp: number;
}

export const HdlDebuggerPage: React.FC<HdlDebuggerPageProps> = ({
  project,
  onUpdateProject,
  onSaveProject,
  saving,
  saveStatusMessage,
  edaCapabilities,
  onNavigate,
}) => {
  const [activeFileId, setActiveFileId] = useState<string>(
    () => project.files[0]?.id ?? 'rtl-main',
  );
  const [openFileIds, setOpenFileIds] = useState<string[]>(() =>
    project.files.map((f) => f.id),
  );
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [editorDiagnostics, setEditorDiagnostics] = useState<HdlDiagnostic[]>([]);

  const [hdlStatus, setHdlStatus] = useState<HdlBackendStatusResponse | null>(null);
  const [compiling, setCompiling] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [compileResult, setCompileResult] = useState<HdlCompileResponse | null>(null);
  const [simResult, setSimResult] = useState<HdlSimulateResponse | null>(null);
  const [liveVcd, setLiveVcd] = useState<{ content: string; fileName: string } | null>(null);

  // RTL State
  const [lastValidRtl, setLastValidRtl] = useState<RtlGenerationResponse | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<{ instanceName: string; moduleName: string }[]>([]);
  const [flattened, setFlattened] = useState(false);

  // Debug & Test Results State
  const [activeTab, setActiveTab] = useState<'diagnostics' | 'tests' | 'coverage' | 'explanation'>('diagnostics');
  const [selectedExampleId, setSelectedExampleId] = useState<string>('');

  useEffect(() => {
    fetch('/api/hdl/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HdlBackendStatusResponse | null) => {
        if (data) setHdlStatus(data);
      })
      .catch(() => {});
  }, []);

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

  const yosysInstalled =
    hdlStatus?.yosysInstalled ??
    edaCapabilities?.tools.find((t) => t.id === 'yosys')?.installed ??
    false;

  // Lint active file
  useEffect(() => {
    if (!activeFile) return;
    const timer = window.setTimeout(() => {
      const res = analyzeVerilogSource(activeFile.content, activeFile.name);
      setEditorDiagnostics(res.diagnostics);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [activeFile]);

  const handleCompileAndSimulate = async () => {
    setCompiling(true);
    setSimulating(true);
    try {
      const cmpRes = await fetch('/api/hdl/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topModule: effectiveTopModule || undefined,
          files: project.files,
        }),
      });
      const cmpData = (await cmpRes.json()) as HdlCompileResponse;
      setCompileResult(cmpData);

      if (cmpData.status === 'success') {
        const tbTop =
          parsedModulesList.find((m) => m.isTestbench)?.moduleName ||
          effectiveTopModule ||
          undefined;
        const simRes = await fetch('/api/hdl/simulate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topModule: tbTop,
            files: project.files,
          }),
        });
        const simData = (await simRes.json()) as HdlSimulateResponse;
        setSimResult(simData);
        if (simData.vcdContent) {
          setLiveVcd({
            content: simData.vcdContent,
            fileName: simData.vcdFileName || 'simulation.vcd',
          });
        }
      }

      // Also generate RTL schematic for cross-linked debugging
      const rtlRes = await fetch('/api/hdl/rtl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topModule: effectiveTopModule || undefined,
          files: project.files,
          flatten: flattened,
        }),
      });
      const rtlData = (await rtlRes.json()) as RtlGenerationResponse;
      if (rtlRes.ok && rtlData.status === 'success') {
        setLastValidRtl(rtlData);
        const topName = rtlData.topModule ?? rtlData.availableModules[0] ?? null;
        if (topName) {
          setBreadcrumbs([{ instanceName: topName, moduleName: topName }]);
        }
      }
    } finally {
      setCompiling(false);
      setSimulating(false);
    }
  };

  const handleLoadExample = (exampleId: string) => {
    const ex = STAGE6_RTL_EXAMPLES.find((e) => e.id === exampleId);
    if (!ex) return;
    setSelectedExampleId(ex.id);
    setLiveVcd(null);
    setSimResult(null);
    setCompileResult(null);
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

  // Extract test results from simulation output ($display PASS / FAIL)
  const simulatedTestCases = useMemo(() => {
    if (!simResult?.simulationOutput) return [];
    const lines = simResult.simulationOutput.split(/\r?\n/);
    const cases: TestResultItem[] = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (/PASS:|FAIL:/i.test(line)) {
        const passed = /PASS:/i.test(line);
        cases.push({
          id: `t-${i}`,
          name: line,
          expected: passed ? 'Match' : 'Mismatch',
          actual: passed ? 'Match' : 'Mismatch',
          passed,
          timestamp: i * 10,
        });
      }
    }
    return cases;
  }, [simResult]);

  const activeModuleName =
    breadcrumbs[breadcrumbs.length - 1]?.moduleName ??
    lastValidRtl?.topModule ??
    effectiveTopModule;

  const activeModuleData: RtlModuleData | null =
    (activeModuleName && lastValidRtl?.modules[activeModuleName]) ||
    (lastValidRtl?.topModule ? lastValidRtl.modules[lastValidRtl.topModule] : null) ||
    null;

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col overflow-hidden bg-[#0B0E14] text-slate-100">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#131720] px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
            <h1 className="font-display text-sm font-bold text-white whitespace-nowrap">
              Intelligent HDL Debugger &amp; Testbench Analyzer
            </h1>
          </div>

          <select
            value={selectedExampleId}
            onChange={(e) => {
              if (e.target.value) handleLoadExample(e.target.value);
            }}
            aria-label="Load verified Verilog debug example"
            className="rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="">Load 10 Verified Debug Examples...</option>
            {STAGE6_RTL_EXAMPLES.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.title} ({ex.category})
              </option>
            ))}
          </select>

          <StatusIndicator
            kind={
              compileResult?.status === 'success' && simResult?.status === 'success'
                ? 'ready'
                : compileResult?.status === 'error' || simResult?.status === 'error'
                  ? 'unavailable'
                  : 'warning'
            }
            label={
              compileResult?.status === 'success' && simResult?.status === 'success'
                ? 'Simulation Passed'
                : compileResult?.status === 'error' || simResult?.status === 'error'
                  ? 'Diagnostics Detected'
                  : 'Ready to Compile & Debug'
            }
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleCompileAndSimulate()}
            disabled={compiling || simulating}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap"
          >
            {compiling || simulating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            <span>Compile &amp; Analyze</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/debug/synchronized-view')}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white whitespace-nowrap"
          >
            <span>Synchronized View</span>
          </button>
        </div>
      </div>

      {/* Main Debugger Layout: Left Code & Diagnostics, Right RTL + Waveform & Results */}
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
        {/* Left Column: Code Editor & Diagnostics Inspector (5 cols) */}
        <div className="flex min-h-0 flex-col border-r border-slate-800/80 bg-[#11151E] lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-1.5 text-xs bg-[#0E131D]">
            <span className="flex items-center gap-1.5 font-semibold text-slate-200">
              <Code2 className="h-3.5 w-3.5 text-sky-400" />
              <span>Verilog Source &amp; Diagnostics</span>
            </span>
            <span className="font-mono text-[10px] text-slate-400">{activeFile?.name}</span>
          </div>

          <div className="min-h-0 flex-1 overflow-hidden">
            {activeFile && (
              <CodeEditorPanel
                openFiles={openFiles}
                activeFile={activeFile}
                onSelectFile={setActiveFileId}
                onCloseTab={() => {}}
                onChange={(nextVal) =>
                  onUpdateProject({
                    ...project,
                    files: project.files.map((f) =>
                      f.id === activeFile.id ? { ...f, content: nextVal } : f,
                    ),
                  })
                }
                diagnostics={editorDiagnostics}
                selectedLine={selectedLine}
                onCursorTokenChange={() => {}}
                onFormat={() =>
                  onUpdateProject({
                    ...project,
                    files: project.files.map((f) =>
                      f.id === activeFile.id
                        ? { ...f, content: formatVerilogIndentation(activeFile.content) }
                        : f,
                    ),
                  })
                }
                onSave={() => void onSaveProject(project)}
                onCompile={() => void handleCompileAndSimulate()}
                onRun={() => void handleCompileAndSimulate()}
                onOpenTemplates={() => {}}
                availableModules={rtlModuleNames}
                topModule={effectiveTopModule}
                onSelectTopModule={(modName) =>
                  onUpdateProject({ ...project, topModule: modName })
                }
                saving={saving}
                compiling={compiling}
                simulating={simulating}
              />
            )}
          </div>
        </div>

        {/* Right Column: Diagnostics Tabs, Test Results & Waveform (7 cols) */}
        <div className="flex min-h-0 flex-col bg-[#0B0E14] lg:col-span-7">
          {/* Sub-Tabs Bar */}
          <div className="flex flex-wrap items-center justify-between border-b border-slate-800/80 bg-[#0E131D] px-3 py-1 text-xs">
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'diagnostics', label: 'Compiler & Sim Diagnostics', icon: AlertTriangle },
                  { id: 'tests', label: `Test Results (${simulatedTestCases.length})`, icon: CheckSquare },
                  { id: 'coverage', label: 'Test Coverage Analysis', icon: Zap },
                  { id: 'explanation', label: 'AI Debug Explanations', icon: Terminal },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-blue-600/20 text-sky-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-3 space-y-3 text-xs">
            {activeTab === 'diagnostics' && (
              <div className="space-y-3">
                <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-2">
                  <h3 className="font-semibold text-white">Compiler Output &amp; Diagnostics</h3>
                  {compileResult ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 font-mono text-[11px]">
                        <span className="text-slate-400">Status:</span>
                        <span className={compileResult.status === 'success' ? 'text-emerald-300' : 'text-rose-300'}>
                          {compileResult.status.toUpperCase()}
                        </span>
                      </div>
                      {compileResult.errors.length > 0 ? (
                        <div className="space-y-1">
                          {compileResult.errors.map((err, idx) => (
                            <div
                              key={idx}
                              onClick={() => err.line && jumpToLocation(err.fileName, err.line)}
                              className="cursor-pointer rounded border border-rose-500/40 bg-rose-950/30 p-2 font-mono text-[11px] text-rose-200 hover:border-rose-400"
                            >
                              [{err.phase}] {err.fileName}:{err.line ?? '?'}: {err.message}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-emerald-300 font-mono text-[11px]">
                          ✓ 0 compilation errors or elaboration issues detected.
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-slate-400">Click &quot;Compile &amp; Analyze&quot; to run Icarus Verilog diagnostics.</p>
                  )}
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-2">
                  <h3 className="font-semibold text-white">Simulation Console Output</h3>
                  <pre className="max-h-36 overflow-x-auto rounded bg-[#080B10] p-2.5 font-mono text-[11px] text-slate-300">
                    {simResult?.simulationOutput || simResult?.rawOutput || 'No simulation output yet.'}
                  </pre>
                </div>
              </div>
            )}

            {activeTab === 'tests' && (
              <div className="space-y-3">
                <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-2">
                  <h3 className="font-semibold text-white">Expected vs Actual Test Vector Results</h3>
                  {simulatedTestCases.length === 0 ? (
                    <p className="text-slate-400">
                      No `$display` test results parsed from simulation. Ensure your testbench prints PASS or FAIL statements.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-800 rounded border border-slate-800 bg-[#0B0E14] overflow-hidden">
                      {simulatedTestCases.map((tc) => (
                        <div key={tc.id} className="flex items-center justify-between px-3 py-2 font-mono text-[11px]">
                          <span className="text-slate-300 truncate">{tc.name}</span>
                          <span
                            className={`rounded px-2 py-0.5 font-bold ${
                              tc.passed ? 'bg-emerald-950/80 text-emerald-300' : 'bg-rose-950/80 text-rose-300'
                            }`}
                          >
                            {tc.passed ? 'PASS' : 'FAIL'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {liveVcd && (
                  <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-2">
                    <h3 className="font-semibold text-white">Associated Waveform Trace</h3>
                    <WaveformPanel
                      externalVcdContent={liveVcd.content}
                      externalVcdName={liveVcd.fileName}
                      onClearExternalVcd={() => setLiveVcd(null)}
                    />
                  </div>
                )}
              </div>
            )}

            {activeTab === 'coverage' && (
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-3 font-mono">
                  <div className="rounded-lg border border-slate-800 bg-[#131720] p-3">
                    <div className="text-slate-400">Test Cases</div>
                    <div className="mt-1 text-xl font-bold text-sky-300 tabular-nums">
                      {simulatedTestCases.length}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#131720] p-3">
                    <div className="text-slate-400">Passed</div>
                    <div className="mt-1 text-xl font-bold text-emerald-300 tabular-nums">
                      {simulatedTestCases.filter((t) => t.passed).length}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#131720] p-3">
                    <div className="text-slate-400">Success Rate</div>
                    <div className="mt-1 text-xl font-bold text-amber-300 tabular-nums">
                      {simulatedTestCases.length > 0
                        ? `${Math.round((simulatedTestCases.filter((t) => t.passed).length / simulatedTestCases.length) * 100)}%`
                        : 'N/A'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'explanation' && (
              <div className="space-y-3">
                <div className="rounded-lg border border-slate-800 bg-[#131720] p-3 space-y-2">
                  <h3 className="font-semibold text-white">Beginner-Friendly Error Explanations</h3>
                  {compileResult?.errors && compileResult.errors.length > 0 ? (
                    compileResult.errors.map((err, idx) => (
                      <div key={idx} className="space-y-1.5 rounded border border-amber-500/30 bg-amber-950/20 p-2.5 text-xs text-amber-200">
                        <div className="font-mono text-amber-300">Compiler: {err.raw}</div>
                        <div className="font-semibold text-white">Explanation:</div>
                        <p className="text-slate-300">
                          {/syntax error/i.test(err.message)
                            ? 'A syntax error means Verilog encountered an unexpected token or missing semicolon/keyword near this line.'
                            : /unknown module|unable to bind/i.test(err.message)
                            ? 'An unknown module or undeclared signal was referenced. Ensure all module names and wire declarations are spelled correctly.'
                            : 'An issue occurred during compilation or elaboration. Check port widths and wire declarations.'}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-400">No active compiler diagnostics requiring explanation.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
