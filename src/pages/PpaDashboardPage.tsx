import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Database,
  FileUp,
  Info,
  XCircle,
} from 'lucide-react';
import type {
  PpaCapabilitiesResponse,
  PpaDesignRunRecord,
  PpaStage,
} from '../types/ppa.ts';
import { PPA_ENGINEERING_AUTHORITY_NOTICE } from '../data/ppaReferenceDatasets.ts';
import { PpaSubnavHeader } from '../components/ppa/PpaSubnavHeader.tsx';
import { PpaProvenanceText } from '../components/ppa/PpaProvenanceText.tsx';
import { PpaAiExplainPanel } from '../components/ppa/PpaAiExplainPanel.tsx';
import { auth } from '../lib/firebase.ts';

interface PpaDashboardPageProps {
  onNavigate: (path: string) => void;
  runs: PpaDesignRunRecord[];
  activeRun: PpaDesignRunRecord | null;
  onSelectRun: (runId: string) => void;
  onAddRun: (run: PpaDesignRunRecord) => void;
  projectTitle: string;
  projectId: number | null;
}

const STAGE_ORDER: { key: PpaStage; label: string }[] = [
  { key: 'rtl_estimate', label: 'RTL Estimate' },
  { key: 'synthesis', label: 'Synthesis' },
  { key: 'placement', label: 'Placement' },
  { key: 'post_cts', label: 'Post-CTS' },
  { key: 'post_route', label: 'Post-Route' },
];

