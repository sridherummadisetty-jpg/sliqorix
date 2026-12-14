import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  FileUp,
  GraduationCap,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { DftSubnavHeader } from '../components/dft/DftSubnavHeader.tsx';
import type { ActiveWorkspaceProject } from './HdlWorkspacePage.tsx';
import type {
  AtpgRunResult,
  DftCapabilitiesResponse,
  DftMode,
  FaultModelId,
  ScanInsertionRunResult,
} from '../types/dft.ts';

interface DftAtpgPageProps {
  project: ActiveWorkspaceProject;
  activeScanRun: ScanInsertionRunResult | null;
  atpgRuns: AtpgRunResult[];
  activeAtpgRun: AtpgRunResult | null;
  onSelectAtpgRun: (run: AtpgRunResult) => void;
  onRecordAtpgRun: (run: AtpgRunResult) => void;
  onNavigate: (path: string) => void;
}

export function DftAtpgPage({
  project,
  activeScanRun,
  atpgRuns,
  activeAtpgRun,
  onSelectAtpgRun,
  onRecordAtpgRun,
  onNavigate,
}: DftAtpgPageProps) {
  const [mode, setMode] = useState<DftMode>('implementation');
  const [capabilities, setCapabilities] = useState<DftCapabilitiesResponse | null>(null);

  // Real ATPG configuration
  const [faultModel, setFaultModel] = useState<FaultModelId>('stuck-at');
  const [maxPatterns, setMaxPatterns] = useState<number>(256);
  const [abortLimit, setAbortLimit] = useState<number>(10);
  const [compactPatterns, setCompactPatterns] = useState<boolean>(true);
  const [scanNetlistInput, setScanNetlistInput] = useState<string>(
    activeScanRun?.scanInsertedNetlist ?? '',
  );
  const [running, setRunning] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Import genuine external ATPG report
  const [importReportText, setImportReportText] = useState<string>('');
  const [importToolName, setImportToolName] = useState<string>('Fault / Atalanta');
  const [importing, setImporting] = useState<boolean>(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  // Educational ATPG interactive cone state (clearly separated educational walkthrough)
  const [eduInA, setEduInA] = useState<0 | 1>(1);
  const [eduInB, setEduInB] = useState<0 | 1>(1);
  const [eduInC, setEduInC] = useState<0 | 1>(0);
  const [eduFault, setEduFault] = useState<'n1_sa0' | 'n1_sa1' | 'y_sa0'>('n1_sa0');

  useEffect(() => {
    if (activeScanRun?.scanInsertedNetlist && !scanNetlistInput) {
      setScanNetlistInput(activeScanRun.scanInsertedNetlist);
    }
  }, [activeScanRun, scanNetlistInput]);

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

  const handleRunAtpg = async () => {
    setRunning(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/dft/atpg/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id ?? null,
          projectTitle: project.title,
          topModule: activeScanRun?.lineage.topModule ?? project.topModule ?? 'top_module',
          sourceRevision: activeScanRun?.lineage.sourceRevision ?? 'rev-1',
          synthesisRunId: activeScanRun?.lineage.synthesisRunId ?? 'synth-unlinked',
          scanInsertionRunId: activeScanRun?.jobId ?? 'scan-unlinked',
          scanNetlistContent: scanNetlistInput,
          config: {
            faultModel,
            maxPatterns,
            abortLimit,
            compactPatterns,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? 'ATPG request failed.');
        return;
      }
      onRecordAtpgRun(data as AtpgRunResult);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'ATPG request failed.');
    } finally {
      setRunning(false);
    }
  };

  const handleImportAtpgReport = async () => {
    if (!importReportText.trim()) {
      setImportStatus('Paste or upload a real Fault JSON or Atalanta/HOPE ATPG report first.');
      return;
    }
    setImporting(true);
    setImportStatus(null);
    try {
      const res = await fetch('/api/dft/parse-artifacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id ?? null,
          projectTitle: project.title,
          topModule: activeScanRun?.lineage.topModule ?? project.topModule ?? 'imported_design',
          synthesisRunId: activeScanRun?.lineage.synthesisRunId ?? 'synth-ext',
          scanInsertionRunId: activeScanRun?.jobId ?? null,
          faultModel,
          toolNameHint: importToolName,
          atpgReportContent: importReportText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setImportStatus(data.error ?? 'Failed to parse ATPG report.');
        return;
      }
      if (data.atpgResult) {
        onRecordAtpgRun(data.atpgResult as AtpgRunResult);
        setImportStatus(data.atpgResult.systemMessage);
      }
    } catch (err) {
      setImportStatus(err instanceof Error ? err.message : 'Import failed.');
    } finally {
      setImporting(false);
    }
  };

  const handleReportFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImportReportText(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.readAsText(file);
  };

  // Educational combinational cone: n1 = A & B; Y = n1 | C
  const goodN1: 0 | 1 = eduInA === 1 && eduInB === 1 ? 1 : 0;
  const goodY: 0 | 1 = goodN1 === 1 || eduInC === 1 ? 1 : 0;
  const faultyN1: 0 | 1 =
    eduFault === 'n1_sa0' ? 0 : eduFault === 'n1_sa1' ? 1 : goodN1;
  const faultyY: 0 | 1 =
    eduFault === 'y_sa0' ? 0 : faultyN1 === 1 || eduInC === 1 ? 1 : 0;
  const eduFaultExcited =
    (eduFault === 'n1_sa0' && goodN1 === 1) ||
    (eduFault === 'n1_sa1' && goodN1 === 0) ||
    (eduFault === 'y_sa0' && goodY === 1);
  const eduFaultDetected = goodY !== faultyY;

  const atpgCap = capabilities?.capabilities.find((c) => c.id === 'atpg');

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <DftSubnavHeader
        currentPath="/dft/atpg"
        onNavigate={onNavigate}
        title="ATPG Integration & Pattern Analysis"
        subtitle="Generate stuck-at test patterns via Fault or Atalanta, import external ATPG reports, or study fault excitation & propagation in Educational Mode."
        mode={mode}
        rightSlot={
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-md border border-slate-700 bg-[#11151E] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setMode('implementation')}
                className={`flex cursor-pointer items-center gap-1.5 rounded px-3 py-1 font-medium whitespace-nowrap shrink-0 ${
                  mode === 'implementation'
                    ? 'bg-amber-500/20 text-amber-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Cpu className="h-3.5 w-3.5" />
                <span>Real ATPG</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('educational')}
                className={`flex cursor-pointer items-center gap-1.5 rounded px-3 py-1 font-medium whitespace-nowrap shrink-0 ${
                  mode === 'educational'
                    ? 'bg-cyan-500/20 text-cyan-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span>Educational ATPG Cone</span>
              </button>
            </div>
            {activeAtpgRun?.coverage.available && (
              <button
                type="button"
                onClick={() => onNavigate('/dft/fault-analysis')}
                className="flex cursor-pointer items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/20 whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Fault Coverage Analysis</span>
              </button>
            )}
          </div>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {mode === 'educational' ? (
          /* Clearly Separated Educational ATPG Excitation & Propagation Walkthrough */
          <section className="rounded-lg border border-cyan-500/35 bg-[#11151E] p-5">
            <div className="border-b border-slate-800 pb-3">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
                EDUCATIONAL ATPG WALKTHROUGH (ILLUSTRATIVE 2-GATE CONE — NOT TOOL OUTPUT)
              </span>
              <h2 className="mt-0.5 text-sm font-semibold text-slate-100">
                Fault Excitation &amp; Path Sensitization: Y = (A AND B) OR C
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                To detect a stuck-at fault, an ATPG pattern must both (1) drive the opposite value onto the fault site (Excitation) and (2) hold side inputs at non-controlling values so the discrepancy reaches output Y (Propagation).
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <div>
                  <div className="mb-1.5 font-mono text-[11px] uppercase text-slate-400">
                    Injected Illustrative Fault Site
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'n1_sa0', label: 'Node n1 Stuck-At-0 (sa0)' },
                      { id: 'n1_sa1', label: 'Node n1 Stuck-At-1 (sa1)' },
                      { id: 'y_sa0', label: 'Output Y Stuck-At-0 (sa0)' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setEduFault(f.id as 'n1_sa0' | 'n1_sa1' | 'y_sa0')}
                        className={`cursor-pointer rounded border px-2.5 py-1.5 font-mono text-xs ${
                          eduFault === f.id
                            ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                            : 'border-slate-700 bg-[#0B0E14] text-slate-300'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Input A', val: eduInA, toggle: () => setEduInA(eduInA === 1 ? 0 : 1) },
                    { label: 'Input B', val: eduInB, toggle: () => setEduInB(eduInB === 1 ? 0 : 1) },
                    { label: 'Input C (Side)', val: eduInC, toggle: () => setEduInC(eduInC === 1 ? 0 : 1) },
                  ].map((inp) => (
                    <button
                      key={inp.label}
                      type="button"
                      onClick={inp.toggle}
                      className={`cursor-pointer rounded border p-3 text-center font-mono ${
                        inp.val === 1
                          ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                          : 'border-slate-700 bg-[#0B0E14] text-slate-300'
                      }`}
                    >
                      <div className="text-[10px] text-slate-400">{inp.label}</div>
                      <div className="mt-1 text-lg font-bold">{inp.val}</div>
                    </button>
                  ))}
                </div>

                <div className="rounded border border-slate-800 bg-[#0B0E14] p-3 font-mono text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Good Circuit (n1 / Y):</span>
                    <span className="text-emerald-300">
                      n1={goodN1} · Y={goodY}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Faulty Circuit (n1 / Y):</span>
                    <span className="text-rose-300">
                      n1={faultyN1} · Y={faultyY}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-800 pt-2">
                    <span className="text-slate-400">1. Fault Excited?</span>
                    <span className={eduFaultExcited ? 'text-emerald-400' : 'text-amber-400'}>
                      {eduFaultExcited ? 'YES (Good != Faulty at site)' : 'NO'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">2. Fault Detected at Y?</span>
                    <span className={eduFaultDetected ? 'font-bold text-emerald-400' : 'text-rose-400'}>
                      {eduFaultDetected
                        ? 'DETECTED (Pattern is a valid test vector!)'
                        : eduFaultExcited
                          ? 'MASKED (Set C=0 to sensitize OR gate)'
                          : 'NOT DETECTED'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded border border-slate-800 bg-[#0B0E14] p-4 lg:col-span-7">
                <svg viewBox="0 0 600 220" className="h-auto w-full" role="img" aria-label="Educational ATPG Cone">
                  <rect x={24} y={32} width={72} height={36} rx={5} fill="#131926" stroke="#38BDF8" />
                  <text x={60} y={55} textAnchor="middle" fill="#E2E8F0" fontSize="12" fontFamily="monospace">
                    A = {eduInA}
                  </text>
                  <rect x={24} y={92} width={72} height={36} rx={5} fill="#131926" stroke="#38BDF8" />
                  <text x={60} y={115} textAnchor="middle" fill="#E2E8F0" fontSize="12" fontFamily="monospace">
                    B = {eduInB}
                  </text>
                  <rect x={24} y={156} width={72} height={36} rx={5} fill="#131926" stroke="#FBBF24" />
                  <text x={60} y={179} textAnchor="middle" fill="#FDE68A" fontSize="12" fontFamily="monospace">
                    C = {eduInC}
                  </text>

                  <line x1={96} y1={50} x2={176} y2={68} stroke="#60A5FA" strokeWidth={1.8} />
                  <line x1={96} y1={110} x2={176} y2={92} stroke="#60A5FA" strokeWidth={1.8} />

                  <rect x={176} y={48} width={96} height={64} rx={8} fill="#172554" stroke="#3B82F6" strokeWidth={1.6} />
                  <text x={224} y={84} textAnchor="middle" fill="#E2E8F0" fontSize="13" fontFamily="monospace" fontWeight="700">
                    AND
                  </text>

                  {/* Node n1 */}
                  <line x1={272} y1={80} x2={376} y2={116} stroke={eduFault.startsWith('n1') ? '#F43F5E' : '#22D3EE'} strokeWidth={2.2} />
                  <text x={324} y={76} textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="monospace">
                    n1: {goodN1}/{faultyN1}
                  </text>
                  {eduFault.startsWith('n1') && (
                    <text x={324} y={92} textAnchor="middle" fill="#FB7185" fontSize="10" fontFamily="monospace" fontWeight="700">
                      [{eduFault.toUpperCase()}]
                    </text>
                  )}

                  {/* Wire C -> OR */}
                  <line x1={96} y1={174} x2={376} y2={146} stroke="#FBBF24" strokeWidth={1.8} />

                  <rect x={376} y={98} width={96} height={64} rx={8} fill="#172554" stroke="#3B82F6" strokeWidth={1.6} />
                  <text x={424} y={134} textAnchor="middle" fill="#E2E8F0" fontSize="13" fontFamily="monospace" fontWeight="700">
                    OR
                  </text>

                  <line x1={472} y1={130} x2={514} y2={130} stroke={eduFaultDetected ? '#34D399' : '#94A3B8'} strokeWidth={2.2} />
                  <rect
                    x={514}
                    y={104}
                    width={74}
                    height={52}
                    rx={6}
                    fill={eduFaultDetected ? '#064E3B' : '#131926'}
                    stroke={eduFaultDetected ? '#34D399' : '#475569'}
                    strokeWidth={1.8}
                  />
                  <text x={551} y={125} textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="monospace" fontWeight="700">
                    Y
                  </text>
                  <text x={551} y={144} textAnchor="middle" fill={eduFaultDetected ? '#6EE7B7' : '#94A3B8'} fontSize="11" fontFamily="monospace">
                    {goodY}/{faultyY}
                  </text>
                </svg>
                <div className="mt-2 font-mono text-[11px] text-slate-400">
                  Notation <strong className="text-slate-200">good/faulty</strong> (Roth D-calculus: 1/0 = D, 0/1 = D&apos;). Try A=1, B=1, C=0 to detect n1_sa0!
                </div>
              </div>
            </div>
          </section>
        ) : (
          /* Real Tool-Backed ATPG Implementation & Artifact Import */
          <>
            {atpgCap && !atpgCap.supportedOnHost && (
              <div className="flex items-start gap-3 rounded-lg border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-100">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div>
                  <div className="font-semibold text-amber-200">
                    ATPG Engine Unavailable on Host — Zero Synthetic Patterns Generated
                  </div>
                  <p className="mt-0.5 text-amber-100/90">
                    {atpgCap.reasonIfUnsupported} Running ATPG will cleanly report unavailable status. Import genuine Fault JSON or Atalanta/HOPE report files below to analyze authentic patterns and coverage.
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
              <div className="space-y-5 xl:col-span-6">
                {/* Run ATPG Panel */}
                <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
                  <h2 className="border-b border-slate-800 pb-3 text-sm font-semibold text-slate-100">
                    1. Configure &amp; Execute Sandboxed ATPG
                  </h2>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block font-mono text-[11px] text-slate-400">
                        Fault Model
                      </label>
                      <select
                        value={faultModel}
                        onChange={(e) => setFaultModel(e.target.value as FaultModelId)}
                        className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                      >
                        <option value="stuck-at">Single Stuck-At (sa0 / sa1)</option>
                        <option value="transition">Transition Delay (Unsupported on Host)</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] text-slate-400">
                        Max Patterns
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={50000}
                        value={maxPatterns}
                        onChange={(e) => setMaxPatterns(Number(e.target.value) || 256)}
                        className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100 tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] text-slate-400">
                        Abort Limit
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={1000}
                        value={abortLimit}
                        onChange={(e) => setAbortLimit(Number(e.target.value) || 10)}
                        className="w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100 tabular-nums"
                      />
                    </div>
                  </div>

                  <label className="mt-3 flex items-center gap-2 text-xs text-slate-300">
                    <input
                      type="checkbox"
                      checked={compactPatterns}
                      onChange={(e) => setCompactPatterns(e.target.checked)}
                      className="accent-blue-500"
                    />
                    <span>Enable ATPG pattern compaction where supported</span>
                  </label>

                  <textarea
                    value={scanNetlistInput}
                    onChange={(e) => setScanNetlistInput(e.target.value)}
                    placeholder="Scan-inserted gate-level Verilog netlist (auto-filled when an active scan run exists)..."
                    spellCheck={false}
                    className="mt-3 h-36 w-full resize-y rounded border border-slate-700 bg-[#0B0E14] p-3 font-mono text-xs text-slate-200 placeholder:text-slate-600 focus:border-blue-500 focus:outline-none"
                  />

                  {errorMsg && (
                    <div className="mt-2 rounded border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-200">
                      {errorMsg}
                    </div>
                  )}

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      disabled={running}
                      onClick={() => void handleRunAtpg()}
                      className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>{running ? 'Running ATPG...' : 'Run Sandboxed ATPG'}</span>
                    </button>
                  </div>
                </section>

                {/* Import Genuine ATPG Report */}
                <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-100">
                        2. Import Real External ATPG / Fault Report
                      </h2>
                      <p className="text-xs text-slate-400">
                        Supports genuine Fault JSON pattern/coverage files or Atalanta/HOPE text reports.
                      </p>
                    </div>
                    <label className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-[#171C28] px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0">
                      <FileUp className="h-3.5 w-3.5 text-cyan-400" />
                      <span>Upload Report</span>
                      <input
                        type="file"
                        accept=".json,.rpt,.log,.txt,.test"
                        onChange={handleReportFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={importToolName}
                      onChange={(e) => setImportToolName(e.target.value)}
                      className="w-56 rounded border border-slate-700 bg-[#0B0E14] px-3 py-1.5 font-mono text-xs text-slate-100"
                    />
                    <button
                      type="button"
                      disabled={importing}
                      onClick={() => void handleImportAtpgReport()}
                      className="cursor-pointer rounded border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-50 whitespace-nowrap"
                    >
                      {importing ? 'Parsing...' : 'Parse & Load ATPG Report'}
                    </button>
                  </div>

                  <textarea
                    value={importReportText}
                    onChange={(e) => setImportReportText(e.target.value)}
                    placeholder="Paste real Fault JSON or Atalanta/HOPE ATPG summary & pattern report..."
                    spellCheck={false}
                    className="mt-3 h-36 w-full resize-y rounded border border-slate-700 bg-[#0B0E14] p-3 font-mono text-xs text-slate-200 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
                  />
                  {importStatus && (
                    <div className="mt-2 font-mono text-xs text-cyan-300">{importStatus}</div>
                  )}
                </section>
              </div>

              {/* Right: ATPG Results & Pattern Table */}
              <div className="space-y-5 xl:col-span-6">
                <section className="rounded-lg border border-slate-800 bg-[#11151E] p-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-blue-400" />
                      <h2 className="text-sm font-semibold text-slate-100">
                        Active ATPG Run Results
                      </h2>
                    </div>
                    {atpgRuns.length > 1 && (
                      <select
                        value={activeAtpgRun?.jobId ?? ''}
                        onChange={(e) => {
                          const found = atpgRuns.find((r) => r.jobId === e.target.value);
                          if (found) onSelectAtpgRun(found);
                        }}
                        className="rounded border border-slate-700 bg-[#0B0E14] px-2 py-1 font-mono text-[11px] text-slate-200"
                      >
                        {atpgRuns.map((r) => (
                          <option key={r.jobId} value={r.jobId}>
                            {r.jobId} ({r.patternCount} vecs)
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {!activeAtpgRun ? (
                    <div className="mt-4 rounded border border-dashed border-slate-700 bg-[#0B0E14] p-8 text-center text-xs text-slate-400">
                      No ATPG run recorded yet. Run sandboxed ATPG or import a genuine Fault/Atalanta report.
                    </div>
                  ) : (
                    <div className="mt-3 space-y-4">
                      <div className="flex items-center justify-between rounded border border-slate-800 bg-[#0B0E14] px-3 py-2 font-mono text-xs">
                        <span className="text-slate-400">
                          {activeAtpgRun.jobId} · {activeAtpgRun.config.faultModel}
                        </span>
                        <span
                          className={`flex items-center gap-1 font-semibold uppercase ${
                            activeAtpgRun.status === 'success'
                              ? 'text-emerald-400'
                              : 'text-amber-400'
                          }`}
                        >
                          {activeAtpgRun.status === 'success' ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <AlertTriangle className="h-3.5 w-3.5" />
                          )}
                          {activeAtpgRun.status}
                        </span>
                      </div>

                      <p className="rounded border border-slate-800 bg-[#0B0E14] p-3 text-xs text-slate-300">
                        {activeAtpgRun.systemMessage}
                      </p>

                      <div className="grid grid-cols-3 gap-2.5 font-mono text-xs">
                        <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                          <div className="text-[10px] uppercase text-slate-500">Test Patterns</div>
                          <div className="mt-0.5 text-base font-semibold text-slate-100 tabular-nums">
                            {activeAtpgRun.patternCount}
                          </div>
                        </div>
                        <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                          <div className="text-[10px] uppercase text-slate-500">Fault Coverage</div>
                          <div className="mt-0.5 text-base font-semibold text-cyan-300 tabular-nums">
                            {activeAtpgRun.coverage.faultCoveragePercent !== null
                              ? `${activeAtpgRun.coverage.faultCoveragePercent.toFixed(2)}%`
                              : 'N/A'}
                          </div>
                        </div>
                        <div className="rounded border border-slate-800 bg-[#0B0E14] p-2.5">
                          <div className="text-[10px] uppercase text-slate-500">Test Coverage</div>
                          <div className="mt-0.5 text-base font-semibold text-emerald-300 tabular-nums">
                            {activeAtpgRun.coverage.testCoveragePercent !== null
                              ? `${activeAtpgRun.coverage.testCoveragePercent.toFixed(2)}%`
                              : 'N/A'}
                          </div>
                        </div>
                      </div>

                      {activeAtpgRun.patterns.length > 0 && (
                        <div className="overflow-x-auto rounded border border-slate-800 bg-[#0B0E14]">
                          <table className="w-full text-left font-mono text-[11px]">
                            <thead className="border-b border-slate-800 bg-[#151A24] text-slate-400">
                              <tr>
                                <th className="px-3 py-2">#</th>
                                <th className="px-3 py-2">PI Vector</th>
                                <th className="px-3 py-2">Scan Load</th>
                                <th className="px-3 py-2">Expected Out</th>
                                <th className="px-3 py-2">Faults Hit</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/70 text-slate-300">
                              {activeAtpgRun.patterns.slice(0, 50).map((pat) => (
                                <tr key={pat.patternIndex} className="hover:bg-slate-800/30">
                                  <td className="px-3 py-1.5 tabular-nums text-slate-400">
                                    {pat.patternIndex}
                                  </td>
                                  <td className="px-3 py-1.5 text-blue-300">
                                    {pat.primaryInputs || '—'}
                                  </td>
                                  <td className="px-3 py-1.5 text-cyan-300">
                                    {pat.scanLoadBits || '—'}
                                  </td>
                                  <td className="px-3 py-1.5 text-emerald-300">
                                    {pat.expectedOutputs || '—'}
                                  </td>
                                  <td className="px-3 py-1.5 tabular-nums">
                                    {pat.faultsDetectedByPattern ?? '—'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      <div>
                        <div className="mb-1 font-mono text-[10px] uppercase text-slate-500">
                          Raw ATPG Tool Log
                        </div>
                        <pre className="max-h-40 overflow-auto rounded border border-slate-800 bg-[#0B0E14] p-3 font-mono text-[11px] text-slate-300">
                          {activeAtpgRun.rawLog}
                        </pre>
                      </div>
                    </div>
                  )}
                </section>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
