import { VLSI_JOURNEY_PHASES } from './phases.ts';
import { VLSI_STAGES_01_TO_10 } from './stages01to10.ts';
import { VLSI_STAGES_11_TO_20 } from './stages11to20.ts';
import { VLSI_STAGES_21_TO_30 } from './stages21to30.ts';
import type { VlsiPhaseMeta, VlsiPhaseNumber, VlsiStageItem } from './types.ts';

export * from './types.ts';
export { VLSI_JOURNEY_PHASES };

export const VLSI_JOURNEY_STAGES: VlsiStageItem[] = [
  ...VLSI_STAGES_01_TO_10,
  ...VLSI_STAGES_11_TO_20,
  ...VLSI_STAGES_21_TO_30,
];

export function getVlsiPhaseByNumber(phaseNumber: VlsiPhaseNumber): VlsiPhaseMeta {
  return VLSI_JOURNEY_PHASES.find((p) => p.number === phaseNumber) ?? VLSI_JOURNEY_PHASES[0];
}

export function getVlsiStagesByPhase(phaseNumber: VlsiPhaseNumber): VlsiStageItem[] {
  return VLSI_JOURNEY_STAGES.filter((s) => s.phaseNumber === phaseNumber);
}
