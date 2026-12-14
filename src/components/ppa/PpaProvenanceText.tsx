import React from 'react';
import type { PpaMetricProvenance } from '../../types/ppa.ts';

const PROVENANCE_CONFIG: Record<
  PpaMetricProvenance,
  { label: string; colorClass: string; description: string }
> = {
  measured: {
    label: 'Measured',
    colorClass: 'text-emerald-400',
    description: 'Measured directly from a completed post-implementation EDA flow.',
  },
  tool_reported: {
    label: 'Tool-Reported',
    colorClass: 'text-cyan-400',
    description: 'Parsed verbatim from genuine Yosys, OpenROAD, or OpenSTA tool report output.',
  },
  calculated: {
    label: 'Calculated',
    colorClass: 'text-sky-300',
    description: 'Derived mathematically from tool-reported values (e.g., utilization = cell / core area).',
  },
  estimated: {
    label: 'Estimated / Educational',
    colorClass: 'text-amber-300',
    description: 'Educational reference or pre-route estimate — not a post-route silicon signoff measurement.',
  },
  unavailable: {
    label: 'Unavailable',
    colorClass: 'text-slate-500',
    description: 'Metric unavailable because the required EDA report, Liberty model, or SDC constraint is missing.',
  },
};

interface PpaProvenanceTextProps {
  provenance: PpaMetricProvenance;
  sourceRunId?: string | null;
}

export const PpaProvenanceText: React.FC<PpaProvenanceTextProps> = ({
  provenance,
  sourceRunId,
}) => {
  const cfg = PROVENANCE_CONFIG[provenance];
  return (
    <span
      className={`text-[11px] font-mono ${cfg.colorClass}`}
      title={cfg.description}
    >
      {cfg.label}
      {sourceRunId ? <span className="text-slate-500"> · {sourceRunId}</span> : null}
    </span>
  );
};
