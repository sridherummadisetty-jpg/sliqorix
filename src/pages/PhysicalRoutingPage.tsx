import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  FileUp,
  GitBranch,
  History,
  Layers,
  Loader2,
  Play,
  RefreshCw,
  ShieldAlert,
  Square,
  Terminal,
  Wrench,
  Zap,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { EdaCapabilitiesResponse, ProjectSummaryItem } from '../types/platform.ts';
import type {
  DrcViolationItem,
  RoutingCapabilitiesResponse,
  RoutingConfig,
  RoutingExecutionResponse,
  RoutingValidationResult,
} from '../types/routing.ts';
import type { ActiveWorkspaceProject } from '../utils/hdlProjectSerialization.ts';
import { analyzeVerilogSource } from '../utils/hdlAnalyzer.ts';
import { authFetch } from '../lib/firebase.ts';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';

interface PhysicalRoutingPageProps {
  project: ActiveWorkspaceProject;
  cloudProjects: ProjectSummaryItem[];
  fbUser: User | null;
  edaCapabilities: EdaCapabilitiesResponse | null;
  routingRuns: RoutingExecutionResponse[];
  activeRoutingRun: RoutingExecutionResponse | null;
  onSelectRoutingRun: (run: RoutingExecutionResponse) => void;
  onRecordRoutingRun: (run: RoutingExecutionResponse) => void;
  onInspectDrcInViewer: (run: RoutingExecutionResponse, violation: DrcViolationItem) => void;
  onNavigate: (path: string) => void;
}

type ResultsTab = 'overview' | 'comparison' | 'layers' | 'drc' | 'parasitics' | 'runs';