export const PpaDashboardPage: React.FC<PpaDashboardPageProps> = ({
  onNavigate,
  runs,
  activeRun,
  onSelectRun,
  onAddRun,
  projectTitle,
  projectId,
}) => {
  const [capabilities, setCapabilities] = useState<PpaCapabilitiesResponse | null>(null);
  const [showImporter, setShowImporter] = useState(false);
  const [importDesign, setImportDesign] = useState('up_counter_4bit');
  const [importStage, setImportStage] = useState<PpaStage>('post_route');
  const [importVersion, setImportVersion] = useState('v1.0-eda');
  const [importSdc, setImportSdc] = useState('clk_10ns_100MHz.sdc');
  const [importAreaText, setImportAreaText] = useState('');
  const [importTimingText, setImportTimingText] = useState('');
  const [importPowerText, setImportPowerText] = useState('');
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/ppa/capabilities')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) setCapabilities(data as PpaCapabilitiesResponse);
      })
      .catch(() => {
        // Non-blocking capability probe
      });
    return () => {
      active = false;
    };
  }, []);

  // Compatible stage progression for the active design & same dataSource (never mix silently)
  const stageProgression = useMemo(() => {
    if (!activeRun) return [];
    const matching = runs.filter(
      (r) =>
        r.lineage.designId === activeRun.lineage.designId &&
        r.dataSource === activeRun.dataSource &&
        r.lineage.pdkId === activeRun.lineage.pdkId &&
        r.lineage.designVersion === activeRun.lineage.designVersion,
    );
    return STAGE_ORDER.map((s) => ({
      ...s,
      run: matching.find((r) => r.stage === s.key) ?? null,
    }));
  }, [runs, activeRun]);

  const handleImportRun = async (e: React.FormEvent) => {
    e.preventDefault();
    setImporting(true);
    setImportError(null);
    try {
      const token = auth?.currentUser ? await auth.currentUser.getIdToken() : null;
      const resp = await fetch('/api/ppa/analyze-run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          projectId: token ? projectId : null,
          projectTitle,
          designName: importDesign,
          designVersion: importVersion,
          stage: importStage,
          constraintRef: importSdc.trim() || null,
          constraintsProvided: Boolean(importSdc.trim()),
          areaReportText: importAreaText,
          timingReportText: importTimingText,
          powerReportText: importPowerText,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setImportError(data.error || 'Failed to parse imported EDA reports.');
        return;
      }
      onAddRun(data.run as PpaDesignRunRecord);
      setShowImporter(false);
      setImportAreaText('');
      setImportTimingText('');
      setImportPowerText('');
    } catch {
      setImportError('Network error while importing EDA reports.');
    } finally {
      setImporting(false);
    }
  };

  const handleSaveActiveRunToDb = async () => {
    if (!activeRun) return;
    setSaveMessage(null);
    const token = auth?.currentUser ? await auth.currentUser.getIdToken() : null;
    if (!token) {
      setSaveMessage('Sign in to persist PPA design runs to your PostgreSQL workspace history.');
      return;
    }
    try {
      const resp = await fetch('/api/ppa/history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ run: activeRun }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setSaveMessage(data.error || 'Failed to persist PPA run.');
        return;
      }
      setSaveMessage(`Saved run ${data.runId} to PostgreSQL history.`);
    } catch {
      setSaveMessage('Network error while saving PPA run.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100">
      <PpaSubnavHeader
        currentPath="/analysis/ppa-dashboard"
        onNavigate={onNavigate}
        title="Advanced PPA Dashboard"
        subtitle="Unified Power, Performance, and Area lineage across RTL synthesis, placement, CTS, and routing."
        runs={runs}
        activeRun={activeRun}
        onSelectRun={onSelectRun}
        rightSlot={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowImporter((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-cyan-600 hover:bg-cyan-500 text-slate-950 rounded whitespace-nowrap shrink-0"
            >
              <FileUp className="w-3.5 h-3.5" />
              <span>Import EDA Reports</span>
            </button>
            <button
              type="button"
              onClick={() => void handleSaveActiveRunToDb()}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#141A24] hover:bg-[#1C2433] text-slate-200 border border-[#263042] rounded whitespace-nowrap shrink-0"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Save Run</span>
            </button>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto p-5 space-y-5">
        {/* Engineering Authority Banner */}
        <div className="border border-[#243044] bg-[#101622] rounded-lg px-4 py-2.5 flex items-start gap-2.5 text-xs text-slate-300">
          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <span>{PPA_ENGINEERING_AUTHORITY_NOTICE}</span>
        </div>

        {saveMessage && (
          <div className="border border-cyan-500/30 bg-cyan-950/20 rounded-lg px-4 py-2 text-xs text-cyan-200">
            {saveMessage}
          </div>
        )}

        {/* Inline EDA Report Importer */}
        {showImporter && (
          <form
            onSubmit={handleImportRun}
            className="border border-cyan-500/35 bg-[#11151E] rounded-lg p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-100">
                Import Genuine EDA Tool Reports (Yosys / OpenROAD / OpenSTA)
              </h2>
              <button
                type="button"
                onClick={() => setShowImporter(false)}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-400">Design Name</span>
                <input
                  type="text"
                  value={importDesign}
                  onChange={(e) => setImportDesign(e.target.value)}
                  className="w-full bg-[#0B0E14] border border-[#263042] rounded px-2.5 py-1.5 text-slate-100 font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Version Tag</span>
                <input
                  type="text"
                  value={importVersion}
                  onChange={(e) => setImportVersion(e.target.value)}
                  className="w-full bg-[#0B0E14] border border-[#263042] rounded px-2.5 py-1.5 text-slate-100 font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Flow Stage</span>
                <select
                  value={importStage}
                  onChange={(e) => setImportStage(e.target.value as PpaStage)}
                  className="w-full bg-[#0B0E14] border border-[#263042] rounded px-2.5 py-1.5 text-slate-100"
                >
                  {STAGE_ORDER.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">SDC Constraint Ref (blank = unconstrained)</span>
                <input
                  type="text"
                  value={importSdc}
                  onChange={(e) => setImportSdc(e.target.value)}
                  className="w-full bg-[#0B0E14] border border-[#263042] rounded px-2.5 py-1.5 text-slate-100 font-mono"
                />
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-400">Yosys `stat -liberty` / OpenROAD Area Report</span>
                <textarea
                  rows={5}
                  value={importAreaText}
                  onChange={(e) => setImportAreaText(e.target.value)}
                  placeholder="Paste Yosys stat or OpenROAD report_design_area text..."
                  className="w-full bg-[#0B0E14] border border-[#263042] rounded p-2 text-slate-100 font-mono text-[11px]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">OpenSTA `report_checks` Timing Report</span>
                <textarea
                  rows={5}
                  value={importTimingText}
                  onChange={(e) => setImportTimingText(e.target.value)}
                  placeholder="Paste OpenSTA report_checks / report_wns output..."
                  className="w-full bg-[#0B0E14] border border-[#263042] rounded p-2 text-slate-100 font-mono text-[11px]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">OpenSTA `report_power` Power Report</span>
                <textarea
                  rows={5}
                  value={importPowerText}
                  onChange={(e) => setImportPowerText(e.target.value)}
                  placeholder="Paste OpenSTA report_power table..."
                  className="w-full bg-[#0B0E14] border border-[#263042] rounded p-2 text-slate-100 font-mono text-[11px]"
                />
              </label>
            </div>
            {importError && <div className="text-xs text-rose-400">{importError}</div>}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={importing}
                className="px-4 py-1.5 text-xs font-medium bg-cyan-600 hover:bg-cyan-500 text-slate-950 rounded"
              >
                {importing ? 'Parsing Reports…' : 'Create Genuine EDA PPA Run'}
              </button>
            </div>
          </form>
        )}

        {/* Active Run KPI Summary Row */}
        {activeRun && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Area Card */}
              <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Total Cell Area</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('/analysis/area-analysis')}
                    className="text-cyan-400 hover:text-cyan-300 flex items-center gap-0.5"
                  >
                    Inspect <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="mt-2 font-mono tabular-nums text-2xl font-semibold text-slate-100">
                  {activeRun.area.totalCellAreaUm2 !== null
                    ? `${activeRun.area.totalCellAreaUm2.toFixed(2)} µm²`
                    : 'Unavailable'}
                </div>
                <div className="mt-1.5 text-xs text-slate-400 font-mono tabular-nums">
                  Cells: {activeRun.area.standardCellCount ?? 'N/A'} · Util:{' '}
                  {activeRun.area.placementUtilizationPercent !== null
                    ? `${activeRun.area.placementUtilizationPercent}%`
                    : 'N/A'}
                </div>
                <div className="mt-2 pt-2 border-t border-[#1A202C]">
                  <PpaProvenanceText
                    provenance={activeRun.area.provenance}
                    sourceRunId={activeRun.runId}
                  />
                </div>
              </div>

              {/* Performance / Timing Card */}
              <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Critical Path &amp; Slack</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('/analysis/timing-analysis')}
                    className="text-cyan-400 hover:text-cyan-300 flex items-center gap-0.5"
                  >
                    Inspect <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="mt-2 font-mono tabular-nums text-2xl font-semibold text-slate-100">
                  {activeRun.timing.criticalPathDelayNs !== null
                    ? `${activeRun.timing.criticalPathDelayNs.toFixed(2)} ns`
                    : 'Unavailable'}
                </div>
                <div className="mt-1.5 text-xs text-slate-400 font-mono tabular-nums">
                  Setup Slack:{' '}
                  <span
                    className={
                      activeRun.timing.setupSlackNs !== null && activeRun.timing.setupSlackNs < 0
                        ? 'text-rose-400'
                        : 'text-emerald-400'
                    }
                  >
                    {activeRun.timing.setupSlackNs !== null
                      ? `${activeRun.timing.setupSlackNs >= 0 ? '+' : ''}${activeRun.timing.setupSlackNs} ns`
                      : 'N/A'}
                  </span>{' '}
                  · {activeRun.timing.clockFrequencyMhz ?? 'N/A'} MHz
                </div>
                <div className="mt-2 pt-2 border-t border-[#1A202C]">
                  <PpaProvenanceText
                    provenance={activeRun.timing.provenance}
                    sourceRunId={activeRun.runId}
                  />
                </div>
              </div>

              {/* Power Card */}
              <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Total Power</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('/analysis/power-analysis')}
                    className="text-cyan-400 hover:text-cyan-300 flex items-center gap-0.5"
                  >
                    Inspect <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="mt-2 font-mono tabular-nums text-2xl font-semibold text-slate-100">
                  {activeRun.power.totalPowerUw !== null
                    ? `${activeRun.power.totalPowerUw.toFixed(2)} µW`
                    : 'Unavailable'}
                </div>
                <div className="mt-1.5 text-xs text-slate-400 font-mono tabular-nums">
                  Dyn: {activeRun.power.dynamicPowerUw ?? 'N/A'} µW · Leak:{' '}
                  {activeRun.power.leakagePowerUw ?? 'N/A'} µW · {activeRun.power.method}
                </div>
                <div className="mt-2 pt-2 border-t border-[#1A202C]">
                  <PpaProvenanceText
                    provenance={activeRun.power.provenance}
                    sourceRunId={activeRun.runId}
                  />
                </div>
              </div>

              {/* Routing Card */}
              <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Post-Route Interconnect</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('/analysis/design-comparison')}
                    className="text-cyan-400 hover:text-cyan-300 flex items-center gap-0.5"
                  >
                    Compare <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <div className="mt-2 font-mono tabular-nums text-2xl font-semibold text-slate-100">
                  {activeRun.routing.totalWirelengthUm !== null
                    ? `${activeRun.routing.totalWirelengthUm.toFixed(1)} µm`
                    : 'Pre-Route'}
                </div>
                <div className="mt-1.5 text-xs text-slate-400 font-mono tabular-nums">
                  Vias: {activeRun.routing.viaCount ?? 'N/A'} · DRC:{' '}
                  {activeRun.routing.drcViolations ?? 'N/A'}
                </div>
                <div className="mt-2 pt-2 border-t border-[#1A202C]">
                  <PpaProvenanceText
                    provenance={activeRun.routing.available ? activeRun.area.provenance : 'unavailable'}
                    sourceRunId={activeRun.lineage.routingRunId}
                  />
                </div>
              </div>
            </div>

            {/* Design Lineage & Metadata Table */}
            <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4">
              <h2 className="text-sm font-semibold text-slate-100 mb-3">
                Run Lineage &amp; Signoff Context
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div>
                  <div className="text-slate-500">Design &amp; Version</div>
                  <div className="font-mono text-slate-200 mt-0.5">
                    {activeRun.lineage.designName} · {activeRun.lineage.designVersion}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">PDK &amp; Standard-Cell Library</div>
                  <div className="font-mono text-slate-200 mt-0.5">
                    {activeRun.lineage.pdkId} / {activeRun.lineage.libraryId}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Timing Constraints (SDC) &amp; Corner</div>
                  <div className="font-mono text-slate-200 mt-0.5">
                    {activeRun.lineage.constraintRef ?? 'None'} · {activeRun.lineage.operatingCorner}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Tool &amp; Upstream Lineage</div>
                  <div className="font-mono text-slate-200 mt-0.5">
                    {activeRun.lineage.toolName} ({activeRun.lineage.toolVersion})
                  </div>
                </div>
              </div>
            </div>

            {/* RTL-to-Physical Stage Progression Strip */}
            <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 className="text-sm font-semibold text-slate-100">
                  Stage-by-Stage PPA Progression ({activeRun.lineage.designName} ·{' '}
                  {activeRun.lineage.designVersion})
                </h2>
                <span className="text-[11px] font-mono text-slate-400">
                  Strictly matched by design version, PDK, and data source
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {stageProgression.map((entry) => {
                  const r = entry.run;
                  const isActive = r?.runId === activeRun.runId;
                  return (
                    <button
                      key={entry.key}
                      type="button"
                      disabled={!r}
                      onClick={() => r && onSelectRun(r.runId)}
                      className={`text-left rounded-lg border p-3 transition-colors ${
                        isActive
                          ? 'border-cyan-500/50 bg-[#152031]'
                          : r
                            ? 'border-[#1E2430] bg-[#0D1119] hover:border-slate-600'
                            : 'border-[#181E29] bg-[#0B0E14] opacity-55 cursor-default'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className={isActive ? 'text-cyan-300' : 'text-slate-200'}>
                          {entry.label}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">
                          {r ? r.runId.slice(0, 14) : 'Not Run'}
                        </span>
                      </div>
                      {r ? (
                        <div className="mt-2 space-y-1 text-[11px] font-mono tabular-nums text-slate-300">
                          <div>Area: {r.area.totalCellAreaUm2 ?? 'N/A'} µm²</div>
                          <div>Delay: {r.timing.criticalPathDelayNs ?? 'N/A'} ns</div>
                          <div>Power: {r.power.totalPowerUw ?? 'N/A'} µW</div>
                        </div>
                      ) : (
                        <div className="mt-2 text-[11px] text-slate-500">
                          No report attached for this version.
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* Host EDA Capability Audit */}
        {capabilities && (
          <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="text-sm font-semibold text-slate-100">
                Host EDA Toolchain &amp; PDK Capability Inspection
              </h2>
              <span className="text-[11px] font-mono text-slate-400">
                Live Report Parsing: Active · Host Binary Execution:{' '}
                {capabilities.supportedCapabilities.liveSynthesisOnHost ? 'Available' : 'Unavailable'}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
              {capabilities.tools.map((t) => (
                <div
                  key={t.id}
                  className="border border-[#1E2430] bg-[#0D1119] rounded p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-200">{t.name}</span>
                    {t.installed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    )}
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-slate-400">
                    {t.installed ? t.version : `Binary \`${t.binary}\` not installed on host`}
                  </div>
                </div>
              ))}
            </div>
            {capabilities.missingDependencies.length > 0 && (
              <div className="border border-amber-500/25 bg-amber-950/15 rounded p-3 text-xs text-amber-200/90 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-medium">
                    Honest Host Status: {capabilities.missingDependencies.length} local EDA binaries/PDK
                    files are absent on this server.
                  </div>
                  <div className="text-slate-300">
                    Real Yosys, OpenROAD, and OpenSTA reports can be pasted/imported above for exact
                    tool-grounded parsing, and clearly labeled Educational Reference runs remain
                    separated for learning.
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Stage 6.17 AI PPA Explanation Panel */}
        <PpaAiExplainPanel run={activeRun} />
      </div>
    </div>
  );
};
