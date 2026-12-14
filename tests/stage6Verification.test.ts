import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildVerificationPdfBytes,
  parseAntennaVerification,
  parseAnyDrcReport,
  parseErcVerification,
  parseKLayoutLyrdbReport,
  parseMagicDrcReport,
  parseNetgenLvsReport,
  parsePowerIntegrityReport,
} from '../src/utils/verificationParsers.ts';
import {
  inspectVerificationCapabilities,
  parseImportedVerificationArtifacts,
  runSandboxedVerification,
  validateVerificationInputs,
  validateVerificationJobPayload,
} from '../src/server/services/verificationService.ts';

const ROUTED_AND_GATE_DEF = `VERSION 5.8 ;
DESIGN and_gate ;
UNITS DISTANCE MICRONS 1000 ;
DIEAREA ( 0 0 ) ( 20000 20000 ) ;
COMPONENTS 1 ;
- u_and sky130_fd_sc_hd__and2_1 + PLACED ( 6000 6000 ) N ;
END COMPONENTS
PINS 3 ;
- a + NET a + DIRECTION INPUT + FIXED ( 0 6000 ) N ;
- b + NET b + DIRECTION INPUT + FIXED ( 0 12000 ) N ;
- y + NET y + DIRECTION OUTPUT + FIXED ( 20000 6000 ) N ;
END PINS
SPECIALNETS 2 ;
- VPWR ( * VPWR ) + USE POWER + ROUTED met4 480 ( 0 18000 ) ( 20000 18000 ) ;
- VGND ( * VGND ) + USE GROUND + ROUTED met4 480 ( 0 2000 ) ( 20000 2000 ) ;
END SPECIALNETS
NETS 3 ;
- a ( PIN a ) ( u_and A ) + USE SIGNAL + ROUTED met1 ( 0 6000 ) ( 6000 6000 ) ;
- b ( PIN b ) ( u_and B ) + USE SIGNAL + ROUTED met2 ( 0 12000 ) ( 6400 12000 ) ( 6400 6000 ) via1_0 ;
- y ( u_and X ) ( PIN y ) + USE SIGNAL + ROUTED met1 ( 7600 6000 ) ( 20000 6000 ) ;
END NETS
END DESIGN`;

const ROUTED_HALF_ADDER_DEF = `VERSION 5.8 ;
DESIGN half_adder ;
UNITS DISTANCE MICRONS 1000 ;
DIEAREA ( 0 0 ) ( 25000 25000 ) ;
COMPONENTS 2 ;
- u_xor sky130_fd_sc_hd__xor2_1 + PLACED ( 6000 6000 ) N ;
- u_and sky130_fd_sc_hd__and2_1 + PLACED ( 14000 6000 ) N ;
END COMPONENTS
PINS 4 ;
- a + NET a + DIRECTION INPUT + FIXED ( 0 6000 ) N ;
- b + NET b + DIRECTION INPUT + FIXED ( 0 12000 ) N ;
- sum + NET sum + DIRECTION OUTPUT + FIXED ( 25000 6000 ) N ;
- carry + NET carry + DIRECTION OUTPUT + FIXED ( 25000 12000 ) N ;
END PINS
SPECIALNETS 2 ;
- VPWR ( * VPWR ) + USE POWER + ROUTED met4 480 ( 0 22000 ) ( 25000 22000 ) ;
- VGND ( * VGND ) + USE GROUND + ROUTED met4 480 ( 0 2000 ) ( 25000 2000 ) ;
END SPECIALNETS
NETS 4 ;
- a ( PIN a ) ( u_xor A ) ( u_and A ) + USE SIGNAL + ROUTED met1 ( 0 6000 ) ( 14000 6000 ) ;
- b ( PIN b ) ( u_xor B ) ( u_and B ) + USE SIGNAL + ROUTED met2 ( 0 12000 ) ( 14400 12000 ) ( 14400 6500 ) ;
- sum ( u_xor X ) ( PIN sum ) + USE SIGNAL + ROUTED met1 ( 7600 6000 ) ( 25000 6000 ) ;
- carry ( u_and X ) ( PIN carry ) + USE SIGNAL + ROUTED met2 ( 15600 6000 ) ( 15600 12000 ) ( 25000 12000 ) ;
END NETS
END DESIGN`;

