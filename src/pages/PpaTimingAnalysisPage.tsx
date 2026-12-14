import React, { useState } from 'react';
import { AlertTriangle, Clock, Play } from 'lucide-react';
import type { PpaDesignRunRecord, PpaTimingMetrics } from '../types/ppa.ts';
import { PpaSubnavHeader } from '../components/ppa/PpaSubnavHeader.tsx';
import { PpaProvenanceText } from '../components/ppa/PpaProvenanceText.tsx';

interface PpaTimingAnalysisPageProps {
  onNavigate: (path: string) => void;
  runs: PpaDesignRunRecord[];
  activeRun: PpaDesignRunRecord | null;
  onSelectRun: (runId: string) => void;
  onAddRun: (run: PpaDesignRunRecord) => void;
}

const SAMPLE_OPENSTA_REPORT = `Startpoint: count_reg[0] (rising edge-triggered flip-flop clocked by clk)
Endpoint: count_reg[3] (rising edge-triggered flip-flop clocked by clk)
Path Group: clk
Path Type: max

  Delay    Time   Description
---------------------------------------------------------
   0.00    0.00   clock clk (rise edge)
   0.39    0.39   clock network delay (propagated)
   0.46    0.85 ^ count_reg[0]/Q (sky130_fd_sc_hd__dfxtp_1)
   0.24    1.09 ^ net_q0 (net)
   0.61    1.70 ^ u_carry_0/X (sky130_fd_sc_hd__and2_1)
   0.64    2.34 ^ u_carry_1/X (sky130_fd_sc_hd__and2_1)
   0.65    2.99 ^ u_sum_3/X (sky130_fd_sc_hd__xor2_1)
   0.54    3.53 ^ u_mux_3/X (sky130_fd_sc_hd__mux2_1)
           3.53   data arrival time

  10.00   10.00   clock clk (rise edge)
   0.35   10.35   clock network delay (propagated)
  -0.20   10.15   library setup time
          10.15   data required time
---------------------------------------------------------
          10.15   data required time
          -3.53   data arrival time
---------------------------------------------------------
           6.62   slack (MET)

wns 0.00
tns 0.00
clock skew 0.052
max_transition violations: 0
max_capacitance violations: 0`;

