export interface ScanChainSimStepInput {
  registers: (0 | 1)[];
  functionalD: (0 | 1)[];
  scanIn: 0 | 1;
  scanEnable: 0 | 1;
}

export interface ScanChainSimStepOutput {
  previousRegisters: (0 | 1)[];
  nextRegisters: (0 | 1)[];
  scanOutBefore: 0 | 1;
  scanOutAfter: 0 | 1;
  mode: 'scan-shift' | 'functional-capture';
}

/**
 * Pure Muxed-D scan-chain rising-edge clock step.
 * - When scanEnable === 1 (Scan Shift): FF[0] <= scanIn; FF[i] <= FF[i-1]
 * - When scanEnable === 0 (Functional Capture): FF[i] <= functionalD[i]
 * Scan-Out (SO) is the Q output of the last flip-flop in the chain (FF[N-1]).
 */
export function stepMuxedDScanChain(input: ScanChainSimStepInput): ScanChainSimStepOutput {
  const n = input.registers.length;
  const previousRegisters = [...input.registers];
  if (n === 0) {
    return {
      previousRegisters: [],
      nextRegisters: [],
      scanOutBefore: 0,
      scanOutAfter: 0,
      mode: input.scanEnable === 1 ? 'scan-shift' : 'functional-capture',
    };
  }

  const scanOutBefore = previousRegisters[n - 1];
  const nextRegisters: (0 | 1)[] = new Array(n);

  if (input.scanEnable === 1) {
    nextRegisters[0] = input.scanIn;
    for (let i = 1; i < n; i++) {
      nextRegisters[i] = previousRegisters[i - 1];
    }
  } else {
    for (let i = 0; i < n; i++) {
      nextRegisters[i] = input.functionalD[i] ?? 0;
    }
  }

  return {
    previousRegisters,
    nextRegisters,
    scanOutBefore,
    scanOutAfter: nextRegisters[n - 1],
    mode: input.scanEnable === 1 ? 'scan-shift' : 'functional-capture',
  };
}

/**
 * Shifts a bit vector (MSB-first or LSB-first order: index 0 shifted in first) into an N-bit chain.
 */
export function shiftVectorIntoChain(
  initialRegisters: (0 | 1)[],
  bitStream: (0 | 1)[],
): {
  finalRegisters: (0 | 1)[];
  shiftedOutBits: (0 | 1)[];
} {
  let regs = [...initialRegisters];
  const shiftedOutBits: (0 | 1)[] = [];
  for (const bit of bitStream) {
    const res = stepMuxedDScanChain({
      registers: regs,
      functionalD: regs,
      scanIn: bit,
      scanEnable: 1,
    });
    shiftedOutBits.push(res.scanOutBefore);
    regs = res.nextRegisters;
  }
  return { finalRegisters: regs, shiftedOutBits };
}