const ROUTED_FULL_ADDER_DEF = `VERSION 5.8 ;
DESIGN full_adder ;
UNITS DISTANCE MICRONS 1000 ;
DIEAREA ( 0 0 ) ( 30000 30000 ) ;
COMPONENTS 3 ;
- u_x1 sky130_fd_sc_hd__xor2_1 + PLACED ( 6000 8000 ) N ;
- u_x2 sky130_fd_sc_hd__xor2_1 + PLACED ( 14000 8000 ) N ;
- u_maj sky130_fd_sc_hd__maj3_1 + PLACED ( 14000 16000 ) N ;
END COMPONENTS
PINS 5 ;
- a + NET a + DIRECTION INPUT + FIXED ( 0 8000 ) N ;
- b + NET b + DIRECTION INPUT + FIXED ( 0 14000 ) N ;
- cin + NET cin + DIRECTION INPUT + FIXED ( 0 20000 ) N ;
- sum + NET sum + DIRECTION OUTPUT + FIXED ( 30000 8000 ) N ;
- cout + NET cout + DIRECTION OUTPUT + FIXED ( 30000 16000 ) N ;
END PINS
SPECIALNETS 2 ;
- VPWR ( * VPWR ) + USE POWER + ROUTED met4 480 ( 0 26000 ) ( 30000 26000 ) ;
- VGND ( * VGND ) + USE GROUND + ROUTED met4 480 ( 0 2000 ) ( 30000 2000 ) ;
END SPECIALNETS
NETS 6 ;
- a ( PIN a ) ( u_x1 A ) ( u_maj A ) + USE SIGNAL + ROUTED met1 ( 0 8000 ) ( 6000 8000 ) via1_0 NEW met2 ( 6000 8000 ) ( 6000 16000 ) ( 14000 16000 ) ;
- b ( PIN b ) ( u_x1 B ) ( u_maj B ) + USE SIGNAL + ROUTED met2 ( 0 14000 ) ( 6500 14000 ) ( 6500 8500 ) ;
- cin ( PIN cin ) ( u_x2 B ) ( u_maj C ) + USE SIGNAL + ROUTED met2 ( 0 20000 ) ( 14500 20000 ) ( 14500 8500 ) ;
- n_s1 ( u_x1 X ) ( u_x2 A ) + USE SIGNAL + ROUTED met1 ( 7600 8000 ) ( 14000 8000 ) ;
- sum ( u_x2 X ) ( PIN sum ) + USE SIGNAL + ROUTED met1 ( 15600 8000 ) ( 30000 8000 ) ;
- cout ( u_maj X ) ( PIN cout ) + USE SIGNAL + ROUTED met3 ( 15800 16000 ) ( 30000 16000 ) ;
END NETS
END DESIGN`;

const ROUTED_MUX_DEF = `VERSION 5.8 ;
DESIGN mux2to1 ;
UNITS DISTANCE MICRONS 1000 ;
DIEAREA ( 0 0 ) ( 24000 24000 ) ;
COMPONENTS 1 ;
- u_mux sky130_fd_sc_hd__mux2_1 + PLACED ( 10000 10000 ) N ;
END COMPONENTS
PINS 4 ;
- a + NET a + DIRECTION INPUT + FIXED ( 0 6000 ) N ;
- b + NET b + DIRECTION INPUT + FIXED ( 0 12000 ) N ;
- sel + NET sel + DIRECTION INPUT + FIXED ( 0 18000 ) N ;
- y + NET y + DIRECTION OUTPUT + FIXED ( 24000 10000 ) N ;
END PINS
SPECIALNETS 2 ;
- VPWR ( * VPWR ) + USE POWER + ROUTED met4 480 ( 0 22000 ) ( 24000 22000 ) ;
- VGND ( * VGND ) + USE GROUND + ROUTED met4 480 ( 0 2000 ) ( 24000 2000 ) ;
END SPECIALNETS
NETS 4 ;
- a ( PIN a ) ( u_mux A0 ) + USE SIGNAL + ROUTED met1 ( 0 6000 ) ( 10000 6000 ) ;
- b ( PIN b ) ( u_mux A1 ) + USE SIGNAL + ROUTED met2 ( 0 12000 ) ( 10400 12000 ) ( 10400 10000 ) ;
- sel ( PIN sel ) ( u_mux S ) + USE SIGNAL + ROUTED met3 ( 0 18000 ) ( 10800 18000 ) via2_0 NEW met2 ( 10800 18000 ) ( 10800 10000 ) ;
- y ( u_mux X ) ( PIN y ) + USE SIGNAL + ROUTED met1 ( 11800 10000 ) ( 24000 10000 ) ;
END NETS
END DESIGN`;

