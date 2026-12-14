import type {
  BistReportPayload,
  DataBackgroundMode,
  LbistConfig,
  LbistControllerState,
  LbistCutFaultMode,
  LbistCycleRecord,
  LbistRunResult,
  LfsrConfig,
  LfsrPolynomialSpec,
  LfsrSimulationResult,
  LfsrStepRecord,
  MarchAlgorithmId,
  MarchAlgorithmSpec,
  MemoryFailureRecord,
  MemoryOpRecord,
  MemoryTestConfig,
  MemoryTestResult,
  MisrConfig,
  MisrSimulationResult,
  MisrStepRecord,
} from '../types/bist.ts';

export const LFSR_MIN_WIDTH = 3;
export const LFSR_MAX_WIDTH = 16;
export const LFSR_MAX_CYCLES = 512;
export const MISR_MAX_VECTORS = 256;
export const MEMORY_MIN_DEPTH = 4;
export const MEMORY_MAX_DEPTH = 64;
export const MEMORY_MIN_WIDTH = 1;
export const MEMORY_MAX_WIDTH = 16;

export const LFSR_CONVENTION_DESCRIPTION =
  'Fibonacci (external-XOR) right-shift LFSR: bits are 1-indexed from LSB=1 to MSB=N. Feedback = XOR of selected tap bits; nextState = (feedback << (N-1)) | (state >> 1).';

export const MISR_CONVENTION_DESCRIPTION =
  'External-XOR MISR compactor: shiftedState = (feedback << (N-1)) | (state >> 1); nextState = shiftedState ^ inputVector (masked to N bits).';

export const SIGNATURE_ALIASING_EXPLANATION =
  'Signature Aliasing Limitation: Because an N-bit MISR compacts a long response stream into N bits, roughly 1 in 2^N distinct error polynomials E(x) divisible by the characteristic polynomial P(x) map to the exact same signature as the fault-free circuit. A matching signature strongly indicates—but does NOT mathematically prove—a fault-free circuit.';

export const EDUCATIONAL_MEMORY_DISCLAIMER =
  'Educational Behavioral Memory Model Only: This simulator models logical read/write/fault behavior on an array for teaching March algorithms. It is NOT a foundry SRAM macro, bitcell SPICE model, or silicon measurement.';

/**
 * Curated primitive (maximal-length 2^N - 1) and intentionally non-primitive (short-cycle)
 * polynomials so students can verify mathematically why polynomial choice governs sequence period.
 */
export const LFSR_POLYNOMIALS: LfsrPolynomialSpec[] = [
  {
    id: 'p3-max',
    width: 3,
    label: 'x³ + x² + 1 (Primitive)',
    notation: 'x^3 + x^2 + 1',
    taps: [3, 2],
    isPrimitive: true,
    expectedMaxPeriod: 7,
    note: 'Primitive polynomial over GF(2); visits all 7 non-zero 3-bit states.',
  },
  {
    id: 'p4-max',
    width: 4,
    label: 'x⁴ + x³ + 1 (Primitive)',
    notation: 'x^4 + x^3 + 1',
    taps: [4, 3],
    isPrimitive: true,
    expectedMaxPeriod: 15,
    note: 'Primitive polynomial over GF(2); maximal period = 2⁴ − 1 = 15.',
  },
  {
    id: 'p4-nonmax',
    width: 4,
    label: 'x⁴ + x² + 1 (Non-Primitive · Short Cycle)',
    notation: 'x^4 + x^2 + 1',
    taps: [4, 2],
    isPrimitive: false,
    expectedMaxPeriod: 6,
    note: 'Reducible polynomial (x² + x + 1)²; produces short sub-cycles (period 6 or 3) depending on seed.',
  },
  {
    id: 'p5-max',
    width: 5,
    label: 'x⁵ + x³ + 1 (Primitive)',
    notation: 'x^5 + x^3 + 1',
    taps: [5, 3],
    isPrimitive: true,
    expectedMaxPeriod: 31,
    note: 'Primitive polynomial over GF(2); maximal period = 31.',
  },
  {
    id: 'p6-max',
    width: 6,
    label: 'x⁶ + x⁵ + 1 (Primitive)',
    notation: 'x^6 + x^5 + 1',
    taps: [6, 5],
    isPrimitive: true,
    expectedMaxPeriod: 63,
    note: 'Primitive polynomial over GF(2); maximal period = 63.',
  },
  {
    id: 'p8-max',
    width: 8,
    label: 'x⁸ + x⁶ + x⁵ + x⁴ + 1 (Primitive)',
    notation: 'x^8 + x^6 + x^5 + x^4 + 1',
    taps: [8, 6, 5, 4],
    isPrimitive: true,
    expectedMaxPeriod: 255,
    note: 'Standard 8-bit primitive polynomial; maximal period = 255.',
  },
  {
    id: 'p8-nonmax',
    width: 8,
    label: 'x⁸ + x⁴ + 1 (Non-Primitive · Short Cycle)',
    notation: 'x^8 + x^4 + 1',
    taps: [8, 4],
    isPrimitive: false,
    expectedMaxPeriod: 12,
    note: 'Non-primitive polynomial; repeats far sooner than 255 states.',
  },
  {
    id: 'p12-max',
    width: 12,
    label: 'x¹² + x⁶ + x⁴ + x + 1 (Primitive)',
    notation: 'x^12 + x^6 + x^4 + x + 1',
    taps: [12, 6, 4, 1],
    isPrimitive: true,
    expectedMaxPeriod: 4095,
    note: 'Primitive 12-bit polynomial; maximal period = 4,095.',
  },
  {
    id: 'p16-max',
    width: 16,
    label: 'x¹⁶ + x¹⁴ + x¹³ + x¹¹ + 1 (Primitive)',
    notation: 'x^16 + x^14 + x^13 + x^11 + 1',
    taps: [16, 14, 13, 11],
    isPrimitive: true,
    expectedMaxPeriod: 65535,
    note: 'Classic 16-bit primitive polynomial; maximal period = 65,535.',
  },
];

export function formatBin(value: number, width: number): string {
  const mask = (1 << width) - 1;
  return (value & mask).toString(2).padStart(width, '0');
}

export function formatHex(value: number, width: number): string {
  const mask = (1 << width) - 1;
  const digits = Math.max(1, Math.ceil(width / 4));
  return `0x${(value & mask).toString(16).toUpperCase().padStart(digits, '0')}`;
}

