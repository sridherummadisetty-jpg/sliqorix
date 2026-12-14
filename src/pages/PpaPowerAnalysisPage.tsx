import React, { useState } from 'react';
import { AlertTriangle, Play, Zap } from 'lucide-react';
import type { PpaDesignRunRecord, PpaPowerMetrics } from '../types/ppa.ts';
import { PpaSubnavHeader } from '../components/ppa/PpaSubnavHeader.tsx';
import { PpaProvenanceText } from '../components/ppa/PpaProvenanceText.tsx';

interface PpaPowerAnalysisPageProps {
  onNavigate: (path: string) => void;
  runs: PpaDesignRunRecord[];
  activeRun: PpaDesignRunRecord | null;
  onSelectRun: (runId: string) => void;
  onAddRun: (run: PpaDesignRunRecord) => void;
}

const SAMPLE_OPENSTA_POWER = `Group                  Internal  Switching    Leakage      Total
                          Power      Power      Power      Power (Watts)
----------------------------------------------------------------
Sequential             1.39e-05   8.60e-06   1.50e-07   2.265e-05  41.3%
Combinational          7.90e-06   9.91e-06   1.60e-07   1.797e-05  32.8%
Clock                  7.70e-06   6.40e-06   8.00e-08   1.418e-05  25.9%
Macro                  0.00e+00   0.00e+00   0.00e+00   0.000e+00   0.0%
Pad                    0.00e+00   0.00e+00   0.00e+00   0.000e+00   0.0%
----------------------------------------------------------------
Total                  2.95e-05   2.491e-05  3.90e-07   5.480e-05 100.0%`;

