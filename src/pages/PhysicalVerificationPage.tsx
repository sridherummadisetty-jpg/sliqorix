import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  FileUp,
  History,
  Layers,
  Loader2,
  Play,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Square,
  Terminal,
  Wrench,
  Zap,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { EdaCapabilitiesResponse, ProjectSummaryItem } from '../types/platform.ts';
import type { RoutingExecutionResponse } from '../types/routing.ts';
import type {
  PhysicalDrcViolation,
  PipelineDependencyStep,
  VerificationCapabilitiesResponse,
  VerificationCheckStatus,
  VerificationConfig,
  VerificationExecutionResponse,
  VerificationValidationResult,
} from '../types/verification.ts';
import type { ActiveWorkspaceProject } from '../utils/hdlProjectSerialization.ts';
import { analyzeVerilogSource } from '../utils/hdlAnalyzer.ts';
import { buildVerificationPdfBytes } from '../utils/verificationParsers.ts';
import { authFetch } from '../lib/firebase.ts';

interface PhysicalVerificationPageProps {
  project: ActiveWorkspaceProject;
  cloudProjects: ProjectSummaryItem[];
  fbUser: User | null;
  edaCapabilities: EdaCapabilitiesResponse | null;
  routingRuns: RoutingExecutionResponse[];
  activeRoutingRun: RoutingExecutionResponse | null;
  verificationRuns: VerificationExecutionResponse[];
  activeVerificationRun: VerificationExecutionResponse | null;
  onSelectVerificationRun: (run: VerificationExecutionResponse) => void;
  onRecordVerificationRun: (run: VerificationExecutionResponse) => void;
  onLocateViolationInViewer: (
    run: VerificationExecutionResponse,
    violation: PhysicalDrcViolation,
  ) => void;
  onNavigate: (path: string) => void;
}

type VerificationTab = 'overview' | 'drc' | 'lvs' | 'antenna_erc' | 'power' | 'history';