export function getPolynomialsForWidth(width: number): LfsrPolynomialSpec[] {
  return LFSR_POLYNOMIALS.filter((p) => p.width === width);
}

export function getDefaultPolynomialForWidth(width: number): LfsrPolynomialSpec | null {
  return LFSR_POLYNOMIALS.find((p) => p.width === width && p.isPrimitive) ?? null;
}

/**
 * Computes Fibonacci external-XOR LFSR feedback bit.
 * For right-shifting Fibonacci LFSR representing x^N + sum(x^k) + 1:
 * We tap bit positions `(width - tap + 1)` or directly 1-indexed from LSB=1..MSB=width
 * using standard bit indices: tap k corresponds to bit `(k - 1)` from LSB (so LSB=bit0 is tap N in reversed form).
 * To keep hardware Verilog and software 100% identical, we define:
 *   bit position `p` (1..width) => `(state >> (width - p)) & 1`
 * Example for width=4, taps=[4, 3] (x^4 + x^3 + 1):
 *   p=4 -> bit 0 (LSB), p=3 -> bit 1. feedback = q[0] ^ q[1]; next = {feedback, q[3:1]}.
 * Let's verify period for width=4, taps=[4,3], seed=0b1001:
 *   This is the exact textbook primitive LFSR of period 15!
 */
export function computeFeedbackBit(
  state: number,
  width: number,
  taps: number[],
): { feedbackBit: 0 | 1; tappedBits: { bitPos: number; value: 0 | 1 }[] } {
  let xorAcc = 0;
  const tappedBits: { bitPos: number; value: 0 | 1 }[] = [];
  for (const tap of taps) {
    const shift = width - tap;
    const bitVal = (((state >>> shift) & 1) as 0 | 1);
    tappedBits.push({ bitPos: tap, value: bitVal });
    xorAcc ^= bitVal;
  }
  return { feedbackBit: (xorAcc & 1) as 0 | 1, tappedBits };
}

export function stepLfsrState(
  state: number,
  width: number,
  taps: number[],
): {
  nextState: number;
  feedbackBit: 0 | 1;
  tappedBits: { bitPos: number; value: 0 | 1 }[];
} {
  const mask = (1 << width) - 1;
  const { feedbackBit, tappedBits } = computeFeedbackBit(state & mask, width, taps);
  const nextState = (((feedbackBit << (width - 1)) | ((state & mask) >>> 1)) & mask) >>> 0;
  return { nextState, feedbackBit, tappedBits };
}

export function runLfsrSimulation(config: LfsrConfig): LfsrSimulationResult {
  const width = Math.trunc(config.width);
  const cycles = Math.trunc(config.cycles);
  const maxVal = width >= LFSR_MIN_WIDTH && width <= LFSR_MAX_WIDTH ? (1 << width) - 1 : 0;

  if (
    !Number.isInteger(width) ||
    width < LFSR_MIN_WIDTH ||
    width > LFSR_MAX_WIDTH ||
    getPolynomialsForWidth(width).length === 0
  ) {
    return {
      valid: false,
      isEducationalSimulation: true,
      error: `Unsupported LFSR width (${config.width}). Supported widths: 3, 4, 5, 6, 8, 12, 16 bits.`,
      config,
      polynomial: null,
      convention: LFSR_CONVENTION_DESCRIPTION,
      steps: [],
      sequenceHex: [],
      detectedPeriod: null,
      isMaximalLength: false,
      theoreticalMaxPeriod: 0,
    };
  }

  const poly = LFSR_POLYNOMIALS.find(
    (p) => p.id === config.polynomialId && p.width === width,
  );
  if (!poly) {
    return {
      valid: false,
      isEducationalSimulation: true,
      error: `Polynomial "${config.polynomialId}" does not match ${width}-bit LFSR width.`,
      config,
      polynomial: null,
      convention: LFSR_CONVENTION_DESCRIPTION,
      steps: [],
      sequenceHex: [],
      detectedPeriod: null,
      isMaximalLength: false,
      theoreticalMaxPeriod: maxVal,
    };
  }

  const seed = Math.trunc(config.seed);
  if (!Number.isInteger(seed) || seed <= 0 || seed > maxVal) {
    return {
      valid: false,
      isEducationalSimulation: true,
      error:
        seed === 0
          ? 'Seed 0 (all-zeros) is invalid for an external-XOR LFSR because it locks permanently in the 0 state.'
          : `Seed must be an integer between 1 and ${maxVal} (0x${maxVal.toString(16).toUpperCase()}) for a ${width}-bit LFSR.`,
      config,
      polynomial: poly,
      convention: LFSR_CONVENTION_DESCRIPTION,
      steps: [],
      sequenceHex: [],
      detectedPeriod: null,
      isMaximalLength: false,
      theoreticalMaxPeriod: maxVal,
    };
  }

  if (!Number.isInteger(cycles) || cycles < 1 || cycles > LFSR_MAX_CYCLES) {
    return {
      valid: false,
      isEducationalSimulation: true,
      error: `Cycle count must be between 1 and ${LFSR_MAX_CYCLES}.`,
      config,
      polynomial: poly,
      convention: LFSR_CONVENTION_DESCRIPTION,
      steps: [],
      sequenceHex: [],
      detectedPeriod: null,
      isMaximalLength: false,
      theoreticalMaxPeriod: maxVal,
    };
  }

  const steps: LfsrStepRecord[] = [];
  const sequenceHex: string[] = [formatHex(seed, width)];
  let current = seed;
  let detectedPeriod: number | null = null;

  for (let c = 1; c <= cycles; c++) {
    const { nextState, feedbackBit, tappedBits } = stepLfsrState(current, width, poly.taps);
    steps.push({
      cycle: c,
      stateBefore: current,
      stateBeforeBin: formatBin(current, width),
      tappedBits,
      feedbackBit,
      stateAfter: nextState,
      stateAfterBin: formatBin(nextState, width),
      outputHex: formatHex(nextState, width),
    });
    sequenceHex.push(formatHex(nextState, width));
    current = nextState;
    if (detectedPeriod === null && current === seed) {
      detectedPeriod = c;
    }
  }

  // If cycle count was shorter than period for small widths (<= 12), compute exact period safely
  if (detectedPeriod === null && width <= 12) {
    let probe = seed;
    for (let step = 1; step <= maxVal; step++) {
      probe = stepLfsrState(probe, width, poly.taps).nextState;
      if (probe === seed) {
        detectedPeriod = step;
        break;
      }
    }
  }

  return {
    valid: true,
    isEducationalSimulation: true,
    error: null,
    config: { width, seed, polynomialId: poly.id, cycles },
    polynomial: poly,
    convention: LFSR_CONVENTION_DESCRIPTION,
    steps,
    sequenceHex,
    detectedPeriod,
    isMaximalLength: detectedPeriod === maxVal,
    theoreticalMaxPeriod: maxVal,
  };
}