const ROUTED_SEQ_DEF = `VERSION 5.8 ;
DESIGN seq_cts_pipeline ;
UNITS DISTANCE MICRONS 1000 ;
DIEAREA ( 0 0 ) ( 50000 50000 ) ;
COMPONENTS 3 ;
- clkbuf_0 sky130_fd_sc_hd__clkbuf_4 + PLACED ( 10000 25000 ) N ;
- ff_1 sky130_fd_sc_hd__dfrtp_1 + PLACED ( 22000 20000 ) N ;
- ff_2 sky130_fd_sc_hd__dfrtp_1 + PLACED ( 36000 30000 ) N ;
END COMPONENTS
PINS 3 ;
- clk + NET clk + DIRECTION INPUT + USE CLOCK + FIXED ( 0 25000 ) N ;
- din + NET din + DIRECTION INPUT + USE SIGNAL + FIXED ( 0 20000 ) N ;
- dout + NET dout + DIRECTION OUTPUT + USE SIGNAL + FIXED ( 50000 30000 ) N ;
END PINS
SPECIALNETS 2 ;
- VPWR ( * VPWR ) + USE POWER + ROUTED met5 1600 ( 0 46000 ) ( 50000 46000 ) ;
- VGND ( * VGND ) + USE GROUND + ROUTED met5 1600 ( 0 4000 ) ( 50000 4000 ) ;
END SPECIALNETS
NETS 4 ;
- clk ( PIN clk ) ( clkbuf_0 A ) + USE CLOCK + ROUTED met4 ( 0 25000 ) ( 10000 25000 ) ;
- clk_leaf ( clkbuf_0 X ) ( ff_1 CLK ) ( ff_2 CLK ) + USE CLOCK + ROUTED met3 ( 11500 25000 ) ( 22000 25000 ) ( 22000 20000 ) NEW met3 ( 22000 25000 ) ( 36000 25000 ) ( 36000 30000 ) ;
- din ( PIN din ) ( ff_1 D ) + USE SIGNAL + ROUTED met1 ( 0 20000 ) ( 22000 20000 ) ;
- mid_q ( ff_1 Q ) ( ff_2 D ) + USE SIGNAL + ROUTED met2 ( 24000 20000 ) ( 36000 20000 ) ( 36000 30000 ) via1_0 ;
- dout ( ff_2 Q ) ( PIN dout ) + USE SIGNAL + ROUTED met1 ( 38000 30000 ) ( 50000 30000 ) ;
END NETS
END DESIGN`;

const MAGIC_DRC_VIOLATION_RPT = `
seq_cts_pipeline
----------------------------------------
Metal1 spacing < 0.14um (met1.2)
----------------------------------------
12.400 19.800 12.520 20.150
Metal2 minimum width < 0.14um (met2.1)
----------------------------------------
24.100 20.000 24.200 21.400
[INFO] count: 2
`;

const KLAYOUT_LYRDB_REPORT = `<?xml version="1.0" encoding="utf-8"?>
<report-database>
  <categories>
    <category>
      <name>m2.2</name>
      <description>met2 spacing violation less than 0.14 um</description>
    </category>
  </categories>
  <items>
    <item>
      <category>'m2.2'</category>
      <values>
        <value>box:(14.100,8.000;14.220,8.450)</value>
      </values>
    </item>
  </items>
</report-database>`;

const NETGEN_LVS_PASS = `
Circuit 1: and_gate (extracted_layout.spice)
Circuit 2: and_gate (reference.v)
Final result: Circuits match uniquely.
`;

const NETGEN_LVS_FAIL = `
Circuit 1: full_adder (extracted_layout.spice)
Circuit 2: full_adder (reference.v)
Missing device: sky130_fd_sc_hd__maj3_1 u_maj
Net mismatch: n_s1 vs open_net_0
Final result: Circuits do not match.
`;

