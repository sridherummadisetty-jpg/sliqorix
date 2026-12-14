import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowRight,
  Database,
  Download,
  FileBarChart2,
  FileJson,
  RefreshCw,
  Save,
} from 'lucide-react';
import { DftSubnavHeader } from '../components/dft/DftSubnavHeader.tsx';
import { authFetch } from '../lib/firebase.ts';
import type { ActiveWorkspaceProject } from './HdlWorkspacePage.tsx';
import type {
  AtpgRunResult,
  DftCapabilitiesResponse,
  DftConsolidatedReport,
  DftPostPhysicalImpact,
  DftRunLineage,
  ScanInsertionRunResult,
} from '../types/dft.ts';
import { buildDftPdfBytes } from '../utils/dftParsers.ts';

interface DftReportsPageProps {
  project: ActiveWorkspaceProject;
  fbUser: User | null;
  activeScanRun: ScanInsertionRunResult | null;
  activeAtpgRun: AtpgRunResult | null;
  onLoadSavedScanRun: (run: ScanInsertionRunResult) => void;
  onLoadSavedAtpgRun: (run: AtpgRunResult) => void;
  onNavigate: (path: string) => void;
}

interface SavedDftRunRecord {
  dbId: number;
  savedAt: string;
  kind: 'scan_insertion' | 'atpg';
  run: ScanInsertionRunResult | AtpgRunResult;
}