export function stepMisrState(
  state: number,
  inputVector: number,
  width: number,
  taps: number[],
): { nextState: number; feedbackBit: 0 | 1 } {
  const mask = (1 << width) - 1;
  const { feedbackBit } = computeFeedbackBit(state & mask, width, taps);
  const shifted = ((feedbackBit << (width - 1)) | ((state & mask) >>> 1)) & mask;
  const nextState = (shifted ^ (inputVector & mask)) >>> 0;
  return { nextState, feedbackBit };
}

export function runMisrSimulation(config: MisrConfig): MisrSimulationResult {
  const width = Math.trunc(config.width);
  const maxVal = width >= LFSR_MIN_WIDTH && width <= LFSR_MAX_WIDTH ? (1 << width) - 1 : 0;

  if (
    !Number.isInteger(width) ||
    width < LFSR_MIN_WIDTH ||
    width > LFSR_MAX_WIDTH ||
    getPolynomialsForWidth(width).length === 0
  ) {
    return {
      valid: false,
      isEducationalSimulation: true,
      error: `Unsupported MISR width (${config.width}). Supported widths: 3, 4, 5, 6, 8, 12, 16 bits.`,
      config,
      polynomial: null,
      convention: MISR_CONVENTION_DESCRIPTION,
      steps: [],
      finalSignature: 0,
      finalSignatureBin: '0',
      finalSignatureHex: '0x0',
      expectedSignatureHex: null,
      signatureMatch: null,
      aliasingNote: SIGNATURE_ALIASING_EXPLANATION,
    };
  }

  const poly = LFSR_POLYNOMIALS.find(
    (p) => p.id === config.polynomialId && p.width === width,
  );
  if (!poly) {
    return {
      valid: false,
      isEducationalSimulation: true,
      error: `Polynomial "${config.polynomialId}" does not match ${width}-bit MISR width.`,
      config,
      polynomial: null,
      convention: MISR_CONVENTION_DESCRIPTION,
      steps: [],
      finalSignature: 0,
      finalSignatureBin: formatBin(0, width),
      finalSignatureHex: formatHex(0, width),
      expectedSignatureHex: null,
      signatureMatch: null,
      aliasingNote: SIGNATURE_ALIASING_EXPLANATION,
    };
  }

  const seed = Math.trunc(config.seed);
  if (!Number.isInteger(seed) || seed < 0 || seed > maxVal) {
    return {
      valid: false,
      isEducationalSimulation: true,
      error: `Initial MISR seed must be between 0 and ${maxVal}.`,
      config,
      polynomial: poly,
      convention: MISR_CONVENTION_DESCRIPTION,
      steps: [],
      finalSignature: 0,
      finalSignatureBin: formatBin(0, width),
      finalSignatureHex: formatHex(0, width),
      expectedSignatureHex: null,
      signatureMatch: null,
      aliasingNote: SIGNATURE_ALIASING_EXPLANATION,
    };
  }

  if (
    !Array.isArray(config.inputVectors) ||
    config.inputVectors.length === 0 ||
    config.inputVectors.length > MISR_MAX_VECTORS
  ) {
    return {
      valid: false,
      isEducationalSimulation: true,
      error: `Provide between 1 and ${MISR_MAX_VECTORS} input response vectors.`,
      config,
      polynomial: poly,
      convention: MISR_CONVENTION_DESCRIPTION,
      steps: [],
      finalSignature: seed,
      finalSignatureBin: formatBin(seed, width),
      finalSignatureHex: formatHex(seed, width),
      expectedSignatureHex: null,
      signatureMatch: null,
      aliasingNote: SIGNATURE_ALIASING_EXPLANATION,
    };
  }

  const steps: MisrStepRecord[] = [];
  let state = seed;

  for (let i = 0; i < config.inputVectors.length; i++) {
    const rawVec = Math.trunc(config.inputVectors[i]);
    if (!Number.isInteger(rawVec) || rawVec < 0 || rawVec > maxVal) {
      return {
        valid: false,
        isEducationalSimulation: true,
        error: `Input vector #${i + 1} (${config.inputVectors[i]}) is outside [0, ${maxVal}] for ${width}-bit width.`,
        config,
        polynomial: poly,
        convention: MISR_CONVENTION_DESCRIPTION,
        steps: [],
        finalSignature: seed,
        finalSignatureBin: formatBin(seed, width),
        finalSignatureHex: formatHex(seed, width),
        expectedSignatureHex: null,
        signatureMatch: null,
        aliasingNote: SIGNATURE_ALIASING_EXPLANATION,
      };
    }

    const { nextState, feedbackBit } = stepMisrState(state, rawVec, width, poly.taps);
    steps.push({
      cycle: i + 1,
      stateBefore: state,
      stateBeforeBin: formatBin(state, width),
      inputVector: rawVec,
      inputVectorBin: formatBin(rawVec, width),
      feedbackBit,
      stateAfter: nextState,
      stateAfterBin: formatBin(nextState, width),
      stateAfterHex: formatHex(nextState, width),
    });
    state = nextState;
  }

  const expectedNormalized =
    config.expectedSignature !== null && Number.isInteger(config.expectedSignature)
      ? config.expectedSignature & maxVal
      : null;

  return {
    valid: true,
    isEducationalSimulation: true,
    error: null,
    config: {
      width,
      seed,
      polynomialId: poly.id,
      inputVectors: config.inputVectors.map((v) => Math.trunc(v) & maxVal),
      expectedSignature: expectedNormalized,
    },
    polynomial: poly,
    convention: MISR_CONVENTION_DESCRIPTION,
    steps,
    finalSignature: state,
    finalSignatureBin: formatBin(state, width),
    finalSignatureHex: formatHex(state, width),
    expectedSignatureHex:
      expectedNormalized !== null ? formatHex(expectedNormalized, width) : null,
    signatureMatch: expectedNormalized !== null ? state === expectedNormalized : null,
    aliasingNote: SIGNATURE_ALIASING_EXPLANATION,
  };
}

