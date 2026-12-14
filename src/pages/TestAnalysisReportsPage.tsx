import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Download, FileCode2, FileText, Play } from 'lucide-react';
import { FaultAnalysisSubnavHeader } from '../components/faultAnalysis/FaultAnalysisSubnavHeader.tsx';
import { SILICON_DEFECT_DISCLAIMER } from '../data/faultModelsCatalog.ts';
import {
  buildFaultAnalysisPdfBytes,
  evaluateTestQuality,
} from '../utils/faultSimulationEngine.ts';
import type { AtpgRunResult, ScanInsertionRunResult } from '../types/dft.ts';
import type { BistRunRecord } from '../types/bist.ts';
import type {
  FaultAnalysisCapabilitiesResponse,
  FaultAnalysisReportPayload,
  FaultSimulationRunRecord,
} from '../types/faultAnalysis.ts';

interface TestAnalysisReportsPageProps {
  onNavigate: (path: string) => void;
  activeFaultRun: FaultSimulationRunRecord | null;
  activeScanRun: ScanInsertionRunResult | null;
  activeAtpgRun: AtpgRunResult | null;
  activeBistRun: BistRunRecord | null;
  onQuickCreateSampleRun: () => void;
}

export function TestAnalysisReportsPage({
  onNavigate,
  activeFaultRun,
  activeScanRun,
  activeAtpgRun,
  activeBistRun,
  onQuickCreateSampleRun,
}: TestAnalysisReportsPageProps) {
  const [capabilities, setCapabilities] = useState<FaultAnalysisCapabilitiesResponse | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/fault-analysis/capabilities')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setCapabilities(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const reportPayload: FaultAnalysisReportPayload | null = useMemo(() => {
    if (!activeFaultRun) return null;
    const unsupportedChecks: { check: string; reason: string }[] = [];
    if (capabilities && !capabilities.edaFaultSimAvailable) {
      unsupportedChecks.push({
        check: 'Host Gate-Level EDA Fault Simulation (Fault / HOPE / Atalanta)',
        reason:
          capabilities.missingTools.length > 0
            ? `Missing host tools: ${capabilities.missingTools.join(', ')}`
            : 'No host fault simulator detected in runtime PATH.',
      });
    }
    unsupportedChecks.push({
      check: 'Physical Silicon Defect Coverage / Manufacturing Signoff',
      reason:
        'Logical fault simulation evaluates modeled faults only and cannot prove physical silicon is defect-free.',
    });

    return {
      reportId: `FA-RPT-${activeFaultRun.runId}`,
      generatedAt: new Date().toISOString(),
      faultRun: activeFaultRun,
      scanRunRef: activeScanRun,
      atpgRunRef: activeAtpgRun,
      bistRunRef: activeBistRun,
      qualitySummary: evaluateTestQuality(activeFaultRun),
      originalToolReportRefs: [
        ...activeFaultRun.artifactRefs.map((ref) => ({
          source: activeFaultRun.toolName,
          ref: ref.name,
          available: true,
        })),
        {
          source: 'Scan Insertion (Stage 6.14)',
          ref: activeScanRun?.jobId ?? 'Not attached',
          available: Boolean(activeScanRun),
        },
        {
          source: 'ATPG Engine (Stage 6.14)',
          ref: activeAtpgRun?.jobId ?? 'Not attached',
          available: Boolean(activeAtpgRun),
        },
        {
          source: 'BIST / MBIST Suite (Stage 6.15)',
          ref: activeBistRun?.bistRunId ?? 'Not attached',
          available: Boolean(activeBistRun),
        },
      ],
      unsupportedChecks,
      knownLimitations: Array.from(
        new Set([
          ...activeFaultRun.limitations,
          'Fault coverage, test coverage, pattern coverage, and physical defect coverage are strictly distinct metrics.',
        ]),
      ),
      siliconDisclaimer: SILICON_DEFECT_DISCLAIMER,
    };
  }, [activeFaultRun, activeScanRun, activeAtpgRun, activeBistRun, capabilities]);

  const handleDownloadJson = () => {
    if (!reportPayload) return;
    const blob = new Blob([JSON.stringify(reportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportPayload.reportId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = () => {
    if (!reportPayload) return;
    const bytes = buildFaultAnalysisPdfBytes(reportPayload);
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportPayload.reportId}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <FaultAnalysisSubnavHeader
        currentPath="/dft/test-analysis-reports"
        onNavigate={onNavigate}
        title="Fault Analysis & Test Quality Reports"
        subtitle="Export structured JSON and PDF 1.4 reports containing full lineage, exact coverage formulas, tool versions, original report references, unsupported checks, and silicon disclaimers."
        mode={activeFaultRun?.executionMode ?? 'educational_simulation'}
        rightSlot={
          reportPayload ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadJson}
                className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <FileCode2 className="h-3.5 w-3.5" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="flex cursor-pointer items-center gap-1.5 rounded-md border border-blue-500/50 bg-blue-600/20 px-3 py-1.5 text-xs font-medium text-blue-200 hover:bg-blue-600/30 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export PDF 1.4</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onQuickCreateSampleRun}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Run Sample Sim to Report</span>
            </button>
          )
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {!reportPayload ? (
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-8 text-center">
            <FileText className="mx-auto h-7 w-7 text-slate-500" />
            <h2 className="mt-3 text-sm font-semibold text-slate-100">
              No Fault Simulation Run Selected for Report Generation
            </h2>
            <p className="mx-auto mt-1.5 max-w-xl text-xs text-slate-400">
              Reports can only be generated from a verified educational or EDA-tool-backed fault
              simulation run. Run a simulation first to preview and export PDF/JSON documentation.
            </p>
            <button
              type="button"
              onClick={onQuickCreateSampleRun}
              className="mt-4 cursor-pointer rounded-md border border-cyan-500/40 bg-cyan-500/15 px-4 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25"
            >
              Run Educational Full-Adder Fault Simulation
            </button>
          </div>
        ) : (
          <>
            {/* Silicon Disclaimer Banner */}
            <div className="flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-950/20 px-4 py-3 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div>
                <strong>Mandatory Silicon Scope Disclaimer: </strong>
                {reportPayload.siliconDisclaimer}
              </div>
            </div>

            {/* Report Preview Grid */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2.5 text-xs">
                <h2 className="text-sm font-semibold text-slate-100">
                  1. Execution &amp; Lineage Metadata
                </h2>
                <div className="grid grid-cols-2 gap-2 font-mono">
                  <div className="text-slate-400">Report ID</div>
                  <div className="text-slate-100">{reportPayload.reportId}</div>
                  <div className="text-slate-400">Project / Design</div>
                  <div className="text-slate-100">
                    {reportPayload.faultRun.lineage.projectTitle} /{' '}
                    {reportPayload.faultRun.lineage.designTitle}
                  </div>
                  <div className="text-slate-400">Execution Mode</div>
                  <div
                    className={
                      reportPayload.faultRun.isEducationalSimulation
                        ? 'text-cyan-300'
                        : 'text-amber-300'
                    }
                  >
                    {reportPayload.faultRun.executionMode}
                  </div>
                  <div className="text-slate-400">Tool &amp; Version</div>
                  <div className="text-slate-200">
                    {reportPayload.faultRun.toolName} ({reportPayload.faultRun.toolVersion})
                  </div>
                  <div className="text-slate-400">Fault Model</div>
                  <div className="uppercase text-slate-200">
                    {reportPayload.faultRun.faultCategory} (
                    {reportPayload.faultRun.faultTypesEvaluated.join(', ')})
                  </div>
                  <div className="text-slate-400">Synthesis / Scan IDs</div>
                  <div className="text-slate-300">
                    {reportPayload.faultRun.lineage.synthesisRunId ?? 'None'} /{' '}
                    {reportPayload.faultRun.lineage.scanInsertionRunId ?? 'None'}
                  </div>
                  <div className="text-slate-400">ATPG / BIST IDs</div>
                  <div className="text-slate-300">
                    {reportPayload.faultRun.lineage.atpgRunId ?? 'None'} /{' '}
                    {reportPayload.faultRun.lineage.bistRunId ?? 'None'}
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2.5 text-xs">
                <h2 className="text-sm font-semibold text-slate-100">
                  2. Exact Counts &amp; Coverage Formulas
                </h2>
                <div className="grid grid-cols-2 gap-2 font-mono">
                  <div className="text-slate-400">Modeled / Simulated</div>
                  <div className="text-slate-100">
                    {reportPayload.faultRun.coverage.totalModeledFaults} /{' '}
                    {reportPayload.faultRun.coverage.totalSimulatedFaults}
                  </div>
                  <div className="text-slate-400">Detected / Undetected</div>
                  <div className="text-slate-100">
                    <span className="text-emerald-400">
                      {reportPayload.faultRun.coverage.detectedFaults}
                    </span>{' '}
                    /{' '}
                    <span className="text-rose-400">
                      {reportPayload.faultRun.coverage.undetectedFaults}
                    </span>
                  </div>
                  <div className="text-slate-400">Aborted / Untestable</div>
                  <div className="text-slate-200">
                    {reportPayload.faultRun.coverage.abortedFaults} /{' '}
                    {reportPayload.faultRun.coverage.untestableFaults ?? 'Not Reported'}
                  </div>
                  <div className="text-slate-400">Not Sim / Unsupported</div>
                  <div className="text-slate-200">
                    {reportPayload.faultRun.coverage.notSimulatedFaults} /{' '}
                    {reportPayload.faultRun.coverage.unsupportedFaults}
                  </div>
                  <div className="text-slate-400">Fault Coverage</div>
                  <div className="text-emerald-400 font-semibold">
                    {reportPayload.faultRun.coverage.faultCoveragePercent !== null
                      ? `${reportPayload.faultRun.coverage.faultCoveragePercent.toFixed(2)}%`
                      : 'N/A'}
                  </div>
                  <div className="text-slate-400">Test Coverage</div>
                  <div className="text-cyan-300 font-semibold">
                    {reportPayload.faultRun.coverage.testCoveragePercent !== null
                      ? `${reportPayload.faultRun.coverage.testCoveragePercent.toFixed(2)}%`
                      : 'N/A'}
                  </div>
                </div>
                <div className="rounded border border-slate-800 bg-[#0D1119] p-2.5 font-mono text-[11px] text-slate-400">
                  <div>FC = {reportPayload.faultRun.coverage.faultCoverageFormula}</div>
                  <div>
                    TC ={' '}
                    {reportPayload.faultRun.coverage.testCoverageFormula ??
                      'Untestable count not reported'}
                  </div>
                </div>
              </div>
            </div>

            {/* References & Unsupported Checks */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
                <h2 className="text-sm font-semibold text-slate-100">
                  3. Original Tool Report References
                </h2>
                <ul className="mt-2.5 space-y-1.5 font-mono text-xs">
                  {reportPayload.originalToolReportRefs.map((ref) => (
                    <li
                      key={`${ref.source}-${ref.ref}`}
                      className="flex items-center justify-between border-b border-slate-800/60 pb-1.5"
                    >
                      <span className="text-slate-300">{ref.source}</span>
                      <span className={ref.available ? 'text-emerald-400' : 'text-slate-500'}>
                        {ref.ref}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
                <h2 className="text-sm font-semibold text-slate-100">
                  4. Unsupported Checks &amp; Known Limitations
                </h2>
                <div className="mt-2.5 space-y-2 text-xs">
                  {reportPayload.unsupportedChecks.map((u) => (
                    <div
                      key={u.check}
                      className="rounded border border-slate-800 bg-[#0D1119] p-2.5"
                    >
                      <div className="font-semibold text-amber-300">{u.check}</div>
                      <div className="mt-0.5 text-slate-400">{u.reason}</div>
                    </div>
                  ))}
                  <ul className="list-disc space-y-1 pl-5 pt-1 text-slate-400">
                    {reportPayload.knownLimitations.map((lim) => (
                      <li key={lim}>{lim}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
