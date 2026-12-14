import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Download,
  GitBranch,
  Loader2,
  RefreshCw,
  Search,
} from 'lucide-react';
import type {
  EdaCapabilitiesResponse,
  HdlBackendStatusResponse,
  RtlGenerationResponse,
  RtlModuleData,
} from '../types/platform.ts';
import type { RtlSchematicSelection } from '../components/rtl/RtlSchematicCanvas.tsx';
import type { ActiveWorkspaceProject } from '../utils/hdlProjectSerialization.ts';
import { STAGE6_RTL_EXAMPLES } from '../data/rtl/simulationExamples.ts';
import { RtlSchematicCanvas } from '../components/rtl/RtlSchematicCanvas.tsx';
import { StatusIndicator } from '../components/ui/StatusIndicator.tsx';

interface GateLevelViewerPageProps {
  project: ActiveWorkspaceProject;
  onUpdateProject: (next: ActiveWorkspaceProject) => void;
  edaCapabilities: EdaCapabilitiesResponse | null;
  onNavigate: (path: string) => void;
}

export const GateLevelViewerPage: React.FC<GateLevelViewerPageProps> = ({
  project,
  onUpdateProject,
  edaCapabilities,
  onNavigate,
}) => {
  const [hdlStatus, setHdlStatus] = useState<HdlBackendStatusResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [synthResult, setSynthResult] = useState<RtlGenerationResponse | null>(null);
  const [flattened, setFlattened] = useState(false);
  const [breadcrumbs, setBreadcrumbs] = useState<{ instanceName: string; moduleName: string }[]>([]);
  const [selectedItem, setSelectedItem] = useState<RtlSchematicSelection | null>(null);
  const [highlightedSignal, setHighlightedSignal] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExampleId, setSelectedExampleId] = useState('');

  useEffect(() => {
    fetch('/api/hdl/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HdlBackendStatusResponse | null) => {
        if (data) setHdlStatus(data);
      })
      .catch(() => {});
  }, []);

  const parsedModulesList = useMemo(() => {
    const list: string[] = [];
    for (const file of project.files) {
      const matchModules = file.content.matchAll(/\bmodule\s+([A-Za-z_][A-Za-z0-9_$]*)/g);
      for (const m of matchModules) {
        if (m[1]) list.push(m[1]);
      }
    }
    return list;
  }, [project.files]);

  const effectiveTop = project.topModule || parsedModulesList[0] || 'design';
  const yosysInstalled = hdlStatus?.yosysInstalled ?? edaCapabilities?.tools.find((t) => t.id === 'yosys')?.installed ?? false;

  const runSynth = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/hdl/rtl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topModule: effectiveTop || undefined,
          files: project.files,
          flatten: flattened,
        }),
      });
      const data = (await res.json()) as RtlGenerationResponse;
      if (res.ok && data.status === 'success') {
        setSynthResult(data);
        const top = data.topModule ?? data.availableModules[0] ?? null;
        if (top) setBreadcrumbs([{ instanceName: top, moduleName: top }]);
      }
    } finally {
      setLoading(false);
    }
  }, [effectiveTop, project.files, flattened]);

  useEffect(() => {
    void runSynth();
  }, [runSynth]);

  const handleLoadExample = (exampleId: string) => {
    const ex = STAGE6_RTL_EXAMPLES.find((e) => e.id === exampleId);
    if (!ex) return;
    setSelectedExampleId(ex.id);
    const nextProject: ActiveWorkspaceProject = {
      ...project,
      title: ex.title,
      description: ex.description,
      topModule: ex.topModule,
      files: ex.files.map((f) => ({ ...f })),
    };
    onUpdateProject(nextProject);
  };

  const activeModuleName =
    breadcrumbs[breadcrumbs.length - 1]?.moduleName ??
    synthResult?.topModule ??
    effectiveTop;

  const activeModuleData: RtlModuleData | null =
    (activeModuleName && synthResult?.modules[activeModuleName]) ||
    (synthResult?.topModule ? synthResult.modules[synthResult.topModule] : null) ||
    null;

  const handleExportSvg = () => {
    const svgEl = document.querySelector('.react-flow__renderer svg');
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgEl);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeModuleName}_gate_netlist.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col overflow-hidden bg-[#0B0E14] text-slate-100">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#131720] px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 shrink-0 text-sky-400" />
            <h1 className="font-display text-sm font-bold text-white whitespace-nowrap">
              Gate-Level Netlist Viewer
            </h1>
          </div>

          <select
            value={selectedExampleId}
            onChange={(e) => {
              if (e.target.value) handleLoadExample(e.target.value);
            }}
            aria-label="Load verified Verilog gate netlist example"
            className="rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            <option value="">Load 10 Verified Gate Examples...</option>
            {STAGE6_RTL_EXAMPLES.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.title} ({ex.category})
              </option>
            ))}
          </select>

          <StatusIndicator
            kind={yosysInstalled ? 'ready' : 'unavailable'}
            label={yosysInstalled ? 'Yosys Netlist Active' : 'Yosys Unavailable'}
          />

          <div className="relative">
            <Search className="pointer-events-none absolute left-2 top-2 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setHighlightedSignal(e.target.value);
              }}
              placeholder="Search cell / net..."
              className="w-44 rounded-md border border-slate-800 bg-[#0B0E14] py-1 pl-7 pr-2 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => void runSynth()}
            disabled={loading}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-slate-600 hover:text-white whitespace-nowrap"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" /> : <RefreshCw className="h-3.5 w-3.5 text-sky-400" />}
            <span>Refresh Netlist</span>
          </button>

          <button
            type="button"
            onClick={handleExportSvg}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-slate-600 hover:text-white whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 text-emerald-400" />
            <span>Export SVG</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/synthesis/rtl-synthesis')}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white whitespace-nowrap"
          >
            <span>Synthesis Statistics</span>
          </button>
        </div>
      </div>

      {/* Main Schematic Canvas */}
      <div className="min-h-0 flex-1 overflow-hidden bg-[#0B0E14]">
        <RtlSchematicCanvas
          activeModule={activeModuleData}
          availableModules={synthResult?.availableModules ?? []}
          breadcrumbs={breadcrumbs}
          onNavigateBreadcrumb={(idx) => setBreadcrumbs((prev) => prev.slice(0, idx + 1))}
          onDrillIntoModule={(instName, modName) =>
            setBreadcrumbs((prev) => [...prev, { instanceName: instName, moduleName: modName }])
          }
          flattened={flattened}
          onToggleFlattened={setFlattened}
          isOutdated={false}
          schematicRevision={synthResult?.revisionHash ?? null}
          currentRevision={synthResult?.revisionHash ?? 'current'}
          lastErrorBanner={null}
          highlightedSignal={highlightedSignal}
          simValuesByName={{}}
          onSelectElement={(item) => setSelectedItem(item)}
          yosysAvailable={yosysInstalled}
        />
      </div>
    </div>
  );
};
