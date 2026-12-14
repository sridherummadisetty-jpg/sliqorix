import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DFT_LEARNING_EXAMPLES,
  DFT_LEARNING_TOPICS,
} from '../src/data/dftEducationalContent.ts';
import {
  buildDftPdfBytes,
  calculateCoverageMetrics,
  detectSequentialCellsInNetlist,
  extractScanChainsFromNetlist,
  parseAtpgAndFaultReport,
} from '../src/utils/dftParsers.ts';
import {
  shiftVectorIntoChain,
  stepMuxedDScanChain,
} from '../src/utils/scanChainSim.ts';
import {
  inspectDftCapabilities,
  parseImportedDftArtifacts,
  runSandboxedAtpg,
  runSandboxedScanInsertion,
  validateAtpgPayload,
  validateScanInsertionInputs,
  validateScanInsertionPayload,
} from '../src/server/services/dftService.ts';

const SAMPLE_SYNTH_NETLIST = `
module counter_synth (clk, rst, en, q);
  input clk, rst, en;
  output [1:0] q;
  wire n0, n1;
  sky130_fd_sc_hd__xor2_1 u_xor0 (.A(q[0]), .B(en), .X(n0));
  sky130_fd_sc_hd__dfxtp_1 u_ff0 (.CLK(clk), .D(n0), .Q(q[0]));
  sky130_fd_sc_hd__dfxtp_1 u_ff1 (.CLK(clk), .D(n1), .Q(q[1]));
endmodule
`;

const SAMPLE_SCAN_INSERTED_NETLIST = `
module counter_scan (clk, shift, sin_0, sout_0, sin_1, sout_1, q);
  input clk, shift, sin_0, sin_1;
  output sout_0, sout_1;
  output [3:0] q;
  wire n_c0_0, n_c1_0;
  sky130_fd_sc_hd__sdfxtp_1 u_core/ff0 (
    .CLK(clk), .D(d0), .SCD(sin_0), .SCE(shift), .Q(n_c0_0)
  );
  sky130_fd_sc_hd__sdfxtp_1 u_core/ff1 (
    .CLK(clk), .D(d1), .SCD(n_c0_0), .SCE(shift), .Q(sout_0)
  );
  sky130_fd_sc_hd__sdfrtp_1 u_fsm/st0 (
    .CLK(clk), .D(d2), .SCD(sin_1), .SCE(shift), .Q(n_c1_0)
  );
  sky130_fd_sc_hd__sdfrtp_1 u_fsm/st1 (
    .CLK(clk), .D(d3), .SCD(n_c1_0), .SCE(shift), .Q(sout_1)
  );
endmodule
`;

test('1. Educational curriculum & Muxed-D scan-chain shift/capture transitions are mathematically exact', () => {
  assert.equal(DFT_LEARNING_TOPICS.length, 10);
  assert.equal(DFT_LEARNING_EXAMPLES.length, 5);

  // Shift 1, 0, 1, 1 sequentially into an initially zeroed 4-FF chain
  const shifted = shiftVectorIntoChain([0, 0, 0, 0], [1, 1, 0, 1]);
  assert.deepEqual(shifted.finalRegisters, [1, 0, 1, 1]);
  assert.deepEqual(shifted.shiftedOutBits, [0, 0, 0, 0]);

  // Capture mode (SE=0) loads functional D in parallel regardless of SI
  const captured = stepMuxedDScanChain({
    registers: shifted.finalRegisters,
    functionalD: [0, 1, 0, 1],
    scanIn: 1,
    scanEnable: 0,
  });
  assert.equal(captured.mode, 'functional-capture');
  assert.deepEqual(captured.previousRegisters, [1, 0, 1, 1]);
  assert.deepEqual(captured.nextRegisters, [0, 1, 0, 1]);
  assert.equal(captured.scanOutAfter, 1);

  // Shift 1 cycle out (SE=1, SI=0) shifts right by 1 and exposes previous FF3 on scanOutBefore
  const shiftOut = stepMuxedDScanChain({
    registers: captured.nextRegisters,
    functionalD: [1, 1, 1, 1],
    scanIn: 0,
    scanEnable: 1,
  });
  assert.equal(shiftOut.mode, 'scan-shift');
  assert.equal(shiftOut.scanOutBefore, 1);
  assert.deepEqual(shiftOut.nextRegisters, [0, 0, 1, 0]);
});

