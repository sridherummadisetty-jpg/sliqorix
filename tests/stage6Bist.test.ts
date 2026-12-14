import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BIST_LEARNING_TOPICS,
  BIST_VERILOG_EXAMPLES,
  LFSR_PRESET_EXAMPLES,
} from '../src/data/bistEducationalContent.ts';
import {
  LFSR_POLYNOMIALS,
  MARCH_ALGORITHMS,
  buildBistPdfBytes,
  constructAliasedMisrSequence,
  runLbistSimulation,
  runLfsrSimulation,
  runMemoryMarchTest,
  runMisrSimulation,
} from '../src/utils/bistEngine.ts';
import {
  buildBistReportPayload,
  compileAndSimulateBistVerilog,
  executeLbistApi,
  executeLfsrApi,
  executeMemoryTestApi,
  executeMisrApi,
  inspectBistCapabilities,
} from '../src/server/services/bistService.ts';

test('LFSR rejects zero seed and out-of-range configurations cleanly', () => {
  const zeroSeed = runLfsrSimulation({
    width: 4,
    seed: 0,
    polynomialId: 'p4-max',
    cycles: 15,
  });
  assert.equal(zeroSeed.valid, false);
  assert.match(zeroSeed.error ?? '', /Seed 0/i);

  const badWidth = runLfsrSimulation({
    width: 7,
    seed: 1,
    polynomialId: 'p4-max',
    cycles: 10,
  });
  assert.equal(badWidth.valid, false);
});

test('LFSR primitive 4-bit polynomial achieves exact maximal period 15 while non-primitive gives short cycle', () => {
  const maxRun = runLfsrSimulation({
    width: 4,
    seed: 0b1001,
    polynomialId: 'p4-max',
    cycles: 15,
  });
  assert.equal(maxRun.valid, true);
  assert.equal(maxRun.detectedPeriod, 15);
  assert.equal(maxRun.isMaximalLength, true);
  assert.equal(maxRun.steps.length, 15);
  // After 15 steps, LFSR must return to initial seed 0b1001
  assert.equal(maxRun.steps[14].stateAfter, 0b1001);
  // All 15 non-zero states visited uniquely
  const uniqueStates = new Set(maxRun.steps.map((s) => s.stateBefore));
  assert.equal(uniqueStates.size, 15);

  const nonMaxRun = runLfsrSimulation({
    width: 4,
    seed: 0b1001,
    polynomialId: 'p4-nonmax',
    cycles: 15,
  });
  assert.equal(nonMaxRun.valid, true);
  assert.equal(nonMaxRun.isMaximalLength, false);
  assert.ok(
    nonMaxRun.detectedPeriod !== null && nonMaxRun.detectedPeriod < 15,
    'Non-primitive 4-bit polynomial must exhibit a shorter period than 15',
  );
});

test('MISR computes exact signatures and constructAliasedMisrSequence proves signature aliasing', () => {
  const poly4 = LFSR_POLYNOMIALS.find((p) => p.id === 'p4-max')!;
  const goldenVectors = [0x3, 0xa, 0x5, 0xf, 0x6];

  const golden = runMisrSimulation({
    width: 4,
    seed: 0,
    polynomialId: 'p4-max',
    inputVectors: goldenVectors,
    expectedSignature: null,
  });
  assert.equal(golden.valid, true);

  // Corrupted single-vector run should mismatch golden signature
  const corrupted = runMisrSimulation({
    width: 4,
    seed: 0,
    polynomialId: 'p4-max',
    inputVectors: [0x2, 0xa, 0x5, 0xf, 0x6],
    expectedSignature: golden.finalSignature,
  });
  assert.equal(corrupted.valid, true);
  assert.equal(corrupted.signatureMatch, false);

  // Mathematically constructed aliased stream differs from goldenVectors yet matches signature
  const aliasedVectors = constructAliasedMisrSequence(goldenVectors, 4, poly4.taps);
  assert.ok(aliasedVectors !== null);
  assert.notDeepEqual(aliasedVectors, goldenVectors);

  const aliasedRun = runMisrSimulation({
    width: 4,
    seed: 0,
    polynomialId: 'p4-max',
    inputVectors: aliasedVectors!,
    expectedSignature: golden.finalSignature,
  });
  assert.equal(aliasedRun.valid, true);
  assert.equal(aliasedRun.finalSignature, golden.finalSignature);
  assert.equal(aliasedRun.signatureMatch, true);
});