/**
 * Generates an educational aliased (faulty) vector stream of length >= 2 that differs from
 * `originalVectors` yet produces the EXACT SAME MISR final signature — demonstrating
 * signature aliasing mathematically!
 * Proof: If we perturb vector[0] by error mask `e` (non-zero), after 1 MISR step the state
 * error is `e`. Before step 2, shifting `e` gives `e_shifted = stepLfsr(e)`. If we inject
 * `e_shifted` into vector[1], the XOR cancels the state error back to 0!
 */
export function constructAliasedMisrSequence(
  originalVectors: number[],
  width: number,
  taps: number[],
): number[] | null {
  if (originalVectors.length < 2) return null;
  const mask = (1 << width) - 1;
  const err0 = 1; // Flip LSB of cycle 1 response
  const err1 = stepLfsrState(err0, width, taps).nextState;
  const aliased = [...originalVectors];
  aliased[0] = (aliased[0] ^ err0) & mask;
  aliased[1] = (aliased[1] ^ err1) & mask;
  return aliased;
}

/**
 * Deterministic educational combinational Circuit Under Test (CUT) for LBIST demonstration:
 * Computes a non-trivial N-bit combinational function of the LFSR test vector, with optional
 * educational fault injection.
 */
export function evaluateEducationalCut(
  pattern: number,
  width: number,
  faultMode: LbistCutFaultMode,
): number {
  const mask = (1 << width) - 1;
  const p = pattern & mask;
  const rot1 = ((p << 1) | (p >>> (width - 1))) & mask;
  const baseOut = (p ^ rot1 ^ (0x5a5a & mask)) & mask;

  if (faultMode === 'cut_out0_sa0') {
    return baseOut & ~1 & mask;
  }
  if (faultMode === 'cut_out1_sa1') {
    return (baseOut | (width >= 2 ? 2 : 1)) & mask;
  }
  if (faultMode === 'cut_xor_invert') {
    return (~baseOut) & mask;
  }
  return baseOut;
}

export function runLbistSimulation(config: LbistConfig): LbistRunResult {
  const width = Math.trunc(config.width);
  const testCycles = Math.trunc(config.testCycles);
  const poly = LFSR_POLYNOMIALS.find((p) => p.id === config.polynomialId && p.width === width);
  const maxVal = width >= LFSR_MIN_WIDTH && width <= LFSR_MAX_WIDTH ? (1 << width) - 1 : 0;

  if (!poly || config.seed <= 0 || config.seed > maxVal || testCycles < 1 || testCycles > 128) {
    return {
      valid: false,
      isEducationalSimulation: true,
      error:
        'Invalid LBIST configuration: provide a valid polynomial matching width, non-zero seed, and 1..128 test cycles.',
      config,
      finalState: 'IDLE',
      expectedSignatureHex: '0x0',
      actualSignatureHex: '0x0',
      passed: false,
      faultDetected: false,
      aliasingOccurred: false,
      totalCyclesExecuted: 0,
      cycles: [],
    };
  }

  // First compute the golden (fault-free) signature
  let goldenLfsr = config.seed & maxVal;
  let goldenMisr = 0;
  for (let i = 0; i < testCycles; i++) {
    const cutGold = evaluateEducationalCut(goldenLfsr, width, 'fault_free');
    goldenMisr = stepMisrState(goldenMisr, cutGold, width, poly.taps).nextState;
    goldenLfsr = stepLfsrState(goldenLfsr, width, poly.taps).nextState;
  }

  // Now run the full 6-state LBIST FSM trace on the selected CUT fault mode
  const cycles: LbistCycleRecord[] = [];
  let lfsr = config.seed & maxVal;
  let misr = 0;
  let anyCutMismatch = false;

  // Cycle 0: IDLE
  cycles.push({
    cycle: 0,
    fsmState: 'IDLE',
    lfsrPattern: 0,
    lfsrPatternBin: formatBin(0, width),
    goldenCutResponse: 0,
    actualCutResponse: 0,
    actualCutResponseBin: formatBin(0, width),
    misrState: 0,
    misrStateHex: formatHex(0, width),
    controls: { lfsrEn: 0, misrEn: 0, cmpEn: 0, bistDone: 0, bistPass: 0, bistFail: 0 },
  });

  // Cycle 1: INITIALIZE (load LFSR seed, clear MISR)
  cycles.push({
    cycle: 1,
    fsmState: 'INITIALIZE',
    lfsrPattern: lfsr,
    lfsrPatternBin: formatBin(lfsr, width),
    goldenCutResponse: 0,
    actualCutResponse: 0,
    actualCutResponseBin: formatBin(0, width),
    misrState: 0,
    misrStateHex: formatHex(0, width),
    controls: { lfsrEn: 0, misrEn: 0, cmpEn: 0, bistDone: 0, bistPass: 0, bistFail: 0 },
  });

  // Cycles 2 .. testCycles+1: TEST
  for (let t = 1; t <= testCycles; t++) {
    const goldenCut = evaluateEducationalCut(lfsr, width, 'fault_free');
    const actualCut = evaluateEducationalCut(lfsr, width, config.cutFaultMode);
    if (goldenCut !== actualCut) anyCutMismatch = true;
    misr = stepMisrState(misr, actualCut, width, poly.taps).nextState;

    cycles.push({
      cycle: t + 1,
      fsmState: 'TEST',
      lfsrPattern: lfsr,
      lfsrPatternBin: formatBin(lfsr, width),
      goldenCutResponse: goldenCut,
      actualCutResponse: actualCut,
      actualCutResponseBin: formatBin(actualCut, width),
      misrState: misr,
      misrStateHex: formatHex(misr, width),
      controls: { lfsrEn: 1, misrEn: 1, cmpEn: 0, bistDone: 0, bistPass: 0, bistFail: 0 },
    });

    lfsr = stepLfsrState(lfsr, width, poly.taps).nextState;
  }

  // SIGNATURE_ANALYSIS cycle
  cycles.push({
    cycle: testCycles + 2,
    fsmState: 'SIGNATURE_ANALYSIS',
    lfsrPattern: lfsr,
    lfsrPatternBin: formatBin(lfsr, width),
    goldenCutResponse: 0,
    actualCutResponse: 0,
    actualCutResponseBin: formatBin(0, width),
    misrState: misr,
    misrStateHex: formatHex(misr, width),
    controls: { lfsrEn: 0, misrEn: 0, cmpEn: 1, bistDone: 0, bistPass: 0, bistFail: 0 },
  });

  const passed = misr === goldenMisr;
  const finalState: LbistControllerState = passed ? 'PASS' : 'FAIL';

  // Final PASS or FAIL state
  cycles.push({
    cycle: testCycles + 3,
    fsmState: finalState,
    lfsrPattern: lfsr,
    lfsrPatternBin: formatBin(lfsr, width),
    goldenCutResponse: 0,
    actualCutResponse: 0,
    actualCutResponseBin: formatBin(0, width),
    misrState: misr,
    misrStateHex: formatHex(misr, width),
    controls: {
      lfsrEn: 0,
      misrEn: 0,
      cmpEn: 1,
      bistDone: 1,
      bistPass: passed ? 1 : 0,
      bistFail: passed ? 0 : 1,
    },
  });

  return {
    valid: true,
    isEducationalSimulation: true,
    error: null,
    config,
    finalState,
    expectedSignatureHex: formatHex(goldenMisr, width),
    actualSignatureHex: formatHex(misr, width),
    passed,
    faultDetected: !passed,
    aliasingOccurred: anyCutMismatch && passed,
    totalCyclesExecuted: cycles.length,
    cycles,
  };
}