export const PpaTimingAnalysisPage: React.FC<PpaTimingAnalysisPageProps> = ({
  onNavigate,
  runs,
  activeRun,
  onSelectRun,
  onAddRun,
}) => {
  const [reportText, setReportText] = useState(SAMPLE_OPENSTA_REPORT);
  const [constraintsProvided, setConstraintsProvided] = useState(true);
  const [timingStage, setTimingStage] = useState<
    'pre_placement' | 'post_placement' | 'post_cts' | 'post_route'
  >('post_route');
  const [parsedPreview, setParsedPreview] = useState<PpaTimingMetrics | null>(null);
  const [parsing, setParsing] = useState(false);

  const timing = parsedPreview ?? activeRun?.timing ?? null;

  const handleParseOnly = async () => {
    setParsing(true);
    try {
      const resp = await fetch('/api/ppa/parse-timing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportText,
          stage: timingStage,
          constraintsProvided,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.timing) {
        setParsedPreview(data.timing as PpaTimingMetrics);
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
          designName: activeRun?.lineage.designName ?? 'Imported Timing Design',
          stage:
            timingStage === 'pre_placement'
              ? 'synthesis'
              : timingStage === 'post_placement'
                ? 'placement'
                : timingStage,
          timingReportText: reportText,
          constraintsProvided,
          constraintRef: constraintsProvided ? 'imported_constraints.sdc' : null,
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

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100">
      <PpaSubnavHeader
        currentPath="/analysis/timing-analysis"
        onNavigate={onNavigate}
        title="Timing & Performance Analysis"
        subtitle="Constrained OpenSTA setup/hold slack, WNS/TNS, clock skew, and stage-aware critical path visualization."
        runs={runs}
        activeRun={activeRun}
        onSelectRun={(id) => {
          setParsedPreview(null);
          onSelectRun(id);
        }}
      />

      <div className="max-w-7xl mx-auto p-5 space-y-5">
        {timing && (
          <>
            {/* Stage & Constraint Status Strip */}
            <div className="border border-[#1E2430] bg-[#11151E] rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <div className="flex flex-wrap items-center gap-3 text-slate-300">
                <span>
                  Timing Stage: <strong className="text-cyan-300">{timing.timingStage}</strong>
                </span>
                <span>·</span>
                <span>
                  SDC Constraints:{' '}
                  <strong
                    className={timing.constraintsProvided ? 'text-emerald-400' : 'text-amber-300'}
                  >
                    {timing.constraintsProvided
                      ? timing.sdcReference ?? 'Provided'
                      : 'MISSING (Unconstrained)'}
                  </strong>
                </span>
              </div>
              <PpaProvenanceText provenance={timing.provenance} />
            </div>

            {timing.missingReason && (
              <div className="border border-amber-500/35 bg-amber-950/20 rounded-lg p-3 text-xs text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{timing.missingReason}</span>
              </div>
            )}

            {/* Primary Timing KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {[
                {
                  label: 'Clock Period / Freq',
                  value:
                    timing.clockPeriodNs !== null
                      ? `${timing.clockPeriodNs} ns`
                      : 'Unavailable',
                  sub:
                    timing.clockFrequencyMhz !== null
                      ? `${timing.clockFrequencyMhz} MHz`
                      : 'Needs SDC clock',
                },
                {
                  label: 'Setup Slack',
                  value:
                    timing.setupSlackNs !== null
                      ? `${timing.setupSlackNs >= 0 ? '+' : ''}${timing.setupSlackNs} ns`
                      : 'Unavailable',
                  sub:
                    timing.setupSlackNs === null
                      ? '—'
                      : timing.setupSlackNs >= 0
                        ? 'MET'
                        : 'VIOLATED',
                  tone:
                    timing.setupSlackNs === null
                      ? 'text-slate-300'
                      : timing.setupSlackNs >= 0
                        ? 'text-emerald-400'
                        : 'text-rose-400',
                },
                {
                  label: 'Hold Slack',
                  value:
                    timing.holdSlackNs !== null
                      ? `${timing.holdSlackNs >= 0 ? '+' : ''}${timing.holdSlackNs} ns`
                      : 'N/A',
                  sub: 'Min-delay check',
                },
                {
                  label: 'WNS / TNS',
                  value:
                    timing.wnsNs !== null ? `${timing.wnsNs} ns` : 'Unavailable',
                  sub: `TNS: ${timing.tnsNs ?? 'N/A'} ns`,
                },
                {
                  label: 'Critical Path Delay',
                  value:
                    timing.criticalPathDelayNs !== null
                      ? `${timing.criticalPathDelayNs} ns`
                      : 'Unavailable',
                  sub: `Arr ${timing.dataArrivalTimeNs ?? '-'} / Req ${timing.requiredArrivalTimeNs ?? '-'}`,
                },
                {
                  label: 'Clock Insertion / Skew',
                  value:
                    timing.clockInsertionDelayNs !== null
                      ? `${timing.clockInsertionDelayNs} ns`
                      : 'Ideal / N/A',
                  sub: `Skew: ${timing.clockSkewNs ?? 'N/A'} ns · Trans/Cap: ${timing.maxTransitionViolations ?? '-'}/${timing.maxCapacitanceViolations ?? '-'}`,
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="border border-[#1E2430] bg-[#11151E] rounded-lg p-3"
                >
                  <div className="text-[11px] text-slate-400">{kpi.label}</div>
                  <div
                    className={`mt-1 font-mono tabular-nums text-lg font-semibold ${
                      kpi.tone ?? 'text-slate-100'
                    }`}
                  >
                    {kpi.value}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 mt-0.5">{kpi.sub}</div>
                </div>
              ))}
            </div>

            {/* Timing Path Visualization */}
            <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                  <Clock className="w-4 h-4 text-cyan-400" />
                  <span>Critical Timing Path Breakdown</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  {timing.paths.length} parsed timing path(s)
                </span>
              </div>

              {timing.paths.length === 0 ? (
                <div className="text-xs text-slate-400 py-3">
                  No detailed path segment table is attached to this run. Paste an OpenSTA{' '}
                  <span className="font-mono">report_checks</span> report below to inspect cell vs
                  net delay per stage.
                </div>
              ) : (
                timing.paths.map((p) => {
                  const maxCum = Math.max(
                    p.dataArrivalTimeNs ?? 0,
                    ...p.segments.map((s) => s.cumulativeArrivalNs),
                    0.01,
                  );
                  return (
                    <div
                      key={p.pathId}
                      className="border border-[#1E2430] bg-[#0D1119] rounded-lg p-3.5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                        <div className="text-slate-200">
                          {p.startpoint} → {p.endpoint}
                        </div>
                        <div className="text-slate-400">
                          {p.classification} · {p.pathType} · Logic Depth: {p.logicDepth ?? 'N/A'} ·
                          Cell: {p.cellDelayNs ?? 'N/A'} ns · Net: {p.netDelayNs ?? 'N/A'} ns
                        </div>
                      </div>

                      {p.segments.length > 0 && (
                        <div className="space-y-1.5">
                          {p.segments.map((seg, i) => {
                            const startPct =
                              ((seg.cumulativeArrivalNs - seg.incrementalDelayNs) / maxCum) * 100;
                            const widthPct = Math.max(2, (seg.incrementalDelayNs / maxCum) * 100);
                            const barColor =
                              seg.segmentKind === 'clock'
                                ? 'bg-indigo-400'
                                : seg.segmentKind === 'net'
                                  ? 'bg-amber-400'
                                  : 'bg-cyan-400';
                            return (
                              <div
                                key={`${p.pathId}-${i}`}
                                className="grid grid-cols-12 items-center gap-2 text-[11px] font-mono tabular-nums"
                              >
                                <div className="col-span-4 truncate text-slate-300" title={seg.cellType}>
                                  {seg.instanceOrNet}{' '}
                                  <span className="text-slate-500">({seg.cellType})</span>
                                </div>
                                <div className="col-span-6 h-3 bg-[#151B27] rounded relative overflow-hidden">
                                  <div
                                    style={{
                                      left: `${Math.max(0, startPct)}%`,
                                      width: `${Math.min(100 - Math.max(0, startPct), widthPct)}%`,
                                    }}
                                    className={`absolute top-0 bottom-0 rounded ${barColor}`}
                                  />
                                </div>
                                <div className="col-span-2 text-right text-slate-300">
                                  +{seg.incrementalDelayNs.toFixed(2)} /{' '}
                                  <span className="text-cyan-300">
                                    {seg.cumulativeArrivalNs.toFixed(2)} ns
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {/* OpenSTA Report Importer */}
        <div className="border border-[#1E2430] bg-[#11151E] rounded-lg p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-100">
              Parse OpenSTA Timing Report (`report_checks` / `report_wns`)
            </h2>
            <div className="flex items-center gap-4 text-xs">
              <label className="flex items-center gap-1.5 text-slate-300">
                <input
                  type="checkbox"
                  checked={constraintsProvided}
                  onChange={(e) => setConstraintsProvided(e.target.checked)}
                />
                <span>SDC Constraints Provided</span>
              </label>
              <select
                value={timingStage}
                onChange={(e) =>
                  setTimingStage(
                    e.target.value as 'pre_placement' | 'post_placement' | 'post_cts' | 'post_route',
                  )
                }
                className="bg-[#0B0E14] border border-[#263042] rounded px-2 py-1 text-xs text-slate-200"
              >
                <option value="pre_placement">Pre-Placement (Synthesis)</option>
                <option value="post_placement">Post-Placement</option>
                <option value="post_cts">Post-CTS</option>
                <option value="post_route">Post-Route (SPEF)</option>
              </select>
            </div>
          </div>
          <textarea
            rows={10}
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
              <span>Preview Parsed Timing</span>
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