test('LBIST 6-state FSM passes fault-free CUT and fails injected CUT fault', () => {
  const passRun = runLbistSimulation({
    width: 4,
    seed: 9,
    polynomialId: 'p4-max',
    testCycles: 12,
    cutFaultMode: 'fault_free',
  });
  assert.equal(passRun.valid, true);
  assert.equal(passRun.passed, true);
  assert.equal(passRun.finalState, 'PASS');
  assert.equal(passRun.cycles[0].fsmState, 'IDLE');
  assert.equal(passRun.cycles[1].fsmState, 'INITIALIZE');
  assert.equal(passRun.cycles[2].fsmState, 'TEST');
  assert.equal(passRun.cycles[passRun.cycles.length - 2].fsmState, 'SIGNATURE_ANALYSIS');
  assert.equal(passRun.cycles[passRun.cycles.length - 1].fsmState, 'PASS');

  const failRun = runLbistSimulation({
    width: 4,
    seed: 9,
    polynomialId: 'p4-max',
    testCycles: 12,
    cutFaultMode: 'cut_out0_sa0',
  });
  assert.equal(failRun.valid, true);
  assert.equal(failRun.passed, false);
  assert.equal(failRun.finalState, 'FAIL');
  assert.notEqual(failRun.actualSignatureHex, failRun.expectedSignatureHex);
});

test('All five March algorithms execute exact N-scaled operation counts and pass fault-free memory', () => {
  const expectedMultipliers: Record<string, number> = {
    'march-c-minus': 10,
    'march-x': 6,
    'march-y': 8,
    'march-a': 15,
    'march-b': 17,
  };
  const depth = 8;

  for (const algo of MARCH_ALGORITHMS) {
    const res = runMemoryMarchTest({
      depth,
      wordWidth: 8,
      algorithmId: algo.id,
      dataBackground: 'solid_0_1',
      initialFill: 0,
      faultInjection: { kind: 'none', targetAddress: 0, bitIndex: 0 },
      stopOnFirstFailure: false,
    });
    assert.equal(res.valid, true, `${algo.name} should be valid`);
    assert.equal(res.passed, true, `${algo.name} should pass fault-free array`);
    assert.equal(
      res.totalOperations,
      expectedMultipliers[algo.id] * depth,
      `${algo.name} operation count should equal ${expectedMultipliers[algo.id]} * N`,
    );
    assert.equal(res.finalControllerState, 'COMPLETE');
  }
});

test('March C- detects stuck-at, transition, and coupling faults with exact failure addresses', () => {
  const faultKinds = ['saf0', 'saf1', 'tf_up', 'tf_down', 'cf_inv'] as const;

  for (const kind of faultKinds) {
    const res = runMemoryMarchTest({
      depth: 8,
      wordWidth: 8,
      algorithmId: 'march-c-minus',
      dataBackground: 'solid_0_1',
      initialFill: 0,
      faultInjection: {
        kind,
        targetAddress: 5,
        bitIndex: 3,
        aggressorAddress: 2,
      },
      stopOnFirstFailure: false,
    });
    assert.equal(res.valid, true, `${kind} simulation must be valid`);
    assert.equal(res.passed, false, `March C- must detect ${kind}`);
    assert.equal(res.finalControllerState, 'FAIL');
    assert.ok(
      res.failureAddresses.includes(5),
      `${kind} failure address register must include target address 5`,
    );
  }

  // Stop-on-first-failure halts immediately on first mismatch
  const stopEarly = runMemoryMarchTest({
    depth: 8,
    wordWidth: 8,
    algorithmId: 'march-c-minus',
    dataBackground: 'solid_0_1',
    initialFill: 0,
    faultInjection: { kind: 'saf1', targetAddress: 1, bitIndex: 0 },
    stopOnFirstFailure: true,
  });
  assert.equal(stopEarly.valid, true);
  assert.equal(stopEarly.failures.length, 1);
  assert.ok(stopEarly.totalOperations < 80);

  // Invalid fault address must be rejected cleanly
  const badFault = runMemoryMarchTest({
    depth: 8,
    wordWidth: 8,
    algorithmId: 'march-c-minus',
    dataBackground: 'solid_0_1',
    initialFill: 0,
    faultInjection: { kind: 'saf0', targetAddress: 99, bitIndex: 0 },
    stopOnFirstFailure: false,
  });
  assert.equal(badFault.valid, false);
});