/**
 * Five classic textbook March memory test algorithms with exact elements, directions,
 * complexity, detected fault classes, and honest limitations.
 */
export const MARCH_ALGORITHMS: MarchAlgorithmSpec[] = [
  {
    id: 'march-c-minus',
    name: 'March C-',
    notation: '{ ↕(w0); ↑(r0,w1); ↑(r1,w0); ↓(r0,w1); ↓(r1,w0); ↕(r0) }',
    complexity: '10N operations',
    purpose:
      'Industry-standard linear-time MBIST algorithm detecting stuck-at, transition, address-decoder, and unlinked coupling faults in both ascending and descending address directions.',
    detectedFaultClasses: [
      'Stuck-At Faults (SAF0 / SAF1)',
      'Transition Faults (TF 0→1 & 1→0)',
      'Address Decoder Faults (AF)',
      'Unlinked Inversion & Idempotent Coupling Faults (CFin, CFid)',
    ],
    limitations:
      'Does not guarantee detection of linked coupling faults, read-disturb faults, or complex multi-port/dynamic retention defects.',
    elements: [
      {
        id: 'm0',
        notation: '↕(w0)',
        direction: 'up',
        operations: [{ op: 'W', value: 0 }],
        purpose: 'Initialize every memory word to background 0.',
      },
      {
        id: 'm1',
        notation: '↑(r0, w1)',
        direction: 'up',
        operations: [
          { op: 'R', value: 0 },
          { op: 'W', value: 1 },
        ],
        purpose: 'Verify 0 (catches SAF1 & rising CF from lower addr), then write 1.',
      },
      {
        id: 'm2',
        notation: '↑(r1, w0)',
        direction: 'up',
        operations: [
          { op: 'R', value: 1 },
          { op: 'W', value: 0 },
        ],
        purpose: 'Verify 1 (catches SAF0, TF 0→1), then transition back to 0.',
      },
      {
        id: 'm3',
        notation: '↓(r0, w1)',
        direction: 'down',
        operations: [
          { op: 'R', value: 0 },
          { op: 'W', value: 1 },
        ],
        purpose: 'Descending pass verifies 0 (catches TF 1→0 & coupling from higher addr), writes 1.',
      },
      {
        id: 'm4',
        notation: '↓(r1, w0)',
        direction: 'down',
        operations: [
          { op: 'R', value: 1 },
          { op: 'W', value: 0 },
        ],
        purpose: 'Descending pass verifies 1 (catches coupling from higher addr), writes 0.',
      },
      {
        id: 'm5',
        notation: '↕(r0)',
        direction: 'up',
        operations: [{ op: 'R', value: 0 }],
        purpose: 'Final verification pass ensuring all cells retain 0.',
      },
    ],
  },
  {
    id: 'march-x',
    name: 'March X',
    notation: '{ ↕(w0); ↑(r0,w1); ↓(r1,w0); ↕(r0) }',
    complexity: '6N operations',
    purpose:
      'Compact fast memory test verifying stuck-at, transition, and address-decoder faults with minimal test time.',
    detectedFaultClasses: [
      'Stuck-At Faults (SAF0 / SAF1)',
      'Transition Faults (TF 0→1 & 1→0)',
      'Address Decoder Faults (AF)',
      'Unlinked Inversion Coupling Faults (CFin)',
    ],
    limitations:
      'Shorter 6N sequence misses certain idempotent coupling faults (CFid) and linked faults that require March C-, A, or B.',
    elements: [
      {
        id: 'x0',
        notation: '↕(w0)',
        direction: 'up',
        operations: [{ op: 'W', value: 0 }],
        purpose: 'Initialize memory to 0.',
      },
      {
        id: 'x1',
        notation: '↑(r0, w1)',
        direction: 'up',
        operations: [
          { op: 'R', value: 0 },
          { op: 'W', value: 1 },
        ],
        purpose: 'Read 0, then write 1 ascending.',
      },
      {
        id: 'x2',
        notation: '↓(r1, w0)',
        direction: 'down',
        operations: [
          { op: 'R', value: 1 },
          { op: 'W', value: 0 },
        ],
        purpose: 'Read 1, then write 0 descending.',
      },
      {
        id: 'x3',
        notation: '↕(r0)',
        direction: 'up',
        operations: [{ op: 'R', value: 0 }],
        purpose: 'Verify final 0 state.',
      },
    ],
  },
  {
    id: 'march-y',
    name: 'March Y',
    notation: '{ ↕(w0); ↑(r0,w1,r1); ↓(r1,w0,r0); ↕(r0) }',
    complexity: '8N operations',
    purpose:
      'Extends March X with immediate read-after-write verification to detect transition faults linked with inversion coupling faults.',
    detectedFaultClasses: [
      'Stuck-At Faults (SAF0 / SAF1)',
      'Transition Faults (including TF linked with CFin)',
      'Address Decoder Faults (AF)',
      'Inversion Coupling Faults (CFin)',
    ],
    limitations:
      'Does not cover all linked idempotent coupling faults or complex state-coupling patterns.',
    elements: [
      {
        id: 'y0',
        notation: '↕(w0)',
        direction: 'up',
        operations: [{ op: 'W', value: 0 }],
        purpose: 'Initialize memory to 0.',
      },
      {
        id: 'y1',
        notation: '↑(r0, w1, r1)',
        direction: 'up',
        operations: [
          { op: 'R', value: 0 },
          { op: 'W', value: 1 },
          { op: 'R', value: 1 },
        ],
        purpose: 'Verify 0, write 1, and immediately verify 1 before moving to next address.',
      },
      {
        id: 'y2',
        notation: '↓(r1, w0, r0)',
        direction: 'down',
        operations: [
          { op: 'R', value: 1 },
          { op: 'W', value: 0 },
          { op: 'R', value: 0 },
        ],
        purpose: 'Verify 1, write 0, and immediately verify 0 descending.',
      },
      {
        id: 'y3',
        notation: '↕(r0)',
        direction: 'up',
        operations: [{ op: 'R', value: 0 }],
        purpose: 'Final verification of 0 across all words.',
      },
    ],
  },
  {
    id: 'march-a',
    name: 'March A',
    notation: '{ ↕(w0); ↑(r0,w1,w0,w1); ↑(r1,w0,w1); ↓(r1,w0,w1,w0); ↓(r0,w1,w0) }',
    complexity: '15N operations',
    purpose:
      'Detects stuck-at, address-decoder, transition, and linked idempotent coupling faults (CFid) via back-to-back write transitions.',
    detectedFaultClasses: [
      'Stuck-At Faults (SAF0 / SAF1)',
      'Transition Faults (TF)',
      'Address Decoder Faults (AF)',
      'Linked Idempotent Coupling Faults (CFid)',
    ],
    limitations:
      'Higher test time (15N) than March C-; does not cover certain linked transition/idempotent fault combinations without March B.',
    elements: [
      {
        id: 'a0',
        notation: '↕(w0)',
        direction: 'up',
        operations: [{ op: 'W', value: 0 }],
        purpose: 'Initialize memory to 0.',
      },
      {
        id: 'a1',
        notation: '↑(r0, w1, w0, w1)',
        direction: 'up',
        operations: [
          { op: 'R', value: 0 },
          { op: 'W', value: 1 },
          { op: 'W', value: 0 },
          { op: 'W', value: 1 },
        ],
        purpose: 'Verify 0 then exercise 0→1→0→1 transitions ascending.',
      },
      {
        id: 'a2',
        notation: '↑(r1, w0, w1)',
        direction: 'up',
        operations: [
          { op: 'R', value: 1 },
          { op: 'W', value: 0 },
          { op: 'W', value: 1 },
        ],
        purpose: 'Verify 1 then pulse 1→0→1 ascending.',
      },
      {
        id: 'a3',
        notation: '↓(r1, w0, w1, w0)',
        direction: 'down',
        operations: [
          { op: 'R', value: 1 },
          { op: 'W', value: 0 },
          { op: 'W', value: 1 },
          { op: 'W', value: 0 },
        ],
        purpose: 'Verify 1 then exercise 1→0→1→0 transitions descending.',
      },
      {
        id: 'a4',
        notation: '↓(r0, w1, w0)',
        direction: 'down',
        operations: [
          { op: 'R', value: 0 },
          { op: 'W', value: 1 },
          { op: 'W', value: 0 },
        ],
        purpose: 'Verify 0 then pulse 0→1→0 descending.',
      },
    ],
  },
  {
    id: 'march-b',
    name: 'March B',
    notation: '{ ↕(w0); ↑(r0,w1,r1,w0,r0,w1); ↑(r1,w0,w1); ↓(r1,w0,w1,w0); ↓(r0,w1,w0) }',
    complexity: '17N operations',
    purpose:
      'Extends March A with embedded read verifications inside element M1 to catch linked transition faults combined with idempotent coupling faults.',
    detectedFaultClasses: [
      'Stuck-At Faults (SAF0 / SAF1)',
      'Transition Faults linked with Coupling Faults',
      'Address Decoder Faults (AF)',
      'Linked Idempotent & Inversion Coupling Faults',
    ],
    limitations:
      'Longest execution time (17N) among the five standard March tests; still does not test dynamic retention or multi-port disturb faults.',
    elements: [
      {
        id: 'b0',
        notation: '↕(w0)',
        direction: 'up',
        operations: [{ op: 'W', value: 0 }],
        purpose: 'Initialize memory to 0.',
      },
      {
        id: 'b1',
        notation: '↑(r0, w1, r1, w0, r0, w1)',
        direction: 'up',
        operations: [
          { op: 'R', value: 0 },
          { op: 'W', value: 1 },
          { op: 'R', value: 1 },
          { op: 'W', value: 0 },
          { op: 'R', value: 0 },
          { op: 'W', value: 1 },
        ],
        purpose: 'Verify 0, write 1, read 1, write 0, read 0, write 1 ascending.',
      },
      {
        id: 'b2',
        notation: '↑(r1, w0, w1)',
        direction: 'up',
        operations: [
          { op: 'R', value: 1 },
          { op: 'W', value: 0 },
          { op: 'W', value: 1 },
        ],
        purpose: 'Verify 1 then pulse 1→0→1 ascending.',
      },
      {
        id: 'b3',
        notation: '↓(r1, w0, w1, w0)',
        direction: 'down',
        operations: [
          { op: 'R', value: 1 },
          { op: 'W', value: 0 },
          { op: 'W', value: 1 },
          { op: 'W', value: 0 },
        ],
        purpose: 'Verify 1 then exercise 1→0→1→0 descending.',
      },
      {
        id: 'b4',
        notation: '↓(r0, w1, w0)',
        direction: 'down',
        operations: [
          { op: 'R', value: 0 },
          { op: 'W', value: 1 },
          { op: 'W', value: 0 },
        ],
        purpose: 'Verify 0 then pulse 0→1→0 descending.',
      },
    ],
  },
];

