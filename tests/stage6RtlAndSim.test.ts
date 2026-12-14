import assert from 'node:assert/strict';
import test from 'node:test';
import { STAGE6_RTL_EXAMPLES } from '../src/data/rtl/simulationExamples.ts';
import {
  getHdlBackendStatus,
  runSandboxedHdlCompile,
  runSandboxedHdlSimulate,
  stopSandboxedHdlJob,
  validateHdlJobPayload,
} from '../src/server/services/hdlSandbox.ts';
import {
  clearRtlCache,
  runSandboxedYosysRtl,
} from '../src/server/services/rtlYosysService.ts';
import {
  extractVectorBitChanges,
  getSignalValueAtTime,
  parseVcdContent,
} from '../src/utils/vcdParser.ts';

test('Stage 6 EDA backend detects iverilog, vvp, and yosys installed', async () => {
  const status = await getHdlBackendStatus();
  assert.equal(status.iverilogInstalled, true);
  assert.equal(status.vvpInstalled, true);
  assert.equal(status.yosysInstalled, true);
  assert.equal(status.sandboxAvailable, true);
});

test('Stage 6 all 10 Verilog examples pass real Yosys RTL elaboration, Icarus compilation, VCD simulation, and self-checks', async () => {
  clearRtlCache();

  for (const example of STAGE6_RTL_EXAMPLES) {
    const validated = validateHdlJobPayload({
      topModule: example.topModule,
      files: example.files,
    });
    assert.equal(validated.ok, true, `Validation failed for ${example.id}`);
    if (!validated.ok) continue;

    // 1. Real Yosys RTL Netlist Generation
    const rtl = await runSandboxedYosysRtl(validated.data, { flatten: false });
    assert.equal(rtl.available, true, `${example.id}: yosys unavailable`);
    assert.equal(rtl.status, 'success', `${example.id}: RTL error: ${rtl.systemMessage}`);
    assert.equal(rtl.topModule, example.topModule);
    assert.ok(rtl.modules[example.topModule], `${example.id}: missing topModule data`);
    assert.ok(rtl.modules[example.topModule].ports.length >= 2);
    assert.ok(rtl.modules[example.topModule].cells.length >= 1);
    assert.ok(rtl.modules[example.topModule].edges.length >= 1);

    // 2. Real Icarus Verilog Simulation + VCD Generation
    const simValidated = validateHdlJobPayload({
      topModule: example.testbenchTop,
      files: example.files,
    });
    assert.equal(simValidated.ok, true);
    if (!simValidated.ok) continue;

    const sim = await runSandboxedHdlSimulate(simValidated.data);
    assert.equal(sim.available, true, `${example.id}: simulator unavailable`);
    assert.equal(sim.status, 'success', `${example.id}: simulation failed: ${sim.rawOutput}`);
    assert.match(sim.simulationOutput, /PASS:/, `${example.id}: testbench did not print PASS`);
    assert.ok(sim.vcdContent && sim.vcdContent.length > 0, `${example.id}: missing VCD content`);

    const vcd = parseVcdContent(sim.vcdContent);
    assert.equal(vcd.valid, true, `${example.id}: invalid VCD: ${vcd.error}`);
    assert.ok(vcd.signals.length >= 2, `${example.id}: expected >= 2 VCD signals`);
  }
});

test('Stage 6 preserves hierarchical child module instances for Full Adder and 4:1 MUX and supports caching', async () => {
  clearRtlCache();
  const fullAdder = STAGE6_RTL_EXAMPLES.find((e) => e.id === 'full-adder')!;
  const validated = validateHdlJobPayload({
    topModule: fullAdder.topModule,
    files: fullAdder.files,
  });
  assert.equal(validated.ok, true);
  if (!validated.ok) return;

  const rtl1 = await runSandboxedYosysRtl(validated.data, { flatten: false });
  assert.equal(rtl1.status, 'success');
  assert.equal(rtl1.cached, false);
  assert.ok(rtl1.modules.full_adder);
  assert.ok(rtl1.modules.half_adder);
  assert.equal(rtl1.modules.full_adder.stats.instanceCount, 2);
  assert.equal(rtl1.hierarchy?.moduleName, 'full_adder');
  assert.equal(rtl1.hierarchy?.children.length, 2);
  assert.equal(rtl1.hierarchy?.children[0].moduleName, 'half_adder');

  // Cached hit on identical source
  const rtl2 = await runSandboxedYosysRtl(validated.data, { flatten: false });
  assert.equal(rtl2.cached, true);
  assert.equal(rtl2.revisionHash, rtl1.revisionHash);

  // Flattened mode dissolves child module boundaries
  const rtlFlat = await runSandboxedYosysRtl(validated.data, { flatten: true });
  assert.equal(rtlFlat.status, 'success');
  assert.equal(rtlFlat.flattened, true);
  assert.equal(rtlFlat.modules.full_adder.stats.instanceCount, 0);
});