function computeClientRevisionHash(files: ActiveWorkspaceProject['files']): string {
  const joined = files.map((f) => `${f.name}:${f.content}`).join('\n');
  let hash = 2166136261;
  for (let i = 0; i < joined.length; i++) {
    hash ^= joined.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `rev-${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const PhysicalRoutingPage: React.FC<PhysicalRoutingPageProps> = ({
  project,
  cloudProjects,
  fbUser,
  routingRuns,
  activeRoutingRun,
  onSelectRoutingRun,
  onRecordRoutingRun,
  onInspectDrcInViewer,
  onNavigate,
}) => {
  const [capabilities, setCapabilities] = useState<RoutingCapabilitiesResponse | null>(null);
  const [loadingCaps, setLoadingCaps] = useState(true);
  const [capsError, setCapsError] = useState<string | null>(null);

  // Design lineage inputs
  const [synthesisRunId, setSynthesisRunId] = useState('synth-latest');
  const [floorplanRunId, setFloorplanRunId] = useState('fp-latest');
  const [placementRunId, setPlacementRunId] = useState('place-latest');
  const [ctsRunId, setCtsRunId] = useState('cts-latest');
  const [inputDefContent, setInputDefContent] = useState('');
  const [inputDefName, setInputDefName] = useState('');
  const [sdcContent, setSdcContent] = useState('');
  const [sdcFileName, setSdcFileName] = useState('');

  // External artifact import buffers
  const [importLefContent, setImportLefContent] = useState('');
  const [importSpefContent, setImportSpefContent] = useState('');
  const [importDrcContent, setImportDrcContent] = useState('');
  const [importStaContent, setImportStaContent] = useState('');
  const [importGrtLogContent, setImportGrtLogContent] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  // Routing configuration
  const [config, setConfig] = useState<RoutingConfig>({
    pdkId: 'sky130A',
    minRoutingLayer: 'met1',
    maxRoutingLayer: 'met5',
    clockMinLayer: 'met3',
    clockMaxLayer: 'met5',
    globalRoutingAdjustment: 0.3,
    allowCongestion: false,
    overflowIterations: 50,
    detailedRouteIterations: 32,
    viaInPinBottomLayer: 'met1',
    viaInPinTopLayer: 'met1',
    enableAntennaCheck: true,
    enableAntennaRepair: false,
    antennaDiodeCell: 'sky130_fd_sc_hd__diode_2',
    enableParasiticExtraction: true,
    enablePostRouteTiming: true,
  });

  // Job execution state
  const [validation, setValidation] = useState<RoutingValidationResult | null>(null);
  const [runningStage, setRunningStage] = useState<'global' | 'detailed' | 'repair' | null>(null);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [saveRunNotice, setSaveRunNotice] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ResultsTab>('overview');

  const defFileInputRef = useRef<HTMLInputElement | null>(null);
  const sdcFileInputRef = useRef<HTMLInputElement | null>(null);
  const artifactBundleInputRef = useRef<HTMLInputElement | null>(null);

  const analysis = useMemo(() => {
    const mainRtl = project.files.find((f) => f.kind === 'rtl')?.content ?? '';
    return analyzeVerilogSource(mainRtl, 'design.v');
  }, [project.files]);

  const topModule = project.topModule || analysis.modules[0]?.moduleName || 'chip_top';
  const currentSourceRevision = useMemo(
    () => computeClientRevisionHash(project.files),
    [project.files],
  );

  const fetchCapabilities = useCallback(async () => {
    setLoadingCaps(true);
    setCapsError(null);
    try {
      const res = await fetch('/api/physical-design/routing/capabilities');
      if (!res.ok) throw new Error('Unable to reach physical routing capability probe.');
      const data: RoutingCapabilitiesResponse = await res.json();
      setCapabilities(data);

      const firstPdk = data.availablePdks[0];
      if (firstPdk && firstPdk.routingLayers.length > 0) {
        const routingNames = firstPdk.routingLayers
          .filter((l) => l.type === 'ROUTING')
          .map((l) => l.name);
        if (routingNames.length >= 2) {
          setConfig((prev) => ({
            ...prev,
            pdkId: firstPdk.id,
            minRoutingLayer: routingNames[0],
            maxRoutingLayer: routingNames[routingNames.length - 1],
            clockMinLayer: routingNames[Math.min(2, routingNames.length - 1)],
            clockMaxLayer: routingNames[routingNames.length - 1],
            viaInPinBottomLayer: routingNames[0],
            viaInPinTopLayer: routingNames[0],
          }));
        }
      }
    } catch (err) {
      setCapsError(err instanceof Error ? err.message : 'Capability probe failed.');
    } finally {
      setLoadingCaps(false);
    }
  }, []);

  useEffect(() => {
    void fetchCapabilities();
  }, [fetchCapabilities]);

  const selectedPdk = useMemo(
    () => capabilities?.availablePdks.find((p) => p.id === config.pdkId) ?? null,
    [capabilities, config.pdkId],
  );

  const availableLayerNames = useMemo(() => {
    if (selectedPdk && selectedPdk.routingLayers.length > 0) {
      return selectedPdk.routingLayers.filter((l) => l.type === 'ROUTING').map((l) => l.name);
    }
    if (activeRoutingRun?.detailedRouteSummary.layout?.layerUsage.length) {
      return activeRoutingRun.detailedRouteSummary.layout.layerUsage.map((l) => l.layer);
    }
    return [];
  }, [selectedPdk, activeRoutingRun]);

  // Detect whether the active routing run is stale relative to current source/upstream run IDs
  const staleReason = useMemo(() => {
    if (!activeRoutingRun) return null;
    if (activeRoutingRun.stage === 'imported') return null;
    if (activeRoutingRun.lineage.sourceRevision !== currentSourceRevision) {
      return `HDL source changed since run ${activeRoutingRun.lineage.routingRunId} (${activeRoutingRun.lineage.sourceRevision} vs ${currentSourceRevision}).`;
    }
    if (activeRoutingRun.lineage.ctsRunId !== ctsRunId) {
      return `Upstream CTS run changed (${activeRoutingRun.lineage.ctsRunId} vs ${ctsRunId}).`;
    }
    if (activeRoutingRun.lineage.placementRunId !== placementRunId) {
      return `Upstream placement run changed (${activeRoutingRun.lineage.placementRunId} vs ${placementRunId}).`;
    }
    if (activeRoutingRun.lineage.synthesisRunId !== synthesisRunId) {
      return `Upstream synthesis run changed (${activeRoutingRun.lineage.synthesisRunId} vs ${synthesisRunId}).`;
    }
    return null;
  }, [activeRoutingRun, currentSourceRevision, ctsRunId, placementRunId, synthesisRunId]);

  const buildRequestPayload = (stage: 'global' | 'detailed' | 'repair', jobId: string) => ({
    stage,
    jobId,
    projectId: project.id ?? null,
    projectTitle: project.title,
    topModule,
    sourceRevision: currentSourceRevision,
    synthesisRunId,
    floorplanRunId,
    placementRunId,
    ctsRunId,
    parentRoutingRunId: stage === 'repair' ? activeRoutingRun?.lineage.routingRunId ?? null : null,
    config,
    inputDefContent: inputDefContent || activeRoutingRun?.artifacts.defContent || '',
    sdcContent,
    previousViolationsCount:
      stage === 'repair' ? activeRoutingRun?.detailedRouteSummary.drcViolations.length ?? 0 : null,
    previousViaCount:
      stage === 'repair'
        ? activeRoutingRun?.detailedRouteSummary.layout?.stats.totalViaCount ?? null
        : null,
    previousWirelengthUm:
      stage === 'repair'
        ? activeRoutingRun?.detailedRouteSummary.layout?.stats.totalWirelengthUm ?? null
        : null,
  });

  const handleValidateInputs = async () => {
    setSaveRunNotice(null);
    try {
      const res = await fetch('/api/physical-design/routing/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildRequestPayload('detailed', `val-${Date.now()}`)),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        setValidation({
          valid: false,
          readyForExecution: false,
          errors: [err.error || 'Validation request failed.'],
          warnings: [],
          blockers: [],
        });
        return;
      }
      const data: RoutingValidationResult = await res.json();
      setValidation(data);
    } catch {
      setValidation({
        valid: false,
        readyForExecution: false,
        errors: ['Could not contact routing validation API.'],
        warnings: [],
        blockers: [],
      });
    }
  };

  const persistRunIfSignedIn = async (run: RoutingExecutionResponse) => {
    if (!fbUser) return;
    try {
      const res = await authFetch('/api/physical-design/routing/runs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ run }),
      });
      if (res.ok) {
        setSaveRunNotice(`Run ${run.lineage.routingRunId} saved to account history.`);
      }
    } catch {
      // Non-blocking persistence error
    }
  };

  const handleRunRouting = async (stage: 'global' | 'detailed' | 'repair') => {
    const jobId = `route-${stage}-${Date.now().toString(36)}`;
    setRunningStage(stage);
    setActiveJobId(jobId);
    setSaveRunNotice(null);
    setImportError(null);

    try {
      const res = await fetch(`/api/physical-design/routing/${stage}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildRequestPayload(stage, jobId)),
      });
      const data = await res.json();
      if (!res.ok) {
        setValidation({
          valid: false,
          readyForExecution: false,
          errors: [data.error || `Routing ${stage} request rejected.`],
          warnings: [],
          blockers: [],
        });
        return;
      }
      const runResult = data as RoutingExecutionResponse;
      onRecordRoutingRun(runResult);
      setActiveTab('overview');
      if (runResult.status === 'success') {
        await persistRunIfSignedIn(runResult);
      }
    } catch {
      setValidation({
        valid: false,
        readyForExecution: false,
        errors: ['Network failure while contacting physical routing backend.'],
        warnings: [],
        blockers: [],
      });
    } finally {
      setRunningStage(null);
      setActiveJobId(null);
    }
  };

  const handleStopJob = async () => {
    if (!activeJobId) return;
    try {
      await fetch('/api/physical-design/routing/stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: activeJobId }),
      });
    } catch {
      // ignore stop race
    }
  };

  const handleSingleFileUpload = (
    file: File | undefined,
    onLoaded: (text: string, name: string) => void,
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onLoaded(typeof reader.result === 'string' ? reader.result : '', file.name);
    };
    reader.readAsText(file);
  };

  const handleArtifactBundleUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setImportError(null);

    let nextDef = inputDefContent;
    let nextLef = importLefContent;
    let nextSpef = importSpefContent;
    let nextDrc = importDrcContent;
    let nextSta = importStaContent;
    let nextGrt = importGrtLogContent;

    const readText = (f: File) =>
      new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
        reader.readAsText(f);
      });

    for (const file of Array.from(fileList)) {
      const lower = file.name.toLowerCase();
      const text = await readText(file);
      if (lower.endsWith('.def')) {
        nextDef = text;
        setInputDefContent(text);
        setInputDefName(file.name);
      } else if (lower.endsWith('.lef') || lower.endsWith('.tlef')) {
        nextLef = text;
        setImportLefContent(text);
      } else if (lower.endsWith('.spef')) {
        nextSpef = text;
        setImportSpefContent(text);
      } else if (lower.endsWith('.drc')) {
        nextDrc = text;
        setImportDrcContent(text);
      } else if (lower.includes('sta') || lower.includes('timing')) {
        nextSta = text;
        setImportStaContent(text);
      } else if (lower.endsWith('.log') || lower.endsWith('.rpt') || lower.endsWith('.txt')) {
        nextGrt = text;
        setImportGrtLogContent(text);
      }
    }

    if (!nextDef.trim()) {
      setImportError('Include at least one OpenROAD routed .def file to inspect real routing geometry.');
      return;
    }

    setImporting(true);
    try {
      const res = await fetch('/api/physical-design/routing/parse-artifacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          defContent: nextDef,
          lefContent: nextLef || undefined,
          spefContent: nextSpef || undefined,
          drcContent: nextDrc || undefined,
          staReportContent: nextSta || undefined,
          globalRouteLogContent: nextGrt || undefined,
          projectId: project.id ?? null,
          projectTitle: project.title,
          topModule,
          sourceRevision: currentSourceRevision,
          synthesisRunId,
          floorplanRunId,
          placementRunId,
          ctsRunId,
          pdkId: config.pdkId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setImportError(data.error || 'Failed to parse uploaded routing artifacts.');
        return;
      }
      const parsedRun = data as RoutingExecutionResponse;
      onRecordRoutingRun(parsedRun);
      setActiveTab('overview');
      await persistRunIfSignedIn(parsedRun);
    } catch {
      setImportError('Unable to reach routing artifact parser endpoint.');
    } finally {
      setImporting(false);
    }
  };

  const layout = activeRoutingRun?.detailedRouteSummary.layout ?? null;
  const drcViolations = activeRoutingRun?.detailedRouteSummary.drcViolations ?? [];
  const antennaViolations = activeRoutingRun?.detailedRouteSummary.antennaViolations ?? [];
  const parasitics = activeRoutingRun?.detailedRouteSummary.parasitics ?? null;
  const postRouteTiming = activeRoutingRun?.detailedRouteSummary.postRouteTiming ?? null;
  const congestion = activeRoutingRun?.globalRouteSummary.congestion ?? null;

  const toolReady = Boolean(capabilities?.openroadInstalled && capabilities?.supportedPdkInstalled);

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col overflow-hidden bg-[#0B0E14] text-slate-100">
      {/* Top Workspace Header */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-800 bg-[#121620] px-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/15 text-sky-400">
            <GitBranch className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold text-slate-100">
              Detailed Routing &amp; Interconnect Optimization
            </h1>
            <div className="flex items-center gap-2 truncate text-xs text-slate-400">
              <span>Stage 6.11</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-sky-300">{topModule}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{currentSourceRevision}</span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <StatusIndicator
            kind={
              loadingCaps
                ? 'planned'
                : toolReady
                  ? 'ready'
                  : 'unavailable'
            }
            label={
              loadingCaps
                ? 'Probing OpenROAD...'
                : toolReady
                  ? `OpenROAD ${capabilities?.openroadVersion ?? 'Ready'}`
                  : 'OpenROAD / PDK Not Installed'
            }
          />
          <button
            type="button"
            onClick={() => onNavigate('/physical-design/routing-viewer')}
            className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700"
          >
            <ExternalLink className="h-3.5 w-3.5 text-sky-400" />
            Routing Viewer
          </button>
        </div>
      </header>

      {/* Stale Upstream Artifact Notice */}
      {staleReason && (
        <div className="flex items-center justify-between gap-3 border-b border-amber-500/30 bg-amber-950/40 px-4 py-2 text-xs text-amber-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
            <span>Stale routing artifact: {staleReason} Re-run routing to match current upstream inputs.</span>
          </div>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar: A. Design Input + B. Routing Config + C. Controls */}
        <aside className="flex w-[360px] shrink-0 flex-col overflow-y-auto border-r border-slate-800 bg-[#0F131C] p-4 space-y-5 text-xs">
          {/* A. Design Input Panel */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-200">Design Inputs &amp; Lineage</h2>
              <button
                type="button"
                onClick={() => void fetchCapabilities()}
                className="flex cursor-pointer items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200"
                title="Re-probe OpenROAD and PDK paths"
              >
                <RefreshCw className={`h-3 w-3 ${loadingCaps ? 'animate-spin' : ''}`} />
                Re-probe
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-slate-400">Project</label>
                <div className="truncate rounded-md border border-slate-800 bg-[#0B0E14] px-2.5 py-1.5 font-medium text-slate-200">
                  {project.title}
                </div>
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Top Module</label>
                <div className="truncate rounded-md border border-slate-800 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-sky-300">
                  {topModule}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-slate-400">Synthesis Run ID</label>
                <input
                  type="text"
                  value={synthesisRunId}
                  onChange={(e) => setSynthesisRunId(e.target.value)}
                  className="w-full rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-slate-200 focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Floorplan Run ID</label>
                <input
                  type="text"
                  value={floorplanRunId}
                  onChange={(e) => setFloorplanRunId(e.target.value)}
                  className="w-full rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-slate-200 focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Placement Run ID</label>
                <input
                  type="text"
                  value={placementRunId}
                  onChange={(e) => setPlacementRunId(e.target.value)}
                  className="w-full rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-slate-200 focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">CTS Run ID</label>
                <input
                  type="text"
                  value={ctsRunId}
                  onChange={(e) => setCtsRunId(e.target.value)}
                  className="w-full rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-slate-200 focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-slate-400">Technology PDK</label>
              <select
                value={config.pdkId}
                onChange={(e) => setConfig((prev) => ({ ...prev, pdkId: e.target.value }))}
                className="w-full rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 text-slate-200 focus:border-sky-500 focus:outline-none"
              >
                {(capabilities?.availablePdks ?? [{ id: 'sky130A', name: 'SkyWater SKY130A (sky130_fd_sc_hd)', installed: false }]).map(
                  (pdk) => (
                    <option key={pdk.id} value={pdk.id}>
                      {pdk.name} — {pdk.installed ? 'Installed' : 'Not Installed'}
                    </option>
                  ),
                )}
              </select>
            </div>

            {/* Post-CTS DEF & SDC Upload Inputs */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <input
                  ref={defFileInputRef}
                  type="file"
                  accept=".def"
                  className="hidden"
                  onChange={(e) =>
                    handleSingleFileUpload(e.target.files?.[0], (txt, name) => {
                      setInputDefContent(txt);
                      setInputDefName(name);
                    })
                  }
                />
                <button
                  type="button"
                  onClick={() => defFileInputRef.current?.click()}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-slate-700 bg-[#121620] px-2.5 py-1.5 text-slate-200 hover:bg-slate-800"
                >
                  <FileUp className="h-3.5 w-3.5 text-sky-400" />
                  <span className="truncate">{inputDefName || 'Load CTS DEF'}</span>
                </button>
              </div>
              <div>
                <input
                  ref={sdcFileInputRef}
                  type="file"
                  accept=".sdc"
                  className="hidden"
                  onChange={(e) =>
                    handleSingleFileUpload(e.target.files?.[0], (txt, name) => {
                      setSdcContent(txt);
                      setSdcFileName(name);
                    })
                  }
                />
                <button
                  type="button"
                  onClick={() => sdcFileInputRef.current?.click()}
                  className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-slate-700 bg-[#121620] px-2.5 py-1.5 text-slate-200 hover:bg-slate-800"
                >
                  <FileUp className="h-3.5 w-3.5 text-amber-400" />
                  <span className="truncate">{sdcFileName || 'Load SDC'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Saved cloud projects: {cloudProjects.length}</span>
              <span>Readiness: {toolReady && inputDefContent ? 'Ready' : 'Blocked'}</span>
            </div>
          </section>

          <hr className="border-slate-800" />

          {/* B. Routing Configuration Panel */}
          <section className="space-y-3">
            <h2 className="font-semibold text-slate-200">Routing Configuration</h2>

            {availableLayerNames.length > 0 ? (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-slate-400">Signal Min Layer</label>
                  <select
                    value={config.minRoutingLayer}
                    onChange={(e) => setConfig((prev) => ({ ...prev, minRoutingLayer: e.target.value }))}
                    className="w-full rounded-md border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-slate-200"
                  >
                    {availableLayerNames.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Signal Max Layer</label>
                  <select
                    value={config.maxRoutingLayer}
                    onChange={(e) => setConfig((prev) => ({ ...prev, maxRoutingLayer: e.target.value }))}
                    className="w-full rounded-md border border-slate-700 bg-[#0B0E14] px-2 py-1.5 font-mono text-slate-200"
                  >
                    {availableLayerNames.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <p className="rounded-md border border-slate-800 bg-[#0B0E14] p-2.5 text-[11px] text-slate-400">
                Routing layer dropdowns populate automatically from the installed PDK tech LEF (or an imported .tlef/.def file). No synthetic metal stack is invented.
              </p>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-slate-400">GRT Adjustment</label>
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  max="0.9"
                  value={config.globalRoutingAdjustment}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      globalRoutingAdjustment: Number.parseFloat(e.target.value) || 0,
                    }))
                  }
                  className="w-full rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono tabular-nums text-slate-200"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">GRT Overflow Iters</label>
                <input
                  type="number"
                  min="1"
                  max="200"
                  value={config.overflowIterations}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      overflowIterations: Number.parseInt(e.target.value, 10) || 50,
                    }))
                  }
                  className="w-full rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono tabular-nums text-slate-200"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">DRT Max Iters</label>
                <input
                  type="number"
                  min="1"
                  max="64"
                  value={config.detailedRouteIterations}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      detailedRouteIterations: Number.parseInt(e.target.value, 10) || 32,
                    }))
                  }
                  className="w-full rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono tabular-nums text-slate-200"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-400">Antenna Diode Cell</label>
                <input
                  type="text"
                  value={config.antennaDiodeCell}
                  onChange={(e) => setConfig((prev) => ({ ...prev, antennaDiodeCell: e.target.value }))}
                  className="w-full rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-[11px] text-slate-200"
                />
              </div>
            </div>

            <div className="space-y-1.5 pt-1 text-slate-300">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.allowCongestion}
                  onChange={(e) => setConfig((prev) => ({ ...prev, allowCongestion: e.target.checked }))}
                  className="rounded border-slate-700 bg-[#0B0E14] text-sky-500"
                />
                <span>Allow global routing overflow continuation</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.enableAntennaCheck}
                  onChange={(e) => setConfig((prev) => ({ ...prev, enableAntennaCheck: e.target.checked }))}
                  className="rounded border-slate-700 bg-[#0B0E14] text-sky-500"
                />
                <span>Run OpenROAD antenna ratio check</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.enableParasiticExtraction}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, enableParasiticExtraction: e.target.checked }))
                  }
                  className="rounded border-slate-700 bg-[#0B0E14] text-sky-500"
                />
                <span>Extract RC parasitics (OpenRCX SPEF)</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={config.enablePostRouteTiming}
                  onChange={(e) =>
                    setConfig((prev) => ({ ...prev, enablePostRouteTiming: e.target.checked }))
                  }
                  className="rounded border-slate-700 bg-[#0B0E14] text-sky-500"
                />
                <span>Run OpenSTA post-route setup/hold analysis</span>
              </label>
            </div>
          </section>

          <hr className="border-slate-800" />

          {/* C. Routing Control Panel */}
          <section className="space-y-2.5">
            <h2 className="font-semibold text-slate-200">Routing Execution Controls</h2>

            <button
              type="button"
              onClick={() => void handleValidateInputs()}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#121620] px-3 py-2 font-medium text-slate-200 hover:bg-slate-800"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-sky-400" />
              Validate Routing Inputs
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={runningStage !== null}
                onClick={() => void handleRunRouting('global')}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-600/20 px-3 py-2 font-semibold text-sky-200 hover:bg-sky-600/30 disabled:opacity-50"
              >
                {runningStage === 'global' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                Global Route
              </button>
              <button
                type="button"
                disabled={runningStage !== null}
                onClick={() => void handleRunRouting('detailed')}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-sky-600 px-3 py-2 font-semibold text-white hover:bg-sky-500 disabled:opacity-50"
              >
                {runningStage === 'detailed' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                Detailed Route
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={runningStage !== null || !activeRoutingRun}
                onClick={() => void handleRunRouting('repair')}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#121620] px-3 py-2 font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                title="Creates a new child revision; never overwrites prior successful runs"
              >
                <Wrench className="h-3.5 w-3.5 text-amber-400" />
                Repair (New Rev)
              </button>
              <button
                type="button"
                disabled={runningStage === null}
                onClick={() => void handleStopJob()}
                className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 font-medium text-rose-300 hover:bg-rose-900/50 disabled:opacity-40"
              >
                <Square className="h-3.5 w-3.5" />
                Stop Job
              </button>
            </div>

            {/* Real External OpenROAD Artifact Bundle Import */}
            <div className="pt-1">
              <input
                ref={artifactBundleInputRef}
                type="file"
                multiple
                accept=".def,.lef,.tlef,.spef,.drc,.rpt,.log,.txt"
                className="hidden"
                onChange={(e) => void handleArtifactBundleUpload(e.target.files)}
              />
              <button
                type="button"
                disabled={importing}
                onClick={() => artifactBundleInputRef.current?.click()}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-3 py-2 font-medium text-emerald-300 hover:bg-emerald-900/40"
              >
                {importing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileUp className="h-3.5 w-3.5" />}
                Import OpenROAD .def / .spef / .drc / .tlef
              </button>
              {importError && <p className="mt-1.5 text-[11px] text-rose-400">{importError}</p>}
              {saveRunNotice && <p className="mt-1.5 text-[11px] text-emerald-400">{saveRunNotice}</p>}
            </div>

            {/* Upstream Stage Navigation */}
            <div className="pt-2 space-y-1">
              <div className="text-[11px] font-medium text-slate-400">Cross-Stage Links</div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onNavigate('/physical-design/clock-tree-synthesis')}
                  className="flex cursor-pointer items-center justify-between rounded border border-slate-800 bg-[#121620] px-2.5 py-1.5 text-[11px] text-slate-300 hover:bg-slate-800"
                >
                  <span>Stage 6.10 CTS</span>
                  <ArrowRight className="h-3 w-3 text-slate-500" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/synthesis/gate-level-viewer')}
                  className="flex cursor-pointer items-center justify-between rounded border border-slate-800 bg-[#121620] px-2.5 py-1.5 text-[11px] text-slate-300 hover:bg-slate-800"
                >
                  <span>Gate Netlist</span>
                  <ArrowRight className="h-3 w-3 text-slate-500" />
                </button>
              </div>
            </div>
          </section>
        </aside>

        {/* Main Right Panel: Tabs + Genuine Tool Results */}
        <main className="flex flex-1 flex-col overflow-hidden bg-[#0B0E14]">
          {/* Sub-navigation Tabs */}
          <div className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-[#121620] px-4">
            <div className="flex items-center gap-1 overflow-x-auto">
              {(
                [
                  { id: 'overview', label: 'Overview & Status' },
                  { id: 'comparison', label: 'Global vs. Detailed' },
                  { id: 'layers', label: 'Metal Layers & Vias' },
                  { id: 'drc', label: `Congestion, DRC (${drcViolations.length}) & Antenna` },
                  { id: 'parasitics', label: 'SPEF Parasitics & Timing' },
                  { id: 'runs', label: `Runs (${routingRuns.length}) & Logs` },
                ] as { id: ResultsTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`cursor-pointer whitespace-nowrap border-b-2 px-3.5 py-3 text-xs font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'border-sky-500 text-sky-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeRoutingRun?.artifacts.defContent && (
              <div className="flex shrink-0 items-center gap-2 py-1.5">
                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile(
                      `${activeRoutingRun.lineage.topModule}_${activeRoutingRun.lineage.routingRunId}.def`,
                      activeRoutingRun.artifacts.defContent!,
                    )
                  }
                  className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700"
                >
                  <Download className="h-3 w-3 text-sky-400" />
                  Export DEF
                </button>
                {activeRoutingRun.artifacts.spefContent && (
                  <button
                    type="button"
                    onClick={() =>
                      downloadTextFile(
                        `${activeRoutingRun.lineage.topModule}_${activeRoutingRun.lineage.routingRunId}.spef`,
                        activeRoutingRun.artifacts.spefContent!,
                      )
                    }
                    className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700"
                  >
                    <Download className="h-3 w-3 text-emerald-400" />
                    Export SPEF
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Scrollable Tab Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Live Validation Feedback */}
            {validation && (
              <div
                className={`rounded-lg border p-4 text-xs space-y-2 ${
                  validation.readyForExecution
                    ? 'border-emerald-500/30 bg-emerald-950/20 text-emerald-200'
                    : 'border-amber-500/30 bg-amber-950/20 text-amber-200'
                }`}
              >
                <div className="font-semibold">
                  {validation.readyForExecution
                    ? 'Input Validation Passed — Ready for Sandboxed OpenROAD Execution'
                    : 'Pre-Run Validation Findings'}
                </div>
                {validation.blockers.map((b, i) => (
                  <div key={`blk-${i}`} className="flex items-start gap-2 text-rose-300">
                    <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>Blocker: {b}</span>
                  </div>
                ))}
                {validation.errors.map((e, i) => (
                  <div key={`err-${i}`} className="flex items-start gap-2 text-rose-300">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>Error: {e}</span>
                  </div>
                ))}
                {validation.warnings.map((w, i) => (
                  <div key={`wrn-${i}`} className="flex items-start gap-2 text-amber-300">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>Warning: {w}</span>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 1: OVERVIEW & STATUS */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Real Host Dependency Audit */}
                <section className="rounded-xl border border-slate-800 bg-[#121620] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-100">
                        Host Physical Routing Toolchain &amp; PDK Status
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Live server probe — VLSI Studio never fabricates metal wires, vias, or timing when OpenROAD or PDK files are missing.
                      </p>
                    </div>
                    {capsError && <span className="text-xs text-rose-400">{capsError}</span>}
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
                    <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5 space-y-1.5">
                      <div className="text-slate-400">OpenROAD Engine</div>
                      <div className="font-mono font-semibold text-slate-100">
                        {capabilities?.openroadInstalled
                          ? capabilities.openroadVersion || 'Installed'
                          : 'Unavailable (Not Installed)'}
                      </div>
                      <div className="truncate font-mono text-[11px] text-slate-500">
                        {capabilities?.openroadPath ?? 'Binary "openroad" not found in PATH'}
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5 space-y-1.5">
                      <div className="text-slate-400">SkyWater SKY130A PDK</div>
                      <div className="font-mono font-semibold text-slate-100">
                        {selectedPdk?.installed ? 'Installed & Verified' : 'Unavailable (Not Installed)'}
                      </div>
                      <div className="truncate font-mono text-[11px] text-slate-500">
                        {selectedPdk?.rootPath ?? 'Checked PDK_ROOT, /usr/share/pdk, /opt/pdk, /pdk'}
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5 space-y-1.5">
                      <div className="text-slate-400">Sandbox Worker Policy</div>
                      <div className="font-mono font-semibold text-slate-100">
                        30s Timeout · 2 MB Cap
                      </div>
                      <div className="truncate text-[11px] text-slate-500">
                        Isolated /tmp workspace · No shell injection
                      </div>
                    </div>
                  </div>

                  {!toolReady && capabilities && (
                    <div className="rounded-lg border border-amber-500/30 bg-amber-950/20 p-4 text-xs space-y-2">
                      <div className="font-semibold text-amber-200">
                        Missing Dependencies for Live Server-Side Routing
                      </div>
                      <ul className="list-disc pl-5 space-y-1 text-slate-300">
                        {capabilities.setupInstructions.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>

                {/* Active Routing Run Summary */}
                <section className="rounded-xl border border-slate-800 bg-[#121620] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-100">Routing Results Summary</h2>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {activeRoutingRun
                          ? activeRoutingRun.systemMessage
                          : 'Run OpenROAD global/detailed routing or import a real OpenROAD routed .def file to inspect genuine physical routing statistics.'}
                      </p>
                    </div>
                    {activeRoutingRun && (
                      <div className="font-mono text-xs text-slate-400 tabular-nums">
                        Run: <span className="text-sky-300">{activeRoutingRun.lineage.routingRunId}</span>
                      </div>
                    )}
                  </div>

                  {layout ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
                      {[
                        {
                          label: 'Routed / Total Nets',
                          value: `${layout.stats.routedNets} / ${layout.stats.totalNets}`,
                        },
                        {
                          label: 'Completion',
                          value:
                            layout.stats.completionPercent !== null
                              ? `${layout.stats.completionPercent}%`
                              : 'N/A',
                        },
                        {
                          label: 'Signal / Clock / Power',
                          value: `${layout.stats.routedSignalNets} / ${layout.stats.clockNets} / ${layout.stats.powerNets}`,
                        },
                        {
                          label: 'Unrouted Nets',
                          value: String(layout.stats.unroutedNets),
                        },
                        {
                          label: 'Total Wirelength',
                          value: `${layout.stats.totalWirelengthUm.toLocaleString()} µm`,
                        },
                        {
                          label: 'Inserted Vias',
                          value: layout.stats.totalViaCount.toLocaleString(),
                        },
                        {
                          label: 'Router DRC Violations',
                          value: String(drcViolations.length),
                        },
                        {
                          label: 'Global Congestion Overflow',
                          value:
                            congestion?.available && congestion.totalOverflow !== null
                              ? String(congestion.totalOverflow)
                              : 'Unavailable',
                        },
                      ].map((metric) => (
                        <div
                          key={metric.label}
                          className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3"
                        >
                          <div className="text-slate-400">{metric.label}</div>
                          <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-100">
                            {metric.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-slate-800 bg-[#0B0E14] p-8 text-center text-xs text-slate-400">
                      No routed design database loaded yet. Click <strong>Detailed Route</strong> (when OpenROAD + PDK are installed) or <strong>Import OpenROAD .def / .spef / .drc / .tlef</strong> to inspect authentic routing results.
                    </div>
                  )}

                  {activeRoutingRun?.detailedRouteSummary.repairDelta && (
                    <div className="rounded-lg border border-sky-500/30 bg-sky-950/20 p-4 text-xs space-y-2">
                      <div className="font-semibold text-sky-200">
                        Repair Revision Delta (Parent: {activeRoutingRun.detailedRouteSummary.repairDelta.parentRoutingRunId})
                      </div>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 font-mono tabular-nums text-slate-200">
                        <div>Violations Before: {activeRoutingRun.detailedRouteSummary.repairDelta.violationsBefore}</div>
                        <div>Violations After: {activeRoutingRun.detailedRouteSummary.repairDelta.violationsAfter}</div>
                        <div>Via Delta: {activeRoutingRun.detailedRouteSummary.repairDelta.viasDelta}</div>
                        <div>Wirelength Delta: {activeRoutingRun.detailedRouteSummary.repairDelta.wirelengthDeltaUm} µm</div>
                      </div>
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* TAB 2: GLOBAL VS DETAILED COMPARISON */}
            {activeTab === 'comparison' && (
              <div className="space-y-6">
                <section className="rounded-xl border border-slate-800 bg-[#121620] p-5 space-y-4">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-100">
                      Global Routing vs. Detailed Routing Comparison
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Only metrics actually emitted by the physical design tool or parsed from genuine artifacts are displayed. Unexecuted stages show as Unavailable.
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400">
                          <th className="pb-2.5 font-medium">Metric</th>
                          <th className="pb-2.5 font-medium">Global Routing (Guides &amp; Estimates)</th>
                          <th className="pb-2.5 font-medium text-sky-300">Detailed Routing (Actual Metal Geometry)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80 font-mono tabular-nums text-slate-200">
                        <tr>
                          <td className="py-3 font-sans text-slate-300">Routed Nets</td>
                          <td className="py-3">
                            {activeRoutingRun?.globalRouteSummary.routedNets ?? 'Unavailable'}
                          </td>
                          <td className="py-3 text-sky-300">
                            {layout ? layout.stats.routedNets : 'Unavailable'}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 font-sans text-slate-300">Wirelength</td>
                          <td className="py-3">
                            {activeRoutingRun?.globalRouteSummary.estimatedWirelengthUm !== null &&
                            activeRoutingRun?.globalRouteSummary.estimatedWirelengthUm !== undefined
                              ? `${activeRoutingRun.globalRouteSummary.estimatedWirelengthUm} µm (est.)`
                              : 'Unavailable'}
                          </td>
                          <td className="py-3 text-sky-300">
                            {layout ? `${layout.stats.totalWirelengthUm} µm (actual DEF)` : 'Unavailable'}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 font-sans text-slate-300">Via Count</td>
                          <td className="py-3">
                            {activeRoutingRun?.globalRouteSummary.estimatedViaCount ?? 'Unavailable'}
                          </td>
                          <td className="py-3 text-sky-300">
                            {layout ? layout.stats.totalViaCount : 'Unavailable'}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 font-sans text-slate-300">Congestion Overflow</td>
                          <td className="py-3">
                            {congestion?.available && congestion.totalOverflow !== null
                              ? `${congestion.totalOverflow} (H: ${congestion.horizontalOverflow ?? 0} / V: ${congestion.verticalOverflow ?? 0})`
                              : 'Unavailable'}
                          </td>
                          <td className="py-3 text-sky-300">
                            {layout ? `${layout.stats.unroutedNets} unrouted / ${drcViolations.length} DRC` : 'Unavailable'}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 font-sans text-slate-300">Unrouted Nets</td>
                          <td className="py-3">
                            {activeRoutingRun?.globalRouteSummary.unroutedNets ?? 'Unavailable'}
                          </td>
                          <td className="py-3 text-sky-300">
                            {layout ? layout.stats.unroutedNets : 'Unavailable'}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 font-sans text-slate-300">Router DRC Violations</td>
                          <td className="py-3 text-slate-500">Not evaluated at global stage</td>
                          <td className="py-3 text-sky-300">
                            {activeRoutingRun?.detailedRouteSummary.completed ? drcViolations.length : 'Unavailable'}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Educational Distinction: Global vs Detailed */}
                <section className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-slate-800 bg-[#121620] p-5 space-y-2">
                    <h3 className="font-semibold text-slate-100">Global Routing (FastRoute / G-Cell Grid)</h3>
                    <p className="leading-relaxed text-slate-400">
                      Partitions the die into coarse routing tiles (G-cells) to assign approximate paths and routing guides across metal layers while evaluating horizontal and vertical track demand vs. capacity. Global routing guides are planning corridors — never final metal polygons.
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-[#121620] p-5 space-y-2">
                    <h3 className="font-semibold text-slate-100">Detailed Routing (TritonRoute / Metal &amp; Vias)</h3>
                    <p className="leading-relaxed text-slate-400">
                      Follows global routing guides to materialize exact track-aligned metal wire geometries and cut vias between layers while enforcing technology LEF width, spacing, enclosure, and short/open rules.
                    </p>
                  </div>
                </section>
              </div>
            )}

            {/* TAB 3: METAL LAYERS & VIAS */}
            {activeTab === 'layers' && (
              <div className="space-y-6">
                <section className="rounded-xl border border-slate-800 bg-[#121620] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-100">Metal Layer Usage &amp; LEF Specifications</h2>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Derived strictly from actual LEF definitions and parsed routed DEF segments.
                      </p>
                    </div>
                    <Layers className="h-4 w-4 text-sky-400" />
                  </div>

                  {layout && layout.layerUsage.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400">
                            <th className="pb-2 font-medium">Layer</th>
                            <th className="pb-2 font-medium">Type</th>
                            <th className="pb-2 font-medium">Direction</th>
                            <th className="pb-2 text-right font-medium">Width (µm)</th>
                            <th className="pb-2 text-right font-medium">Spacing (µm)</th>
                            <th className="pb-2 text-right font-medium">Wire Segments</th>
                            <th className="pb-2 text-right font-medium">Wirelength (µm)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80 font-mono tabular-nums text-slate-200">
                          {layout.layerUsage.map((layer) => (
                            <tr key={layer.layer} className="hover:bg-slate-800/40">
                              <td className="py-2.5 font-semibold text-sky-300">{layer.layer}</td>
                              <td className="py-2.5">{layer.type}</td>
                              <td className="py-2.5">{layer.direction}</td>
                              <td className="py-2.5 text-right">{layer.widthUm ?? 'N/A'}</td>
                              <td className="py-2.5 text-right">{layer.spacingUm ?? 'N/A'}</td>
                              <td className="py-2.5 text-right">{layer.wireCount}</td>
                              <td className="py-2.5 text-right">{layer.wirelengthUm.toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">
                      No metal layer routing data available yet. Run detailed routing or import a routed DEF + tech LEF file.
                    </p>
                  )}
                </section>

                <section className="rounded-xl border border-slate-800 bg-[#121620] p-5 space-y-4">
                  <h2 className="text-sm font-semibold text-slate-100">Inserted Via Distribution</h2>
                  {layout && Object.keys(layout.viaCountByType).length > 0 ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
                      {Object.entries(layout.viaCountByType).map(([viaType, count]) => (
                        <div key={viaType} className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
                          <div className="truncate font-mono text-slate-300">{viaType}</div>
                          <div className="mt-1 font-mono text-base font-semibold tabular-nums text-sky-300">
                            {count}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No inserted vias parsed yet.</p>
                  )}
                </section>
              </div>
            )}

            {/* TAB 4: CONGESTION, DRC & ANTENNA */}
            {activeTab === 'drc' && (
              <div className="space-y-6">
                {/* Congestion Section */}
                <section className="rounded-xl border border-slate-800 bg-[#121620] p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-slate-100">
                    Global Routing Congestion Analysis
                  </h2>
                  <p className="text-xs text-slate-400">
                    Global-routing congestion estimates track demand vs. capacity across G-cells and are distinct from final detailed-routing DRC outcomes.
                  </p>
                  {congestion?.available && congestion.layers.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400">
                            <th className="pb-2 font-medium">Layer</th>
                            <th className="pb-2 font-medium">Direction</th>
                            <th className="pb-2 text-right font-medium">Capacity</th>
                            <th className="pb-2 text-right font-medium">Demand</th>
                            <th className="pb-2 text-right font-medium">Usage</th>
                            <th className="pb-2 text-right font-medium">Overflow (Total / Max)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80 font-mono tabular-nums text-slate-200">
                          {congestion.layers.map((cl) => (
                            <tr key={cl.layer}>
                              <td className="py-2 font-semibold text-sky-300">{cl.layer}</td>
                              <td className="py-2">{cl.direction}</td>
                              <td className="py-2 text-right">{cl.resource}</td>
                              <td className="py-2 text-right">{cl.demand}</td>
                              <td className="py-2 text-right">{cl.usagePercent.toFixed(2)}%</td>
                              <td className={`py-2 text-right ${cl.totalOverflow > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                                {cl.totalOverflow} / {cl.maxOverflow}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-4 text-xs text-slate-400">
                      Congestion report unavailable. Run OpenROAD global routing or import a global_route log containing the layer congestion table.
                    </div>
                  )}
                </section>

                {/* DRC Violations Section */}
                <section className="rounded-xl border border-slate-800 bg-[#121620] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-100">
                        Router Design Rule Checking (DRC)
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {activeRoutingRun?.detailedRouteSummary.drcSignoffNote ??
                          'Router DRC checks verify detailed-routing rules only and are not equivalent to foundry signoff DRC.'}
                      </p>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-slate-300">
                      {drcViolations.length} violation(s)
                    </span>
                  </div>

                  {drcViolations.length > 0 && activeRoutingRun ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400">
                            <th className="pb-2 font-medium">Type</th>
                            <th className="pb-2 font-medium">Layer</th>
                            <th className="pb-2 font-medium">Affected Objects</th>
                            <th className="pb-2 font-medium">BBox (µm)</th>
                            <th className="pb-2 text-right font-medium">Inspect</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80 text-slate-200">
                          {drcViolations.map((v) => (
                            <tr key={v.id} className="hover:bg-slate-800/40">
                              <td className="py-2.5 font-medium text-rose-300">{v.violationType}</td>
                              <td className="py-2.5 font-mono">{v.layer}</td>
                              <td className="py-2.5 font-mono text-[11px] text-slate-300">
                                {v.affectedObjects.join(', ') || '—'}
                              </td>
                              <td className="py-2.5 font-mono tabular-nums text-[11px] text-slate-400">
                                ({v.bbox.x1}, {v.bbox.y1}) – ({v.bbox.x2}, {v.bbox.y2})
                              </td>
                              <td className="py-2.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => onInspectDrcInViewer(activeRoutingRun, v)}
                                  className="cursor-pointer rounded border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-medium text-sky-300 hover:bg-sky-500/25"
                                >
                                  Locate in Viewer
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-4 text-xs text-slate-400">
                      {activeRoutingRun?.detailedRouteSummary.completed
                        ? 'Zero router DRC violations reported in the loaded DRC artifact.'
                        : 'No DRC report loaded yet.'}
                    </div>
                  )}
                </section>

                {/* Antenna Analysis Section */}
                <section className="rounded-xl border border-slate-800 bg-[#121620] p-5 space-y-3">
                  <h2 className="text-sm font-semibold text-slate-100">Antenna Rule Analysis</h2>
                  <p className="text-xs text-slate-400">
                    Router-stage antenna ratio checks estimate plasma-induced gate oxide charge accumulation and are distinct from complete fabrication signoff.
                  </p>
                  {antennaViolations.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono tabular-nums">
                        <thead>
                          <tr className="border-b border-slate-800 font-sans text-slate-400">
                            <th className="pb-2 font-medium">Net</th>
                            <th className="pb-2 font-medium">Pin</th>
                            <th className="pb-2 font-medium">Layer</th>
                            <th className="pb-2 text-right font-medium">Ratio</th>
                            <th className="pb-2 text-right font-medium">Limit</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80 text-slate-200">
                          {antennaViolations.map((a) => (
                            <tr key={a.id}>
                              <td className="py-2 text-amber-300">{a.netName}</td>
                              <td className="py-2">{a.pinName}</td>
                              <td className="py-2">{a.layer}</td>
                              <td className="py-2 text-right">{a.partialRatio ?? a.cumulativeRatio ?? 'N/A'}</td>
                              <td className="py-2 text-right">{a.maxAllowedRatio ?? 'N/A'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-4 text-xs text-slate-400">
                      {activeRoutingRun?.detailedRouteSummary.antennaCheckAvailable
                        ? 'Zero antenna violations reported.'
                        : 'Antenna check report unavailable (requires OpenROAD check_antennas output with PDK antenna rules).'}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* TAB 5: PARASITICS (SPEF) & POST-ROUTE TIMING */}
            {activeTab === 'parasitics' && (
              <div className="space-y-6">
                {/* SPEF Extracted Parasitics */}
                <section className="rounded-xl border border-slate-800 bg-[#121620] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-100">
                        Extracted Interconnect Parasitics (SPEF)
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Post-route extracted resistance and capacitance from OpenRCX SPEF — never estimated wireload placeholders.
                      </p>
                    </div>
                    {parasitics?.available && (
                      <span className="font-mono text-xs text-emerald-400 tabular-nums">
                        {parasitics.totalNetCount} nets · {parasitics.capacitanceUnit} / {parasitics.resistanceUnit}
                      </span>
                    )}
                  </div>

                  {parasitics?.available ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono tabular-nums">
                        <thead>
                          <tr className="border-b border-slate-800 font-sans text-slate-400">
                            <th className="pb-2 font-medium">Net Name</th>
                            <th className="pb-2 text-right font-medium">Total Cap ({parasitics.capacitanceUnit})</th>
                            <th className="pb-2 text-right font-medium">Coupling Cap</th>
                            <th className="pb-2 text-right font-medium">Total Res ({parasitics.resistanceUnit})</th>
                            <th className="pb-2 text-right font-medium">RC Segments</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80 text-slate-200">
                          {parasitics.nets.slice(0, 50).map((n) => (
                            <tr key={n.netName} className="hover:bg-slate-800/40">
                              <td className="py-2 text-sky-300">{n.netName}</td>
                              <td className="py-2 text-right">{n.totalCapacitancePf.toFixed(6)}</td>
                              <td className="py-2 text-right">{n.couplingCapacitancePf.toFixed(6)}</td>
                              <td className="py-2 text-right">{n.totalResistanceOhm.toFixed(3)}</td>
                              <td className="py-2 text-right text-slate-400">
                                {n.resistorCount}R / {n.capacitorCount}C
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-4 text-xs text-slate-400">
                      No SPEF parasitic extraction data loaded. Requires OpenRCX extraction with valid PDK RC rules or an imported .spef file.
                    </div>
                  )}
                </section>

                {/* Post-Route Timing */}
                <section className="rounded-xl border border-slate-800 bg-[#121620] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-100">
                        Post-Route Timing Analysis (OpenSTA + Extracted SPEF)
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Stage-labeled timing analysis. Post-route timing closure is reported only when detailed routing, SPEF extraction, and OpenSTA all complete.
                      </p>
                    </div>
                    <Zap className="h-4 w-4 text-amber-400" />
                  </div>

                  {postRouteTiming?.available ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs font-mono tabular-nums">
                        <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
                          <div className="font-sans text-slate-400">Post-Route Setup WNS</div>
                          <div className="mt-1 text-sm font-semibold text-slate-100">
                            {postRouteTiming.wnsNs !== null ? `${postRouteTiming.wnsNs} ns` : 'N/A'}
                          </div>
                        </div>
                        <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
                          <div className="font-sans text-slate-400">Post-Route Setup TNS</div>
                          <div className="mt-1 text-sm font-semibold text-slate-100">
                            {postRouteTiming.tnsNs !== null ? `${postRouteTiming.tnsNs} ns` : 'N/A'}
                          </div>
                        </div>
                        <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
                          <div className="font-sans text-slate-400">Worst Hold Slack</div>
                          <div className="mt-1 text-sm font-semibold text-slate-100">
                            {postRouteTiming.worstHoldSlackNs !== null
                              ? `${postRouteTiming.worstHoldSlackNs} ns`
                              : 'N/A'}
                          </div>
                        </div>
                        <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
                          <div className="font-sans text-slate-400">Timing Violations</div>
                          <div className="mt-1 text-sm font-semibold text-slate-100">
                            {postRouteTiming.violationCount}
                          </div>
                        </div>
                      </div>

                      {postRouteTiming.paths.length > 0 && (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs font-mono tabular-nums">
                            <thead>
                              <tr className="border-b border-slate-800 font-sans text-slate-400">
                                <th className="pb-2 font-medium">Stage / Type</th>
                                <th className="pb-2 font-medium">Startpoint</th>
                                <th className="pb-2 font-medium">Endpoint</th>
                                <th className="pb-2 text-right font-medium">Data Delay</th>
                                <th className="pb-2 text-right font-medium">Slack</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/80 text-slate-200">
                              {postRouteTiming.paths.map((p, idx) => (
                                <tr key={idx}>
                                  <td className="py-2 uppercase text-slate-300">
                                    {p.stage} · {p.pathType}
                                  </td>
                                  <td className="py-2">{p.startpoint}</td>
                                  <td className="py-2">{p.endpoint}</td>
                                  <td className="py-2 text-right">
                                    {p.dataPathDelayNs !== null ? `${p.dataPathDelayNs} ns` : 'N/A'}
                                  </td>
                                  <td className={`py-2 text-right ${p.violated ? 'text-rose-400' : 'text-emerald-400'}`}>
                                    {p.slackNs !== null ? `${p.slackNs} ns` : 'N/A'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-4 text-xs text-slate-400">
                      {postRouteTiming?.notes[0] ??
                        'Post-route timing analysis unavailable until detailed routing, SPEF parasitic extraction, and OpenSTA execution complete.'}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* TAB 6: RUN HISTORY & LOGS */}
            {activeTab === 'runs' && (
              <div className="space-y-6">
                <section className="rounded-xl border border-slate-800 bg-[#121620] p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <History className="h-4 w-4 text-sky-400" />
                    <h2 className="text-sm font-semibold text-slate-100">Routing Artifact Revisions</h2>
                  </div>
                  {routingRuns.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono tabular-nums">
                        <thead>
                          <tr className="border-b border-slate-800 font-sans text-slate-400">
                            <th className="pb-2 font-medium">Routing Run ID</th>
                            <th className="pb-2 font-medium">Stage</th>
                            <th className="pb-2 font-medium">Status</th>
                            <th className="pb-2 font-medium">CTS / Placement / Synth Lineage</th>
                            <th className="pb-2 text-right font-medium">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80 text-slate-200">
                          {routingRuns.map((r) => (
                            <tr
                              key={r.lineage.routingRunId}
                              className={
                                activeRoutingRun?.lineage.routingRunId === r.lineage.routingRunId
                                  ? 'bg-sky-500/10'
                                  : 'hover:bg-slate-800/40'
                              }
                            >
                              <td className="py-2.5 text-sky-300">{r.lineage.routingRunId}</td>
                              <td className="py-2.5 uppercase">{r.stage}</td>
                              <td className="py-2.5">{r.status}</td>
                              <td className="py-2.5 text-[11px] text-slate-400">
                                {r.lineage.ctsRunId} · {r.lineage.placementRunId} · {r.lineage.synthesisRunId}
                              </td>
                              <td className="py-2.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => onSelectRoutingRun(r)}
                                  className="cursor-pointer rounded border border-slate-700 bg-slate-800 px-2.5 py-1 font-sans text-[11px] text-slate-200 hover:bg-slate-700"
                                >
                                  Inspect
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No routing runs recorded in this session yet.</p>
                  )}
                </section>

                <section className="rounded-xl border border-slate-800 bg-[#121620] p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-emerald-400" />
                    <h2 className="text-sm font-semibold text-slate-100">Execution Log Output</h2>
                  </div>
                  <pre className="max-h-80 overflow-auto rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5 font-mono text-[11px] leading-relaxed text-slate-300">
                    {activeRoutingRun?.rawLog || activeRoutingRun?.systemMessage || 'No execution log output yet.'}
                  </pre>
                </section>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default PhysicalRoutingPage;