test('All 9 BIST curriculum topics, 8 Verilog examples, and LFSR presets are complete', () => {
  assert.equal(BIST_LEARNING_TOPICS.length, 9);
  assert.equal(BIST_VERILOG_EXAMPLES.length, 8);
  assert.ok(LFSR_PRESET_EXAMPLES.length >= 3);

  for (const ex of BIST_VERILOG_EXAMPLES) {
    assert.ok(ex.verilogCode.includes(`module ${ex.topModule}`), `Missing module ${ex.topModule}`);
    assert.ok(ex.testbenchCode.includes('module tb_'), `Missing testbench in ${ex.id}`);
  }
});

test('Backend BIST service validates requests, reports honest EDA capabilities, and generates valid PDF 1.4 reports', async () => {
  const caps = await inspectBistCapabilities();
  assert.equal(caps.capabilities.length, 4);
  const eduCap = caps.capabilities.find((c) => c.id === 'educational_simulators');
  assert.equal(eduCap?.available, true);

  const badLfsr = executeLfsrApi({ width: 4, seed: 0, polynomialId: 'p4-max', cycles: 10 });
  assert.equal(badLfsr.ok, false);

  const okMisr = executeMisrApi({
    width: 4,
    seed: 0,
    polynomialId: 'p4-max',
    inputVectors: [1, 2, 3],
  });
  assert.equal(okMisr.ok, true);

  const okLbist = executeLbistApi({
    width: 4,
    seed: 9,
    polynomialId: 'p4-max',
    testCycles: 10,
    cutFaultMode: 'fault_free',
  });
  assert.equal(okLbist.ok, true);
  if (okLbist.ok) {
    assert.equal(okLbist.record.preBistSynthesisInvalidated, true);
    const report = await buildBistReportPayload(okLbist.record);
    const pdfBytes = buildBistPdfBytes(report);
    const pdfText = new TextDecoder().decode(pdfBytes);
    assert.ok(pdfText.startsWith('%PDF-1.4\n'), 'PDF must start with %PDF-1.4 header');
    assert.ok(pdfText.includes('%%EOF'), 'PDF must end with %%EOF trailer');
    assert.ok(pdfText.includes(okLbist.record.bistRunId), 'PDF must contain BIST run ID');
  }

  const okMbist = executeMemoryTestApi({
    depth: 8,
    wordWidth: 8,
    algorithmId: 'march-x',
    dataBackground: 'checkerboard_5_a',
    faultKind: 'saf0',
    targetAddress: 2,
    bitIndex: 0,
  });
  assert.equal(okMbist.ok, true);

  // Real HDL sandbox check: never fabricates compiler output when iverilog is missing
  const verilogRun = await compileAndSimulateBistVerilog({
    exampleId: BIST_VERILOG_EXAMPLES[0].id,
  });
  assert.equal(verilogRun.ok, true);
  if (verilogRun.ok && !verilogRun.compile.available) {
    assert.equal(verilogRun.simulate, null);
    assert.equal(verilogRun.compile.status, 'unavailable');
    assert.equal(verilogRun.exampleId, BIST_VERILOG_EXAMPLES[0].id);
  }
});