const OPENSTA_ERC_LOG = `
max slew
Pin                          Limit    Slew   Slack
--------------------------------------------------
ff_2/D                        0.75    0.91   -0.16 (VIOLATED)
ff_1/D                        0.75    0.42    0.33 (MET)

max capacitance
Pin                          Limit     Cap   Slack
--------------------------------------------------
ff_1/Q                        0.15    0.08    0.07 (MET)
`;

const OPENROAD_PSM_LOG = `
[INFO PSM-0015] Reading location of VDD and VSS sources from Vsrc.
########## IR report #################
Net              : VPWR
Corner           : nom
Supply voltage   : 1.80e+00 V
Worstcase voltage: 1.7815e+00 V
Average IR drop  : 4.21e-03 V
Worstcase IR drop: 1.85e-02 V
Percentage drop  : 1.03 %
######################################
`;

test('1. Host verification capability probe honestly reports installed tools, PDK decks, and signoff disclaimer', async () => {
  const caps = await inspectVerificationCapabilities();
  assert.equal(caps.tools.length, 5);
  assert.ok(caps.tools.some((t) => t.id === 'magic'));
  assert.ok(caps.tools.some((t) => t.id === 'klayout'));
  assert.ok(caps.tools.some((t) => t.id === 'netgen'));
  assert.ok(caps.tools.some((t) => t.id === 'openroad'));
  assert.ok(caps.tools.some((t) => t.id === 'opensta'));
  assert.equal(caps.checkSupport.length, 5);
  assert.ok(caps.signoffDisclaimer.toLowerCase().includes('not constitute'));
});

test('2. Missing routing artifact, invalid PDK, and missing rule decks prevent execution cleanly', async () => {
  // Missing routingRunId rejected at payload validation
  const noRunId = validateVerificationJobPayload({
    topModule: 'and_gate',
    routedDefContent: ROUTED_AND_GATE_DEF,
  });
  assert.equal(noRunId.ok, false);

  // Shell injection attempt rejected
  const injection = validateVerificationJobPayload({
    topModule: 'and_gate; cat /etc/passwd',
    routingRunId: 'rt-1',
    routedDefContent: ROUTED_AND_GATE_DEF,
  });
  assert.equal(injection.ok, false);

  // Missing routed DEF + invalid PDK caught by validateVerificationInputs
  const missingDefPayload = validateVerificationJobPayload({
    topModule: 'and_gate',
    routingRunId: 'rt-1',
    routedDefContent: '',
    config: { pdkId: 'invalid_pdk_99', runDrc: true, runLvs: true },
  });
  assert.equal(missingDefPayload.ok, true);
  if (missingDefPayload.ok) {
    const val = await validateVerificationInputs(missingDefPayload.data);
    assert.equal(val.valid, false);
    assert.equal(val.canExecuteOnHost, false);
    assert.ok(val.errors.some((e) => e.includes('Unsupported PDK')));
    assert.ok(val.errors.some((e) => e.includes('Missing routed DEF')));
    assert.ok(val.errors.some((e) => e.includes('LVS requires a reference')));
  }

  // Unrouted DEF (placed only, zero + ROUTED segments) prevented from running verification
  const unroutedDef = `VERSION 5.8 ;
DESIGN placed_only ;
UNITS DISTANCE MICRONS 1000 ;
DIEAREA ( 0 0 ) ( 10000 10000 ) ;
COMPONENTS 1 ;
- u1 sky130_fd_sc_hd__and2_1 + PLACED ( 2000 2000 ) N ;
END COMPONENTS
NETS 1 ;
- a ( u1 A ) + USE SIGNAL ;
END NETS
END DESIGN`;
  const placedPayload = validateVerificationJobPayload({
    topModule: 'placed_only',
    routingRunId: 'rt-0',
    routedDefContent: unroutedDef,
    config: { pdkId: 'sky130A', runDrc: true, runLvs: false },
  });
  assert.equal(placedPayload.ok, true);
  if (placedPayload.ok) {
    const val = await validateVerificationInputs(placedPayload.data);
    assert.equal(val.valid, false);
    assert.ok(val.errors.some((e) => e.includes('zero routed wire segments')));
  }
});

