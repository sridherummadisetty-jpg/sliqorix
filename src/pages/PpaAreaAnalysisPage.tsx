import React, { useState } from 'react';
import { AlertTriangle, Layers, Play } from 'lucide-react';
import type { PpaAreaMetrics, PpaDesignRunRecord } from '../types/ppa.ts';
import { PpaSubnavHeader } from '../components/ppa/PpaSubnavHeader.tsx';
import { PpaProvenanceText } from '../components/ppa/PpaProvenanceText.tsx';

interface PpaAreaAnalysisPageProps {
  onNavigate: (path: string) => void;
  runs: PpaDesignRunRecord[];
  activeRun: PpaDesignRunRecord | null;
  onSelectRun: (runId: string) => void;
  onAddRun: (run: PpaDesignRunRecord) => void;
}

const SAMPLE_YOSYS_LIBERTY_STAT = `=== up_counter_4bit ===

   Number of wires:                 18
   Number of wire bits:             24
   Number of cells:                 16
     sky130_fd_sc_hd__dfxtp_1        4
     sky130_fd_sc_hd__xor2_1         3
     sky130_fd_sc_hd__and2_1         3
     sky130_fd_sc_hd__mux2_1         3
     sky130_fd_sc_hd__inv_2          3

   Chip area for module '\\up_counter_4bit': 146.390000
   Die area: 625.0
   Core area: 360.0`;

