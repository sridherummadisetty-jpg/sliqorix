import React, { useMemo, useState } from 'react';
import { Download, FileJson, FileText } from 'lucide-react';
import type { PpaDesignRunRecord, PpaExperimentRecord } from '../types/ppa.ts';
import {
  buildPpaReportPayload,
  comparePpaRuns,
  computeParetoFrontier,
} from '../utils/ppaAnalytics.ts';
import { PpaSubnavHeader } from '../components/ppa/PpaSubnavHeader.tsx';

interface PpaReportsPageProps {
  onNavigate: (path: string) => void;
  runs: PpaDesignRunRecord[];
  activeRun: PpaDesignRunRecord | null;
  onSelectRun: (runId: string) => void;
  experiments: PpaExperimentRecord[];
}

export const PpaReportsPage: React.FC<PpaReportsPageProps> = ({
  onNavigate,
  runs,
  activeRun,
  onSelectRun,
  experiments,
}) => {
  const [compareWithId, setCompareWithId] = useState<string>(
    runs.find((r) => r.runId !== activeRun?.runId)?.runId ?? '',
  );
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const primaryRun = activeRun ?? runs[0] ?? null;
  const compareRun = useMemo(
    () => runs.find((r) => r.runId === compareWithId) ?? null,
    [runs, compareWithId],
  );

  const reportPayload = useMemo(() => {
    if (!primaryRun) return null;
    const sameSourceRuns = runs.filter(
      (r) => r.dataSource === primaryRun.dataSource && r.stage === 'post_route',
    );
    const paretoSummary =
      sameSourceRuns.length > 0
        ? computeParetoFrontier(sameSourceRuns, 'area_um2', 'critical_path_ns')
        : null;
    const comparisons =
      compareRun && compareRun.runId !== primaryRun.runId
        ? [comparePpaRuns(compareRun, primaryRun)]
        : [];
    return buildPpaReportPayload({
      primaryRun,
      comparisonRuns: compareRun ? [compareRun] : [],
      comparisons,
      paretoSummary,
      experiments,
    });
  }, [primaryRun, compareRun, runs, experiments]);

  const handleDownloadJson = () => {
    if (!reportPayload) return;
    const blob = new Blob([JSON.stringify(reportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${reportPayload.reportId}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setExportStatus(`Exported JSON report ${reportPayload.reportId}.json`);
  };

  const handleDownloadPdf = async () => {
    if (!reportPayload) return;
    setDownloadingPdf(true);
    setExportStatus(null);
    try {
      const resp = await fetch('/api/ppa/report/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          primaryRun: reportPayload.primaryRun,
          comparisonRuns: reportPayload.comparisonRuns,
          comparisons: reportPayload.comparisons,
          paretoSummary: reportPayload.paretoSummary,
          experiments: reportPayload.experiments,
        }),
      });
      if (!resp.ok) {
        setExportStatus('PDF report generation failed.');
        return;
      }
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${reportPayload.reportId}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
      setExportStatus(`Exported PDF 1.4 report ${reportPayload.reportId}.pdf`);
    } catch {
      setExportStatus('Network error while generating PDF report.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100">
      <PpaSubnavHeader
        currentPath="/analysis/ppa-reports"
        onNavigate={onNavigate}
        title="PPA Reports & Export"
        subtitle="Audit-ready JSON and PDF 1.4 PPA reports with complete tool lineage, metric provenance, and documented limitations."
        runs={runs}
        activeRun={activeRun}
        onSelectRun={onSelectRun}
        rightSlot={
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!reportPayload}
              onClick={handleDownloadJson}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#141A24] hover:bg-[#1E2838] text-slate-200 border border-[#263042] rounded whitespace-nowrap shrink-0"
            >
              <FileJson className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              disabled={!reportPayload || downloadingPdf}
              onClick={() => void handleDownloadPdf()}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-cyan-600 hover:bg-cyan-500 text-slate-950 rounded whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloadingPdf ? 'Generating PDF…' : 'Export PDF 1.4'}</span>
            </button>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto p-5 space-y-5">
        {exportStatus && (
          <div className="border border-emerald-500/30 bg-emerald-950/20 rounded-lg px-4 py-2 text-xs text-emerald-200">
            {exportStatus}
          </div>
        )}

        {/* Report Configuration */}
        <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-cyan-400" />
            <span className="font-semibold text-slate-100">
              Report Preview: {reportPayload?.reportId ?? 'No run selected'}
            </span>
          </div>
          <label className="flex items-center gap-2 text-slate-400">
            <span>Include Comparison Baseline:</span>
            <select
              value={compareWithId}
              onChange={(e) => setCompareWithId(e.target.value)}
              className="bg-[#0B0E14] border border-[#263042] rounded px-2.5 py-1 font-mono text-slate-100"
            >
              <option value="">None</option>
              {runs
                .filter((r) => r.runId !== primaryRun?.runId)
                .map((r) => (
                  <option key={r.runId} value={r.runId}>
                    {r.label} ({r.runId})
                  </option>
                ))}
            </select>
          </label>
        </div>

        {/* Structured Audit Preview */}
        {reportPayload && (
          <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-5 space-y-5 text-xs">
            <div className="border-b border-[#1E2430] pb-4 flex flex-wrap justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-100">
                  {reportPayload.designName} — Consolidated PPA Report
                </h2>
                <div className="font-mono text-slate-400 mt-1">
                  Run ID: {reportPayload.primaryRun.runId} · Stage: {reportPayload.primaryRun.stage}{' '}
                  · Source: {reportPayload.primaryRun.dataSource}
                </div>
              </div>
              <div className="font-mono text-[11px] text-slate-400 text-right">
                <div>PDK: {reportPayload.primaryRun.lineage.pdkId}</div>
                <div>Library: {reportPayload.primaryRun.lineage.libraryId}</div>
                <div>SDC: {reportPayload.primaryRun.lineage.constraintRef ?? 'None'}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono tabular-nums">
              <div className="bg-[#0D1119] border border-[#1E2430] rounded p-3 space-y-1">
                <div className="text-cyan-300 font-semibold">
                  Area ({reportPayload.primaryRun.area.provenance})
                </div>
                <div>Total Cell Area: {reportPayload.primaryRun.area.totalCellAreaUm2 ?? 'N/A'} µm²</div>
                <div>Standard Cells: {reportPayload.primaryRun.area.standardCellCount ?? 'N/A'}</div>
                <div>Utilization: {reportPayload.primaryRun.area.placementUtilizationPercent ?? 'N/A'}%</div>
                <div className="text-[10px] text-slate-500">
                  Source Run: {reportPayload.primaryRun.runId}
                </div>
              </div>
              <div className="bg-[#0D1119] border border-[#1E2430] rounded p-3 space-y-1">
                <div className="text-cyan-300 font-semibold">
                  Timing ({reportPayload.primaryRun.timing.provenance})
                </div>
                <div>Critical Delay: {reportPayload.primaryRun.timing.criticalPathDelayNs ?? 'N/A'} ns</div>
                <div>Setup Slack: {reportPayload.primaryRun.timing.setupSlackNs ?? 'N/A'} ns</div>
                <div>WNS / TNS: {reportPayload.primaryRun.timing.wnsNs ?? 'N/A'} / {reportPayload.primaryRun.timing.tnsNs ?? 'N/A'} ns</div>
                <div className="text-[10px] text-slate-500">
                  Stage: {reportPayload.primaryRun.timing.timingStage}
                </div>
              </div>
              <div className="bg-[#0D1119] border border-[#1E2430] rounded p-3 space-y-1">
                <div className="text-cyan-300 font-semibold">
                  Power ({reportPayload.primaryRun.power.provenance})
                </div>
                <div>Total Power: {reportPayload.primaryRun.power.totalPowerUw ?? 'N/A'} µW</div>
                <div>Dynamic / Leak: {reportPayload.primaryRun.power.dynamicPowerUw ?? 'N/A'} / {reportPayload.primaryRun.power.leakagePowerUw ?? 'N/A'} µW</div>
                <div>Method: {reportPayload.primaryRun.power.method}</div>
                <div className="text-[10px] text-slate-500">
                  Activity: {reportPayload.primaryRun.power.assumptions.activitySource}
                </div>
              </div>
            </div>

            {reportPayload.missingOrUnsupportedMetrics.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-amber-300 uppercase tracking-wider mb-1.5">
                  Missing or Unsupported Metrics
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-slate-300">
                  {reportPayload.missingOrUnsupportedMetrics.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Known Limitations &amp; Engineering Authority Notice
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-slate-400">
                {reportPayload.knownLimitations.map((lim, i) => (
                  <li key={i}>{lim}</li>
                ))}
              </ul>
              <p className="mt-2.5 text-slate-300 border-t border-[#1E2430] pt-2.5">
                {reportPayload.engineeringAuthorityNotice}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
