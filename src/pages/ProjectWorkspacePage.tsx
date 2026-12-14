import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  GitBranch,
  History,
  Play,
  RotateCcw,
  Save,
  Send,
  Wrench,
} from 'lucide-react';
import { LmsSubnavHeader } from '../components/lms/LmsSubnavHeader.tsx';
import {
  fetchProjectWorkspaceApi,
  saveProjectVersionApi,
  submitProjectApi,
} from '../utils/lmsApi.ts';
import type { LmsProjectVersion, LmsProjectWorkspaceData } from '../types/lms.ts';
import type { HdlCompileResponse, HdlSimulateResponse } from '../types/platform.ts';
import { optionalAuthFetch } from '../lib/firebase.ts';

interface ProjectWorkspacePageProps {
  projectId: number;
  currentPath: string;
  onNavigate: (path: string) => void;
  onLoadIntoStudioTools: (payload: {
    title: string;
    description: string;
    verilogCode: string;
    testbenchCode: string;
    targetRoute: string;
  }) => void;
  isAuthenticated: boolean;
  onSignIn: () => void;
  isAdminOrInstructor?: boolean;
}

export function ProjectWorkspacePage({
  projectId,
  currentPath,
  onNavigate,
  onLoadIntoStudioTools,
  isAuthenticated,
  onSignIn,
  isAdminOrInstructor = false,
}: ProjectWorkspacePageProps) {
  const [workspace, setWorkspace] = useState<LmsProjectWorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'rtl' | 'tb'>('rtl');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [versionLabel, setVersionLabel] = useState('');
  const [verilogCode, setVerilogCode] = useState('');
  const [testbenchCode, setTestbenchCode] = useState('');

  const [runningTool, setRunningTool] = useState<'compile' | 'simulate' | null>(null);
  const [toolOutput, setToolOutput] = useState<{
    kind: 'compile' | 'simulate';
    status: string;
    available: boolean;
    summary: string;
    log: string;
  } | null>(null);

  const [savingVersion, setSavingVersion] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const loadWorkspace = () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    fetchProjectWorkspaceApi(projectId)
      .then((data) => {
        setWorkspace(data);
        setTitle(data.project.title);
        setVerilogCode(data.project.verilogCode);
        setTestbenchCode(data.project.testbenchCode);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to load project workspace.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadWorkspace();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, isAuthenticated]);

  const handleCompileOrSimulate = async (mode: 'compile' | 'simulate') => {
    setRunningTool(mode);
    setStatusBanner(null);
    try {
      const files = [{ name: 'design.v', content: verilogCode }];
      if (mode === 'simulate' && testbenchCode.trim().length > 0) {
        files.push({ name: 'testbench.v', content: testbenchCode });
      }
      const res = await optionalAuthFetch(`/api/hdl/${mode}`, {
        method: 'POST',
        body: JSON.stringify({ files, topModule: null }),
      });
      const json = (await res.json()) as HdlCompileResponse & Partial<HdlSimulateResponse>;
      const combinedLog = [
        json.systemMessage,
        json.rawOutput,
        json.simulationOutput,
        ...(json.errors ?? []).map((e) => `ERROR (${e.fileName}:${e.line ?? '-'}): ${e.message}`),
      ]
        .filter(Boolean)
        .join('\n');

      setToolOutput({
        kind: mode,
        status: json.status ?? 'error',
        available: Boolean(json.available),
        summary: json.systemMessage || `${mode} finished with status: ${json.status}`,
        log: combinedLog || 'No output returned.',
      });
    } catch (err: unknown) {
      setToolOutput({
        kind: mode,
        status: 'error',
        available: false,
        summary: err instanceof Error ? err.message : `Failed to run ${mode}.`,
        log: '',
      });
    } finally {
      setRunningTool(null);
    }
  };

  const handleSaveVersion = async () => {
    if (!workspace) return;
    setSavingVersion(true);
    setError(null);
    setStatusBanner(null);
    try {
      const res = await saveProjectVersionApi(workspace.project.id, {
        title,
        label: versionLabel.trim() || undefined,
        notes,
        verilogCode,
        testbenchCode,
        simSummary: toolOutput?.summary,
      });
      setVersionLabel('');
      setNotes('');
      setStatusBanner(
        `Saved immutable snapshot ${res.version.label} (original baseline and prior versions preserved).`,
      );
      loadWorkspace();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save project version.');
    } finally {
      setSavingVersion(false);
    }
  };

  const handleRestoreVersion = (v: LmsProjectVersion) => {
    setVerilogCode(v.verilogCode);
    setTestbenchCode(v.testbenchCode);
    setStatusBanner(`Loaded ${v.label} into editor. Save a new version to commit changes.`);
  };

  const handleSubmitForEvaluation = async () => {
    if (!workspace) return;
    setSubmitting(true);
    setError(null);
    setStatusBanner(null);
    try {
      const latestVersionId = workspace.versions[0]?.id ?? null;
      const res = await submitProjectApi(workspace.project.id, latestVersionId);
      setStatusBanner(
        `Submitted project for evaluation: ${res.submission.autoTestSummary}`,
      );
      loadWorkspace();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to submit project.');
    } finally {
      setSubmitting(false);
    }
  };

  const launchTool = (targetRoute: string) => {
    onLoadIntoStudioTools({
      title: title || workspace?.project.title || 'Student Project',
      description: workspace?.project.description || '',
      verilogCode,
      testbenchCode,
      targetRoute,
    });
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200 pb-12">
      <LmsSubnavHeader
        currentPath={currentPath}
        onNavigate={onNavigate}
        title={workspace ? `Project Workspace: ${workspace.project.title}` : 'Student Project Workspace'}
        subtitle="Edit Verilog & Testbench, execute Stage 6.3 simulation, cross-launch RTL/Waveform/Synthesis tools, and preserve immutable versions."
        isAdminOrInstructor={isAdminOrInstructor}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-5">
        {!isAuthenticated ? (
          <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-8 text-center max-w-lg mx-auto">
            <p className="text-sm text-slate-300">
              Sign in to access your private VLSI Project Workspace.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="mt-4 px-4 py-2 text-xs font-medium bg-[#1D4ED8] hover:bg-[#2563EB] text-white rounded"
            >
              Sign In with Google
            </button>
          </div>
        ) : loading ? (
          <div className="h-96 bg-[#11151E] border border-[#1E2534] rounded-md animate-pulse" />
        ) : error ? (
          <div className="p-4 bg-[#1B1216] border border-red-900/60 text-red-300 text-sm rounded">
            {error}
          </div>
        ) : workspace ? (
          <>
            {statusBanner && (
              <div className="p-3 bg-[#10241D] border border-emerald-800/70 text-emerald-200 text-xs rounded flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusBanner}</span>
              </div>
            )}

            {/* Toolbar: Compile, Simulate, Integrated EDA Launches */}
            <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={runningTool !== null}
                  onClick={() => handleCompileOrSimulate('compile')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#162235] hover:bg-[#1E2E47] border border-[#2B486B] text-[#38BDF8] rounded"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  {runningTool === 'compile' ? 'Compiling...' : 'Compile (Stage 6.3)'}
                </button>
                <button
                  type="button"
                  disabled={runningTool !== null}
                  onClick={() => handleCompileOrSimulate('simulate')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#1D4ED8] hover:bg-[#2563EB] text-white rounded"
                >
                  <Play className="w-3.5 h-3.5" />
                  {runningTool === 'simulate' ? 'Simulating...' : 'Simulate Testbench'}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmitForEvaluation}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#122620] hover:bg-[#17352C] border border-emerald-700 text-emerald-300 rounded"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submitting ? 'Submitting...' : 'Submit for Evaluation'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-mono text-slate-500 mr-1">Open in:</span>
                {[
                  { label: 'RTL Viewer', route: '/rtl-visualization' },
                  { label: 'Waveform', route: '/simulation/waveform' },
                  { label: 'Debugger', route: '/debug/hdl-debugger' },
                  { label: 'Synthesis', route: '/synthesis/rtl-synthesis' },
                ].map((tool) => (
                  <button
                    key={tool.route}
                    type="button"
                    onClick={() => launchTool(tool.route)}
                    className="px-2.5 py-1 text-[11px] font-medium bg-[#141A26] hover:bg-[#1D2536] border border-[#263145] text-slate-300 rounded whitespace-nowrap"
                  >
                    {tool.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Main HDL / Testbench Editor + Execution Log */}
              <div className="lg:col-span-8 space-y-4">
                <div className="bg-[#11151E] border border-[#1E2534] rounded-md overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 bg-[#0D1119] border-b border-[#1E2534]">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setActiveTab('rtl')}
                        className={`px-3 py-1 text-xs font-mono rounded ${
                          activeTab === 'rtl'
                            ? 'bg-[#162235] text-[#38BDF8] border border-[#2B486B]'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        design.v (RTL)
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('tb')}
                        className={`px-3 py-1 text-xs font-mono rounded ${
                          activeTab === 'tb'
                            ? 'bg-[#162235] text-[#38BDF8] border border-[#2B486B]'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        testbench.v
                      </button>
                    </div>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      aria-label="Project title"
                      className="bg-[#0B0E14] border border-[#243044] rounded px-2.5 py-1 text-xs text-slate-200 w-56 focus:outline-none focus:border-[#38BDF8]"
                    />
                  </div>
                  <textarea
                    value={activeTab === 'rtl' ? verilogCode : testbenchCode}
                    onChange={(e) =>
                      activeTab === 'rtl'
                        ? setVerilogCode(e.target.value)
                        : setTestbenchCode(e.target.value)
                    }
                    rows={18}
                    spellCheck={false}
                    className="w-full bg-[#080B10] p-4 text-xs font-mono leading-relaxed text-slate-200 focus:outline-none"
                  />
                </div>

                {/* Real Stage 6.3 Tool Console */}
                {toolOutput && (
                  <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                        {toolOutput.status === 'success' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-400" />
                        )}
                        Stage 6.3 {toolOutput.kind} Output ({toolOutput.status})
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">
                        {toolOutput.available ? 'Icarus Verilog (iverilog/vvp)' : 'Backend Tool Unavailable'}
                      </span>
                    </div>
                    <pre className="p-3 bg-[#080B10] border border-[#1B2333] rounded text-xs font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap max-h-56">
                      {toolOutput.log}
                    </pre>
                  </div>
                )}

                {/* Save Immutable Version Panel */}
                <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <GitBranch className="w-3.5 h-3.5 text-[#38BDF8]" />
                      Save New Project Version (Preserves All Prior Snapshots)
                    </h3>
                    <button
                      type="button"
                      disabled={savingVersion}
                      onClick={handleSaveVersion}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-[#162235] hover:bg-[#1E2E47] border border-[#2B486B] text-[#38BDF8] rounded"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {savingVersion ? 'Saving...' : 'Commit Version Snapshot'}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={versionLabel}
                      onChange={(e) => setVersionLabel(e.target.value)}
                      placeholder="Label (e.g. v2 - Fixed carry)"
                      className="bg-[#0B0E14] border border-[#243044] rounded px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-[#38BDF8]"
                    />
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Engineering notes / simulation observations..."
                      className="sm:col-span-2 bg-[#0B0E14] border border-[#243044] rounded px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-[#38BDF8]"
                    />
                  </div>
                </div>
              </div>

              {/* Right Column: Specification, Version History & Submissions */}
              <div className="lg:col-span-4 space-y-4">
                {workspace.template && (
                  <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4 space-y-2">
                    <h3 className="text-xs font-mono uppercase tracking-wider text-[#38BDF8] flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5" /> Guided Specification
                    </h3>
                    <p className="text-xs text-slate-300">
                      {workspace.template.spec.problemStatement}
                    </p>
                    <ul className="text-[11px] text-slate-400 list-disc pl-4 space-y-1 pt-1">
                      {workspace.template.spec.requirements.map((r, idx) => (
                        <li key={idx}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Immutable Version History */}
                <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4 space-y-3">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-[#38BDF8]" />
                    Version History ({workspace.versions.length})
                  </h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {workspace.versions.map((v) => (
                      <div
                        key={v.id}
                        className="p-2.5 bg-[#0D1119] border border-[#1E2534] rounded space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-100">{v.label}</span>
                          <button
                            type="button"
                            onClick={() => handleRestoreVersion(v)}
                            className="inline-flex items-center gap-1 text-[11px] text-[#38BDF8] hover:underline"
                          >
                            <RotateCcw className="w-3 h-3" /> Load
                          </button>
                        </div>
                        {v.notes && <p className="text-[11px] text-slate-400">{v.notes}</p>}
                        <div className="text-[10px] font-mono text-slate-500">
                          {new Date(v.createdAt).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Submission & Instructor Feedback History */}
                <div className="bg-[#11151E] border border-[#1E2534] rounded-md p-4 space-y-3">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-slate-300">
                    Evaluation Submissions ({workspace.submissions.length})
                  </h3>
                  {workspace.submissions.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Not submitted yet. Verify your Verilog and click &ldquo;Submit for Evaluation&rdquo;.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {workspace.submissions.map((sub) => (
                        <div
                          key={sub.id}
                          className="p-3 bg-[#0D1119] border border-[#1E2534] rounded space-y-1.5 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[#38BDF8] uppercase">
                              {sub.status}
                            </span>
                            <span className="font-mono text-[11px] text-slate-400">
                              Auto-test: {sub.autoTestPassed ? 'PASSED' : 'NOT PASSED'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400">{sub.autoTestSummary}</p>
                          {sub.instructorScore !== null && (
                            <div className="pt-1.5 border-t border-[#1E2534] text-[11px] text-emerald-300">
                              Instructor Score: {sub.instructorScore}/100
                              {sub.instructorFeedback && (
                                <p className="text-slate-300 mt-0.5">{sub.instructorFeedback}</p>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