export const PpaAreaAnalysisPage: React.FC<PpaAreaAnalysisPageProps> = ({
  onNavigate,
  runs,
  activeRun,
  onSelectRun,
  onAddRun,
}) => {
  const [reportText, setReportText] = useState(SAMPLE_YOSYS_LIBERTY_STAT);
  const [parsedPreview, setParsedPreview] = useState<PpaAreaMetrics | null>(null);
  const [parsing, setParsing] = useState(false);

  const area = parsedPreview ?? activeRun?.area ?? null;

  const handleParseOnly = async () => {
    setParsing(true);
    try {
      const resp = await fetch('/api/ppa/parse-area', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportText }),
      });
      const data = await resp.json();
      if (resp.ok && data.area) {
        setParsedPreview(data.area as PpaAreaMetrics);
      }
    } finally {
      setParsing(false);
    }
  };

  const handleCreateRunFromReport = async () => {
    setParsing(true);
    try {
      const resp = await fetch('/api/ppa/analyze-run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          designName: activeRun?.lineage.designName ?? 'Imported Area Design',
          stage: 'synthesis',
          areaReportText: reportText,
          constraintsProvided: false,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.run) {
        setParsedPreview(null);
        onAddRun(data.run as PpaDesignRunRecord);
      }
    } finally {
      setParsing(false);
    }
  };

  const totalCategoryArea =
    (area?.combinationalAreaUm2 ?? 0) +
    (area?.sequentialAreaUm2 ?? 0) +
    (area?.bufferInverterAreaUm2 ?? 0) +
    (area?.macroAreaUm2 ?? 0);

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100">
      <PpaSubnavHeader
        currentPath="/analysis/area-analysis"
        onNavigate={onNavigate}
        title="Area Analysis"
        subtitle="Liberty-backed standard-cell area, cell-type distribution, die/core footprints, and placement utilization."
        runs={runs}
        activeRun={activeRun}
        onSelectRun={(id) => {
          setParsedPreview(null);
          onSelectRun(id);
        }}
      />

      <div className="max-w-7xl mx-auto p-5 space-y-5">
        {area && (
          <>
            {/* KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-3.5">
                <div className="text-[11px] text-slate-400">Total Cell Area</div>
                <div className="mt-1 font-mono tabular-nums text-xl font-semibold">
                  {area.totalCellAreaUm2 !== null ? `${area.totalCellAreaUm2} µm²` : 'Unavailable'}
                </div>
                <PpaProvenanceText provenance={area.provenance} />
              </div>
              <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-3.5">
                <div className="text-[11px] text-slate-400">Standard-Cell Count</div>
                <div className="mt-1 font-mono tabular-nums text-xl font-semibold">
                  {area.standardCellCount ?? 'N/A'}
                </div>
                <div className="text-[11px] font-mono text-slate-400">
                  Comb {area.combinationalCellCount ?? '-'} · Seq {area.sequentialCellCount ?? '-'} · Buf{' '}
                  {area.bufferInverterCount ?? '-'}
                </div>
              </div>
              <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-3.5">
                <div className="text-[11px] text-slate-400">Core Area</div>
                <div className="mt-1 font-mono tabular-nums text-xl font-semibold">
                  {area.coreAreaUm2 !== null ? `${area.coreAreaUm2} µm²` : 'Pre-Floorplan'}
                </div>
                <div className="text-[11px] text-slate-500">Standard-cell row region</div>
              </div>
              <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-3.5">
                <div className="text-[11px] text-slate-400">Die Area</div>
                <div className="mt-1 font-mono tabular-nums text-xl font-semibold">
                  {area.dieAreaUm2 !== null ? `${area.dieAreaUm2} µm²` : 'Pre-Floorplan'}
                </div>
                <div className="text-[11px] text-slate-500">Core + IO ring &amp; margins</div>
              </div>
              <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-3.5">
                <div className="text-[11px] text-slate-400">Placement Utilization</div>
                <div className="mt-1 font-mono tabular-nums text-xl font-semibold text-cyan-300">
                  {area.placementUtilizationPercent !== null
                    ? `${area.placementUtilizationPercent}%`
                    : 'N/A'}
                </div>
                <div className="text-[11px] text-slate-500">Total Cell Area / Core Area</div>
              </div>
            </div>

            {area.missingReason && (
              <div className="border border-amber-500/30 bg-amber-950/20 rounded-lg p-3 text-xs text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{area.missingReason}</span>
              </div>
            )}

            {/* Area Breakdown Bar */}
            {totalCategoryArea > 0 && (
              <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-slate-200">
                    Area Composition by Cell Category
                  </span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    Sum: {totalCategoryArea.toFixed(2)} µm²
                  </span>
                </div>
                <div className="h-4 w-full bg-[#0B0E14] rounded overflow-hidden flex">
                  {area.combinationalAreaUm2 ? (
                    <div
                      style={{ width: `${(area.combinationalAreaUm2 / totalCategoryArea) * 100}%` }}
                      className="bg-cyan-500"
                      title={`Combinational: ${area.combinationalAreaUm2} µm²`}
                    />
                  ) : null}
                  {area.sequentialAreaUm2 ? (
                    <div
                      style={{ width: `${(area.sequentialAreaUm2 / totalCategoryArea) * 100}%` }}
                      className="bg-indigo-500"
                      title={`Sequential: ${area.sequentialAreaUm2} µm²`}
                    />
                  ) : null}
                  {area.bufferInverterAreaUm2 ? (
                    <div
                      style={{ width: `${(area.bufferInverterAreaUm2 / totalCategoryArea) * 100}%` }}
                      className="bg-amber-500"
                      title={`Buffers & Inverters: ${area.bufferInverterAreaUm2} µm²`}
                    />
                  ) : null}
                  {area.macroAreaUm2 ? (
                    <div
                      style={{ width: `${(area.macroAreaUm2 / totalCategoryArea) * 100}%` }}
                      className="bg-emerald-500"
                      title={`Macros: ${area.macroAreaUm2} µm²`}
                    />
                  ) : null}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-5 text-xs font-mono tabular-nums text-slate-300">
                  <span>
                    <span className="inline-block w-2.5 h-2.5 bg-cyan-500 mr-1.5" />
                    Combinational: {area.combinationalAreaUm2 ?? 0} µm²
                  </span>
                  <span>
                    <span className="inline-block w-2.5 h-2.5 bg-indigo-500 mr-1.5" />
                    Sequential: {area.sequentialAreaUm2 ?? 0} µm²
                  </span>
                  <span>
                    <span className="inline-block w-2.5 h-2.5 bg-amber-500 mr-1.5" />
                    Buffers/Inverters: {area.bufferInverterAreaUm2 ?? 0} µm²
                  </span>
                  <span>
                    <span className="inline-block w-2.5 h-2.5 bg-emerald-500 mr-1.5" />
                    Macros: {area.macroAreaUm2 ?? 0} µm²
                  </span>
                </div>
              </div>
            )}

            {/* Cell Distribution Table */}
            <div className="border border-[#1E2430] bg-[#11151E] rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-[#1E2430] flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  <span>Standard-Cell Distribution</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  {area.cellDistribution.length} distinct cell types · Liberty-Backed:{' '}
                  {area.libraryBacked ? 'Yes' : 'No'}
                </span>
              </div>
              {area.cellDistribution.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-[#0D1119] text-slate-400 font-mono text-[11px] border-b border-[#1E2430]">
                      <tr>
                        <th className="text-left px-4 py-2">Cell Type</th>
                        <th className="text-left px-4 py-2">Category</th>
                        <th className="text-right px-4 py-2">Count</th>
                        <th className="text-right px-4 py-2">Unit Area (µm²)</th>
                        <th className="text-right px-4 py-2">Total Area (µm²)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1A202C] font-mono tabular-nums">
                      {area.cellDistribution.map((cell) => (
                        <tr key={cell.cellType} className="hover:bg-[#151B27]">
                          <td className="px-4 py-2 text-slate-200">{cell.cellType}</td>
                          <td className="px-4 py-2 text-slate-400">{cell.category}</td>
                          <td className="px-4 py-2 text-right text-slate-100">{cell.count}</td>
                          <td className="px-4 py-2 text-right text-slate-400">
                            {cell.unitAreaUm2 !== null ? cell.unitAreaUm2.toFixed(3) : '—'}
                          </td>
                          <td className="px-4 py-2 text-right text-cyan-300">
                            {cell.totalAreaUm2 !== null ? cell.totalAreaUm2.toFixed(2) : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-4 text-xs text-slate-400">
                  No per-cell breakdown rows were present in this run&apos;s area report.
                </div>
              )}
            </div>
          </>
        )}

        {/* Real Report Parser + Educational Concept Guide */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-100">
                Parse Yosys `stat` / OpenROAD Area Report
              </h2>
              <span className="text-[11px] font-mono text-slate-500">
                Zero gate-count area guessing
              </span>
            </div>
            <textarea
              rows={9}
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              className="w-full bg-[#0B0E14] border border-[#263042] rounded p-3 text-xs font-mono text-slate-200"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={parsing}
                onClick={() => void handleParseOnly()}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#172133] hover:bg-[#1E2D45] text-cyan-300 border border-cyan-500/35 rounded"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Preview Parsed Area</span>
              </button>
              <button
                type="button"
                disabled={parsing}
                onClick={() => void handleCreateRunFromReport()}
                className="px-3 py-1.5 text-xs font-medium bg-cyan-600 hover:bg-cyan-500 text-slate-950 rounded"
              >
                Save as Genuine EDA Run
              </button>
            </div>
          </div>

          <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 space-y-3 text-xs">
            <h2 className="text-sm font-semibold text-slate-100">
              Engineering Definitions: Cell vs Core vs Die Area
            </h2>
            <div className="space-y-2.5 text-slate-300 leading-relaxed">
              <div>
                <span className="font-semibold text-cyan-300">Total Cell Area:</span> Exact sum of
                mapped standard-cell and macro footprints from the PDK Liberty/LEF library. Never
                estimated from Verilog line count or unmapped generic gates.
              </div>
              <div>
                <span className="font-semibold text-cyan-300">Core Area:</span> Floorplan region
                reserved for standard-cell placement rows. Must leave routing and buffer-insertion
                headroom around placed cells.
              </div>
              <div>
                <span className="font-semibold text-cyan-300">Die Area:</span> Full silicon chip
                boundary including core area, power rings, I/O pad margins, and seal ring.
              </div>
              <div>
                <span className="font-semibold text-cyan-300">Placement Utilization:</span>{' '}
                <span className="font-mono">Total Cell Area / Core Area × 100%</span>. Pushing
                utilization above ~70–75% often causes routing congestion, detours, and extra
                buffers during CTS/routing.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