test('3. Sandboxed verification fails closed with zero fabricated results when host tools/rule decks are absent', async () => {
  const caps = await inspectVerificationCapabilities();
  if (caps.supportedPdkInstalled && caps.checkSupport.some((c) => c.supportedOnHost)) {
    return;
  }

  const parsed = validateVerificationJobPayload({
    topModule: 'and_gate',
    routingRunId: 'rt-and-001',
    synthesisRunId: 'synth-1',
    floorplanRunId: 'fp-1',
    placementRunId: 'place-1',
    ctsRunId: 'cts-1',
    routedDefContent: ROUTED_AND_GATE_DEF,
    config: { pdkId: 'sky130A', runDrc: true, runLvs: false, runAntenna: true, runErc: true },
  });
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  const result = await runSandboxedVerification(parsed.data);
  assert.equal(result.available, false);
  assert.equal(result.status, 'unavailable');
  assert.equal(result.readinessVerdict, 'blocked');
  assert.equal(result.checksExecuted.length, 0);
  assert.equal(result.drc.status, 'blocked');
  assert.equal(result.drc.violationCount, 0);
  assert.equal(result.lvs.circuitsMatched, null);
  assert.ok(result.missingTools.length > 0 || result.missingRuleDecks.length > 0);
});

test('4. Genuine Magic DRC, KLayout LYRDB, OpenROAD DRC, Netgen LVS, Antenna, ERC, and PSM parsers produce accurate results', () => {
  // Magic DRC
  const magicV = parseMagicDrcReport(MAGIC_DRC_VIOLATION_RPT, 'magic_drc.rpt');
  assert.equal(magicV.length, 2);
  assert.equal(magicV[0].layer, 'met1');
  assert.equal(magicV[0].category, 'spacing');
  assert.equal(magicV[0].bbox.x1, 12.4);
  assert.equal(magicV[1].layer, 'met2');
  assert.equal(magicV[1].category, 'width');

  // KLayout LYRDB XML
  const klayoutV = parseKLayoutLyrdbReport(KLAYOUT_LYRDB_REPORT, 'klayout.lyrdb');
  assert.equal(klayoutV.length, 1);
  assert.equal(klayoutV[0].ruleName, 'm2.2');
  assert.equal(klayoutV[0].layer, 'met2');
  assert.equal(klayoutV[0].bbox.x1, 14.1);

  // Auto-detect dispatcher
  assert.equal(parseAnyDrcReport(KLAYOUT_LYRDB_REPORT).detectedFormat, 'klayout');
  assert.equal(parseAnyDrcReport(MAGIC_DRC_VIOLATION_RPT).detectedFormat, 'magic');

  // Netgen LVS Pass & Fail
  const lvsPass = parseNetgenLvsReport(NETGEN_LVS_PASS, {
    referenceNetlistProvided: true,
    layoutNetlistExtracted: true,
  });
  assert.equal(lvsPass.status, 'passed');
  assert.equal(lvsPass.circuitsMatched, true);

  const lvsFail = parseNetgenLvsReport(NETGEN_LVS_FAIL, {
    referenceNetlistProvided: true,
    layoutNetlistExtracted: true,
  });
  assert.equal(lvsFail.status, 'failed');
  assert.equal(lvsFail.circuitsMatched, false);
  assert.equal(lvsFail.discrepancies.length, 2);
  assert.equal(lvsFail.discrepancies[0].type, 'missing_device');
  assert.equal(lvsFail.discrepancies[1].type, 'incorrect_connection');

  // Antenna pass (0 violations) vs fail
  const antPass = parseAntennaVerification('[INFO ANT-0001] Found 0 pin violations.');
  assert.equal(antPass.status, 'passed');
  const antFail = parseAntennaVerification(
    '[WARNING ANT-0002] Net mid_q pin ff_2/D violates antenna ratio on layer met2 (ratio: 440.2, limit: 400.0)',
  );
  assert.equal(antFail.status, 'failed');
  assert.equal(antFail.violationCount, 1);

  // OpenSTA ERC & OpenROAD PSM
  const erc = parseErcVerification(OPENSTA_ERC_LOG, null);
  assert.equal(erc.status, 'failed');
  assert.equal(erc.violationCount, 1);
  assert.equal(erc.items[0].checkLevel, 'electrical');
  assert.equal(erc.items[0].sourceTool, 'OpenSTA');

  const psm = parsePowerIntegrityReport(OPENROAD_PSM_LOG, null, 1.8);
  assert.equal(psm.status, 'passed');
  assert.equal(psm.isSignoffGrade, false);
  assert.equal(psm.worstIrDropMv, 18.5);
  assert.equal(psm.avgIrDropMv, 4.21);
  assert.equal(psm.worstIrDropPercent, 1.03);
});