export const PpaPowerAnalysisPage: React.FC<PpaPowerAnalysisPageProps> = ({
  onNavigate,
  runs,
  activeRun,
  onSelectRun,
  onAddRun,
}) => {
  const [reportText, setReportText] = useState(SAMPLE_OPENSTA_POWER);
  const [hasPowerModels, setHasPowerModels] = useState(true);
  const [activitySource, setActivitySource] = useState<
    'vcd' | 'saif' | 'vectorless_default' | 'none'
  >('vcd');
  const [supplyVoltageV, setSupplyVoltageV] = useState('1.8');
  const [clockFreqMhz, setClockFreqMhz] = useState('100');
  const [parsedPreview, setParsedPreview] = useState<PpaPowerMetrics | null>(null);
  const [parsing, setParsing] = useState(false);

  const power = parsedPreview ?? activeRun?.power ?? null;

  const handleParseOnly = async () => {
    setParsing(true);
    try {
      const resp = await fetch('/api/ppa/parse-power', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportText,
          hasPowerModels,
          assumptions: {
            supplyVoltageV: Number(supplyVoltageV) || 1.8,
            operatingTempC: 25,
            clockFrequencyMhz: Number(clockFreqMhz) || 100,
            activitySource,
            libraryName: activeRun?.lineage.libraryId ?? 'sky130_fd_sc_hd__tt_025C_1v80',
            powerTool: 'OpenSTA report_power',
            switchingActivityDescription:
              activitySource === 'vcd'
                ? 'VCD simulation switching activity'
                : activitySource === 'saif'
                  ? 'SAIF toggle-rate activity'
                  : 'OpenSTA vectorless default toggle activity',
          },
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.power) {
        setParsedPreview(data.power as PpaPowerMetrics);
      }
    } finally {
      setParsing(false);
    }
  };

  const handleSaveAsRun = async () => {
    setParsing(true);
    try {
      const resp = await fetch('/api/ppa/analyze-run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          designName: activeRun?.lineage.designName ?? 'Imported Power Design',
          stage: 'post_route',
          powerReportText: reportText,
          hasPowerModels,
          constraintsProvided: false,
          powerAssumptions: {
            supplyVoltageV: Number(supplyVoltageV) || 1.8,
            operatingTempC: 25,
            clockFrequencyMhz: Number(clockFreqMhz) || 100,
            activitySource,
            libraryName: activeRun?.lineage.libraryId ?? 'sky130_fd_sc_hd__tt_025C_1v80',
            powerTool: 'OpenSTA report_power',
          },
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

  const totalP = power?.totalPowerUw ?? 0;

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100">
      <PpaSubnavHeader
        currentPath="/analysis/power-analysis"
        onNavigate={onNavigate}
        title="Power Analysis"
        subtitle="Dynamic, internal, switching, leakage, and clock-network power grounded in documented library models and activity assumptions."
        runs={runs}
        activeRun={activeRun}
        onSelectRun={(id) => {
          setParsedPreview(null);
          onSelectRun(id);
        }}
      />

      <div className="max-w-7xl mx-auto p-5 space-y-5">
        {power && (
          <>
            <div className="border border-[#1E2430] bg-[#11151E] rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <div className="flex flex-wrap items-center gap-3 text-slate-300">
                <span>
                  Method: <strong className="text-cyan-300">{power.method}</strong>
                </span>
                <span>·</span>
                <span>
                  Activity Source:{' '}
                  <strong className="text-slate-100">{power.assumptions.activitySource}</strong>
                </span>
                <span>·</span>
                <span>
                  VDD: {power.assumptions.supplyVoltageV ?? 'N/A'} V · Temp:{' '}
                  {power.assumptions.operatingTempC ?? 'N/A'} °C · Freq:{' '}
                  {power.assumptions.clockFrequencyMhz ?? 'N/A'} MHz
                </span>
              </div>
              <PpaProvenanceText provenance={power.provenance} />
            </div>

            {power.missingReason && (
              <div className="border border-amber-500/35 bg-amber-950/20 rounded-lg p-3 text-xs text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{power.missingReason}</span>
              </div>
            )}

            {/* Power KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { label: 'Total Power', value: power.totalPowerUw },
                { label: 'Dynamic Power', value: power.dynamicPowerUw },
                { label: 'Internal Power', value: power.internalPowerUw },
                { label: 'Switching Power', value: power.switchingPowerUw },
                { label: 'Leakage Power', value: power.leakagePowerUw },
                { label: 'Clock Network Power', value: power.clockNetworkPowerUw },
              ].map((item) => (
                <div
                  key={item.label}
                  className="border border-[#1E2430] bg-[#11151E] rounded-lg p-3"
                >
                  <div className="text-[11px] text-slate-400">{item.label}</div>
                  <div className="mt-1 font-mono tabular-nums text-lg font-semibold text-slate-100">
                    {item.value !== null ? `${item.value.toFixed(2)} µW` : 'Unavailable'}
                  </div>
                  {item.value !== null && totalP > 0 && item.label !== 'Total Power' && (
                    <div className="text-[11px] font-mono text-slate-500">
                      {((item.value / totalP) * 100).toFixed(1)}% of total
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Power Composition Bar + Assumptions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                  <Zap className="w-4 h-4 text-cyan-400" />
                  <span>Power Breakdown by Group</span>
                </div>
                {power.cellPowerBreakdown.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs font-mono tabular-nums">
                      <thead className="text-[11px] text-slate-400 border-b border-[#1E2430]">
                        <tr>
                          <th className="text-left py-1.5">Group</th>
                          <th className="text-right py-1.5">Internal</th>
                          <th className="text-right py-1.5">Switching</th>
                          <th className="text-right py-1.5">Leakage</th>
                          <th className="text-right py-1.5">Total (µW)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1A202C]">
                        {power.cellPowerBreakdown.map((row) => (
                          <tr key={row.instanceOrGroup}>
                            <td className="py-1.5 text-slate-200">{row.instanceOrGroup}</td>
                            <td className="py-1.5 text-right text-slate-300">
                              {row.internalPowerUw.toFixed(2)}
                            </td>
                            <td className="py-1.5 text-right text-slate-300">
                              {row.switchingPowerUw.toFixed(2)}
                            </td>
                            <td className="py-1.5 text-right text-slate-400">
                              {row.leakagePowerUw.toFixed(3)}
                            </td>
                            <td className="py-1.5 text-right text-cyan-300">
                              {row.totalPowerUw.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-xs text-slate-400">
                    No per-group or per-cell power rows attached to this run.
                  </div>
                )}
              </div>

              <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 space-y-2.5 text-xs">
                <h2 className="text-sm font-semibold text-slate-100">
                  Documented Power Assumptions
                </h2>
                <div className="grid grid-cols-2 gap-2 font-mono">
                  <div className="text-slate-500">Supply Voltage (VDD)</div>
                  <div className="text-slate-200">
                    {power.assumptions.supplyVoltageV !== null
                      ? `${power.assumptions.supplyVoltageV} V`
                      : 'Unspecified'}
                  </div>
                  <div className="text-slate-500">Temperature</div>
                  <div className="text-slate-200">
                    {power.assumptions.operatingTempC !== null
                      ? `${power.assumptions.operatingTempC} °C`
                      : 'Unspecified'}
                  </div>
                  <div className="text-slate-500">Clock Frequency</div>
                  <div className="text-slate-200">
                    {power.assumptions.clockFrequencyMhz !== null
                      ? `${power.assumptions.clockFrequencyMhz} MHz`
                      : 'Unspecified'}
                  </div>
                  <div className="text-slate-500">Liberty Library</div>
                  <div className="text-slate-200">{power.assumptions.libraryName ?? 'None'}</div>
                  <div className="text-slate-500">Power Tool</div>
                  <div className="text-slate-200">{power.assumptions.powerTool ?? 'None'}</div>
                  <div className="text-slate-500">Activity File</div>
                  <div className="text-slate-200">
                    {power.assumptions.activityFileRef ?? power.assumptions.activitySource}
                  </div>
                </div>
                <div className="pt-2 border-t border-[#1A202C] text-slate-400">
                  {power.assumptions.switchingActivityDescription}
                </div>
              </div>
            </div>
          </>
        )}

        {/* OpenSTA Power Report Parser */}
        <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-100">
              Parse OpenSTA `report_power` Output
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="flex items-center gap-1.5 text-slate-300">
                <input
                  type="checkbox"
                  checked={hasPowerModels}
                  onChange={(e) => setHasPowerModels(e.target.checked)}
                />
                <span>Liberty Power Models Present</span>
              </label>
              <select
                value={activitySource}
                onChange={(e) =>
                  setActivitySource(
                    e.target.value as 'vcd' | 'saif' | 'vectorless_default' | 'none',
                  )
                }
                className="bg-[#0B0E14] border border-[#263042] rounded px-2 py-1 text-slate-200"
              >
                <option value="vcd">VCD Vector-Based</option>
                <option value="saif">SAIF Vector-Based</option>
                <option value="vectorless_default">Vectorless Default</option>
                <option value="none">No Activity Source</option>
              </select>
              <input
                type="text"
                value={supplyVoltageV}
                onChange={(e) => setSupplyVoltageV(e.target.value)}
                className="w-16 bg-[#0B0E14] border border-[#263042] rounded px-2 py-1 font-mono text-slate-200"
                title="Supply Voltage (V)"
              />
              <input
                type="text"
                value={clockFreqMhz}
                onChange={(e) => setClockFreqMhz(e.target.value)}
                className="w-16 bg-[#0B0E14] border border-[#263042] rounded px-2 py-1 font-mono text-slate-200"
                title="Clock Frequency (MHz)"
              />
            </div>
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
              <span>Preview Parsed Power</span>
            </button>
            <button
              type="button"
              disabled={parsing}
              onClick={() => void handleSaveAsRun()}
              className="px-3 py-1.5 text-xs font-medium bg-cyan-600 hover:bg-cyan-500 text-slate-950 rounded"
            >
              Save as Genuine EDA Run
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
