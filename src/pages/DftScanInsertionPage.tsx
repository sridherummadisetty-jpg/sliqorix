import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Download,
  FileUp,
  GitBranch,
  Play,
  ShieldAlert,
  Square,
  XCircle,
} from 'lucide-react';
import { DftSubnavHeader } from '../components/dft/DftSubnavHeader.tsx';
import type { ActiveWorkspaceProject } from './HdlWorkspacePage.tsx';
import type {
  DftCapabilitiesResponse,
  ScanArchitecture,
  ScanInsertionRunResult,
  ScanInsertionValidationResult,
} from '../types/dft.ts';
import { detectSequentialCellsInNetlist } from '../utils/dftParsers.ts';

interface DftScanInsertionPageProps {
  project: ActiveWorkspaceProject;
  scanRuns: ScanInsertionRunResult[];
  activeScanRun: ScanInsertionRunResult | null;
  onSelectScanRun: (run: ScanInsertionRunResult) => void;
  onRecordScanRun: (run: ScanInsertionRunResult) => void;
  onNavigate: (path: string) => void;
}

export function DftScanInsertionPage({
  project,
  scanRuns,
  activeScanRun,
  onSelectScanRun,
  onRecordScanRun,
  onNavigate,
}: DftScanInsertionPageProps) {
  const [capabilities, setCapabilities] = useState<DftCapabilitiesResponse | null>(null);
  const [topModule, setTopModule] = useState<string>(project.topModule || 'up_counter_4bit');
  const [synthesisRunId, setSynthesisRunId] = useState<string>('synth-run-001');
  const [netlistContent, setNetlistContent] = useState<string>('');
  const [pdkId, setPdkId] = useState<string>('sky130A');
  const [scanArchitecture, setScanArchitecture] = useState<ScanArchitecture>('muxed-d');
  const [chainCount, setChainCount] = useState<number>(1);
  const [scanInPrefix, setScanInPrefix] = useState<string>('sin');
  const [scanOutPrefix, setScanOutPrefix] = useState<string>('sout');
  const [scanEnablePort, setScanEnablePort] = useState<string>('shift');
  const [testClockPort, setTestClockPort] = useState<string>('clk');
  const [targetScanCell, setTargetScanCell] = useState<string>('sky130_fd_sc_hd__sdfxtp_1');

  const [validation, setValidation] = useState<ScanInsertionValidationResult | null>(null);
  const [validating, setValidating] = useState<boolean>(false);
  const [running, setRunning] = useState<boolean>(false);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // External genuine scan-inserted netlist import panel
  const [importNetlistText, setImportNetlistText] = useState<string>('');
  const [importToolHint, setImportToolHint] = useState<string>('Fault / OpenLane');
  const [importing, setImporting] = useState<boolean>(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch('/api/dft/capabilities');
        if (res.ok) {
          setCapabilities(await res.json());
        }
      } catch {
        // Handled cleanly in UI
      }
    })();
  }, []);

  const liveSeqDetection = useMemo(
    () => detectSequentialCellsInNetlist(netlistContent),
    [netlistContent],
  );

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'synth' | 'import',
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      if (target === 'synth') {
        setNetlistContent(text);
        setValidation(null);
      } else {
        setImportNetlistText(text);
      }
    };
    reader.readAsText(file);
  };

  const buildPayload = (jobId?: string) => ({
    jobId,
    projectId: project.id ?? null,
    projectTitle: project.title,
    topModule: topModule.trim() || 'top_module',
    sourceRevision: 'rev-1',
    synthesisRunId: synthesisRunId.trim() || 'synth-unlinked',
    netlistContent,
    config: {
      pdkId,
      scanArchitecture,
      chainCount,
      scanInPrefix,
      scanOutPrefix,
      scanEnablePort,
      testClockPort,
      targetScanCell,
    },
  });

  const handleValidate = async () => {
    setValidating(true);
    setActionError(null);
    try {
      const res = await fetch('/api/dft/scan-insertion/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload()),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error ?? 'Validation request failed.');
        return;
      }
      setValidation(data as ScanInsertionValidationResult);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Validation request failed.');
    } finally {
      setValidating(false);
    }
  };

  const handleRunScanInsertion = async () => {
    const jobId = `scan-${Date.now().toString(36)}`;
    setRunning(true);
    setActiveJobId(jobId);
    setActionError(null);
    try {
      const res = await fetch('/api/dft/scan-insertion/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload(jobId)),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error ?? 'Scan insertion request failed.');
        return;
      }
      onRecordScanRun(data as ScanInsertionRunResult);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Scan insertion request failed.');
    } finally {
      setRunning(false);
      setActiveJobId(null);
    }
  };

  const handleStopJob = async () => {
    if (!activeJobId) return;
    try {
      await fetch('/api/dft/stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: activeJobId }),
      });
    } catch {
      // Ignore stop race
    }
  };

  const handleImportScanNetlist = async () => {
    if (!importNetlistText.trim()) {
      setImportMessage('Upload or paste a genuine scan-inserted Verilog netlist first.');
      return;
    }
    setImporting(true);
    setImportMessage(null);
    try {
      const res = await fetch('/api/dft/parse-artifacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id ?? null,
          projectTitle: project.title,
          topModule: topModule.trim() || 'imported_design',
          synthesisRunId: synthesisRunId.trim() || 'synth-ext',
          toolNameHint: importToolHint,
          scanNetlistContent: importNetlistText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setImportMessage(data.error ?? 'Unable to parse imported scan netlist.');
        return;
      }
      if (data.scanResult) {
        onRecordScanRun(data.scanResult as ScanInsertionRunResult);
        setImportMessage(data.scanResult.systemMessage);
      }
    } catch (err) {
      setImportMessage(err instanceof Error ? err.message : 'Import failed.');
    } finally {
      setImporting(false);
    }
  };

  const handleDownloadScanNetlist = () => {
    if (!activeScanRun?.scanInsertedNetlist) return;
    const blob = new Blob([activeScanRun.scanInsertedNetlist], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeScanRun.lineage.topModule}_scan.v`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const scanCap = capabilities?.capabilities.find((c) => c.id === 'scan_insertion');

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <DftSubnavHeader
        currentPath="/dft/scan-insertion"
        onNavigate={onNavigate}
        title="Real Scan-Chain Insertion & Netlist Ingestion"
        subtitle="Convert synthesized sequential flip-flops into Muxed-D scan chains using Fault + Yosys + SKY130A, or import an externally generated scan-inserted Verilog netlist."
        mode="implementation"
        rightSlot={
          activeScanRun?.scanInsertedNetlist ? (
            <button
              type="button"
              onClick={() => onNavigate('/dft/scan-chain-viewer')}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>Inspect Extracted Scan Chains</span>
            </button>
          ) : undefined
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {/* Host Toolchain Readiness Banner */}
        {scanCap && !scanCap.supportedOnHost && (
          <div className="flex items-start gap-3 rounded-lg border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div className="space-y-1">
              <div className="font-semibold text-amber-200">
                Host Scan-Insertion Engine Unavailable — Fail-Closed Safeguard Active
              </div>
              <p className="leading-relaxed text-amber-100/90">
                {scanCap.reasonIfUnsupported}. Running scan insertion will execute real pre-flight validation and fail closed without creating a fake scan-inserted netlist. To inspect genuine scan chains right now, upload a real scan-inserted gate-level Verilog netlist in the <strong>Import External Scan Netlist</strong> panel below.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Left: Synthesized Netlist Input + Scan Configuration */}
          <div className="space-y-5 xl:col-span-7">
            <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">
                    1. Synthesized Gate-Level Netlist Input (Preserves Original Synthesis)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Paste or upload a synthesized Verilog netlist from Stage 6.7 RTL Synthesis. Original synthesis artifacts remain unmodified.
                  </p>
                </div>
                <label className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0">
                  <FileUp className="h-3.5 w-3.5 text-blue-400" />
                  <span>Upload .v Netlist</span>
                  <input
                    type="file"
                    accept=".v,.sv,.vg,.txt"
                    onChange={(e) => handleFileUpload(e, 'synth')}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-slate-400">
                    Top Module Name
                  </label>
                  <input
                    type="text"
                    value={topModule}
                    onChange={(e) => setTopModule(e.target.value)}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-3 py-1.5 font-mono text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-slate-400">
                    Source Synthesis Run ID (Version Lineage)
                  </label>
                  <input
                    type="text"
                    value={synthesisRunId}
                    onChange={(e) => setSynthesisRunId(e.target.value)}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-3 py-1.5 font-mono text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <textarea
                value={netlistContent}
                onChange={(e) => {
                  setNetlistContent(e.target.value);
                  setValidation(null);
                }}
                placeholder="Paste synthesized gate-level Verilog netlist containing sky130_fd_sc_hd__dfxtp_1 / $_DFF_P_ sequential cells..."
                spellCheck={false}
                className="mt-3 h-44 w-full resize-y rounded border border-slate-700 bg-[#0B0E14] p-3 font-mono text-xs text-slate-200 placeholder:text-slate-600 focus:border-blue-500 focus:outline-none"
              />

              {/* Live Client Sequential Cell Detection Preview */}
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded border border-slate-800 bg-[#0B0E14] px-3 py-2 font-mono text-[11px]">
                <span className="text-slate-400">
                  Live Netlist Scan:{' '}
                  <strong className="text-slate-200">{liveSeqDetection.totalCellCount}</strong> total cells ·{' '}
                  <strong className="text-blue-300">
                    {liveSeqDetection.regularSequential.length}
                  </strong>{' '}
                  regular flip-flop(s) ·{' '}
                  <strong className="text-cyan-300">{liveSeqDetection.scanCells.length}</strong>{' '}
                  existing scan FF(s)
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('/synthesis/rtl-synthesis')}
                  className="cursor-pointer text-blue-400 hover:underline"
                >
                  Open Stage 6.7 Synthesis
                </button>
              </div>
            </section>

            {/* Scan Configuration */}
            <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <h2 className="border-b border-slate-800 pb-3 text-sm font-semibold text-slate-100">
                2. Scan-Chain Architecture &amp; Port Configuration
              </h2>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-slate-400">
                    Technology PDK
                  </label>
                  <select
                    value={pdkId}
                    onChange={(e) => setPdkId(e.target.value)}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                  >
                    <option value="sky130A">SkyWater SKY130A (sky130_fd_sc_hd)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] text-slate-400">
                    Scan Architecture
                  </label>
                  <select
                    value={scanArchitecture}
                    onChange={(e) => setScanArchitecture(e.target.value as ScanArchitecture)}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                  >
                    <option value="muxed-d">Muxed-D Scan (Supported)</option>
                    <option value="clocked-scan">Clocked Scan (Unsupported on Host)</option>
                    <option value="lssd">LSSD Dual-Latch (Unsupported on Host)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] text-slate-400">
                    Number of Scan Chains
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={32}
                    value={chainCount}
                    onChange={(e) => setChainCount(Math.max(1, Math.min(32, Number(e.target.value) || 1)))}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100 tabular-nums"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] text-slate-400">
                    Scan-In Port Prefix (SI)
                  </label>
                  <input
                    type="text"
                    value={scanInPrefix}
                    onChange={(e) => setScanInPrefix(e.target.value)}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] text-slate-400">
                    Scan-Out Port Prefix (SO)
                  </label>
                  <input
                    type="text"
                    value={scanOutPrefix}
                    onChange={(e) => setScanOutPrefix(e.target.value)}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] text-slate-400">
                    Scan Enable Port (SE)
                  </label>
                  <input
                    type="text"
                    value={scanEnablePort}
                    onChange={(e) => setScanEnablePort(e.target.value)}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] text-slate-400">
                    Test Clock Port
                  </label>
                  <input
                    type="text"
                    value={testClockPort}
                    onChange={(e) => setTestClockPort(e.target.value)}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block font-mono text-[11px] text-slate-400">
                    Target Scan Flip-Flop Cell
                  </label>
                  <input
                    type="text"
                    value={targetScanCell}
                    onChange={(e) => setTargetScanCell(e.target.value)}
                    className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                  />
                </div>
              </div>

              {actionError && (
                <div className="mt-3 rounded border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                  {actionError}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={validating}
                  onClick={() => void handleValidate()}
                  className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-[#171C28] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
                >
                  <ShieldAlert className="h-3.5 w-3.5 text-cyan-400" />
                  <span>{validating ? 'Validating...' : 'Validate Inputs & Library'}</span>
                </button>

                <button
                  type="button"
                  disabled={running}
                  onClick={() => void handleRunScanInsertion()}
                  className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{running ? 'Running Scan Insertion...' : 'Run Sandboxed Scan Insertion'}</span>
                </button>

                {running && activeJobId && (
                  <button
                    type="button"
                    onClick={() => void handleStopJob()}
                    className="flex cursor-pointer items-center gap-1.5 rounded-md border border-rose-500/50 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20 whitespace-nowrap"
                  >
                    <Square className="h-3.5 w-3.5" />
                    <span>Stop Job</span>
                  </button>
                )}
              </div>

              {/* Validation Output */}
              {validation && (
                <div className="mt-4 space-y-2 rounded border border-slate-800 bg-[#0B0E14] p-3 text-xs">
                  <div className="flex items-center justify-between font-mono">
                    <span className="font-semibold text-slate-200">Pre-Flight Validation Report</span>
                    <span
                      className={
                        validation.canExecuteOnHost ? 'text-emerald-400' : 'text-amber-400'
                      }
                    >
                      {validation.canExecuteOnHost ? 'READY ON HOST' : 'HOST EXECUTION BLOCKED'}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-slate-400">
                    Eligible sequential flip-flops detected: {validation.eligibleSequentialCount}
                  </div>
                  {validation.errors.map((err) => (
                    <div key={err} className="flex items-start gap-1.5 text-rose-300">
                      <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{err}</span>
                    </div>
                  ))}
                  {validation.blockers.map((blk) => (
                    <div key={blk} className="flex items-start gap-1.5 text-amber-300">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{blk}</span>
                    </div>
                  ))}
                  {validation.warnings.map((w) => (
                    <div key={w} className="text-slate-400">
                      Note: {w}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Section 3: Import Genuine External Scan-Inserted Netlist */}
            <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">
                    3. Import Real External Scan-Inserted Gate-Level Netlist
                  </h2>
                  <p className="text-xs text-slate-400">
                    Load a scan-inserted Verilog netlist produced externally by Fault, OpenLane, or commercial DFT tools to parse genuine chains and feed ATPG/Reports.
                  </p>
                </div>
                <label className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0">
                  <FileUp className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Upload Scan .v</span>
                  <input
                    type="file"
                    accept=".v,.sv,.vg,.txt"
                    onChange={(e) => handleFileUpload(e, 'import')}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={importToolHint}
                  onChange={(e) => setImportToolHint(e.target.value)}
                  placeholder="Source tool (e.g. Fault v0.9)"
                  className="w-64 rounded border border-slate-700 bg-[#0B0E14] px-3 py-1.5 font-mono text-xs text-slate-100"
                />
                <button
                  type="button"
                  disabled={importing}
                  onClick={() => void handleImportScanNetlist()}
                  className="cursor-pointer rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-50 whitespace-nowrap"
                >
                  {importing ? 'Parsing Netlist...' : 'Parse & Register Scan Netlist'}
                </button>
              </div>

              <textarea
                value={importNetlistText}
                onChange={(e) => setImportNetlistText(e.target.value)}
                placeholder="Paste scan-inserted gate-level Verilog containing sky130_fd_sc_hd__sdfxtp_1 / sdfrtp_1 instances wired via .SCD(...) and .Q(...)..."
                spellCheck={false}
                className="mt-3 h-36 w-full resize-y rounded border border-slate-700 bg-[#0B0E14] p-3 font-mono text-xs text-slate-200 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
              />
              {importMessage && (
                <div className="mt-2 font-mono text-xs text-cyan-300">{importMessage}</div>
              )}
            </section>
          </div>

          {/* Right: Active Scan Insertion Result + Versioned Run History */}
          <div className="space-y-5 xl:col-span-5">
            <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-blue-400" />
                  <h2 className="text-sm font-semibold text-slate-100">
                    Active Scan Insertion Result
                  </h2>
                </div>
                {activeScanRun?.scanInsertedNetlist && (
                  <button
                    type="button"
                    onClick={handleDownloadScanNetlist}
                    className="flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-[#171C28] px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Scan .v</span>
                  </button>
                )}
              </div>

              {!activeScanRun ? (
                <div className="mt-4 rounded border border-dashed border-slate-700 bg-[#0B0E14] p-8 text-center text-xs text-slate-400">
                  No scan insertion run recorded in this session yet. Run sandboxed scan insertion or import a real scan-inserted Verilog netlist.
                </div>
              ) : (
                <div className="mt-3 space-y-3">
                  <div className="flex items-center justify-between rounded border border-slate-800 bg-[#0B0E14] px-3 py-2 font-mono text-xs">
                    <span className="text-slate-400">Run ID: {activeScanRun.jobId}</span>
                    <span
                      className={`flex items-center gap-1 font-semibold uppercase ${
                        activeScanRun.status === 'success'
                          ? 'text-emerald-400'
                          : activeScanRun.status === 'unavailable'
                            ? 'text-amber-400'
                            : 'text-rose-400'
                      }`}
                    >
                      {activeScanRun.status === 'success' ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      )}
                      {activeScanRun.status}
                    </span>
                  </div>

                  <p className="rounded border border-slate-800 bg-[#0B0E14] p-3 text-xs leading-relaxed text-slate-300">
                    {activeScanRun.systemMessage}
                  </p>

                  <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
                    <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                      <div className="text-[10px] uppercase text-slate-500">Original Seq FFs</div>
                      <div className="mt-0.5 text-base font-semibold text-slate-100 tabular-nums">
                        {activeScanRun.originalSequentialCount}
                      </div>
                    </div>
                    <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                      <div className="text-[10px] uppercase text-slate-500">Inserted Scan FFs</div>
                      <div className="mt-0.5 text-base font-semibold text-cyan-300 tabular-nums">
                        {activeScanRun.insertedScanCellCount}
                      </div>
                    </div>
                    <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                      <div className="text-[10px] uppercase text-slate-500">Extracted Chains</div>
                      <div className="mt-0.5 text-base font-semibold text-slate-100 tabular-nums">
                        {activeScanRun.chains.length}
                      </div>
                    </div>
                    <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                      <div className="text-[10px] uppercase text-slate-500">Source Synthesis ID</div>
                      <div className="mt-0.5 truncate text-xs text-slate-300">
                        {activeScanRun.lineage.synthesisRunId}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 font-mono text-[10px] uppercase text-slate-500">
                      Raw Execution / Import Log
                    </div>
                    <pre className="max-h-44 overflow-auto rounded border border-slate-800 bg-[#0B0E14] p-3 font-mono text-[11px] leading-relaxed text-slate-300">
                      {activeScanRun.rawLog}
                    </pre>
                  </div>
                </div>
              )}
            </section>

            {/* Versioned Scan Insertion History */}
            <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
              <h2 className="border-b border-slate-800 pb-2.5 text-sm font-semibold text-slate-100">
                Versioned DFT Scan Runs ({scanRuns.length})
              </h2>
              {scanRuns.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">
                  Each scan insertion or netlist import is stored as an immutable DFT version linked to its source synthesis run.
                </p>
              ) : (
                <div className="mt-3 space-y-2">
                  {scanRuns.map((run) => {
                    const selected = activeScanRun?.jobId === run.jobId;
                    return (
                      <button
                        key={run.jobId}
                        type="button"
                        onClick={() => onSelectScanRun(run)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded border px-3 py-2 text-left font-mono text-xs transition-colors ${
                          selected
                            ? 'border-blue-500/50 bg-blue-600/15 text-blue-100'
                            : 'border-slate-800 bg-[#0B0E14] text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="truncate font-semibold">
                            {run.lineage.topModule} · {run.jobId}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {run.chains.length} chain(s) · {run.insertedScanCellCount} scan cells
                          </div>
                        </div>
                        <span
                          className={`text-[10px] uppercase shrink-0 ${
                            run.status === 'success' ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {run.status}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