export function DftReportsPage({
  project,
  fbUser,
  activeScanRun,
  activeAtpgRun,
  onLoadSavedScanRun,
  onLoadSavedAtpgRun,
  onNavigate,
}: DftReportsPageProps) {
  const [capabilities, setCapabilities] = useState<DftCapabilitiesResponse | null>(null);
  const [savedRuns, setSavedRuns] = useState<SavedDftRunRecord[]>([]);
  const [loadingSaved, setLoadingSaved] = useState<boolean>(false);
  const [savingDb, setSavingDb] = useState<boolean>(false);
  const [dbStatus, setDbStatus] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/dft/capabilities');
        if (res.ok) setCapabilities(await res.json());
      } catch {
        // Ignore
      }
    })();
  }, []);

  const loadSavedRuns = useCallback(async () => {
    if (!fbUser) {
      setSavedRuns([]);
      return;
    }
    setLoadingSaved(true);
    try {
      const res = await authFetch('/api/dft/runs');
      if (res.ok) {
        const data: { runs: SavedDftRunRecord[] } = await res.json();
        setSavedRuns(data.runs ?? []);
      }
    } catch {
      // Ignore
    } finally {
      setLoadingSaved(false);
    }
  }, [fbUser]);

  useEffect(() => {
    void loadSavedRuns();
  }, [loadSavedRuns]);

  const consolidatedReport: DftConsolidatedReport = useMemo(() => {
    const baseLineage: DftRunLineage = activeScanRun?.lineage ??
      activeAtpgRun?.lineage ?? {
        projectId: project.id ?? null,
        projectTitle: project.title,
        topModule: project.topModule ?? 'top_module',
        sourceRevision: 'rev-1',
        synthesisRunId: 'unlinked',
        scanInsertionRunId: null,
        atpgRunId: null,
        faultSimulationRunId: null,
        postDftPhysicalRunId: null,
        preDftPhysicalInvalidated: true,
        pdkId: 'sky130A',
        libraryVersion: 'not-installed',
        toolVersions: {},
        createdAt: new Date().toISOString(),
      };

    const mergedLineage: DftRunLineage = {
      ...baseLineage,
      scanInsertionRunId: activeScanRun?.jobId ?? baseLineage.scanInsertionRunId,
      atpgRunId: activeAtpgRun?.jobId ?? baseLineage.atpgRunId,
      faultSimulationRunId: activeAtpgRun?.jobId ?? baseLineage.faultSimulationRunId,
      preDftPhysicalInvalidated: true,
    };

    const postDftImpact: DftPostPhysicalImpact | null = activeScanRun
      ? {
          scanInsertionRunId: activeScanRun.jobId,
          sourceSynthesisRunId: activeScanRun.lineage.synthesisRunId,
          originalCellCount: activeScanRun.originalSequentialCount,
          postDftCellCount:
            activeScanRun.originalSequentialCount + activeScanRun.additionalCellCount,
          addedScanCells: activeScanRun.insertedScanCellCount,
          areaDeltaUm2: activeScanRun.estimatedAreaDeltaUm2,
          chainCount: activeScanRun.chains.length,
          preDftPhysicalValid: false,
          postDftPhysicalRunId: activeScanRun.lineage.postDftPhysicalRunId,
          timingStatus: 'Re-run Post-DFT Static Timing Analysis required after scan stitching',
          congestionStatus:
            'Re-run Post-DFT Placement & Routing required to account for scan chain wiring and SE fanout',
          verificationStatus:
            'Pre-DFT Stage 6.12 DRC/LVS results do NOT apply to the scan-inserted netlist',
          guidance:
            'Never reuse pre-DFT floorplan, placement, CTS, routing, or signoff artifacts as describing the post-DFT design. Launch Stage 6.8–6.12 using the scan-inserted netlist as a new design revision.',
        }
      : null;

    const unsupportedChecks = (capabilities?.capabilities ?? [])
      .filter((c) => !c.supportedOnHost)
      .map((c) => ({
        capability: c.label,
        reason: c.reasonIfUnsupported ?? 'Required open-source tool not installed on host.',
      }));

    return {
      reportId: `dft-rpt-${Date.now().toString(36)}`,
      generatedAt: new Date().toISOString(),
      isEducationalExample: false,
      lineage: mergedLineage,
      scanInsertion: activeScanRun,
      atpg: activeAtpgRun,
      postDftImpact,
      unsupportedChecks,
      knownLimitations: [
        'Host execution requires installed open-source DFT tools (Fault / Atalanta / HOPE / Yosys) and SKY130A scan-cell Liberty libraries.',
        'Educational Mode interactive labs and examples are strictly excluded from this implementation report.',
        'Pre-DFT physical design runs are automatically invalidated once scan cells are inserted; post-DFT physical implementation must be re-executed.',
      ],
    };
  }, [activeScanRun, activeAtpgRun, capabilities, project]);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(consolidatedReport, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${consolidatedReport.lineage.topModule}_dft_report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = () => {
    const pdfBytes = buildDftPdfBytes(consolidatedReport);
    const copy = new Uint8Array(pdfBytes.byteLength);
    copy.set(pdfBytes);
    const blob = new Blob([copy], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${consolidatedReport.lineage.topModule}_dft_report.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveToPostgres = async () => {
    if (!fbUser) {
      setDbStatus('Sign in to save DFT runs to PostgreSQL.');
      return;
    }
    if (!activeScanRun && !activeAtpgRun) {
      setDbStatus('No active scan insertion or ATPG run to persist.');
      return;
    }
    setSavingDb(true);
    setDbStatus(null);
    try {
      if (activeScanRun) {
        const res = await authFetch('/api/dft/runs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind: 'scan_insertion', run: activeScanRun }),
        });
        if (!res.ok) throw new Error('Failed to save scan insertion run.');
      }
      if (activeAtpgRun) {
        const res = await authFetch('/api/dft/runs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind: 'atpg', run: activeAtpgRun }),
        });
        if (!res.ok) throw new Error('Failed to save ATPG run.');
      }
      setDbStatus('Saved active DFT run(s) to PostgreSQL.');
      await loadSavedRuns();
    } catch (err) {
      setDbStatus(err instanceof Error ? err.message : 'Unable to save DFT run.');
    } finally {
      setSavingDb(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <DftSubnavHeader
        currentPath="/dft/reports"
        onNavigate={onNavigate}
        title="Consolidated DFT Reports & Post-DFT Physical Integration"
        subtitle="Audit versioned DFT lineage, export JSON/PDF reports, persist runs to PostgreSQL, and hand off post-DFT netlists to Physical Design."
        mode="implementation"
        rightSlot={
          <>
            <button
              type="button"
              onClick={handleExportJson}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-[#171C28] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <FileJson className="h-3.5 w-3.5 text-cyan-400" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export PDF</span>
            </button>
          </>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {/* Post-DFT Physical Design Version Integrity Banner */}
        <section className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <div className="space-y-1 text-xs">
                <h2 className="text-sm font-semibold text-amber-200">
                  Post-DFT Physical Design Version Rule — Do Not Reuse Pre-DFT Layouts
                </h2>
                <p className="max-w-3xl leading-relaxed text-amber-100/90">
                  Inserting Muxed-D scan cells, scan-enable buffering, and serial scan wiring modifies cell areas, sequential timing paths, and routing congestion. Pre-DFT physical runs (Floorplan, Placement, CTS, Routing, DRC/LVS) are marked <strong className="font-mono text-amber-200">INVALIDATED</strong> for the scan-inserted revision and must be re-executed on the post-DFT netlist.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/physical-design')}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-amber-400/50 bg-amber-500/20 px-3.5 py-2 text-xs font-semibold text-amber-100 hover:bg-amber-500/30 whitespace-nowrap shrink-0"
            >
              <span>Re-Run Physical Design (Post-DFT)</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Left: Lineage + Scan/ATPG Summary + Post-DFT Impact */}
          <div className="space-y-5 xl:col-span-7">
            <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <FileBarChart2 className="h-4 w-4 text-blue-400" />
                <h2 className="text-sm font-semibold text-slate-100">
                  Exact Artifact &amp; Revision Lineage
                </h2>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 font-mono text-xs sm:grid-cols-3">
                <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                  <div className="text-[10px] uppercase text-slate-500">Top Module</div>
                  <div className="mt-0.5 font-semibold text-slate-100">
                    {consolidatedReport.lineage.topModule}
                  </div>
                </div>
                <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                  <div className="text-[10px] uppercase text-slate-500">Synthesis Run ID</div>
                  <div className="mt-0.5 truncate text-slate-300">
                    {consolidatedReport.lineage.synthesisRunId}
                  </div>
                </div>
                <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                  <div className="text-[10px] uppercase text-slate-500">Scan Insertion Run ID</div>
                  <div className="mt-0.5 truncate text-cyan-300">
                    {consolidatedReport.lineage.scanInsertionRunId ?? 'Not Run'}
                  </div>
                </div>
                <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                  <div className="text-[10px] uppercase text-slate-500">ATPG Run ID</div>
                  <div className="mt-0.5 truncate text-emerald-300">
                    {consolidatedReport.lineage.atpgRunId ?? 'Not Run'}
                  </div>
                </div>
                <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                  <div className="text-[10px] uppercase text-slate-500">PDK / Library</div>
                  <div className="mt-0.5 text-slate-300">
                    {consolidatedReport.lineage.pdkId} ({consolidatedReport.lineage.libraryVersion})
                  </div>
                </div>
                <div className="rounded border border-amber-500/30 bg-[#0B0E14] p-2.5">
                  <div className="text-[10px] uppercase text-amber-400">Pre-DFT Physical Runs</div>
                  <div className="mt-0.5 font-semibold text-amber-300">
                    INVALIDATED
                  </div>
                </div>
              </div>
            </section>

            {/* Post-DFT Impact Summary */}
            <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <h2 className="border-b border-slate-800 pb-3 text-sm font-semibold text-slate-100">
                Post-DFT Impact &amp; Signoff Readiness Breakdown
              </h2>
              {consolidatedReport.postDftImpact ? (
                <div className="mt-3 space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-3 font-mono sm:grid-cols-4">
                    <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                      <div className="text-[10px] uppercase text-slate-500">Scan Chains</div>
                      <div className="mt-0.5 text-base font-bold text-cyan-300 tabular-nums">
                        {consolidatedReport.postDftImpact.chainCount}
                      </div>
                    </div>
                    <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                      <div className="text-[10px] uppercase text-slate-500">Scan FFs Added</div>
                      <div className="mt-0.5 text-base font-bold text-slate-100 tabular-nums">
                        {consolidatedReport.postDftImpact.addedScanCells}
                      </div>
                    </div>
                    <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                      <div className="text-[10px] uppercase text-slate-500">Est. Area Delta</div>
                      <div className="mt-0.5 text-base font-bold text-slate-100 tabular-nums">
                        {consolidatedReport.postDftImpact.areaDeltaUm2 !== null
                          ? `+${consolidatedReport.postDftImpact.areaDeltaUm2} um²`
                          : 'N/A'}
                      </div>
                    </div>
                    <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                      <div className="text-[10px] uppercase text-slate-500">Post-DFT PnR Run</div>
                      <div className="mt-0.5 text-xs text-amber-300">
                        {consolidatedReport.postDftImpact.postDftPhysicalRunId ?? 'Pending Re-Run'}
                      </div>
                    </div>
                  </div>
                  <ul className="space-y-1.5 rounded border border-slate-800 bg-[#0B0E14] p-3 text-slate-300">
                    <li>• <strong>Timing:</strong> {consolidatedReport.postDftImpact.timingStatus}</li>
                    <li>• <strong>Congestion:</strong> {consolidatedReport.postDftImpact.congestionStatus}</li>
                    <li>• <strong>Verification:</strong> {consolidatedReport.postDftImpact.verificationStatus}</li>
                  </ul>
                </div>
              ) : (
                <p className="mt-3 text-xs text-slate-400">
                  Run or import a scan-inserted netlist on the Scan Insertion page to compute exact post-DFT cell deltas and physical-design invalidation metadata.
                </p>
              )}
            </section>

            {/* Unsupported Checks & Known Limitations */}
            <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <h2 className="border-b border-slate-800 pb-3 text-sm font-semibold text-slate-100">
                Unsupported Capabilities &amp; Transparent Limitations
              </h2>
              <div className="mt-3 space-y-2 text-xs">
                {consolidatedReport.unsupportedChecks.map((u) => (
                  <div
                    key={u.capability}
                    className="rounded border border-slate-800 bg-[#0B0E14] p-2.5"
                  >
                    <div className="font-semibold text-amber-300">{u.capability}</div>
                    <div className="mt-0.5 text-slate-400">{u.reason}</div>
                  </div>
                ))}
                <ul className="mt-2 space-y-1 text-slate-400">
                  {consolidatedReport.knownLimitations.map((lim) => (
                    <li key={lim}>• {lim}</li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          {/* Right: PostgreSQL Persistence & Run History */}
          <div className="space-y-5 xl:col-span-5">
            <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-cyan-400" />
                  <h2 className="text-sm font-semibold text-slate-100">
                    PostgreSQL DFT Run History
                  </h2>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={savingDb || (!activeScanRun && !activeAtpgRun)}
                    onClick={() => void handleSaveToPostgres()}
                    className="flex cursor-pointer items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40 whitespace-nowrap"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{savingDb ? 'Saving...' : 'Save Active Runs'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void loadSavedRuns()}
                    className="cursor-pointer rounded border border-slate-700 bg-[#171C28] p-1.5 text-slate-300 hover:bg-slate-800"
                    title="Refresh Saved Runs"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loadingSaved ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {dbStatus && (
                <div className="mt-3 rounded border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 font-mono text-xs text-cyan-200">
                  {dbStatus}
                </div>
              )}

              {!fbUser ? (
                <div className="mt-4 rounded border border-dashed border-slate-700 bg-[#0B0E14] p-6 text-center text-xs text-slate-400">
                  Sign in with your VLSI Studio account to persist and reload versioned DFT scan insertion and ATPG runs from PostgreSQL.
                </div>
              ) : savedRuns.length === 0 ? (
                <div className="mt-4 rounded border border-dashed border-slate-700 bg-[#0B0E14] p-6 text-center text-xs text-slate-400">
                  No DFT runs saved to PostgreSQL yet. Click <strong>Save Active Runs</strong> after running or importing scan/ATPG results.
                </div>
              ) : (
                <div className="mt-3 space-y-2">
                  {savedRuns.map((rec) => (
                    <div
                      key={rec.dbId}
                      className="flex items-center justify-between gap-2 rounded border border-slate-800 bg-[#0B0E14] px-3 py-2.5 font-mono text-xs"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-slate-100">
                          {rec.run.lineage.topModule} · {rec.run.jobId}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {rec.kind === 'atpg' ? 'ATPG / Fault Coverage' : 'Scan Insertion'} ·{' '}
                          {new Date(rec.savedAt).toLocaleString()}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (rec.kind === 'atpg') {
                            onLoadSavedAtpgRun(rec.run as AtpgRunResult);
                          } else {
                            onLoadSavedScanRun(rec.run as ScanInsertionRunResult);
                          }
                        }}
                        className="cursor-pointer rounded border border-slate-700 bg-[#171C28] px-2.5 py-1 text-[11px] text-cyan-300 hover:bg-slate-800 shrink-0"
                      >
                        Load
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
