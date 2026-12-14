import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildFaultAnalysisPdfBytes,
  buildUnifiedTestAnalysis,
  computeCoverageMetrics,
  evaluateTestQuality,
  runEducationalFaultInjection,
  runEducationalFaultSimulation,
} from '../src/utils/faultSimulationEngine.ts';
import {
  buildFaultAnalysisReportApi,
  createRealFaultSimulationJob,
  inspectFaultAnalysisCapabilities,
} from '../src/server/services/faultAnalysisService.ts';
import type { BistRunRecord } from '../src/types/bist.ts';

test('Stage 6.16 — SA0 and SA1 fault detection on educational circuits compares Reference vs Fault-Free vs Faulted', () => {
  const sa0 = runEducationalFaultInjection({
    circuitId: 'and_gate',
    signalId: 'A',
    faultType: 'sa0',
  });
  assert.equal(sa0.valid, true);
  assert.equal(sa0.isEducationalSimulation, true);
  assert.equal(sa0.status, 'detected');
  assert.ok(sa0.detectedByVectorIndex !== null);
  assert.equal(sa0.rows.length, 4);
  for (const row of sa0.rows) {
    assert.deepEqual(row.referenceOutputs, row.faultFreeOutputs);
  }

  const sa1 = runEducationalFaultInjection({
    circuitId: 'full_adder',
    signalId: 'N_P',
    faultType: 'sa1',
  });
  assert.equal(sa1.valid, true);
  assert.equal(sa1.status, 'detected');

  const seq = runEducationalFaultInjection({
    circuitId: 'counter_3bit',
    signalId: 'Q0',
    faultType: 'sa0',
  });
  assert.equal(seq.valid, true);
  assert.equal(seq.status, 'detected');

  const reg = runEducationalFaultInjection({
    circuitId: 'register_4bit',
    signalId: 'PARITY',
    faultType: 'sa1',
  });
  assert.equal(reg.valid, true);
  assert.equal(reg.status, 'detected');
});

test('Stage 6.16 — Transition (STR/STF), Bridging (AND/OR), Open, and Memory fault suites execute accurately', () => {
  const str = runEducationalFaultInjection({
    circuitId: 'and_gate',
    signalId: 'Y',
    faultType: 'str',
  });
  assert.equal(str.valid, true);
  assert.equal(str.status, 'detected');

  const bridge = runEducationalFaultInjection({
    circuitId: 'xor_gate',
    signalId: 'A',
    secondarySignalId: 'B',
    faultType: 'bridge_and',
  });
  assert.equal(bridge.valid, true);
  assert.equal(bridge.status, 'detected');

  const open = runEducationalFaultInjection({
    circuitId: 'mux2to1',
    signalId: 'Y',
    faultType: 'open_stuck_prev',
  });
  assert.equal(open.valid, true);
  assert.equal(open.status, 'detected');

  const memRun = runEducationalFaultSimulation({
    circuitId: 'edu_memory_8x8',
    faultCategory: 'memory',
    maxVectors: 6,
  });
  assert.equal(memRun.faultCategory, 'memory');
  assert.equal(memRun.status, 'completed');
  assert.ok(memRun.coverage.detectedFaults > 0);
  assert.equal(memRun.coverage.faultCoveragePercent, 100);
});

test('Stage 6.16 — Undetected, Aborted, and Unsupported faults are strictly separated and never conflated', () => {
  // Restricted vector where A=1, B=1 -> A SA1 is NOT excited so it must be undetected
  const undetected = runEducationalFaultInjection({
    circuitId: 'and_gate',
    signalId: 'A',
    faultType: 'sa1',
    vectors: [{ A: 1, B: 1 }],
  });
  assert.equal(undetected.status, 'undetected');
  assert.equal(undetected.detectedByVectorIndex, null);

  // Aborted simulation limit must classify remaining faults as 'aborted', NEVER 'undetected'
  const abortedRun = runEducationalFaultSimulation({
    circuitId: 'full_adder',
    faultCategory: 'stuck-at',
    abortAfterFaults: 3,
  });
  assert.equal(abortedRun.status, 'aborted');
  assert.ok(abortedRun.coverage.abortedFaults > 0);
  assert.equal(abortedRun.coverage.undetectedFaults, 0);
  assert.equal(
    abortedRun.faults.filter((f) => f.status === 'aborted').length,
    abortedRun.coverage.abortedFaults,
  );

  // Unsupported fault model on a signal
  const unsupported = runEducationalFaultInjection({
    circuitId: 'and_gate',
    signalId: 'A',
    faultType: 'mem_saf0',
  });
  assert.equal(unsupported.status, 'unsupported');
});

test('Stage 6.16 — Exact coverage calculation handles Fault Coverage, Test Coverage, and zero denominators safely', () => {
  const exact = computeCoverageMetrics({
    totalModeledFaults: 120,
    detectedFaults: 90,
    undetectedFaults: 10,
    untestableFaults: 10,
    abortedFaults: 0,
    notSimulatedFaults: 10,
    unsupportedFaults: 0,
    totalPatterns: 20,
    effectivePatterns: 15,
  });
  // Total simulated = 90 + 10 + 10 + 0 = 110 (excludes not_simulated=10)
  assert.equal(exact.totalSimulatedFaults, 110);
  assert.equal(exact.faultCoveragePercent, 81.82);
  // Test coverage denominator = 110 - 10 = 100 -> 90 / 100 = 90%
  assert.equal(exact.testCoverageDenominator, 100);
  assert.equal(exact.testCoveragePercent, 90);
  assert.equal(exact.patternCoveragePercent, 75);
  assert.equal(exact.zeroDenominatorHandled, false);

  const zero = computeCoverageMetrics({
    totalModeledFaults: 10,
    detectedFaults: 0,
    undetectedFaults: 0,
    untestableFaults: 0,
    abortedFaults: 0,
    notSimulatedFaults: 10,
    unsupportedFaults: 0,
  });
  assert.equal(zero.totalSimulatedFaults, 0);
  assert.equal(zero.faultCoveragePercent, null);
  assert.equal(zero.testCoveragePercent, null);
  assert.equal(zero.zeroDenominatorHandled, true);
});