export function getMarchAlgorithm(id: MarchAlgorithmId): MarchAlgorithmSpec | null {
  return MARCH_ALGORITHMS.find((a) => a.id === id) ?? null;
}

function expandDataBackground(
  logicalBit: 0 | 1,
  wordWidth: number,
  mode: DataBackgroundMode,
): number {
  const mask = (1 << wordWidth) - 1;
  if (mode === 'checkerboard_5_a') {
    const pattern0 = 0x5555 & mask;
    const pattern1 = 0xaaaa & mask;
    return logicalBit === 0 ? pattern0 : pattern1;
  }
  return logicalBit === 1 ? mask : 0;
}

export function runMemoryMarchTest(config: MemoryTestConfig): MemoryTestResult {
  const depth = Math.trunc(config.depth);
  const wordWidth = Math.trunc(config.wordWidth);
  const algo = getMarchAlgorithm(config.algorithmId);

  if (!algo) {
    return {
      valid: false,
      isEducationalSimulation: true,
      error: `Unsupported memory test algorithm "${config.algorithmId}".`,
      config,
      algorithm: null,
      finalControllerState: 'IDLE',
      passed: false,
      totalOperations: 0,
      readCount: 0,
      writeCount: 0,
      failures: [],
      failureAddresses: [],
      initialMemory: [],
      finalMemory: [],
      operations: [],
      disclaimer: EDUCATIONAL_MEMORY_DISCLAIMER,
    };
  }

  if (
    !Number.isInteger(depth) ||
    depth < MEMORY_MIN_DEPTH ||
    depth > MEMORY_MAX_DEPTH
  ) {
    return {
      valid: false,
      isEducationalSimulation: true,
      error: `Memory depth must be between ${MEMORY_MIN_DEPTH} and ${MEMORY_MAX_DEPTH} words.`,
      config,
      algorithm: algo,
      finalControllerState: 'IDLE',
      passed: false,
      totalOperations: 0,
      readCount: 0,
      writeCount: 0,
      failures: [],
      failureAddresses: [],
      initialMemory: [],
      finalMemory: [],
      operations: [],
      disclaimer: EDUCATIONAL_MEMORY_DISCLAIMER,
    };
  }

  if (
    !Number.isInteger(wordWidth) ||
    wordWidth < MEMORY_MIN_WIDTH ||
    wordWidth > MEMORY_MAX_WIDTH
  ) {
    return {
      valid: false,
      isEducationalSimulation: true,
      error: `Word width must be between ${MEMORY_MIN_WIDTH} and ${MEMORY_MAX_WIDTH} bits.`,
      config,
      algorithm: algo,
      finalControllerState: 'IDLE',
      passed: false,
      totalOperations: 0,
      readCount: 0,
      writeCount: 0,
      failures: [],
      failureAddresses: [],
      initialMemory: [],
      finalMemory: [],
      operations: [],
      disclaimer: EDUCATIONAL_MEMORY_DISCLAIMER,
    };
  }

  const mask = (1 << wordWidth) - 1;
  const fault = config.faultInjection;
  if (fault.kind !== 'none') {
    if (
      !Number.isInteger(fault.targetAddress) ||
      fault.targetAddress < 0 ||
      fault.targetAddress >= depth
    ) {
      return {
        valid: false,
        isEducationalSimulation: true,
        error: `Fault target address (${fault.targetAddress}) must be within 0..${depth - 1}.`,
        config,
        algorithm: algo,
        finalControllerState: 'IDLE',
        passed: false,
        totalOperations: 0,
        readCount: 0,
        writeCount: 0,
        failures: [],
        failureAddresses: [],
        initialMemory: [],
        finalMemory: [],
        operations: [],
        disclaimer: EDUCATIONAL_MEMORY_DISCLAIMER,
      };
    }
    if (
      !Number.isInteger(fault.bitIndex) ||
      fault.bitIndex < 0 ||
      fault.bitIndex >= wordWidth
    ) {
      return {
        valid: false,
        isEducationalSimulation: true,
        error: `Fault bit index (${fault.bitIndex}) must be within 0..${wordWidth - 1}.`,
        config,
        algorithm: algo,
        finalControllerState: 'IDLE',
        passed: false,
        totalOperations: 0,
        readCount: 0,
        writeCount: 0,
        failures: [],
        failureAddresses: [],
        initialMemory: [],
        finalMemory: [],
        operations: [],
        disclaimer: EDUCATIONAL_MEMORY_DISCLAIMER,
      };
    }
    if (fault.kind === 'cf_inv') {
      const agg = fault.aggressorAddress ?? (fault.targetAddress === 0 ? 1 : 0);
      if (!Number.isInteger(agg) || agg < 0 || agg >= depth || agg === fault.targetAddress) {
        return {
          valid: false,
          isEducationalSimulation: true,
          error: `Coupling fault aggressor address must be within 0..${depth - 1} and distinct from victim address ${fault.targetAddress}.`,
          config,
          algorithm: algo,
          finalControllerState: 'IDLE',
          passed: false,
          totalOperations: 0,
          readCount: 0,
          writeCount: 0,
          failures: [],
          failureAddresses: [],
          initialMemory: [],
          finalMemory: [],
          operations: [],
          disclaimer: EDUCATIONAL_MEMORY_DISCLAIMER,
        };
      }
    }
  }

  const faultBitMask = 1 << (fault.bitIndex % wordWidth);
  const aggressorAddr =
    fault.kind === 'cf_inv'
      ? (fault.aggressorAddress ?? (fault.targetAddress === 0 ? 1 : 0))
      : -1;

  const initialWord = Math.trunc(config.initialFill) & mask;
  const mem: number[] = Array.from({ length: depth }, () => initialWord);
  if (fault.kind === 'saf0') mem[fault.targetAddress] &= ~faultBitMask;
  if (fault.kind === 'saf1') mem[fault.targetAddress] = (mem[fault.targetAddress] | faultBitMask) & mask;

  const initialMemory = [...mem];
  const operations: MemoryOpRecord[] = [];
  const failures: MemoryFailureRecord[] = [];
  const failureAddrSet = new Set<number>();

  let stepIndex = 0;
  let readCount = 0;
  let writeCount = 0;
  let stoppedEarly = false;

  const applyFaultyWrite = (addr: number, nextVal: number) => {
    const prevVal = mem[addr];
    let stored = nextVal & mask;

    if (fault.kind === 'saf0' && addr === fault.targetAddress) {
      stored = stored & ~faultBitMask & mask;
    } else if (fault.kind === 'saf1' && addr === fault.targetAddress) {
      stored = (stored | faultBitMask) & mask;
    } else if (fault.kind === 'tf_up' && addr === fault.targetAddress) {
      // 0 -> 1 transition fails to rise on faulted bit
      const wasZero = (prevVal & faultBitMask) === 0;
      const wantsOne = (stored & faultBitMask) !== 0;
      if (wasZero && wantsOne) {
        stored = stored & ~faultBitMask & mask;
      }
    } else if (fault.kind === 'tf_down' && addr === fault.targetAddress) {
      // 1 -> 0 transition fails to fall on faulted bit
      const wasOne = (prevVal & faultBitMask) !== 0;
      const wantsZero = (stored & faultBitMask) === 0;
      if (wasOne && wantsZero) {
        stored = (stored | faultBitMask) & mask;
      }
    }

    mem[addr] = stored;

    // Inversion coupling fault: rising write on aggressor flips victim bit
    if (fault.kind === 'cf_inv' && addr === aggressorAddr) {
      const aggWasZero = (prevVal & faultBitMask) === 0;
      const aggNowOne = (stored & faultBitMask) !== 0;
      if (aggWasZero && aggNowOne) {
        mem[fault.targetAddress] = (mem[fault.targetAddress] ^ faultBitMask) & mask;
      }
    }
  };

  const applyFaultyRead = (addr: number): number => {
    let val = mem[addr] & mask;
    if (fault.kind === 'saf0' && addr === fault.targetAddress) {
      val = val & ~faultBitMask & mask;
    } else if (fault.kind === 'saf1' && addr === fault.targetAddress) {
      val = (val | faultBitMask) & mask;
    }
    return val;
  };

  for (let elemIdx = 0; elemIdx < algo.elements.length && !stoppedEarly; elemIdx++) {
    const elem = algo.elements[elemIdx];
    const addresses =
      elem.direction === 'down'
        ? Array.from({ length: depth }, (_, i) => depth - 1 - i)
        : Array.from({ length: depth }, (_, i) => i);

    for (const addr of addresses) {
      if (stoppedEarly) break;
      for (const atom of elem.operations) {
        stepIndex += 1;
        const wordVal = expandDataBackground(atom.value, wordWidth, config.dataBackground);

        if (atom.op === 'W') {
          writeCount += 1;
          applyFaultyWrite(addr, wordVal);
          operations.push({
            stepIndex,
            elementIndex: elemIdx,
            elementNotation: elem.notation,
            direction: elem.direction,
            controllerState: 'WRITE',
            address: addr,
            op: 'W',
            writeValue: wordVal,
            expectedValue: null,
            actualValue: null,
            comparatorPass: null,
            memoryAfter: [...mem],
          });
        } else {
          readCount += 1;
          const actualVal = applyFaultyRead(addr);
          const pass = actualVal === wordVal;
          operations.push({
            stepIndex,
            elementIndex: elemIdx,
            elementNotation: elem.notation,
            direction: elem.direction,
            controllerState: pass ? 'COMPARE' : 'FAIL',
            address: addr,
            op: 'R',
            writeValue: null,
            expectedValue: wordVal,
            actualValue: actualVal,
            comparatorPass: pass,
            memoryAfter: [...mem],
          });
          if (!pass) {
            failureAddrSet.add(addr);
            failures.push({
              stepIndex,
              elementNotation: elem.notation,
              address: addr,
              expectedHex: formatHex(wordVal, wordWidth),
              actualHex: formatHex(actualVal, wordWidth),
              differingBitsHex: formatHex(wordVal ^ actualVal, wordWidth),
            });
            if (config.stopOnFirstFailure) {
              stoppedEarly = true;
              break;
            }
          }
        }
      }
    }
  }

  const passed = failures.length === 0;
  return {
    valid: true,
    isEducationalSimulation: true,
    error: null,
    config: { ...config, depth, wordWidth },
    algorithm: algo,
    finalControllerState: passed ? 'COMPLETE' : 'FAIL',
    passed,
    totalOperations: stepIndex,
    readCount,
    writeCount,
    failures,
    failureAddresses: Array.from(failureAddrSet).sort((a, b) => a - b),
    initialMemory,
    finalMemory: [...mem],
    operations,
    disclaimer: EDUCATIONAL_MEMORY_DISCLAIMER,
  };
}