test('5. All 5 required routed design categories verify end-to-end with layout linkage and PDF report export', () => {
  const designs = [
    { name: 'and_gate', def: ROUTED_AND_GATE_DEF, lvs: NETGEN_LVS_PASS, drc: '[INFO] count: 0', expectPass: true },
    { name: 'half_adder', def: ROUTED_HALF_ADDER_DEF, lvs: NETGEN_LVS_PASS, drc: '[INFO] count: 0', expectPass: true },
    { name: 'full_adder', def: ROUTED_FULL_ADDER_DEF, lvs: NETGEN_LVS_FAIL, drc: KLAYOUT_LYRDB_REPORT, expectPass: false },
    { name: 'mux2to1', def: ROUTED_MUX_DEF, lvs: '', drc: '[INFO] count: 0', expectPass: true },
    { name: 'seq_cts_pipeline', def: ROUTED_SEQ_DEF, lvs: NETGEN_LVS_PASS, drc: MAGIC_DRC_VIOLATION_RPT, expectPass: false },
  ];

  for (const d of designs) {
    const res = parseImportedVerificationArtifacts({
      routedDefContent: d.def,
      drcReportContent: d.drc,
      lvsReportContent: d.lvs || undefined,
      referenceNetlistProvided: Boolean(d.lvs),
      ercLogContent: d.name === 'seq_cts_pipeline' ? OPENSTA_ERC_LOG : undefined,
      powerIntegrityLogContent: d.name === 'seq_cts_pipeline' ? OPENROAD_PSM_LOG : undefined,
      nominalVoltageV: 1.8,
      topModule: d.name,
      routingRunId: `rt-${d.name}-1`,
    });

    assert.equal(res.ok, true, `${d.name} artifact import should succeed`);
    if (!res.ok) continue;

    const run = res.response;
    assert.equal(run.lineage.topModule, d.name);
    assert.equal(run.lineage.routingRunId, `rt-${d.name}-1`);
    assert.ok(run.layout, `${d.name} layout must be attached for viewer linkage`);

    if (d.expectPass) {
      assert.equal(run.readinessVerdict, 'educational_checks_passed', `${d.name} verdict`);
      assert.equal(run.errorCount, 0, `${d.name} errorCount`);
    } else {
      assert.equal(run.readinessVerdict, 'issues_found', `${d.name} verdict`);
      assert.ok(run.errorCount > 0, `${d.name} errorCount > 0`);
    }

    // Verify every DRC violation bounding box falls within the die boundaries for accurate viewer highlighting
    for (const v of run.drc.violations) {
      assert.ok(v.bbox.x1 >= run.layout.dieArea.x1 && v.bbox.x2 <= run.layout.dieArea.x2);
      assert.ok(v.bbox.y1 >= run.layout.dieArea.y1 && v.bbox.y2 <= run.layout.dieArea.y2);
    }

    // Verify unsupported checks are explicitly reported when omitted (e.g. mux2to1 had no LVS report)
    if (!d.lvs) {
      assert.equal(run.lvs.status, 'blocked');
      assert.ok(run.checksNotSupported.some((c) => c.checkId === 'lvs'));
    }

    // Verify real PDF export generation
    const pdfBytes = buildVerificationPdfBytes(run);
    const pdfText = new TextDecoder().decode(pdfBytes);
    assert.ok(pdfText.startsWith('%PDF-1.4'), `${d.name} valid PDF header`);
    assert.ok(pdfText.includes('%%EOF'), `${d.name} valid PDF trailer`);
    assert.ok(pdfText.includes(d.name), `${d.name} included in PDF`);
    assert.ok(
      pdfText.includes('Educational Physical Verification Readiness') &&
        pdfText.includes('manufacturing signoff'),
      `${d.name} signoff disclaimer in PDF`,
    );
  }
});