test('Stage 6.16 — Pattern effectiveness tracks new, cumulative hits, and coverage progression accurately', () => {
  const run = runEducationalFaultSimulation({
    circuitId: 'full_adder',
    faultCategory: 'stuck-at',
  });
  assert.equal(run.status, 'completed');
  assert.ok(run.patterns.length > 0);
  let sumNew = 0;
  for (const pat of run.patterns) {
    sumNew += pat.newlyDetectedFaults;
    assert.equal(pat.cumulativeDetectedFaults, sumNew);
  }
  assert.equal(sumNew, run.coverage.detectedFaults);
});

test('Stage 6.16 — Unified test analysis detects incompatible designs/models and refuses to merge percentages', () => {
  const faRun = runEducationalFaultSimulation({
    circuitId: 'full_adder',
    faultCategory: 'stuck-at',
  });
  const mbistRecord: BistRunRecord = {
    bistRunId: 'bist-test-1',
    projectId: null,
    designId: 'edu_sram_8x8',
    designTitle: 'Educational 8x8 SRAM',
    sourceRtlRunId: 'rtl-1',
    bistType: 'mbist',
    executionMode: 'educational_simulation',
    toolName: 'VLSI Studio Educational MBIST Engine',
    toolVersion: 'stage-6.15',
    configuration: { algorithmId: 'march_c_minus', depth: 8, wordWidth: 8 },
    cyclesExecuted: 80,
    completionStatus: 'completed',
    passed: false,
    expectedSignature: null,
    actualSignature: null,
    detectedFailureCount: 1,
    failureAddresses: [2],
    preBistSynthesisInvalidated: false,
    artifactRefs: [],
    notes: 'MBIST educational run',
    createdAt: new Date().toISOString(),
  };

  const unified = buildUnifiedTestAnalysis({
    scanRuns: [],
    atpgRuns: [],
    bistRuns: [mbistRecord],
    faultRuns: [faRun],
  });
  assert.equal(unified.rows.length, 2);
  assert.ok(unified.incompatibilityWarnings.length >= 2);
  assert.ok(unified.noMergedPercentagePolicy.includes('never merges'));
});

test('Stage 6.16 — Test quality evaluation computes SCOAP testability and non-standard educational index', () => {
  const run = runEducationalFaultSimulation({
    circuitId: 'counter_3bit',
    faultCategory: 'stuck-at',
  });
  const quality = evaluateTestQuality(run);
  assert.equal(quality.testabilityMeasures.available, true);
  assert.ok(quality.testabilityMeasures.signals.length > 0);
  assert.ok(quality.educationalQualityIndex.disclaimer.includes('NOT an IEEE'));
  assert.ok(quality.educationalQualityIndex.value !== null);
});

test('Stage 6.16 — Real EDA job fails closed honestly, external report import parses real counts, and PDF 1.4 export is valid', async () => {
  const caps = await inspectFaultAnalysisCapabilities();
  assert.equal(caps.educationalEngineAvailable, true);

  // Without host tools and without imported report -> fails closed honestly
  const unavailableRes = await createRealFaultSimulationJob({
    netlistVerilog: 'module top(input a, output y); assign y = a; endmodule',
    topModule: 'top',
    faultModel: 'stuck-at',
  });
  assert.equal(unavailableRes.ok, true);
  if (!caps.edaFaultSimAvailable && unavailableRes.ok) {
    assert.equal(unavailableRes.job.status, 'unavailable');
    assert.ok(unavailableRes.job.run);
    assert.equal(unavailableRes.job.run.coverage.undetectedFaults, 0);
    assert.equal(unavailableRes.job.run.coverage.faultCoveragePercent, null);
  }

  // Genuine external Fault/Atalanta report import
  const importedRes = await createRealFaultSimulationJob({
    netlistVerilog: 'module top(input a, output y); assign y = a; endmodule',
    topModule: 'top',
    faultModel: 'stuck-at',
    importedReportText: [
      'Total faults: 40',
      'Detected faults: 38',
      'Undetected faults: 2',
      'Fault coverage: 95.00%',
    ].join('\n'),
  });
  assert.equal(importedRes.ok, true);
  assert.ok(importedRes.ok && importedRes.job.run);
  assert.equal(importedRes.job.status, 'completed');
  assert.equal(importedRes.job.run.executionMode, 'eda_tool_backed');
  assert.equal(importedRes.job.run.coverage.detectedFaults, 38);
  assert.equal(importedRes.job.run.coverage.undetectedFaults, 2);
  assert.equal(importedRes.job.run.coverage.faultCoveragePercent, 95);

  // Report & PDF 1.4 generation
  const reportRes = await buildFaultAnalysisReportApi({ faultRun: importedRes.job.run });
  assert.equal(reportRes.ok, true);
  assert.ok(reportRes.ok);
  assert.ok(reportRes.report.siliconDisclaimer.includes('defect-free'));
  assert.ok(reportRes.report.siliconDisclaimer.includes('NEVER'));
  const pdfBytes = buildFaultAnalysisPdfBytes(reportRes.report);
  const pdfText = new TextDecoder().decode(pdfBytes);
  assert.ok(pdfText.startsWith('%PDF-1.4\n'));
  assert.ok(pdfText.trimEnd().endsWith('%%EOF'));
});