/**
 * Pure TypeScript PDF 1.4 generator for BIST / MBIST reports.
 */
function escapePdfText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapLine(text: string, maxChars = 84): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if (cur.length + 1 + w.length <= maxChars) {
      cur = `${cur} ${w}`;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines.length > 0 ? lines : [''];
}

export function buildBistPdfBytes(payload: BistReportPayload): Uint8Array {
  const run = payload.run;
  const rawLines: string[] = [
    'VLSI STUDIO - STAGE 6.15 BIST / MBIST REPORT',
    `Report ID: ${payload.reportId}   Generated: ${payload.generatedAt}`,
    '--------------------------------------------------------------------------------',
    `Design: ${run.designTitle} (${run.designId})`,
    `BIST Run ID: ${run.bistRunId}   Source RTL Run: ${run.sourceRtlRunId}`,
    `BIST Type: ${run.bistType.toUpperCase()}   Execution Mode: ${run.executionMode}`,
    `Engine / Tool: ${run.toolName} (${run.toolVersion})`,
    `Completion Status: ${run.completionStatus.toUpperCase()}   Cycles Executed: ${run.cyclesExecuted}`,
    `Pass/Fail Verdict: ${run.passed === null ? 'N/A' : run.passed ? 'PASS' : 'FAIL'}`,
    `Expected Signature: ${run.expectedSignature ?? 'N/A'}   Actual Signature: ${run.actualSignature ?? 'N/A'}`,
    `Detected Failures: ${run.detectedFailureCount}   Failure Addresses: ${run.failureAddresses.length > 0 ? run.failureAddresses.join(', ') : 'None'}`,
    `Pre-BIST Physical/Synthesis Valid: ${run.preBistSynthesisInvalidated ? 'INVALIDATED (Re-run required)' : 'Unchanged'}`,
    '--------------------------------------------------------------------------------',
    'SIGNATURE ALIASING & VERIFICATION NOTICE:',
    ...wrapLine(payload.aliasingLimitationNotice, 84),
    '',
    'POST-BIST PHYSICAL DESIGN INTEGRATION NOTICE:',
    ...wrapLine(payload.postBistPhysicalNotice, 84),
    '',
    'UNSUPPORTED EDA CAPABILITIES ON HOST:',
    ...(payload.unsupportedEdaChecks.length > 0
      ? payload.unsupportedEdaChecks.flatMap((u) => wrapLine(`- ${u.capability}: ${u.reason}`, 84))
      : ['- None reported']),
  ];

  const lines = rawLines.slice(0, 52);
  const textOps = [
    'BT',
    '/F1 9.5 Tf',
    '42 750 Td',
    '13 TL',
    ...lines.map((line, i) => `${i === 0 ? '' : 'T* '}(${escapePdfText(line)}) Tj`),
    'ET',
  ].join('\n');

  const objects: string[] = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj',
    '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Courier >> endobj',
    `5 0 obj << /Length ${textOps.length} >> stream\n${textOps}\nendstream endobj`,
  ];

  let body = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(body.length);
    body += `${obj}\n`;
  }
  const xrefPos = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    body += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  body += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

  return new TextEncoder().encode(body);
}
