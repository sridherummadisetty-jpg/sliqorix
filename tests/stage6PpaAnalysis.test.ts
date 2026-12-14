import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  EDUCATIONAL_PPA_REFERENCE_RUNS,
  PPA_BENCHMARK_CIRCUITS,
  PPA_ENGINEERING_AUTHORITY_NOTICE,
  PPA_OPTIMIZATION_CATALOG,
} from '../src/data/ppaReferenceDatasets.ts';
import {
  buildPpaPdfReportBytes,
  buildPpaReportPayload,
  checkRunCompatibility,
  comparePpaRuns,
  computeParetoFrontier,
  parseOpenStaPowerReport,
  parseOpenStaTimingReport,
  parseYosysAreaReport,
} from '../src/utils/ppaAnalytics.ts';
import {
  inspectPpaCapabilities,
  parseAndCreatePpaRun,
} from '../src/server/services/ppaService.ts';

describe('Stage 6.18 — Advanced PPA Analysis, Optimization & Comparison', () => {
  it('provides all 6 required benchmark test circuits (combinational & sequential)', () => {
    const ids = PPA_BENCHMARK_CIRCUITS.map((c) => c.id);
    assert.deepEqual(ids, [
      'comb_logic_unit',
      'half_adder',
      'full_adder',
      'mux4to1',
      'up_counter_4bit',
      'reg8_load',
    ]);
    for (const c of PPA_BENCHMARK_CIRCUITS) {
      assert.ok(c.verilogCode.includes(`module ${c.id}`), `Missing Verilog module for ${c.id}`);
    }
  });

  it('parses genuine Liberty-backed Yosys stat and OpenROAD area reports accurately', () => {
    const yosysReport = `=== up_counter_4bit ===
   Number of wires:                 18
   Number of cells:                 16
     sky130_fd_sc_hd__dfxtp_1        4
     sky130_fd_sc_hd__xor2_1         3
     sky130_fd_sc_hd__and2_1         3
     sky130_fd_sc_hd__mux2_1         3
     sky130_fd_sc_hd__inv_2          3
   Chip area for module '\\up_counter_4bit': 146.390000
   Die area: 625.0
   Core area: 360.0`;

    const area = parseYosysAreaReport(yosysReport);
    assert.equal(area.available, true);
    assert.equal(area.libraryBacked, true);
    assert.equal(area.provenance, 'tool_reported');
    assert.equal(area.totalCellAreaUm2, 146.39);
    assert.equal(area.standardCellCount, 16);
    assert.equal(area.sequentialCellCount, 4);
    assert.equal(area.combinationalCellCount, 9);
    assert.equal(area.bufferInverterCount, 3);
    assert.equal(area.dieAreaUm2, 625);
    assert.equal(area.coreAreaUm2, 360);
    assert.equal(area.placementUtilizationPercent, 40.66);
  });

  it('NEVER guesses physical silicon area from unmapped generic gate counts', () => {
    const unmappedYosysStat = `=== half_adder ===
   Number of cells:                  2
     $_AND_                          1
     $_XOR_                          1`;

    const area = parseYosysAreaReport(unmappedYosysStat);
    assert.equal(area.available, true);
    assert.equal(area.libraryBacked, false);
    assert.equal(area.totalCellAreaUm2, null);
    assert.equal(area.standardCellCount, 2);
    assert.ok(area.missingReason?.includes('Liberty'));
  });

  it('parses genuine OpenSTA setup/hold timing reports with path segments and skew', () => {
    const staReport = `Startpoint: count_reg[0] (rising edge-triggered flip-flop clocked by clk)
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
   0.65    2.35 ^ u_sum_3/X (sky130_fd_sc_hd__xor2_1)
           2.35   data arrival time

  10.00   10.00   clock clk (rise edge)
   0.35   10.35   clock network delay (propagated)
  -0.20   10.15   library setup time
          10.15   data required time
---------------------------------------------------------
           7.80   slack (MET)

wns 0.00
tns 0.00
clock skew 0.040
max_transition violations: 0
max_capacitance violations: 1`;

    const timing = parseOpenStaTimingReport(staReport, {
      stage: 'post_route',
      constraintsProvided: true,
      sdcReference: 'clk_10ns.sdc',
    });
    assert.equal(timing.available, true);
    assert.equal(timing.provenance, 'tool_reported');
    assert.equal(timing.clockPeriodNs, 10);
    assert.equal(timing.clockFrequencyMhz, 100);
    assert.equal(timing.setupSlackNs, 7.8);
    assert.equal(timing.wnsNs, 0);
    assert.equal(timing.tnsNs, 0);
    assert.equal(timing.clockInsertionDelayNs, 0.39);
    assert.equal(timing.clockSkewNs, 0.04);
    assert.equal(timing.maxTransitionViolations, 0);
    assert.equal(timing.maxCapacitanceViolations, 1);
    assert.equal(timing.paths.length, 1);
    assert.equal(timing.paths[0].classification, 'reg2reg');
    assert.equal(timing.paths[0].logicDepth, 2);
  });

  it('handles missing SDC timing constraints honestly (never zero-delay timing)', () => {
    const missing = parseOpenStaTimingReport('No paths found.', {
      constraintsProvided: false,
    });
    assert.equal(missing.available, false);
    assert.equal(missing.provenance, 'unavailable');
    assert.equal(missing.constraintsProvided, false);
    assert.equal(missing.setupSlackNs, null);
    assert.equal(missing.criticalPathDelayNs, null);
    assert.ok(missing.missingReason?.toLowerCase().includes('never treated as zero-delay'));
  });

  it('parses OpenSTA report_power tables accurately and refuses to fabricate missing power', () => {
    const powerReport = `Group                  Internal  Switching    Leakage      Total
                          Power      Power      Power      Power (Watts)
----------------------------------------------------------------
Sequential             1.39e-05   8.60e-06   1.50e-07   2.265e-05  41.3%
Combinational          7.90e-06   9.91e-06   1.60e-07   1.797e-05  32.8%
Clock                  7.70e-06   6.40e-06   8.00e-08   1.418e-05  25.9%
----------------------------------------------------------------
Total                  2.95e-05   2.491e-05  3.90e-07   5.480e-05 100.0%`;

    const parsed = parseOpenStaPowerReport(powerReport, {
      hasPowerModels: true,
      assumptions: {
        supplyVoltageV: 1.8,
        operatingTempC: 25,
        clockFrequencyMhz: 100,
        activitySource: 'vcd',
        activityFileRef: 'counter.vcd',
      },
    });
    assert.equal(parsed.available, true);
    assert.equal(parsed.method, 'vector_based');
    assert.equal(parsed.totalPowerUw, 54.8);
    assert.equal(parsed.dynamicPowerUw, 54.41);
    assert.equal(parsed.leakagePowerUw, 0.39);
    assert.equal(parsed.clockNetworkPowerUw, 14.18);

    const noModels = parseOpenStaPowerReport(powerReport, { hasPowerModels: false });
    assert.equal(noModels.available, false);
    assert.equal(noModels.provenance, 'unavailable');
    assert.equal(noModels.method, 'unavailable');
    assert.equal(noModels.totalPowerUw, null);
  });

  it('detects compatible vs incompatible run comparisons accurately', () => {
    const syn = EDUCATIONAL_PPA_REFERENCE_RUNS.find((r) => r.runId === 'edu-cnt4-syn-v1')!;
    const route = EDUCATIONAL_PPA_REFERENCE_RUNS.find((r) => r.runId === 'edu-cnt4-route-v1')!;
    const reg8 = EDUCATIONAL_PPA_REFERENCE_RUNS.find((r) => r.runId === 'edu-reg8-route-v1')!;

    const validCmp = comparePpaRuns(syn, route);
    assert.equal(validCmp.compatibility.compatible, true);
    const areaDelta = validCmp.deltas.find((d) => d.metricKey === 'area_um2');
    assert.ok(areaDelta && areaDelta.delta! > 0);
    assert.equal(areaDelta?.baselineRunId, syn.runId);
    assert.equal(areaDelta?.candidateRunId, route.runId);

    const invalidCompat = checkRunCompatibility(route, reg8);
    assert.equal(invalidCompat.compatible, false);
    assert.ok(invalidCompat.mismatchedFields.includes('designId'));

    // Genuine EDA run vs Educational Reference run must trigger dataSource mismatch warning
    const created = parseAndCreatePpaRun({
      designName: 'up_counter_4bit',
      pdkId: 'sky130A',
      libraryId: 'sky130_fd_sc_hd__tt_025C_1v80',
      constraintRef: 'clk_10ns_100MHz.sdc',
      areaReportText: 'Number of cells: 16\nChip area for module \'\\up_counter_4bit\': 146.39',
    });
    assert.equal(created.ok, true);
    if (created.ok) {
      const mixed = checkRunCompatibility(route, created.run);
      assert.equal(mixed.compatible, false);
      assert.ok(mixed.mismatchedFields.includes('dataSource'));
    }
  });

  it('computes strict Pareto dominance and excludes runs missing selected metrics', () => {
    const postRouteCounterRuns = EDUCATIONAL_PPA_REFERENCE_RUNS.filter(
      (r) => r.lineage.designId === 'up_counter_4bit' && r.stage === 'post_route',
    );
    // Add an incomplete run missing timing to verify clean exclusion without fabrication
    const incompleteRun = {
      ...postRouteCounterRuns[0],
      runId: 'edu-incomplete-no-timing',
      label: 'Incomplete Run Missing Timing',
      timing: {
        ...postRouteCounterRuns[0].timing,
        available: false,
        criticalPathDelayNs: null,
      },
    };

    const pareto = computeParetoFrontier(
      [...postRouteCounterRuns, incompleteRun],
      'area_um2',
      'critical_path_ns',
    );

    assert.equal(pareto.excludedCandidates.length, 1);
    assert.equal(pareto.excludedCandidates[0].runId, 'edu-incomplete-no-timing');
    // Area-focused (158.4, 3.85), Baseline (185.12, 3.14), Speed-focused (224.8, 2.25) are optimal
    // Over-buffered (238.5, 3.52) is dominated!
    assert.ok(pareto.paretoOptimalIds.includes('edu-cnt4-route-area'));
    assert.ok(pareto.paretoOptimalIds.includes('edu-cnt4-route-v1'));
    assert.ok(pareto.paretoOptimalIds.includes('edu-cnt4-route-speed'));
    assert.ok(!pareto.paretoOptimalIds.includes('edu-cnt4-route-dominated'));
    const domPoint = pareto.includedCandidates.find(
      (c) => c.runId === 'edu-cnt4-route-dominated',
    );
    assert.ok(domPoint && domPoint.dominatedByRunIds.includes('edu-cnt4-route-v1'));
    assert.ok(pareto.balancedCandidateId !== null);
  });

  it('generates valid JSON and PDF 1.4 PPA reports with provenance and authority notice', () => {
    const primary = EDUCATIONAL_PPA_REFERENCE_RUNS.find((r) => r.runId === 'edu-cnt4-route-v1')!;
    const syn = EDUCATIONAL_PPA_REFERENCE_RUNS.find((r) => r.runId === 'edu-cnt4-syn-v1')!;
    const cmp = comparePpaRuns(syn, primary);
    const payload = buildPpaReportPayload({
      primaryRun: primary,
      comparisonRuns: [syn],
      comparisons: [cmp],
    });
    assert.equal(payload.engineeringAuthorityNotice, PPA_ENGINEERING_AUTHORITY_NOTICE);
    assert.equal(payload.primaryRun.runId, primary.runId);
    assert.ok(PPA_OPTIMIZATION_CATALOG.length >= 6);

    const pdfBytes = buildPpaPdfReportBytes(payload);
    const pdfText = new TextDecoder().decode(pdfBytes);
    assert.ok(pdfText.startsWith('%PDF-1.4\n'), 'PDF must start with %PDF-1.4 header');
    assert.ok(pdfText.includes('%%EOF'), 'PDF must contain %%EOF trailer');
    assert.ok(pdfText.includes(primary.runId), 'PDF must reference exact primary Run ID');
  });

  it('probes host EDA capabilities honestly without fabricating missing binaries', async () => {
    const caps = await inspectPpaCapabilities();
    assert.equal(caps.supportedCapabilities.areaReportParsing, true);
    assert.equal(caps.supportedCapabilities.timingReportParsing, true);
    assert.equal(caps.supportedCapabilities.powerReportParsing, true);
    assert.equal(caps.tools.length, 4);
    assert.ok(Array.isArray(caps.missingDependencies));
  });
});
