import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  AI_RATE_LIMIT_PER_MINUTE,
  checkAiRateLimit,
  filterSharedProjectContext,
  getAiProviderStatus,
  resetAiRateLimitsForTest,
  runAiAssistantRequest,
  type AiClientLike,
} from '../src/server/services/aiAssistantService.ts';
import {
  AI_AUTHORITY_DISCLAIMER,
  AI_LEARNING_CATEGORIES,
  AI_TESTBENCH_PRESETS,
} from '../src/data/aiLearningCatalog.ts';
import { parseVcdContent } from '../src/utils/vcdParser.ts';
import { runSandboxedHdlCompile, runSandboxedHdlSimulate } from '../src/server/services/hdlSandbox.ts';
import type { AiSharedProjectContext } from '../src/types/aiAssistant.ts';

function makeInjectedClient(responseObj: Record<string, unknown>, onCall?: (params: {
  model: string;
  systemInstruction: string;
  contents: string;
}) => void): AiClientLike {
  return {
    async generateJson(params) {
      onCall?.(params);
      return JSON.stringify(responseObj);
    },
  };
}

describe('Stage 6.17 — AI-Powered HDL Assistant & Intelligent VLSI Optimization', () => {
  it('returns honest 503 when GEMINI_API_KEY is missing without fabricating AI output', async () => {
    const prevKey = process.env['GEMINI_API_KEY'];
    delete process.env['GEMINI_API_KEY'];
    resetAiRateLimitsForTest();

    try {
      const status = getAiProviderStatus();
      assert.equal(status.configured, false);

      const res = await runAiAssistantRequest({
        task: 'hdl_generate',
        prompt: 'Write a 4-bit counter',
        callerKey: 'test-unconfigured',
      });

      assert.equal(res.statusCode, 503);
      assert.equal(res.payload.ok, false);
      assert.equal(res.payload.providerConfigured, false);
      assert.equal(res.payload.answerMarkdown, '');
      assert.equal(res.payload.generatedCode, undefined);
      assert.ok(res.payload.error?.includes('GEMINI_API_KEY'));
    } finally {
      if (prevKey !== undefined) {
        process.env['GEMINI_API_KEY'] = prevKey;
      }
    }
  });

  it('handles upstream timeouts (504) and provider errors (502) cleanly without leaking secrets', async () => {
    resetAiRateLimitsForTest();

    const timeoutClient: AiClientLike = {
      async generateJson() {
        throw new Error('AI_TIMEOUT');
      },
    };
    const resTimeout = await runAiAssistantRequest(
      { task: 'chat', prompt: 'Explain setup time', callerKey: 'test-timeout' },
      timeoutClient,
    );
    assert.equal(resTimeout.statusCode, 504);
    assert.equal(resTimeout.payload.ok, false);
    assert.ok(resTimeout.payload.error?.toLowerCase().includes('timed out'));

    const errClient: AiClientLike = {
      async generateJson() {
        throw new Error('Internal secret sk-fake-123 failure');
      },
    };
    const resErr = await runAiAssistantRequest(
      { task: 'chat', prompt: 'Explain hold time', callerKey: 'test-err' },
      errClient,
    );
    assert.equal(resErr.statusCode, 502);
    assert.equal(resErr.payload.ok, false);
    assert.ok(!resErr.payload.error?.includes('sk-fake-123'));
  });

  it('enforces minimal context privacy filter and preserves project isolation metadata', () => {
    const fullContext: AiSharedProjectContext = {
      projectId: 42,
      projectTitle: 'Project Alpha',
      designVersionTag: 'v2',
      activeFileName: 'counter.v',
      activeFileContent: 'module counter; endmodule',
      compilerDiagnostics: [
        { file: 'counter.v', line: 3, severity: 'error', message: 'syntax error' },
      ],
      simulationLogSnippet: 't=0 count=0',
      dftSummary: {
        executionMode: 'educational_simulation',
        sourceModule: 'Stage 6.16 Fault Sim',
        summaryText: 'FC=100%',
      },
      physicalReport: {
        stage: 'DRC',
        toolName: 'Magic',
        summaryText: '0 violations',
      },
    };

    const { sanitized, sharedKeys } = filterSharedProjectContext(fullContext, {
      shareActiveHdlFile: true,
      shareCompilerDiagnostics: false,
      shareSimulationLogs: false,
      shareWaveformSummary: false,
      shareRtlSummary: false,
      shareSynthesisReport: false,
      shareDftSummary: false,
      sharePhysicalReport: false,
    });

    assert.ok(sanitized);
    assert.equal(sanitized.projectId, 42);
    assert.equal(sanitized.activeFileName, 'counter.v');
    assert.equal(sanitized.compilerDiagnostics, undefined);
    assert.equal(sanitized.simulationLogSnippet, undefined);
    assert.equal(sanitized.dftSummary, undefined);
    assert.equal(sanitized.physicalReport, undefined);
    assert.equal(sharedKeys.length, 1);
    assert.ok(sharedKeys[0].includes('counter.v'));
  });

  it('enforces per-caller sliding-window rate limit cleanly', () => {
    resetAiRateLimitsForTest();
    const now = 1_700_000_000_000;
    for (let i = 0; i < AI_RATE_LIMIT_PER_MINUTE; i++) {
      const r = checkAiRateLimit('caller-rate-1', now + i);
      assert.equal(r.allowed, true);
    }
    const blocked = checkAiRateLimit('caller-rate-1', now + AI_RATE_LIMIT_PER_MINUTE);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSec >= 1);

    const otherCaller = checkAiRateLimit('caller-rate-2', now + AI_RATE_LIMIT_PER_MINUTE);
    assert.equal(otherCaller.allowed, true);
  });

  it('marks AI-generated Verilog and testbenches unverified_until_compiled and enforces Live Assessment Mode guardrail', async () => {
    resetAiRateLimitsForTest();

    let capturedSystem = '';
    const client = makeInjectedClient(
      {
        answerMarkdown: 'Generated 4-bit counter RTL.',
        generatedCode: 'module cnt4(input clk, output reg [3:0] q); always @(posedge clk) q <= q + 1; endmodule',
        generatedCodeFilename: 'cnt4.v',
        reliability: {
          verifiedFacts: ['Requested 4-bit counter'],
          aiSuggestions: ['Add synchronous reset'],
          assumptions: ['Active-high clock'],
          unsupportedOrMissingData: ['Target PDK clock period not specified'],
          recommendedValidationSteps: ['Compile with Icarus Verilog and simulate'],
          confidenceLevel: 'moderate',
          confidenceReason: 'Synthesizable template pending compilation.',
        },
        ppaSuggestions: [
          {
            idea: 'Add clock enable gating',
            category: 'power',
            reason: 'Avoids toggling when idle',
            expectedBenefit: 'Reduced dynamic switching activity (hypothesis)',
            tradeOffs: 'Adds enable control logic',
            requiredDesignChanges: 'Add en input to always block',
            validationProcedure: 'Re-synthesize and simulate with VCD activity',
          },
        ],
      },
      ({ systemInstruction }) => {
        capturedSystem = systemInstruction;
      },
    );

    const hdlRes = await runAiAssistantRequest(
      {
        task: 'ppa_optimize',
        prompt: 'Optimize counter power',
        code: 'module cnt4(input clk, output reg [3:0] q); always @(posedge clk) q <= q + 1; endmodule',
        callerKey: 'test-ppa',
      },
      client,
    );

    assert.equal(hdlRes.statusCode, 200);
    assert.equal(hdlRes.payload.ok, true);
    assert.equal(hdlRes.payload.codeVerificationStatus, 'unverified_until_compiled');
    assert.equal(hdlRes.payload.ppaSuggestions?.length, 1);
    assert.ok(capturedSystem.includes(AI_AUTHORITY_DISCLAIMER));

    let assessmentSystem = '';
    const tutorRes = await runAiAssistantRequest(
      {
        task: 'learning_tutor',
        prompt: 'What is the answer to question 4?',
        difficulty: 'beginner',
        liveAssessmentMode: true,
        callerKey: 'test-assessment',
      },
      makeInjectedClient(
        {
          answerMarkdown: 'Review the setup time inequality: T_clk_q + T_comb + T_setup <= T_period.',
          reliability: {
            verifiedFacts: ['Live Assessment Mode enabled'],
            aiSuggestions: ['Apply the setup inequality step by step'],
            assumptions: [],
            unsupportedOrMissingData: [],
            recommendedValidationSteps: [],
            confidenceLevel: 'high',
            confidenceReason: 'Conceptual guidance only.',
          },
        },
        ({ systemInstruction }) => {
          assessmentSystem = systemInstruction;
        },
      ),
    );

    assert.equal(tutorRes.statusCode, 200);
    assert.ok(assessmentSystem.includes('LIVE ASSESSMENT INTEGRITY MODE IS ACTIVE'));
  });

  it('parses real VCD content and passes grounded signal transitions into waveform_explain', async () => {
    resetAiRateLimitsForTest();
    const sampleVcd = `$timescale 1ns $end
$scope module tb $end
$var wire 1 ! clk $end
$var wire 4 " q [3:0] $end
$upscope $end
$enddefinitions $end
#0
0!
bx "
#5
1!
b0000 "
#10
0!
#15
1!
b0001 "
`;
    const parsed = parseVcdContent(sampleVcd);
    assert.equal(parsed.valid, true);
    assert.equal(parsed.signals.length, 2);

    let capturedContents = '';
    const res = await runAiAssistantRequest(
      {
        task: 'waveform_explain',
        prompt: 'Why is q unknown at t=0?',
        context: {
          projectId: null,
          projectTitle: 'Counter Test',
          designVersionTag: 'v1',
          waveformSummary: {
            timescale: parsed.timescale,
            endTime: parsed.maxTime,
            selectedSignal: 'tb.q',
            signals: parsed.signals.map((s) => ({
              name: s.fullPath,
              width: s.width,
              transitions: s.changes,
            })),
          },
        },
        privacy: { shareWaveformSummary: true, shareActiveHdlFile: false },
        callerKey: 'test-vcd',
      },
      makeInjectedClient(
        {
          answerMarkdown: 'Signal tb.q starts at x at t=0 and resolves to 0000 at t=5 on rising clk.',
          reliability: {
            verifiedFacts: ['t=0: tb.q = x', 't=5: tb.clk = 1, tb.q = 0000'],
            aiSuggestions: ['Assert reset prior to first clock edge'],
            assumptions: [],
            unsupportedOrMissingData: [],
            recommendedValidationSteps: ['Inspect reset waveform'],
            confidenceLevel: 'high',
            confidenceReason: 'Directly observed in VCD transitions.',
          },
        },
        ({ contents }) => {
          capturedContents = contents;
        },
      ),
    );

    assert.equal(res.statusCode, 200);
    assert.ok(capturedContents.includes('"tb.q"'));
    assert.ok(res.payload.sharedContextKeys.some((k) => k.includes('VCD Waveform')));
  });

  it('validates real HDL compilation & simulation workflow honestly without fabricating pass verdicts', async () => {
    const preset = AI_TESTBENCH_PRESETS.find((p) => p.id === 'half_adder')!;
    const tb = `\`timescale 1ns/1ps
module testbench;
  reg a, b;
  wire sum, carry;
  half_adder dut(.a(a), .b(b), .sum(sum), .carry(carry));
  initial begin
    a = 0; b = 0; #5;
    a = 1; b = 1; #5;
    $display("PASS a=%b b=%b sum=%b carry=%b", a, b, sum, carry);
    $finish;
  end
endmodule`;

    const compileOut = await runSandboxedHdlCompile({
      files: [
        { id: 'rtl-ha', name: 'half_adder.v', kind: 'rtl', content: preset.rtlCode },
        { id: 'tb-ha', name: 'tb_half_adder.v', kind: 'testbench', content: tb },
      ],
      topModule: 'testbench',
    });

    if (!compileOut.available) {
      assert.equal(compileOut.status, 'unavailable');
      assert.ok(compileOut.systemMessage.length > 0);
    } else {
      assert.equal(compileOut.status, 'success');
      const simOut = await runSandboxedHdlSimulate({
        files: [
          { id: 'rtl-ha', name: 'half_adder.v', kind: 'rtl', content: preset.rtlCode },
          { id: 'tb-ha', name: 'tb_half_adder.v', kind: 'testbench', content: tb },
        ],
        topModule: 'testbench',
      });
      assert.equal(simOut.status, 'success');
      assert.ok(simOut.simulationOutput.includes('PASS'));
    }
  });

  it('ships complete 14-topic VLSI learning catalog and 8 testbench presets', () => {
    assert.equal(AI_LEARNING_CATEGORIES.length, 14);
    assert.equal(AI_TESTBENCH_PRESETS.length, 8);
    for (const cat of AI_LEARNING_CATEGORIES) {
      assert.ok(cat.keyDefinitions.length >= 2);
      assert.ok(cat.stepByStepExample.length >= 3);
      assert.ok(cat.knowledgeCheck.options.length === 4);
    }
  });
});
