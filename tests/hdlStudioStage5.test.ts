import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SAMPLE_TESTBENCHES,
  VERILOG_DESIGN_TEMPLATES,
} from '../src/data/hdl/templates.ts';
import {
  analyzeVerilogSource,
  convertCombinationalVerilogToCircuitGraph,
  generateTestbenchForModule,
} from '../src/utils/hdlAnalyzer.ts';
import {
  parseHdlProjectBundle,
  serializeHdlProjectBundle,
} from '../src/utils/hdlProjectSerialization.ts';
import {
  formatVectorDisplay,
  getSignalValueAtTime,
  parseVcdContent,
} from '../src/utils/vcdParser.ts';
import {
  assertConfinedPath,
  buildIcarusCompileArgs,
  parseIcarusDiagnostics,
  runSandboxedHdlCompile,
  runSandboxedHdlSimulate,
  sanitizeCompilerText,
  validateHdlJobPayload,
} from '../src/server/services/hdlSandbox.ts';

test('All 15 Verilog design templates parse cleanly with zero errors and valid ports', () => {
  assert.equal(VERILOG_DESIGN_TEMPLATES.length, 15);
  for (const tpl of VERILOG_DESIGN_TEMPLATES) {
    const res = analyzeVerilogSource(tpl.code, tpl.fileName);
    const errors = res.diagnostics.filter((d) => d.severity === 'error');
    assert.equal(
      errors.length,
      0,
      `Template ${tpl.id} produced unexpected syntax errors: ${JSON.stringify(errors)}`,
    );
    assert.ok(res.parsedModule, `Template ${tpl.id} should parse module interface`);
    assert.equal(res.parsedModule.moduleName, tpl.moduleName);
    assert.ok(res.parsedModule.ports.length >= 2, `Template ${tpl.id} should expose ports`);

    assert.ok(
      tpl.testbenchCode.includes('$dumpfile') && tpl.testbenchCode.includes('$finish'),
      `Template ${tpl.id} paired testbench should include $dumpfile and $finish`,
    );
  }
});

test('Sample testbenches include stimulus, $monitor/$display, and $finish', () => {
  assert.equal(SAMPLE_TESTBENCHES.length, 4);
  for (const tb of SAMPLE_TESTBENCHES) {
    const res = analyzeVerilogSource(tb.code, tb.fileName);
    assert.equal(res.diagnostics.filter((d) => d.severity === 'error').length, 0);
    assert.ok(tb.code.includes('$monitor'));
    assert.ok(tb.code.includes('$finish'));
  }
});

test('hdlAnalyzer detects syntax errors, missing endmodule, and extracts multi-module DUTs', () => {
  const broken = `module broken_alu (\n  input wire a,\n  output wire y\n);\n  assign y = ~a\n  always @(*) begin\n    if (a) y = 1;\n`;
  const res = analyzeVerilogSource(broken, 'broken.v');
  const errorMessages = res.diagnostics.map((d) => d.message).join(' | ');
  assert.ok(errorMessages.includes('semicolon'));
  assert.ok(errorMessages.includes('endmodule'));
  assert.ok(errorMessages.includes('begin'));

  const valid = analyzeVerilogSource(VERILOG_DESIGN_TEMPLATES[7].code, 'half_adder.v');
  assert.ok(valid.parsedModule);
  const tb = generateTestbenchForModule(valid.parsedModule);
  assert.ok(tb.includes('half_adder dut'));
  assert.ok(tb.includes('.sum(sum)'));
  assert.ok(tb.includes('.carry(carry)'));
});

test('Code-to-Circuit bridge converts basic combinational gates and skips sequential modules', () => {
  const andAnalysis = analyzeVerilogSource(VERILOG_DESIGN_TEMPLATES[0].code);
  assert.ok(andAnalysis.parsedModule);
  const graph = convertCombinationalVerilogToCircuitGraph(andAnalysis.parsedModule);
  assert.ok(graph, 'AND gate Verilog should convert to CircuitGraph');
  assert.ok(graph.nodes.some((n) => n.kind === 'GATE' && n.gateType === 'AND'));
  assert.ok(graph.nodes.some((n) => n.kind === 'INPUT'));
  assert.ok(graph.nodes.some((n) => n.kind === 'OUTPUT'));

  const counterAnalysis = analyzeVerilogSource(VERILOG_DESIGN_TEMPLATES[14].code);
  assert.ok(counterAnalysis.parsedModule);
  const seqGraph = convertCombinationalVerilogToCircuitGraph(counterAnalysis.parsedModule);
  assert.equal(seqGraph, null, 'Sequential multi-bit counter requires Yosys synthesis (Planned)');
});