test('2. Host DFT capability inspection honestly probes binaries and SKY130A scan library', async () => {
  const caps = await inspectDftCapabilities();
  assert.equal(caps.tools.length, 5);
  assert.ok(caps.scanLibraries.length >= 1);
  assert.equal(caps.capabilities.length, 4);
  for (const cap of caps.capabilities) {
    if (!cap.supportedOnHost) {
      assert.ok(cap.reasonIfUnsupported && cap.reasonIfUnsupported.length > 0);
    }
  }
});

test('3. Scan insertion validation detects regular FFs, rejects unsupported LSSD and injection', async () => {
  // Reject shell injection in topModule
  const badPayload = validateScanInsertionPayload({
    topModule: 'top; rm -rf /',
    netlistContent: SAMPLE_SYNTH_NETLIST,
  });
  assert.equal(badPayload.ok, false);

  // Reject unsupported LSSD architecture in validation
  const lssdPayload = validateScanInsertionPayload({
    topModule: 'counter_synth',
    synthesisRunId: 'synth-101',
    netlistContent: SAMPLE_SYNTH_NETLIST,
    config: { scanArchitecture: 'lssd', chainCount: 1 },
  });
  assert.equal(lssdPayload.ok, true);
  if (lssdPayload.ok) {
    const val = await validateScanInsertionInputs(lssdPayload.data);
    assert.equal(val.valid, false);
    assert.equal(val.eligibleSequentialCount, 2);
    assert.ok(val.errors.some((e) => e.toLowerCase().includes('lssd')));
  }

  // Detect sequential cells cleanly on valid Muxed-D payload
  const seq = detectSequentialCellsInNetlist(SAMPLE_SYNTH_NETLIST);
  assert.equal(seq.regularSequential.length, 2);
  assert.equal(seq.scanCells.length, 0);
});

test('4. Sandboxed scan insertion and ATPG fail closed when host tools/libraries are absent', async () => {
  const caps = await inspectDftCapabilities();
  const scanCap = caps.capabilities.find((c) => c.id === 'scan_insertion');
  const atpgCap = caps.capabilities.find((c) => c.id === 'atpg');

  const scanPayload = validateScanInsertionPayload({
    topModule: 'counter_synth',
    synthesisRunId: 'synth-202',
    netlistContent: SAMPLE_SYNTH_NETLIST,
    config: { scanArchitecture: 'muxed-d', chainCount: 1 },
  });
  assert.equal(scanPayload.ok, true);
  if (scanPayload.ok && !scanCap?.supportedOnHost) {
    const scanRes = await runSandboxedScanInsertion(scanPayload.data);
    assert.equal(scanRes.isEducationalExample, false);
    assert.equal(scanRes.status, 'unavailable');
    assert.equal(scanRes.scanInsertedNetlist, null);
    assert.equal(scanRes.chains.length, 0);
    assert.equal(scanRes.lineage.preDftPhysicalInvalidated, true);
  }

  const atpgPayload = validateAtpgPayload({
    topModule: 'counter_scan',
    synthesisRunId: 'synth-202',
    scanInsertionRunId: 'scan-202',
    scanNetlistContent: SAMPLE_SCAN_INSERTED_NETLIST,
    config: { faultModel: 'stuck-at', maxPatterns: 100, abortLimit: 10 },
  });
  assert.equal(atpgPayload.ok, true);
  if (atpgPayload.ok && !atpgCap?.supportedOnHost) {
    const atpgRes = await runSandboxedAtpg(atpgPayload.data);
    assert.equal(atpgRes.isEducationalExample, false);
    assert.equal(atpgRes.status, 'unavailable');
    assert.equal(atpgRes.patternCount, 0);
    assert.equal(atpgRes.coverage.available, false);
  }
});