function computeRevisionHash(files: ActiveWorkspaceProject['files']): string {
  const joined = files.map((f) => `${f.name}:${f.content}`).join('\n');
  let hash = 2166136261;
  for (let i = 0; i < joined.length; i++) {
    hash ^= joined.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `rev-${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function formatStatusLabel(status: VerificationCheckStatus): { text: string; className: string } {
  switch (status) {
    case 'passed':
      return { text: 'Passed', className: 'text-emerald-400' };
    case 'failed':
      return { text: 'Failed', className: 'text-rose-400' };
    case 'blocked':
      return { text: 'Blocked', className: 'text-amber-400' };
    case 'unsupported':
      return { text: 'Unsupported', className: 'text-slate-400' };
    default:
      return { text: 'Skipped', className: 'text-slate-400' };
  }
}

export const PhysicalVerificationPage: React.FC<PhysicalVerificationPageProps> = ({
  project,
  fbUser,
  routingRuns,
  activeRoutingRun,
  verificationRuns,
  activeVerificationRun,
  onSelectVerificationRun,
  onRecordVerificationRun,
  onLocateViolationInViewer,
  onNavigate,
}) => {
  const [capabilities, setCapabilities] = useState<VerificationCapabilitiesResponse | null>(null);
  const [loadingCaps, setLoadingCaps] = useState(true);
  const [capsError, setCapsError] = useState<string | null>(null);

  // Selected Stage 6.11 routing run or manual DEF input
  const [selectedRoutingRunId, setSelectedRoutingRunId] = useState<string>(
    activeRoutingRun?.lineage.routingRunId ?? '',
  );
  const [routedDefContent, setRoutedDefContent] = useState<string>(
    activeRoutingRun?.artifacts.defContent ?? '',
  );
  const [routedDefName, setRoutedDefName] = useState<string>(
    activeRoutingRun?.artifacts.defContent
      ? `${activeRoutingRun.lineage.topModule}_routed.def`
      : '',
  );
  const [referenceNetlistContent, setReferenceNetlistContent] = useState<string>('');
  const [referenceNetlistName, setReferenceNetlistName] = useState<string>('');
  const [sdcContent, setSdcContent] = useState<string>('');
  const [techLefContent, setTechLefContent] = useState<string>('');

  // Optional imported genuine tool report buffers
  const [drcReportContent, setDrcReportContent] = useState<string>(
    activeRoutingRun?.artifacts.drcReportContent ?? '',
  );
  const [drcReportName, setDrcReportName] = useState<string>(
    activeRoutingRun?.artifacts.drcReportContent ? 'detailed_route.drc' : '',
  );
  const [lvsReportContent, setLvsReportContent] = useState<string>('');
  const [lvsReportName, setLvsReportName] = useState<string>('');
  const [antennaLogContent, setAntennaLogContent] = useState<string>('');
  const [ercLogContent, setErcLogContent] = useState<string>('');
  const [piLogContent, setPiLogContent] = useState<string>('');

  // Configuration
  const [config, setConfig] = useState<VerificationConfig>({
    pdkId: 'sky130A',
    drcEngine: 'auto',
    runDrc: true,
    runLvs: true,
    runAntenna: true,
    runErc: true,
    runPowerIntegrity: false,
    nominalVoltageV: 1.8,
    operatingTempC: 25,
    powerNetName: 'VPWR',
    groundNetName: 'VGND',
  });

  // Execution state
  const [activeTab, setActiveTab] = useState<VerificationTab>('overview');
  const [validation, setValidation] = useState<VerificationValidationResult | null>(null);
  const [validating, setValidating] = useState(false);
  const [running, setRunning] = useState(false);
  const [importing, setImporting] = useState(false);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [savedHistory, setSavedHistory] = useState<
    { dbId: number; savedAt: string; run: VerificationExecutionResponse }[]
  >([]);
  const [savingRun, setSavingRun] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  // Violation table filters
  const [drcSearch, setDrcSearch] = useState('');
  const [drcLayerFilter, setDrcLayerFilter] = useState<string>('all');
  const [expandedViolationId, setExpandedViolationId] = useState<string | null>(null);

  const defInputRef = useRef<HTMLInputElement | null>(null);
  const refNetInputRef = useRef<HTMLInputElement | null>(null);
  const drcInputRef = useRef<HTMLInputElement | null>(null);
  const lvsInputRef = useRef<HTMLInputElement | null>(null);
  const antennaInputRef = useRef<HTMLInputElement | null>(null);
  const ercInputRef = useRef<HTMLInputElement | null>(null);
  const piInputRef = useRef<HTMLInputElement | null>(null);

  const rtlFiles = useMemo(() => project.files.filter((f) => f.kind === 'rtl'), [project.files]);
  const currentRevision = useMemo(() => computeRevisionHash(project.files), [project.files]);
  const topModule = useMemo(() => {
    if (project.topModule?.trim()) return project.topModule.trim();
    const first = rtlFiles[0];
    if (first) {
      const analysis = analyzeVerilogSource(first.content);
      if (analysis.modules[0]?.moduleName) return analysis.modules[0].moduleName;
    }
    return 'design_top';
  }, [project.topModule, rtlFiles]);

  const linkedRoutingRun = useMemo(() => {
    if (selectedRoutingRunId) {
      return routingRuns.find((r) => r.lineage.routingRunId === selectedRoutingRunId) ?? null;
    }
    return activeRoutingRun;
  }, [selectedRoutingRunId, routingRuns, activeRoutingRun]);

  // Sync when Stage 6.11 active routing run updates
  useEffect(() => {
    if (activeRoutingRun && !routedDefContent) {
      setSelectedRoutingRunId(activeRoutingRun.lineage.routingRunId);
      if (activeRoutingRun.artifacts.defContent) {
        setRoutedDefContent(activeRoutingRun.artifacts.defContent);
        setRoutedDefName(`${activeRoutingRun.lineage.topModule}_routed.def`);
      }
      if (activeRoutingRun.artifacts.drcReportContent && !drcReportContent) {
        setDrcReportContent(activeRoutingRun.artifacts.drcReportContent);
        setDrcReportName('detailed_route.drc');
      }
    }
  }, [activeRoutingRun, routedDefContent, drcReportContent]);

  const fetchCapabilities = useCallback(async () => {
    setLoadingCaps(true);
    setCapsError(null);
    try {
      const res = await fetch('/api/physical-design/verification/capabilities');
      if (!res.ok) throw new Error('Failed to load physical verification capabilities.');
      const data: VerificationCapabilitiesResponse = await res.json();
      setCapabilities(data);
    } catch (err) {
      setCapsError(err instanceof Error ? err.message : 'Unable to probe verification backend.');
    } finally {
      setLoadingCaps(false);
    }
  }, []);

  const fetchSavedRuns = useCallback(async () => {
    if (!fbUser) return;
    try {
      const res = await authFetch('/api/physical-design/verification/runs');
      if (res.ok) {
        const data: {
          runs: { dbId: number; savedAt: string; run: VerificationExecutionResponse }[];
        } = await res.json();
        setSavedHistory(data.runs ?? []);
      }
    } catch {
      // Non-fatal
    }
  }, [fbUser]);

  useEffect(() => {
    void fetchCapabilities();
  }, [fetchCapabilities]);

  useEffect(() => {
    void fetchSavedRuns();
  }, [fetchSavedRuns]);

  const handleSelectRoutingRunChange = (runId: string) => {
    setSelectedRoutingRunId(runId);
    const matched = routingRuns.find((r) => r.lineage.routingRunId === runId);
    if (matched) {
      if (matched.artifacts.defContent) {
        setRoutedDefContent(matched.artifacts.defContent);
        setRoutedDefName(`${matched.lineage.topModule}_routed.def`);
      }
      if (matched.artifacts.drcReportContent) {
        setDrcReportContent(matched.artifacts.drcReportContent);
        setDrcReportName('detailed_route.drc');
      }
    }
  };

  const readFileText = async (file: File): Promise<string> => {
    if (file.size > 2 * 1024 * 1024) {
      throw new Error(`File "${file.name}" exceeds the 2 MB verification sandbox limit.`);
    }
    return file.text();
  };

  const buildPayload = () => {
    const lineage = linkedRoutingRun?.lineage;
    return {
      projectId: project.id ?? null,
      projectTitle: project.title,
      topModule: lineage?.topModule || topModule,
      sourceRevision: currentRevision,
      synthesisRunId: lineage?.synthesisRunId || 'synth-unlinked',
      floorplanRunId: lineage?.floorplanRunId || 'fp-unlinked',
      placementRunId: lineage?.placementRunId || 'place-unlinked',
      ctsRunId: lineage?.ctsRunId || 'cts-unlinked',
      routingRunId: lineage?.routingRunId || (routedDefContent.trim() ? `rt-upload-${topModule}` : ''),
      parentVerificationRunId: activeVerificationRun?.lineage.verificationRunId ?? null,
      config,
      routedDefContent,
      referenceNetlistContent,
      sdcContent,
      techLefOverrideContent: techLefContent || null,
    };
  };

  const handleValidate = async () => {
    setValidating(true);
    setActionError(null);
    try {
      const res = await fetch('/api/physical-design/verification/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload()),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Dependency validation failed.');
        return;
      }
      setValidation(data as VerificationValidationResult);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to reach validation endpoint.');
    } finally {
      setValidating(false);
    }
  };

  const handleRunVerification = async () => {
    setRunning(true);
    setActionError(null);
    const jobId = `ver-${Date.now().toString(36)}`;
    setActiveJobId(jobId);
    try {
      const res = await fetch('/api/physical-design/verification/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...buildPayload(), jobId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Verification run rejected.');
        return;
      }
      const run = data as VerificationExecutionResponse;
      onRecordVerificationRun(run);
      setActiveTab('overview');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Verification execution request failed.');
    } finally {
      setRunning(false);
      setActiveJobId(null);
    }
  };

  const handleStopJob = async () => {
    if (!activeJobId) return;
    try {
      await fetch('/api/physical-design/verification/stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: activeJobId }),
      });
    } catch {
      // Ignore stop error
    }
  };

  const handleParseArtifacts = async () => {
    if (!routedDefContent.trim()) {
      setActionError('Upload or link a Stage 6.11 routed DEF file before importing verification reports.');
      return;
    }
    setImporting(true);
    setActionError(null);
    try {
      const lineage = linkedRoutingRun?.lineage;
      const res = await fetch('/api/physical-design/verification/parse-artifacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          routedDefContent,
          techLefContent: techLefContent || undefined,
          drcReportContent: drcReportContent || undefined,
          drcReportFilename: drcReportName || undefined,
          lvsReportContent: lvsReportContent || undefined,
          lvsReportFilename: lvsReportName || undefined,
          referenceNetlistProvided: Boolean(referenceNetlistContent.trim()),
          antennaLogContent: antennaLogContent || undefined,
          ercLogContent: ercLogContent || undefined,
          powerIntegrityLogContent: piLogContent || undefined,
          nominalVoltageV: config.nominalVoltageV,
          powerNetName: config.powerNetName,
          groundNetName: config.groundNetName,
          projectId: project.id ?? null,
          projectTitle: project.title,
          topModule: lineage?.topModule || topModule,
          sourceRevision: currentRevision,
          synthesisRunId: lineage?.synthesisRunId || 'imported',
          floorplanRunId: lineage?.floorplanRunId || 'imported',
          placementRunId: lineage?.placementRunId || 'imported',
          ctsRunId: lineage?.ctsRunId || 'imported',
          routingRunId: lineage?.routingRunId || `rt-imp-${topModule}`,
          pdkId: config.pdkId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Failed to parse verification artifacts.');
        return;
      }
      const parsedRun = data as VerificationExecutionResponse;
      onRecordVerificationRun(parsedRun);
      setActiveTab(parsedRun.drc.violationCount > 0 ? 'drc' : 'overview');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to parse artifacts.');
    } finally {
      setImporting(false);
    }
  };

  const handleSaveRunToDb = async () => {
    if (!activeVerificationRun || !fbUser) return;
    setSavingRun(true);
    setSaveFeedback(null);
    try {
      // Trim heavy raw geometry arrays if needed while keeping lineage, summary, and violations intact
      const storableRun: VerificationExecutionResponse = {
        ...activeVerificationRun,
        layout: null,
      };
      const res = await authFetch('/api/physical-design/verification/runs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ run: storableRun }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Unable to save run.');
      }
      setSaveFeedback('Saved to PostgreSQL verification history');
      await fetchSavedRuns();
    } catch (err) {
      setSaveFeedback(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSavingRun(false);
    }
  };

  const handleExportJson = () => {
    if (!activeVerificationRun) return;
    const reportPayload = {
      reportType: 'VLSI Studio Physical Verification & Signoff Readiness Report',
      exportedAt: new Date().toISOString(),
      signoffDisclaimer: activeVerificationRun.signoffDisclaimer,
      lineage: activeVerificationRun.lineage,
      config: activeVerificationRun.config,
      readinessVerdict: activeVerificationRun.readinessVerdict,
      checksExecuted: activeVerificationRun.checksExecuted,
      checksNotSupported: activeVerificationRun.checksNotSupported,
      errorCount: activeVerificationRun.errorCount,
      warningCount: activeVerificationRun.warningCount,
      drc: activeVerificationRun.drc,
      lvs: activeVerificationRun.lvs,
      antenna: activeVerificationRun.antenna,
      erc: activeVerificationRun.erc,
      powerIntegrity: activeVerificationRun.powerIntegrity,
      reportReferences: activeVerificationRun.reportReferences,
    };
    downloadBlob(
      `${activeVerificationRun.lineage.topModule}_${activeVerificationRun.lineage.verificationRunId}_verification.json`,
      new Blob([JSON.stringify(reportPayload, null, 2)], { type: 'application/json' }),
    );
  };

  const handleExportPdf = () => {
    if (!activeVerificationRun) return;
    const pdfBytes = buildVerificationPdfBytes(activeVerificationRun);
    const buffer = pdfBytes.buffer.slice(
      pdfBytes.byteOffset,
      pdfBytes.byteOffset + pdfBytes.byteLength,
    ) as ArrayBuffer;
    downloadBlob(
      `${activeVerificationRun.lineage.topModule}_${activeVerificationRun.lineage.verificationRunId}_verification.pdf`,
      new Blob([buffer], { type: 'application/pdf' }),
    );
  };

  const pipelineSteps = useMemo<PipelineDependencyStep[]>(() => {
    if (activeVerificationRun?.stagePipeline?.length) return activeVerificationRun.stagePipeline;
    if (validation?.stagePipeline?.length) return validation.stagePipeline;
    return [
      { id: 'rtl', label: 'RTL', status: 'completed', runId: null, routePath: '/hdl-studio', detail: topModule },
      { id: 'synthesis', label: 'Synthesis', status: linkedRoutingRun ? 'completed' : 'incomplete', runId: linkedRoutingRun?.lineage.synthesisRunId ?? null, routePath: '/synthesis/rtl-synthesis', detail: 'Gate-level netlist' },
      { id: 'floorplan', label: 'Floorplanning', status: linkedRoutingRun ? 'completed' : 'incomplete', runId: linkedRoutingRun?.lineage.floorplanRunId ?? null, routePath: '/physical-design', detail: 'Die/core rows & pins' },
      { id: 'placement', label: 'Placement', status: linkedRoutingRun ? 'completed' : 'incomplete', runId: linkedRoutingRun?.lineage.placementRunId ?? null, routePath: '/physical-design/placement', detail: 'Legalized cells' },
      { id: 'cts', label: 'CTS', status: linkedRoutingRun ? 'completed' : 'incomplete', runId: linkedRoutingRun?.lineage.ctsRunId ?? null, routePath: '/physical-design/clock-tree-synthesis', detail: 'Clock distribution' },
      { id: 'routing', label: 'Routing', status: routedDefContent.trim() ? 'completed' : 'incomplete', runId: linkedRoutingRun?.lineage.routingRunId ?? null, routePath: '/physical-design/routing', detail: routedDefContent.trim() ? 'Routed DEF ready' : 'Missing routed DEF' },
      { id: 'verification', label: 'Physical Verification', status: 'active', runId: null, routePath: '/physical-design/verification', detail: 'Pending run' },
    ];
  }, [activeVerificationRun, validation, linkedRoutingRun, routedDefContent, topModule]);

  const drcLayers = useMemo(() => {
    const set = new Set<string>();
    for (const v of activeVerificationRun?.drc.violations ?? []) {
      set.add(v.layer);
    }
    return Array.from(set).sort();
  }, [activeVerificationRun]);

  const filteredViolations = useMemo(() => {
    const list = activeVerificationRun?.drc.violations ?? [];
    const q = drcSearch.trim().toLowerCase();
    return list.filter((v) => {
      if (drcLayerFilter !== 'all' && v.layer !== drcLayerFilter) return false;
      if (!q) return true;
      return (
        v.id.toLowerCase().includes(q) ||
        v.ruleName.toLowerCase().includes(q) ||
        v.layer.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.affectedNets.some((n) => n.toLowerCase().includes(q))
      );
    });
  }, [activeVerificationRun, drcSearch, drcLayerFilter]);

  const allHistoryRuns = useMemo(() => {
    const byId = new Map<string, VerificationExecutionResponse>();
    for (const r of verificationRuns) byId.set(r.lineage.verificationRunId, r);
    for (const item of savedHistory) {
      if (!byId.has(item.run.lineage.verificationRunId)) {
        byId.set(item.run.lineage.verificationRunId, item.run);
      }
    }
    return Array.from(byId.values()).sort((a, b) =>
      b.lineage.createdAt.localeCompare(a.lineage.createdAt),
    );
  }, [verificationRuns, savedHistory]);

  const isStale = Boolean(
    activeVerificationRun &&
      activeVerificationRun.lineage.sourceRevision !== 'imported-artifacts' &&
      activeVerificationRun.lineage.sourceRevision !== currentRevision,
  );

  return (
    <div className="flex h-full min-h-[calc(100vh-3.5rem)] flex-col bg-[#0B0E14] text-slate-100">
      {/* Top Workspace Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 bg-[#11151E] px-6 py-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Physical Design</span>
            <span aria-hidden="true">/</span>
            <span className="text-cyan-400">Physical Verification &amp; Signoff Readiness</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-300">{project.title}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-400">{topModule}</span>
          </div>
          <h1 className="mt-1 text-lg font-semibold tracking-tight text-slate-100">
            Physical Verification Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('/physical-design/verification-viewer')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#171C28] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/60 hover:text-white whitespace-nowrap shrink-0"
          >
            <Layers className="h-3.5 w-3.5 text-cyan-400" />
            Verification Viewer
          </button>
          <button
            type="button"
            onClick={() => void fetchCapabilities()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#171C28] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingCaps ? 'animate-spin' : ''}`} />
            Refresh Tools
          </button>
        </div>
      </div>

      {/* Educational Readiness vs Manufacturing Signoff Notice */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/20 bg-amber-500/5 px-6 py-2.5 text-xs text-amber-200/90">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            <strong className="font-semibold text-amber-300">Educational Verification Environment:</strong>{' '}
            Physical verification readiness checks open-source rules where tools and rule decks exist and never claims certified foundry manufacturing signoff.
          </span>
        </div>
        {isStale && (
          <span className="font-mono text-amber-300">
            Source RTL changed since this verification run ({activeVerificationRun?.lineage.sourceRevision} vs {currentRevision})
          </span>
        )}
      </div>

      {/* 7-Stage Dependency Pipeline Bar */}
      <div className="border-b border-slate-800/80 bg-[#0F131C] px-6 py-3">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {pipelineSteps.map((step, index) => {
            const statusColor =
              step.status === 'completed'
                ? 'text-emerald-400'
                : step.status === 'active'
                  ? 'text-cyan-400'
                  : step.status === 'unavailable'
                    ? 'text-rose-400'
                    : 'text-slate-500';
            return (
              <React.Fragment key={step.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(step.routePath)}
                  title={step.detail}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors whitespace-nowrap shrink-0 ${
                    step.id === 'verification'
                      ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-200'
                      : 'border-slate-800 bg-[#141925] text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <span className="font-medium">{step.label}</span>
                  <span className={`font-mono text-[11px] ${statusColor}`}>
                    {step.status === 'completed'
                      ? 'Ready'
                      : step.status === 'active'
                        ? 'Current'
                        : step.status === 'unavailable'
                          ? 'Unavailable'
                          : 'Incomplete'}
                  </span>
                </button>
                {index < pipelineSteps.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Main Split Body */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-12">
        {/* Left Column: Inputs, Capabilities, Config & Actions */}
        <aside className="flex flex-col gap-5 border-b border-slate-800/80 bg-[#10141D] p-5 lg:col-span-4 lg:border-r lg:border-b-0">
          {/* 1. Routed Design Input & Stage 6.11 Link */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-100">01. Routed Layout &amp; Inputs</h2>
              <span className="font-mono text-xs text-slate-400">
                {routedDefContent ? 'DEF Loaded' : 'DEF Required'}
              </span>
            </div>

            {routingRuns.length > 0 && (
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Stage 6.11 Routing Run
                </label>
                <select
                  value={selectedRoutingRunId}
                  onChange={(e) => handleSelectRoutingRunChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 font-mono text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="">Select a Stage 6.11 routed run...</option>
                  {routingRuns.map((r) => (
                    <option key={r.lineage.routingRunId} value={r.lineage.routingRunId}>
                      {r.lineage.topModule} · {r.lineage.routingRunId} ({r.status})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 gap-2">
              <input
                ref={defInputRef}
                type="file"
                accept=".def"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    const text = await readFileText(file);
                    setRoutedDefContent(text);
                    setRoutedDefName(file.name);
                    setActionError(null);
                  } catch (err) {
                    setActionError(err instanceof Error ? err.message : 'Unable to read DEF file.');
                  }
                }}
              />
              <button
                type="button"
                onClick={() => defInputRef.current?.click()}
                className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-700 bg-[#151A26] px-3 py-2 text-left text-xs text-slate-200 transition-colors hover:border-cyan-500/60"
              >
                <span className="flex items-center gap-2 truncate">
                  <FileUp className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                  <span className="truncate">{routedDefName || 'Upload Routed DEF (.def)'}</span>
                </span>
                <span className="font-mono text-[11px] text-slate-400 shrink-0">
                  {routedDefContent ? `${Math.round(routedDefContent.length / 1024)} KB` : 'Required'}
                </span>
              </button>

              <input
                ref={refNetInputRef}
                type="file"
                accept=".v,.sv,.spice,.sp,.cdl"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    const text = await readFileText(file);
                    setReferenceNetlistContent(text);
                    setReferenceNetlistName(file.name);
                  } catch (err) {
                    setActionError(err instanceof Error ? err.message : 'Unable to read reference netlist.');
                  }
                }}
              />
              <button
                type="button"
                onClick={() => refNetInputRef.current?.click()}
                className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-[#131823] px-3 py-2 text-left text-xs text-slate-300 transition-colors hover:border-slate-600"
              >
                <span className="flex items-center gap-2 truncate">
                  <FileUp className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">
                    {referenceNetlistName || 'Reference Netlist for LVS (.v / .spice)'}
                  </span>
                </span>
                <span className="font-mono text-[11px] text-slate-500 shrink-0">
                  {referenceNetlistContent ? 'Loaded' : 'For LVS'}
                </span>
              </button>
            </div>
          </section>

          <hr className="border-slate-800/80" />

          {/* 2. Verification Configuration */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-100">02. Verification Checks</h2>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="mb-1 block text-slate-400">PDK Technology</label>
                <select
                  value={config.pdkId}
                  onChange={(e) => setConfig((c) => ({ ...c, pdkId: e.target.value }))}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="sky130A">sky130A (SKY130 HD)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-slate-400">DRC Engine</label>
                <select
                  value={config.drcEngine}
                  onChange={(e) =>
                    setConfig((c) => ({
                      ...c,
                      drcEngine: e.target.value as VerificationConfig['drcEngine'],
                    }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="auto">Auto (Best Installed)</option>
                  <option value="magic">Magic VLSI</option>
                  <option value="klayout">KLayout DRC</option>
                  <option value="openroad">OpenROAD DRC</option>
                </select>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              {[
                { key: 'runDrc' as const, label: 'Design Rule Check (DRC)', checkId: 'drc' as const },
                { key: 'runLvs' as const, label: 'Layout Versus Schematic (LVS)', checkId: 'lvs' as const },
                { key: 'runAntenna' as const, label: 'Antenna Rule Checking', checkId: 'antenna' as const },
                { key: 'runErc' as const, label: 'Electrical Rule Checking (ERC)', checkId: 'erc' as const },
                {
                  key: 'runPowerIntegrity' as const,
                  label: 'Optional Power Integrity (IR-Drop / EM)',
                  checkId: 'powerIntegrity' as const,
                },
              ].map((item) => {
                const cap = capabilities?.checkSupport.find((c) => c.checkId === item.checkId);
                return (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-md border border-slate-800/80 bg-[#141925] px-3 py-2"
                  >
                    <span className="flex items-center gap-2 text-slate-200">
                      <input
                        type="checkbox"
                        checked={config[item.key]}
                        onChange={(e) =>
                          setConfig((prev) => ({ ...prev, [item.key]: e.target.checked }))
                        }
                        className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-900 accent-cyan-500"
                      />
                      <span>{item.label}</span>
                    </span>
                    <span
                      className={`font-mono text-[11px] ${
                        cap?.supportedOnHost ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    >
                      {cap?.supportedOnHost ? 'Host Ready' : 'Host Missing'}
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="mb-1 block text-slate-400">Power Net</label>
                <input
                  type="text"
                  value={config.powerNetName}
                  onChange={(e) => setConfig((c) => ({ ...c, powerNetName: e.target.value }))}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Ground Net</label>
                <input
                  type="text"
                  value={config.groundNetName}
                  onChange={(e) => setConfig((c) => ({ ...c, groundNetName: e.target.value }))}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Run Actions */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                disabled={validating || running}
                onClick={() => void handleValidate()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#171C28] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {validating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />}
                Validate Inputs
              </button>

              {running ? (
                <button
                  type="button"
                  onClick={() => void handleStopJob()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 whitespace-nowrap shrink-0"
                >
                  <Square className="h-3.5 w-3.5" />
                  Stop Job
                </button>
              ) : (
                <button
                  type="button"
                  disabled={validating || importing}
                  onClick={() => void handleRunVerification()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Play className="h-3.5 w-3.5" />
                  Run Verification
                </button>
              )}
            </div>
          </section>

          <hr className="border-slate-800/80" />

          {/* 3. Import Genuine External Tool Reports */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-100">03. Import Real Tool Reports</h2>
              <span className="text-[11px] text-slate-400">Magic / KLayout / Netgen</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Load real DRC, Netgen LVS, Antenna, OpenSTA ERC, or OpenROAD PSM reports produced by an external EDA workstation to audit violations on the routed layout.
            </p>

            <div className="grid grid-cols-1 gap-1.5 text-xs">
              {[
                {
                  ref: drcInputRef,
                  accept: '.drc,.rpt,.lyrdb,.xml,.txt',
                  label: drcReportName || 'DRC Report (.rpt / .drc / .lyrdb)',
                  loaded: Boolean(drcReportContent),
                  onLoad: (t: string, n: string) => {
                    setDrcReportContent(t);
                    setDrcReportName(n);
                  },
                },
                {
                  ref: lvsInputRef,
                  accept: '.out,.rpt,.txt,.log',
                  label: lvsReportName || 'Netgen LVS Report (.out / .rpt)',
                  loaded: Boolean(lvsReportContent),
                  onLoad: (t: string, n: string) => {
                    setLvsReportContent(t);
                    setLvsReportName(n);
                  },
                },
                {
                  ref: antennaInputRef,
                  accept: '.log,.rpt,.txt',
                  label: antennaLogContent ? 'Antenna Report Loaded' : 'Antenna Check Log (.rpt / .log)',
                  loaded: Boolean(antennaLogContent),
                  onLoad: (t: string) => setAntennaLogContent(t),
                },
                {
                  ref: ercInputRef,
                  accept: '.log,.rpt,.txt',
                  label: ercLogContent ? 'OpenSTA ERC Report Loaded' : 'OpenSTA ERC Report (.rpt / .log)',
                  loaded: Boolean(ercLogContent),
                  onLoad: (t: string) => setErcLogContent(t),
                },
                {
                  ref: piInputRef,
                  accept: '.log,.rpt,.txt',
                  label: piLogContent ? 'PSM IR-Drop Report Loaded' : 'OpenROAD PSM IR-Drop Log (.rpt)',
                  loaded: Boolean(piLogContent),
                  onLoad: (t: string) => setPiLogContent(t),
                },
              ].map((slot, i) => (
                <React.Fragment key={i}>
                  <input
                    ref={slot.ref}
                    type="file"
                    accept={slot.accept}
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const text = await readFileText(file);
                        slot.onLoad(text, file.name);
                        setActionError(null);
                      } catch (err) {
                        setActionError(err instanceof Error ? err.message : 'Unable to read report.');
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => slot.ref.current?.click()}
                    className="flex cursor-pointer items-center justify-between rounded-md border border-slate-800 bg-[#141925] px-2.5 py-1.5 text-left text-slate-300 hover:border-slate-600"
                  >
                    <span className="truncate">{slot.label}</span>
                    <span className={`font-mono text-[11px] shrink-0 ${slot.loaded ? 'text-cyan-400' : 'text-slate-500'}`}>
                      {slot.loaded ? 'Loaded' : 'Optional'}
                    </span>
                  </button>
                </React.Fragment>
              ))}
            </div>

            <button
              type="button"
              disabled={importing || !routedDefContent.trim()}
              onClick={() => void handleParseArtifacts()}
              className="w-full cursor-pointer rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-xs font-medium text-cyan-200 transition-colors hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {importing ? 'Parsing Verification Artifacts...' : 'Parse & Inspect Uploaded Reports'}
            </button>
          </section>

          {actionError && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              {actionError}
            </div>
          )}

          {validation && (
            <div className="space-y-2 rounded-lg border border-slate-800 bg-[#141925] p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-200">Dependency Validation</span>
                <span
                  className={`font-mono ${
                    validation.canExecuteOnHost
                      ? 'text-emerald-400'
                      : validation.valid
                        ? 'text-amber-400'
                        : 'text-rose-400'
                  }`}
                >
                  {validation.canExecuteOnHost
                    ? 'Host Executable'
                    : validation.valid
                      ? 'Blocked by Host Tools'
                      : 'Inputs Missing'}
                </span>
              </div>
              {validation.errors.map((err, i) => (
                <p key={`e-${i}`} className="text-rose-300">
                  Error: {err}
                </p>
              ))}
              {validation.blockers.map((b, i) => (
                <p key={`b-${i}`} className="text-amber-300">
                  Blocker: {b}
                </p>
              ))}
              {validation.warnings.map((w, i) => (
                <p key={`w-${i}`} className="text-slate-400">
                  Note: {w}
                </p>
              ))}
            </div>
          )}
        </aside>

        {/* Right Column: Results Tabs & Analysis */}
        <main className="flex flex-col lg:col-span-8">
          {/* Tab Strip + Report Export Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 bg-[#11151E] px-5 py-2.5">
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: 'overview', label: 'Overview' },
                  {
                    id: 'drc',
                    label: `DRC (${activeVerificationRun?.drc.violationCount ?? 0})`,
                  },
                  {
                    id: 'lvs',
                    label: `LVS (${activeVerificationRun ? formatStatusLabel(activeVerificationRun.lvs.status).text : 'N/A'})`,
                  },
                  { id: 'antenna_erc', label: 'Antenna & ERC' },
                  { id: 'power', label: 'Power Integrity' },
                  { id: 'history', label: `History (${allHistoryRuns.length})` },
                ] as { id: VerificationTab; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === t.id
                      ? 'bg-blue-600/20 text-cyan-300'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {activeVerificationRun && (
              <div className="flex items-center gap-2 shrink-0">
                {fbUser && (
                  <button
                    type="button"
                    disabled={savingRun}
                    onClick={() => void handleSaveRunToDb()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <History className="h-3.5 w-3.5 text-cyan-400" />
                    {savingRun ? 'Saving...' : 'Save Run'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export JSON
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <FileText className="h-3.5 w-3.5 text-cyan-400" />
                  Export PDF
                </button>
              </div>
            )}
          </div>

          {saveFeedback && (
            <div className="border-b border-slate-800 bg-cyan-500/10 px-5 py-2 text-xs text-cyan-200">
              {saveFeedback}
            </div>
          )}

          {/* Tab Body */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Summary KPI Strip */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="rounded-lg border border-slate-800 bg-[#121722] p-4">
                    <div className="text-xs text-slate-400">Readiness Status</div>
                    <div className="mt-1.5 text-base font-semibold text-slate-100">
                      {!activeVerificationRun
                        ? 'Not Run'
                        : activeVerificationRun.readinessVerdict === 'educational_checks_passed'
                          ? 'Checks Passed'
                          : activeVerificationRun.readinessVerdict === 'issues_found'
                            ? 'Issues Found'
                            : 'Blocked'}
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-slate-500">
                      {activeVerificationRun?.lineage.verificationRunId ?? 'Awaiting verification'}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#121722] p-4">
                    <div className="text-xs text-slate-400">DRC Violations</div>
                    <div className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-slate-100">
                      {activeVerificationRun ? activeVerificationRun.drc.violationCount : '—'}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">
                      {activeVerificationRun
                        ? formatStatusLabel(activeVerificationRun.drc.status).text
                        : 'Not executed'}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#121722] p-4">
                    <div className="text-xs text-slate-400">LVS Comparison</div>
                    <div className="mt-1.5 text-base font-semibold text-slate-100">
                      {!activeVerificationRun
                        ? '—'
                        : activeVerificationRun.lvs.circuitsMatched === true
                          ? 'Matched'
                          : activeVerificationRun.lvs.circuitsMatched === false
                            ? `${activeVerificationRun.lvs.discrepancyCount} Mismatch`
                            : formatStatusLabel(activeVerificationRun.lvs.status).text}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">
                      {activeVerificationRun?.lvs.engine ?? 'Requires Netgen + Netlist'}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#121722] p-4">
                    <div className="text-xs text-slate-400">Errors / Warnings</div>
                    <div className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-slate-100">
                      {activeVerificationRun
                        ? `${activeVerificationRun.errorCount} / ${activeVerificationRun.warningCount}`
                        : '—'}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">
                      {activeVerificationRun
                        ? `${activeVerificationRun.checksExecuted.length} check(s) executed`
                        : 'Zero fabricated metrics'}
                    </div>
                  </div>
                </div>

                {/* Active Run Message & Lineage */}
                {activeVerificationRun && (
                  <div className="space-y-4 rounded-lg border border-slate-800 bg-[#121722] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-100">
                          Verification Run Summary
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">
                          {activeVerificationRun.systemMessage}
                        </p>
                      </div>
                      {activeVerificationRun.layout && (
                        <button
                          type="button"
                          onClick={() => onNavigate('/physical-design/verification-viewer')}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Inspect Layout
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-x-6 gap-y-2 border-t border-slate-800 pt-3 text-xs sm:grid-cols-3">
                      <div>
                        <span className="text-slate-500">Verification ID: </span>
                        <span className="font-mono text-slate-200">
                          {activeVerificationRun.lineage.verificationRunId}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Source Routing ID: </span>
                        <span className="font-mono text-slate-200">
                          {activeVerificationRun.lineage.routingRunId}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">PDK: </span>
                        <span className="font-mono text-slate-200">
                          {activeVerificationRun.lineage.pdkId} ({activeVerificationRun.lineage.pdkVersion})
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Design: </span>
                        <span className="font-mono text-slate-200">
                          {activeVerificationRun.lineage.topModule}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Timestamp: </span>
                        <span className="font-mono text-slate-300">
                          {new Date(activeVerificationRun.lineage.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Report Files: </span>
                        <span className="font-mono text-slate-300">
                          {activeVerificationRun.reportReferences.length}
                        </span>
                      </div>
                    </div>

                    {activeVerificationRun.checksNotSupported.length > 0 && (
                      <div className="space-y-1.5 border-t border-slate-800 pt-3">
                        <div className="text-xs font-medium text-amber-300">
                          Checks Not Executed / Unsupported
                        </div>
                        <ul className="space-y-1 text-xs text-slate-400">
                          {activeVerificationRun.checksNotSupported.map((item) => (
                            <li key={item.checkId} className="flex gap-2">
                              <span className="font-mono text-amber-400 uppercase shrink-0">
                                {item.checkId}:
                              </span>
                              <span>{item.reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Host Toolchain & PDK Rule Deck Status Matrix */}
                <div className="rounded-lg border border-slate-800 bg-[#121722] p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-100">
                      Host Verification Toolchain &amp; Rule Deck Audit
                    </h3>
                    <span className="font-mono text-xs text-slate-400">
                      {capabilities ? `Checked ${new Date(capabilities.checkedAt).toLocaleTimeString()}` : 'Checking...'}
                    </span>
                  </div>

                  {capsError && (
                    <p className="mt-2 text-xs text-rose-300">{capsError}</p>
                  )}

                  {capabilities && (
                    <div className="mt-4 space-y-4">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-slate-800 text-slate-400">
                              <th className="pb-2 font-medium">Tool</th>
                              <th className="pb-2 font-medium">Binary</th>
                              <th className="pb-2 font-medium">Status</th>
                              <th className="pb-2 font-medium">Version</th>
                              <th className="pb-2 font-medium">Checks</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/70">
                            {capabilities.tools.map((t) => (
                              <tr key={t.id}>
                                <td className="py-2 font-medium text-slate-200">{t.name}</td>
                                <td className="py-2 font-mono text-slate-400">{t.binary}</td>
                                <td className={`py-2 font-mono ${t.installed ? 'text-emerald-400' : 'text-amber-400'}`}>
                                  {t.installed ? 'Installed' : 'Not Installed'}
                                </td>
                                <td className="py-2 font-mono text-slate-400">{t.version ?? '—'}</td>
                                <td className="py-2 font-mono text-slate-400">
                                  {t.supportedChecks.join(', ')}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {capabilities.availablePdks.map((pdk) => (
                        <div key={pdk.pdkId} className="border-t border-slate-800 pt-3 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-slate-200">
                              {pdk.pdkName}
                            </span>
                            <span className={`font-mono ${pdk.installed ? 'text-emerald-400' : 'text-amber-400'}`}>
                              {pdk.installed ? `Installed (${pdk.pdkVersion})` : 'PDK Rule Decks Missing'}
                            </span>
                          </div>
                          {pdk.missingFiles.length > 0 && (
                            <p className="mt-1.5 text-slate-400">
                              Missing files: <span className="font-mono text-slate-300">{pdk.missingFiles.join(' · ')}</span>
                            </p>
                          )}
                        </div>
                      ))}

                      {capabilities.missingTools.length > 0 && (
                        <div className="border-t border-slate-800 pt-3 text-xs text-slate-400">
                          <div className="font-medium text-slate-300">Setup Guidance</div>
                          <ul className="mt-1.5 list-disc space-y-1 pl-4">
                            {capabilities.setupInstructions.map((line, i) => (
                              <li key={i}>{line}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* DRC TAB */}
            {activeTab === 'drc' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">
                      Design Rule Check (DRC) Violations
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {activeVerificationRun
                        ? `Engine: ${activeVerificationRun.drc.engine ?? 'Not executed'} · Rule Deck: ${activeVerificationRun.drc.ruleDeckRef ?? 'N/A'} · Status: ${formatStatusLabel(activeVerificationRun.drc.status).text}`
                        : 'Run verification or import a real Magic/KLayout/OpenROAD DRC report.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-500" />
                      <input
                        type="text"
                        value={drcSearch}
                        onChange={(e) => setDrcSearch(e.target.value)}
                        placeholder="Filter rule, layer, net..."
                        className="rounded-lg border border-slate-700 bg-[#0B0E14] py-1.5 pr-3 pl-8 text-xs text-slate-200 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                    <select
                      value={drcLayerFilter}
                      onChange={(e) => setDrcLayerFilter(e.target.value)}
                      className="rounded-lg border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
                    >
                      <option value="all">All Layers</option>
                      {drcLayers.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {!activeVerificationRun || activeVerificationRun.drc.reasonIfNotRun ? (
                  <div className="rounded-lg border border-slate-800 bg-[#121722] p-6 text-xs text-slate-400">
                    {activeVerificationRun?.drc.reasonIfNotRun ??
                      'No DRC verification run has been executed yet. Upload a routed DEF and real DRC report or run Magic/KLayout on a configured worker host.'}
                  </div>
                ) : filteredViolations.length === 0 ? (
                  <div className="flex items-center gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-5 text-xs text-emerald-200">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span>
                      {activeVerificationRun.drc.violationCount === 0
                        ? `Zero DRC violations reported by ${activeVerificationRun.drc.engine} (educational rule check; not foundry signoff).`
                        : 'No DRC violations match the current search/layer filter.'}
                    </span>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-slate-800 bg-[#121722]">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 bg-[#151B28] text-slate-400">
                          <th className="px-3 py-2.5 font-medium">ID</th>
                          <th className="px-3 py-2.5 font-medium">Rule</th>
                          <th className="px-3 py-2.5 font-medium">Layer</th>
                          <th className="px-3 py-2.5 font-medium">Coordinates (µm)</th>
                          <th className="px-3 py-2.5 font-medium">Severity</th>
                          <th className="px-3 py-2.5 font-medium">Report Ref</th>
                          <th className="px-3 py-2.5 text-right font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {filteredViolations.map((v) => {
                          const expanded = expandedViolationId === v.id;
                          return (
                            <React.Fragment key={v.id}>
                              <tr className="hover:bg-slate-800/30">
                                <td className="px-3 py-2.5 font-mono text-cyan-300">{v.id}</td>
                                <td className="px-3 py-2.5 font-medium text-slate-200">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedViolationId(expanded ? null : v.id)
                                    }
                                    className="cursor-pointer text-left hover:text-cyan-300"
                                  >
                                    {v.ruleName}
                                  </button>
                                </td>
                                <td className="px-3 py-2.5 font-mono text-slate-300">{v.layer}</td>
                                <td className="px-3 py-2.5 font-mono tabular-nums text-slate-300">
                                  ({v.bbox.x1}, {v.bbox.y1}) – ({v.bbox.x2}, {v.bbox.y2})
                                </td>
                                <td
                                  className={`px-3 py-2.5 font-mono ${
                                    v.severity === 'error' ? 'text-rose-400' : 'text-amber-400'
                                  }`}
                                >
                                  {v.severity}
                                </td>
                                <td className="px-3 py-2.5 font-mono text-slate-400">
                                  {v.sourceReportRef}
                                </td>
                                <td className="px-3 py-2.5 text-right">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setExpandedViolationId(expanded ? null : v.id)
                                      }
                                      className="cursor-pointer rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800 whitespace-nowrap"
                                    >
                                      {expanded ? 'Hide Guide' : 'Explain'}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={!activeVerificationRun.layout}
                                      onClick={() =>
                                        onLocateViolationInViewer(activeVerificationRun, v)
                                      }
                                      className="cursor-pointer rounded border border-cyan-500/40 bg-cyan-500/10 px-2 py-1 text-[11px] text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-40 whitespace-nowrap"
                                    >
                                      Locate in Viewer
                                    </button>
                                  </div>
                                </td>
                              </tr>
                              {expanded && (
                                <tr className="bg-[#0E131D]">
                                  <td colSpan={7} className="px-4 py-3 text-xs">
                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                      <div>
                                        <div className="font-medium text-slate-200">
                                          What This Rule Means
                                        </div>
                                        <p className="mt-1 leading-relaxed text-slate-400">
                                          {v.beginnerExplanation}
                                        </p>
                                        {v.affectedNets.length > 0 && (
                                          <p className="mt-1.5 font-mono text-slate-300">
                                            Affected nets: {v.affectedNets.join(', ')}
                                          </p>
                                        )}
                                      </div>
                                      <div>
                                        <div className="font-medium text-slate-200">
                                          Repair Workflow (Preserves Original Run)
                                        </div>
                                        <p className="mt-1 leading-relaxed text-slate-400">
                                          {v.repairGuidance ??
                                            'Return to the upstream stage to create a revised physical run.'}
                                        </p>
                                        <button
                                          type="button"
                                          onClick={() => onNavigate(v.recommendedStagePath)}
                                          className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-[#171C28] px-2.5 py-1 text-[11px] font-medium text-cyan-300 hover:border-cyan-500/50"
                                        >
                                          <Wrench className="h-3 w-3" />
                                          Return to {v.recommendedStageLabel}
                                        </button>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* LVS TAB */}
            {activeTab === 'lvs' && (
              <div className="space-y-4">
                <div className="rounded-lg border border-slate-800 bg-[#121722] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-100">
                        Layout Versus Schematic (LVS)
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        Compares extracted physical layout connectivity against the synthesized reference netlist via Netgen.
                      </p>
                    </div>
                    {activeVerificationRun && (
                      <span
                        className={`font-mono text-xs font-semibold ${
                          formatStatusLabel(activeVerificationRun.lvs.status).className
                        }`}
                      >
                        {formatStatusLabel(activeVerificationRun.lvs.status).text}
                      </span>
                    )}
                  </div>

                  {!activeVerificationRun ? (
                    <p className="mt-4 text-xs text-slate-400">
                      Run verification or upload a genuine Netgen LVS report to inspect LVS results.
                    </p>
                  ) : activeVerificationRun.lvs.reasonIfNotRun ? (
                    <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-xs text-amber-200">
                      <div className="font-medium text-amber-300">LVS Not Completed</div>
                      <p className="mt-1 leading-relaxed">{activeVerificationRun.lvs.reasonIfNotRun}</p>
                      <div className="mt-2 flex flex-wrap gap-4 font-mono text-[11px] text-slate-300">
                        <span>
                          Reference Netlist:{' '}
                          {activeVerificationRun.lvs.referenceNetlistProvided ? 'Provided' : 'Missing'}
                        </span>
                        <span>
                          Extracted Layout Netlist:{' '}
                          {activeVerificationRun.lvs.layoutNetlistExtracted ? 'Available' : 'Not Extracted'}
                        </span>
                      </div>
                    </div>
                  ) : activeVerificationRun.lvs.circuitsMatched ? (
                    <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4 text-xs text-emerald-200">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span>
                        Netgen confirmed layout and reference netlist circuits match uniquely (Ref:{' '}
                        {activeVerificationRun.lvs.sourceReportRef}).
                      </span>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3">
                      <div className="overflow-x-auto rounded-lg border border-slate-800">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-slate-800 bg-[#151B28] text-slate-400">
                              <th className="px-3 py-2 font-medium">Type</th>
                              <th className="px-3 py-2 font-medium">Details</th>
                              <th className="px-3 py-2 font-medium">Explanation</th>
                              <th className="px-3 py-2 text-right font-medium">Stage</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/70">
                            {activeVerificationRun.lvs.discrepancies.map((d) => (
                              <tr key={d.id}>
                                <td className="px-3 py-2 font-mono text-rose-300">{d.type}</td>
                                <td className="px-3 py-2 text-slate-200">{d.description}</td>
                                <td className="px-3 py-2 text-slate-400">{d.beginnerExplanation}</td>
                                <td className="px-3 py-2 text-right">
                                  <button
                                    type="button"
                                    onClick={() => onNavigate(d.recommendedStagePath)}
                                    className="cursor-pointer font-mono text-cyan-300 hover:underline whitespace-nowrap"
                                  >
                                    Fix Stage
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {activeVerificationRun?.lvs.rawExcerpt && (
                    <div className="mt-4">
                      <div className="mb-1 text-xs font-medium text-slate-400">Netgen Output Excerpt</div>
                      <pre className="max-h-56 overflow-auto rounded-lg border border-slate-800 bg-[#0B0E14] p-3 font-mono text-[11px] text-slate-300">
                        {activeVerificationRun.lvs.rawExcerpt}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ANTENNA & ERC TAB */}
            {activeTab === 'antenna_erc' && (
              <div className="space-y-6">
                {/* Antenna Section */}
                <div className="rounded-lg border border-slate-800 bg-[#121722] p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-100">
                      Antenna Rule Checking
                    </h3>
                    <span
                      className={`font-mono text-xs ${
                        activeVerificationRun
                          ? formatStatusLabel(activeVerificationRun.antenna.status).className
                          : 'text-slate-400'
                      }`}
                    >
                      {activeVerificationRun
                        ? formatStatusLabel(activeVerificationRun.antenna.status).text
                        : 'Not Run'}
                    </span>
                  </div>

                  {!activeVerificationRun || activeVerificationRun.antenna.reasonIfNotRun ? (
                    <p className="mt-3 text-xs text-slate-400">
                      {activeVerificationRun?.antenna.reasonIfNotRun ??
                        'No antenna verification output is loaded yet.'}
                    </p>
                  ) : activeVerificationRun.antenna.violations.length === 0 ? (
                    <p className="mt-3 text-xs text-emerald-300">
                      Zero antenna ratio violations reported by {activeVerificationRun.antenna.engine}.
                    </p>
                  ) : (
                    <div className="mt-3 space-y-3">
                      <div className="overflow-x-auto rounded-lg border border-slate-800">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-slate-800 bg-[#151B28] text-slate-400">
                              <th className="px-3 py-2 font-medium">Net</th>
                              <th className="px-3 py-2 font-medium">Pin</th>
                              <th className="px-3 py-2 font-medium">Layer</th>
                              <th className="px-3 py-2 font-medium">Ratio</th>
                              <th className="px-3 py-2 font-medium">Rule Limit</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/70">
                            {activeVerificationRun.antenna.violations.map((a) => (
                              <tr key={a.id}>
                                <td className="px-3 py-2 font-mono text-cyan-300">{a.netName}</td>
                                <td className="px-3 py-2 font-mono text-slate-300">{a.pinName}</td>
                                <td className="px-3 py-2 font-mono text-slate-300">{a.layer}</td>
                                <td className="px-3 py-2 font-mono tabular-nums text-rose-300">
                                  {a.partialRatio ?? a.cumulativeRatio ?? '—'}
                                </td>
                                <td className="px-3 py-2 font-mono tabular-nums text-slate-300">
                                  {a.maxAllowedRatio ?? '—'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      {activeVerificationRun.antenna.repairSuggestions.length > 0 && (
                        <div className="rounded-md border border-slate-800 bg-[#0E131D] p-3 text-xs text-slate-300">
                          <div className="font-medium text-cyan-300">Repair Suggestions</div>
                          <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-400">
                            {activeVerificationRun.antenna.repairSuggestions.map((s, idx) => (
                              <li key={idx}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* ERC Section */}
                <div className="rounded-lg border border-slate-800 bg-[#121722] p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-100">
                        Electrical Rule Checking (ERC)
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Distinguishes electrical tool checks (OpenSTA slew/cap/fanout) from implementation-level DEF connectivity audits.
                      </p>
                    </div>
                    <span
                      className={`font-mono text-xs ${
                        activeVerificationRun
                          ? formatStatusLabel(activeVerificationRun.erc.status).className
                          : 'text-slate-400'
                      }`}
                    >
                      {activeVerificationRun
                        ? formatStatusLabel(activeVerificationRun.erc.status).text
                        : 'Not Run'}
                    </span>
                  </div>

                  {!activeVerificationRun || activeVerificationRun.erc.items.length === 0 ? (
                    <p className="mt-3 text-xs text-slate-400">
                      {activeVerificationRun?.erc.reasonIfNotRun ??
                        'No ERC constraints checked yet.'}
                    </p>
                  ) : (
                    <div className="mt-3 overflow-x-auto rounded-lg border border-slate-800">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 bg-[#151B28] text-slate-400">
                            <th className="px-3 py-2 font-medium">Constraint</th>
                            <th className="px-3 py-2 font-medium">Level / Source</th>
                            <th className="px-3 py-2 font-medium">Target</th>
                            <th className="px-3 py-2 font-medium">Measured vs Limit</th>
                            <th className="px-3 py-2 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                          {activeVerificationRun.erc.items.map((item) => (
                            <tr key={item.id}>
                              <td className="px-3 py-2 font-mono text-slate-200">
                                {item.constraintType}
                              </td>
                              <td className="px-3 py-2 text-slate-400">
                                <span className="font-mono text-cyan-300">{item.checkLevel}</span>
                                {' · '}
                                {item.sourceTool}
                              </td>
                              <td className="px-3 py-2 font-mono text-slate-300">{item.target}</td>
                              <td className="px-3 py-2 font-mono tabular-nums text-slate-300">
                                {item.measuredValue ?? '—'} / {item.limitValue ?? '—'}
                              </td>
                              <td
                                className={`px-3 py-2 font-mono ${
                                  item.status === 'pass'
                                    ? 'text-emerald-400'
                                    : item.status === 'warning'
                                      ? 'text-amber-400'
                                      : 'text-rose-400'
                                }`}
                              >
                                {item.status}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* POWER INTEGRITY TAB */}
            {activeTab === 'power' && (
              <div className="space-y-4">
                <div className="rounded-lg border border-slate-800 bg-[#121722] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-cyan-400" />
                      <h3 className="text-sm font-semibold text-slate-100">
                        Power Integrity Analysis (Optional · Non-Signoff)
                      </h3>
                    </div>
                    <span
                      className={`font-mono text-xs ${
                        activeVerificationRun
                          ? formatStatusLabel(activeVerificationRun.powerIntegrity.status).className
                          : 'text-slate-400'
                      }`}
                    >
                      {activeVerificationRun
                        ? formatStatusLabel(activeVerificationRun.powerIntegrity.status).text
                        : 'Not Run'}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-amber-200/80">
                    {activeVerificationRun?.powerIntegrity.caveat ??
                      'Power-grid voltage drop and electromigration analysis in VLSI Studio is educational and is never presented as foundry-qualified signoff measurement.'}
                  </p>

                  {activeVerificationRun?.powerIntegrity.reasonIfNotRun ? (
                    <div className="mt-4 rounded-lg border border-slate-800 bg-[#0E131D] p-4 text-xs text-slate-400">
                      <div className="flex items-center gap-1.5 font-medium text-amber-300">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Analysis Limitation
                      </div>
                      <p className="mt-1">{activeVerificationRun.powerIntegrity.reasonIfNotRun}</p>
                    </div>
                  ) : activeVerificationRun ? (
                    <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                      <div className="rounded-md border border-slate-800 bg-[#0E131D] p-3">
                        <div className="text-[11px] text-slate-400">Nominal Voltage</div>
                        <div className="mt-1 font-mono text-sm tabular-nums text-slate-100">
                          {activeVerificationRun.powerIntegrity.nominalVoltageV !== null
                            ? `${activeVerificationRun.powerIntegrity.nominalVoltageV} V`
                            : '—'}
                        </div>
                      </div>
                      <div className="rounded-md border border-slate-800 bg-[#0E131D] p-3">
                        <div className="text-[11px] text-slate-400">Worst Voltage</div>
                        <div className="mt-1 font-mono text-sm tabular-nums text-slate-100">
                          {activeVerificationRun.powerIntegrity.worstVoltageV !== null
                            ? `${activeVerificationRun.powerIntegrity.worstVoltageV} V`
                            : '—'}
                        </div>
                      </div>
                      <div className="rounded-md border border-slate-800 bg-[#0E131D] p-3">
                        <div className="text-[11px] text-slate-400">Worst IR Drop</div>
                        <div className="mt-1 font-mono text-sm tabular-nums text-slate-100">
                          {activeVerificationRun.powerIntegrity.worstIrDropMv !== null
                            ? `${activeVerificationRun.powerIntegrity.worstIrDropMv} mV`
                            : '—'}
                        </div>
                      </div>
                      <div className="rounded-md border border-slate-800 bg-[#0E131D] p-3">
                        <div className="text-[11px] text-slate-400">Avg IR Drop / EM</div>
                        <div className="mt-1 font-mono text-sm tabular-nums text-slate-100">
                          {activeVerificationRun.powerIntegrity.avgIrDropMv !== null
                            ? `${activeVerificationRun.powerIntegrity.avgIrDropMv} mV`
                            : '—'}{' '}
                          / {activeVerificationRun.powerIntegrity.emViolations.length} EM
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {activeVerificationRun && activeVerificationRun.powerIntegrity.powerNetworks.length > 0 && (
                    <div className="mt-4 overflow-x-auto rounded-lg border border-slate-800">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 bg-[#151B28] text-slate-400">
                            <th className="px-3 py-2 font-medium">Power/Ground Net</th>
                            <th className="px-3 py-2 font-medium">Role</th>
                            <th className="px-3 py-2 font-medium">Present in DEF</th>
                            <th className="px-3 py-2 font-medium">Segments / Vias</th>
                            <th className="px-3 py-2 font-medium">Notes</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                          {activeVerificationRun.powerIntegrity.powerNetworks.map((pn) => (
                            <tr key={`${pn.netName}-${pn.use}`}>
                              <td className="px-3 py-2 font-mono text-slate-200">{pn.netName}</td>
                              <td className="px-3 py-2 font-mono text-slate-400">{pn.use}</td>
                              <td className={`px-3 py-2 font-mono ${pn.presentInLayout ? 'text-emerald-400' : 'text-amber-400'}`}>
                                {pn.presentInLayout ? 'Yes' : 'No'}
                              </td>
                              <td className="px-3 py-2 font-mono tabular-nums text-slate-300">
                                {pn.segmentCount} / {pn.viaCount}
                              </td>
                              <td className="px-3 py-2 text-slate-400">{pn.notes}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* HISTORY & LOGS TAB */}
            {activeTab === 'history' && (
              <div className="space-y-6">
                <div className="rounded-lg border border-slate-800 bg-[#121722] p-5">
                  <h3 className="text-sm font-semibold text-slate-100">
                    Verification Run History
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Every verification run is permanently tied to its exact source routing run ID and design revision.
                  </p>

                  {allHistoryRuns.length === 0 ? (
                    <p className="mt-4 text-xs text-slate-500">No verification runs recorded yet.</p>
                  ) : (
                    <div className="mt-3 overflow-x-auto rounded-lg border border-slate-800">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 bg-[#151B28] text-slate-400">
                            <th className="px-3 py-2 font-medium">Run ID</th>
                            <th className="px-3 py-2 font-medium">Design</th>
                            <th className="px-3 py-2 font-medium">Source Routing ID</th>
                            <th className="px-3 py-2 font-medium">Verdict</th>
                            <th className="px-3 py-2 font-medium">Errors</th>
                            <th className="px-3 py-2 text-right font-medium">Inspect</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                          {allHistoryRuns.map((r) => (
                            <tr
                              key={r.lineage.verificationRunId}
                              className={
                                activeVerificationRun?.lineage.verificationRunId ===
                                r.lineage.verificationRunId
                                  ? 'bg-cyan-500/10'
                                  : 'hover:bg-slate-800/30'
                              }
                            >
                              <td className="px-3 py-2 font-mono text-cyan-300">
                                {r.lineage.verificationRunId}
                              </td>
                              <td className="px-3 py-2 font-mono text-slate-200">
                                {r.lineage.topModule}
                              </td>
                              <td className="px-3 py-2 font-mono text-slate-400">
                                {r.lineage.routingRunId}
                              </td>
                              <td className="px-3 py-2 font-mono text-slate-300">
                                {r.readinessVerdict}
                              </td>
                              <td className="px-3 py-2 font-mono tabular-nums text-slate-300">
                                {r.errorCount}
                              </td>
                              <td className="px-3 py-2 text-right">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onSelectVerificationRun(r);
                                    setActiveTab('overview');
                                  }}
                                  className="cursor-pointer font-mono text-cyan-300 hover:underline"
                                >
                                  Load Run
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {activeVerificationRun && (
                  <div className="rounded-lg border border-slate-800 bg-[#121722] p-5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                      <Terminal className="h-4 w-4 text-cyan-400" />
                      Raw Verification Output Log
                    </div>
                    <pre className="mt-3 max-h-72 overflow-auto rounded-lg border border-slate-800 bg-[#0B0E14] p-3 font-mono text-[11px] leading-relaxed text-slate-300">
                      {activeVerificationRun.rawLog || 'No raw tool output captured.'}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