test('IEEE 1364 VCD parser handles scalar, multi-bit vectors, scopes, cursor lookup, and invalid VCDs', () => {
  const vcdSample = [
    '$date Mon Dec 13 2026 $end',
    '$timescale 1ns $end',
    '$scope module testbench $end',
    '$var wire 1 ! clk $end',
    '$var reg 4 " count [3:0] $end',
    '$upscope $end',
    '$enddefinitions $end',
    '#0',
    '0!',
    'b0000 "',
    '#5',
    '1!',
    'b0001 "',
    '#10',
    '0!',
    'b0010 "',
  ].join('\n');

  const parsed = parseVcdContent(vcdSample);
  assert.equal(parsed.valid, true);
  assert.equal(parsed.timescale, '1ns');
  assert.equal(parsed.maxTime, 10);
  assert.equal(parsed.signals.length, 2);
  assert.equal(parsed.signals[1].fullPath, 'testbench.count');
  assert.equal(parsed.signals[1].width, 4);

  assert.equal(getSignalValueAtTime(parsed.signals[0], 5), '1');
  assert.equal(getSignalValueAtTime(parsed.signals[1], 7), '0001');
  assert.equal(formatVectorDisplay(getSignalValueAtTime(parsed.signals[1], 10), 4), '0x2');

  const invalid = parseVcdContent('not a waveform file');
  assert.equal(invalid.valid, false);
  assert.ok(invalid.error);
});

test('HDL sandbox rejects path traversal, invalid filenames, and sanitizes paths cleanly', () => {
  const traversal = validateHdlJobPayload({
    files: [{ name: '../../etc/passwd.v', kind: 'rtl', content: 'module x; endmodule' }],
  });
  assert.equal(traversal.ok, false);

  const nonVerilog = validateHdlJobPayload({
    files: [{ name: 'run.sh', kind: 'rtl', content: 'echo hack' }],
  });
  assert.equal(nonVerilog.ok, false);

  const badModule = validateHdlJobPayload({
    topModule: 'top; rm -rf /',
    files: [{ name: 'design.v', kind: 'rtl', content: 'module top; endmodule' }],
  });
  assert.equal(badModule.ok, false);

  assert.throws(() => assertConfinedPath('/tmp/vlsi-hdl-abc', '../escape.v'));
  const sanitized = sanitizeCompilerText(
    '/tmp/vlsi-hdl-xyz123/design.v:4: error: syntax error',
    '/tmp/vlsi-hdl-xyz123',
  );
  assert.equal(sanitized, 'design.v:4: error: syntax error');
});

test('Icarus Verilog diagnostic parser and argument builder handle compile & elaboration errors', () => {
  const args = buildIcarusCompileArgs(['design.v', 'testbench.v'], 'design.vvp', 'testbench');
  assert.deepEqual(args, ['-Wall', '-g2005', '-o', 'design.vvp', '-s', 'testbench', 'design.v', 'testbench.v']);

  const sampleErr = [
    'design.v:14: error: syntax error',
    'design.v:18: warning: Port width mismatch on port y',
    'testbench.v:6: error: Unknown module type: foo_missing',
  ].join('\n');

  const parsed = parseIcarusDiagnostics(sampleErr, 'compile');
  assert.equal(parsed.errors.length, 2);
  assert.equal(parsed.warnings.length, 1);
  assert.equal(parsed.errors[0].phase, 'compile');
  assert.equal(parsed.errors[0].line, 14);
  assert.equal(parsed.errors[1].phase, 'elaboration');
});

test('Backend compile & simulate report honest unavailable status when iverilog/vvp absent', async () => {
  const validInput = validateHdlJobPayload({
    topModule: 'and_gate',
    files: [
      { name: 'design.v', kind: 'rtl', content: VERILOG_DESIGN_TEMPLATES[0].code },
      { name: 'testbench.v', kind: 'testbench', content: VERILOG_DESIGN_TEMPLATES[0].testbenchCode },
    ],
  });
  assert.equal(validInput.ok, true);
  if (!validInput.ok) return;

  const compileRes = await runSandboxedHdlCompile(validInput.data);
  if (!compileRes.available) {
    assert.equal(compileRes.status, 'unavailable');
    assert.equal(compileRes.phase, 'unavailable');
    assert.ok(compileRes.missingTools.includes('iverilog'));
    assert.ok(compileRes.setupInstructions.length > 0);
  }

  const simRes = await runSandboxedHdlSimulate(validInput.data);
  if (!simRes.available) {
    assert.equal(simRes.status, 'unavailable');
    assert.equal(simRes.vcdContent, null);
    assert.equal(simRes.simulationOutput, '');
  }
});

test('Multi-file HDL project export and import round-trips cleanly', () => {
  const original = {
    title: 'Multi-Module Adder',
    description: 'Two design files and a testbench',
    topModule: 'full_adder',
    files: [
      {
        id: 'f1',
        name: 'half_adder.v',
        kind: 'rtl' as const,
        content: VERILOG_DESIGN_TEMPLATES[7].code,
      },
      {
        id: 'f2',
        name: 'design.v',
        kind: 'rtl' as const,
        content: VERILOG_DESIGN_TEMPLATES[8].code,
      },
      {
        id: 'f3',
        name: 'testbench.v',
        kind: 'testbench' as const,
        content: VERILOG_DESIGN_TEMPLATES[8].testbenchCode,
      },
    ],
  };

  const json = serializeHdlProjectBundle(original);
  const restored = parseHdlProjectBundle(json);
  assert.ok(restored);
  assert.equal(restored.title, original.title);
  assert.equal(restored.topModule, 'full_adder');
  assert.equal(restored.files.length, 3);
  assert.equal(restored.files[0].name, 'half_adder.v');
});