test('5. Real scan-inserted Verilog netlist parser traces multi-chain SI -> Q -> next SI ordering', () => {
  const chains = extractScanChainsFromNetlist(SAMPLE_SCAN_INSERTED_NETLIST);
  assert.equal(chains.length, 2);
  assert.equal(chains[0].scanInPort, 'sin_0');
  assert.equal(chains[0].scanOutPort, 'sout_0');
  assert.equal(chains[0].length, 2);
  assert.deepEqual(
    chains[0].cells.map((c) => c.instanceName),
    ['u_core/ff0', 'u_core/ff1'],
  );
  assert.equal(chains[1].scanInPort, 'sin_1');
  assert.equal(chains[1].scanOutPort, 'sout_1');
  assert.deepEqual(
    chains[1].cells.map((c) => c.instanceName),
    ['u_fsm/st0', 'u_fsm/st1'],
  );
});

test('6. Fault Coverage vs Test Coverage denominators are strictly separated & ATPG reports parse accurately', () => {
  // 100 total modeled faults, 85 detected, 5 undetected, 0 aborted, 10 untestable
  // Fault Coverage = 85 / 100 = 85.00%
  // Test Coverage = 85 / (100 - 10) = 94.44%
  const metrics = calculateCoverageMetrics({
    toolName: 'Fault',
    faultModel: 'stuck-at',
    totalModeledFaults: 100,
    detectedFaults: 85,
    undetectedFaults: 5,
    abortedFaults: 0,
    untestableFaults: 10,
  });
  assert.equal(metrics.available, true);
  assert.equal(metrics.faultCoveragePercent, 85);
  assert.equal(metrics.testCoveragePercent, 94.44);
  assert.notEqual(metrics.faultCoveragePercent, metrics.testCoveragePercent);

  const sampleAtalantaReport = `
    Total number of faults: 200
    Number of detected faults: 184
    Number of aborted faults: 2
    Number of redundant faults: 10
    1: 10110 01
    2: 01001 10
  `;
  const parsed = parseAtpgAndFaultReport(sampleAtalantaReport, 'stuck-at', 'Atalanta');
  assert.equal(parsed.coverage.available, true);
  assert.equal(parsed.coverage.totalModeledFaults, 200);
  assert.equal(parsed.coverage.detectedFaults, 184);
  assert.equal(parsed.coverage.untestableFaults, 10);
  assert.equal(parsed.coverage.faultCoveragePercent, 92);
  assert.equal(parsed.coverage.testCoveragePercent, 96.84);
  assert.equal(parsed.patterns.length, 2);
});

test('7. Imported DFT artifacts preserve version lineage and export valid PDF 1.4 bytes', () => {
  const imported = parseImportedDftArtifacts({
    topModule: 'counter_scan',
    synthesisRunId: 'synth-999',
    scanNetlistContent: SAMPLE_SCAN_INSERTED_NETLIST,
    atpgReportContent: JSON.stringify({
      tool: 'Fault',
      total_faults: 50,
      detected_faults: 45,
      undetected_faults: 2,
      aborted_faults: 1,
      untestable_faults: 2,
      patterns: [
        { pi: '101', scan_in: '1100', po: '01', scan_out: '0011', faults_detected: 25 },
        { pi: '010', scan_in: '0011', po: '10', scan_out: '1100', faults_detected: 20 },
      ],
    }),
  });
  assert.equal(imported.ok, true);
  if (!imported.ok) return;
  assert.equal(imported.data.scanResult?.chains.length, 2);
  assert.equal(imported.data.scanResult?.lineage.preDftPhysicalInvalidated, true);
  assert.equal(imported.data.atpgResult?.patternCount, 2);
  assert.equal(imported.data.atpgResult?.coverage.faultCoveragePercent, 90);
  assert.equal(imported.data.atpgResult?.coverage.testCoveragePercent, 93.75);

  const pdfBytes = buildDftPdfBytes({
    reportId: 'dft-rpt-test',
    generatedAt: new Date().toISOString(),
    isEducationalExample: false,
    lineage: imported.data.scanResult!.lineage,
    scanInsertion: imported.data.scanResult,
    atpg: imported.data.atpgResult,
    postDftImpact: null,
    unsupportedChecks: [],
    knownLimitations: ['Test limitation'],
  });
  const pdfText = new TextDecoder().decode(pdfBytes);
  assert.ok(pdfText.startsWith('%PDF-1.4'));
  assert.ok(pdfText.includes('counter_scan'));
  assert.ok(pdfText.includes('%%EOF'));
});