test('Stage 6 4-bit counter extracts multi-bit bus RTL and expandable VCD bit traces', async () => {
  const counterEx = STAGE6_RTL_EXAMPLES.find((e) => e.id === 'counter-4bit')!;
  const rtlInput = validateHdlJobPayload({
    topModule: counterEx.topModule,
    files: counterEx.files,
  });
  assert.equal(rtlInput.ok, true);
  if (!rtlInput.ok) return;

  const rtl = await runSandboxedYosysRtl(rtlInput.data);
  assert.equal(rtl.status, 'success');
  const mod = rtl.modules.up_counter_4bit;
  assert.ok(mod.stats.registerCount >= 1);
  assert.ok(mod.edges.some((e) => e.width === 4 && e.netName === 'count'));

  const simInput = validateHdlJobPayload({
    topModule: counterEx.testbenchTop,
    files: counterEx.files,
  });
  assert.equal(simInput.ok, true);
  if (!simInput.ok) return;

  const sim = await runSandboxedHdlSimulate(simInput.data);
  assert.equal(sim.status, 'success');
  const vcd = parseVcdContent(sim.vcdContent!);
  assert.equal(vcd.valid, true);

  const countSig = vcd.signals.find((s) => s.name === 'count' && s.width === 4);
  const overflowSig = vcd.signals.find((s) => s.name === 'overflow' && s.width === 1);
  assert.ok(countSig, 'Expected 4-bit count signal in VCD');
  assert.ok(overflowSig, 'Expected overflow signal in VCD');
  const bit0Changes = extractVectorBitChanges(countSig, 0);
  assert.ok(bit0Changes.length >= 16, 'Expected LSB of counter to toggle 16+ times');
  assert.equal(getSignalValueAtTime(countSig, 0), 'xxxx');
  assert.equal(getSignalValueAtTime(countSig, 6000), '0000');
  assert.equal(getSignalValueAtTime(countSig, 46000), '0100');
  assert.equal(getSignalValueAtTime(countSig, 156000), '1111');
  assert.equal(getSignalValueAtTime(overflowSig, 156000), '1');
});

test('Stage 6 rejects syntax errors cleanly without leaking temp sandbox paths and blocks traversal', async () => {
  const badTraversal = validateHdlJobPayload({
    topModule: 'top',
    files: [{ id: '1', name: '../evil.v', kind: 'rtl', content: 'module a; endmodule' }],
  });
  assert.equal(badTraversal.ok, false);

  const brokenInput = validateHdlJobPayload({
    topModule: 'broken_mod',
    files: [
      {
        id: 'rtl-bad',
        name: 'design.v',
        kind: 'rtl',
        content: 'module broken_mod(input wire a, output wire y);\n  assign y = a & ;\nendmodule\n',
      },
    ],
  });
  assert.equal(brokenInput.ok, true);
  if (!brokenInput.ok) return;

  const [compileRes, rtlRes] = await Promise.all([
    runSandboxedHdlCompile(brokenInput.data),
    runSandboxedYosysRtl(brokenInput.data),
  ]);

  assert.equal(compileRes.status, 'error');
  assert.ok(compileRes.errors.length >= 1);
  assert.equal(rtlRes.status, 'error');
  assert.ok(rtlRes.errors.length >= 1);
  assert.equal(/\/tmp\/vlsi-/.test(rtlRes.rawOutput), false);
});

test('Stage 6 Stop Simulation cancels an active infinite simulation job cleanly', async () => {
  const loopInput = validateHdlJobPayload({
    topModule: 'loop_tb',
    files: [
      {
        id: 'tb-loop',
        name: 'testbench.v',
        kind: 'testbench',
        content: '`timescale 1ns/1ps\nmodule loop_tb;\n  reg clk = 0;\n  always #5 clk = ~clk;\n  initial begin\n    forever #10 clk = ~clk;\n  end\nendmodule\n',
      },
    ],
  });
  assert.equal(loopInput.ok, true);
  if (!loopInput.ok) return;

  const jobId = `stop-test-${Date.now()}`;
  const simPromise = runSandboxedHdlSimulate(loopInput.data, jobId);

  setTimeout(() => {
    stopSandboxedHdlJob(jobId);
  }, 200);

  const res = await simPromise;
  assert.equal(res.stopped, true);
  assert.equal(res.status, 'error');
  assert.match(res.systemMessage, /stopped by user/i);
});
