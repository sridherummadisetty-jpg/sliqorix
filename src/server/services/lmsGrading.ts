import { evaluateCircuit } from '../../engine/digitalLogic/evaluator.ts';
import { validateCircuit } from '../../engine/digitalLogic/validator.ts';
import type { CircuitGraph, LogicBit } from '../../engine/digitalLogic/types.ts';
import type {
  CircuitAssessmentConfig,
  HdlAssessmentConfig,
  LmsAssessmentFeedbackItem,
  LmsAttemptStatus,
  LmsEvaluationSource,
  LmsQuestionType,
} from '../../types/lms.ts';
import { runSandboxedHdlSimulate } from './hdlSandbox.ts';

export interface GraderQuestionRow {
  id: number;
  questionType: LmsQuestionType;
  prompt: string;
  optionsJson: string;
  correctAnswerJson: string;
  points: number;
  explanation: string;
  topicTag: string;
}

export interface AutomatedGradeResult {
  status: LmsAttemptStatus;
  evaluationSource: LmsEvaluationSource;
  scorePercent: number;
  earnedPoints: number;
  totalPoints: number;
  feedback: LmsAssessmentFeedbackItem[];
  executionLog: string;
}

function safeParseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function gradeObjectiveAssessment(
  questions: GraderQuestionRow[],
  submittedAnswers: Record<string, unknown>,
  passingPercent: number,
  showAnswersAfterSubmit: boolean,
): AutomatedGradeResult {
  let earnedPoints = 0;
  let totalPoints = 0;
  const feedback: LmsAssessmentFeedbackItem[] = [];

  for (const q of questions) {
    totalPoints += q.points;
    const rawAns = submittedAnswers[String(q.id)];
    const expected = safeParseJson<{
      selectedIndex?: number;
      booleanValue?: boolean;
      acceptedStrings?: string[];
      numericValue?: number;
      tolerance?: number;
    }>(q.correctAnswerJson, {});
    const options = safeParseJson<string[]>(q.optionsJson, []);

    let isCorrect = false;
    let correctDisplay: string | undefined;

    if (q.questionType === 'mcq') {
      const idx = typeof rawAns === 'number' ? rawAns : Number(rawAns);
      isCorrect = Number.isInteger(idx) && idx === expected.selectedIndex;
      if (typeof expected.selectedIndex === 'number') {
        correctDisplay = options[expected.selectedIndex] ?? `Option ${expected.selectedIndex + 1}`;
      }
    } else if (q.questionType === 'true_false') {
      let boolAns: boolean | null = null;
      if (typeof rawAns === 'boolean') boolAns = rawAns;
      else if (rawAns === 0 || rawAns === 'true' || rawAns === 'True') boolAns = true;
      else if (rawAns === 1 || rawAns === 'false' || rawAns === 'False') boolAns = false;
      isCorrect = boolAns !== null && boolAns === expected.booleanValue;
      correctDisplay = expected.booleanValue ? 'True' : 'False';
    } else if (q.questionType === 'fill_blank') {
      const normalized = typeof rawAns === 'string' ? rawAns.trim().toLowerCase() : '';
      const accepted = (expected.acceptedStrings ?? []).map((s) => s.trim().toLowerCase());
      isCorrect = normalized.length > 0 && accepted.includes(normalized);
      correctDisplay = expected.acceptedStrings?.[0];
    } else if (q.questionType === 'numerical') {
      const parsed = typeof rawAns === 'number' ? rawAns : Number(String(rawAns ?? '').trim());
      const tol = typeof expected.tolerance === 'number' ? expected.tolerance : 0.01;
      isCorrect =
        Number.isFinite(parsed) &&
        typeof expected.numericValue === 'number' &&
        Math.abs(parsed - expected.numericValue) <= tol;
      correctDisplay =
        typeof expected.numericValue === 'number' ? String(expected.numericValue) : undefined;
    }

    const qEarned = isCorrect ? q.points : 0;
    earnedPoints += qEarned;

    feedback.push({
      questionId: q.id,
      label: q.topicTag,
      correct: isCorrect,
      earnedPoints: qEarned,
      maxPoints: q.points,
      explanation: q.explanation,
      ...(showAnswersAfterSubmit && correctDisplay ? { correctAnswerDisplay: correctDisplay } : {}),
    });
  }

  const scorePercent = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
  const passed = scorePercent >= passingPercent;

  return {
    status: passed ? 'passed' : 'failed',
    evaluationSource: 'automated',
    scorePercent,
    earnedPoints,
    totalPoints,
    feedback,
    executionLog: `Server-side automated grading completed: ${earnedPoints}/${totalPoints} pts (${scorePercent}%). Passing threshold: ${passingPercent}%.`,
  };
}

export function evaluateHdlSimulationOutput(
  simAvailable: boolean,
  simStatus: 'success' | 'error' | 'unavailable',
  simulationOutput: string,
  compileLog: string,
  config: HdlAssessmentConfig,
  passingPercent: number,
): AutomatedGradeResult {
  if (!simAvailable || simStatus === 'unavailable') {
    return {
      status: 'tool_unavailable',
      evaluationSource: 'automated',
      scorePercent: 0,
      earnedPoints: 0,
      totalPoints: 100,
      feedback: [
        {
          label: 'HDL Simulation Backend Unavailable',
          correct: false,
          earnedPoints: 0,
          maxPoints: 100,
          explanation:
            'Icarus Verilog (iverilog / vvp) is not installed on this server environment. No score was awarded because real functional simulation could not run.',
        },
      ],
      executionLog:
        'Backend HDL simulator unavailable (iverilog/vvp missing). No simulated pass or credit granted.',
    };
  }

  if (simStatus === 'error') {
    return {
      status: 'failed',
      evaluationSource: 'automated',
      scorePercent: 0,
      earnedPoints: 0,
      totalPoints: 100,
      feedback: [
        {
          label: 'Compilation / Simulation Failure',
          correct: false,
          earnedPoints: 0,
          maxPoints: 100,
          explanation:
            'Your Verilog module failed compilation, elaboration, or simulation runtime. Fix diagnostics and resubmit.',
        },
      ],
      executionLog: `${compileLog}\n${simulationOutput}`.trim(),
    };
  }

  // Strictly require functional testbench pass tokens; NEVER award full credit just for compiling!
  const hasPassToken = simulationOutput.includes(config.requiredPassToken);
  const hasFailToken = simulationOutput.includes(config.forbiddenFailToken);
  const summaryMatch = simulationOutput.match(/EVAL_SUMMARY\s+passed=(\d+)\s+total=(\d+)\s+failed=(\d+)/);

  let passedCount = 0;
  let totalCount = config.expectedTestCount || 1;
  if (summaryMatch) {
    passedCount = Number(summaryMatch[1]);
    totalCount = Math.max(1, Number(summaryMatch[2]));
  } else if (hasPassToken && !hasFailToken) {
    passedCount = totalCount;
  }

  const functionalPassed = hasPassToken && !hasFailToken && passedCount === totalCount;
  const scorePercent = functionalPassed
    ? 100
    : Math.min(90, Math.round((passedCount / totalCount) * 100));
  const status: LmsAttemptStatus =
    functionalPassed && scorePercent >= passingPercent ? 'passed' : 'failed';

  return {
    status,
    evaluationSource: 'automated',
    scorePercent,
    earnedPoints: scorePercent,
    totalPoints: 100,
    feedback: [
      {
        label: `Functional Testbench Verification (${passedCount}/${totalCount} cases)`,
        correct: status === 'passed',
        earnedPoints: scorePercent,
        maxPoints: 100,
        explanation:
          status === 'passed'
            ? `All ${totalCount} functional testbench vectors matched expected outputs.`
            : 'Code compiled, but functional testbench verification did not pass all expected output checks. Compilation alone does not earn full credit.',
      },
    ],
    executionLog: `${compileLog}\n${simulationOutput}`.trim(),
  };
}

export async function gradeHdlCodingAssessment(
  studentVerilog: string,
  config: HdlAssessmentConfig,
  passingPercent: number,
): Promise<AutomatedGradeResult> {
  if (!studentVerilog || studentVerilog.trim().length < 10) {
    return {
      status: 'failed',
      evaluationSource: 'automated',
      scorePercent: 0,
      earnedPoints: 0,
      totalPoints: 100,
      feedback: [
        {
          label: 'Empty Submission',
          correct: false,
          earnedPoints: 0,
          maxPoints: 100,
          explanation: 'Provide a complete Verilog module implementation before submitting.',
        },
      ],
      executionLog: 'Submission rejected: empty Verilog source.',
    };
  }

  const simRes = await runSandboxedHdlSimulate({
    files: [
      { id: 'dut', name: 'dut.v', kind: 'rtl', content: studentVerilog },
      { id: 'tb_eval', name: 'tb_eval.v', kind: 'testbench', content: config.referenceTestbench },
    ],
    topModule: null,
  });

  return evaluateHdlSimulationOutput(
    simRes.available,
    simRes.status,
    simRes.simulationOutput,
    simRes.rawOutput || simRes.systemMessage,
    config,
    passingPercent,
  );
}

export function gradeCircuitDesignAssessment(
  graph: CircuitGraph,
  config: CircuitAssessmentConfig,
  passingPercent: number,
): AutomatedGradeResult {
  if (!graph || !Array.isArray(graph.nodes) || !Array.isArray(graph.wires)) {
    return {
      status: 'failed',
      evaluationSource: 'automated',
      scorePercent: 0,
      earnedPoints: 0,
      totalPoints: 100,
      feedback: [
        {
          label: 'Invalid Circuit Graph',
          correct: false,
          earnedPoints: 0,
          maxPoints: 100,
          explanation: 'Circuit payload is missing nodes or wires.',
        },
      ],
      executionLog: 'Circuit grading failed: malformed graph payload.',
    };
  }

  // Enforce allowed gate constraints if configured (e.g. Universal NAND-only challenge)
  if (config.allowedGates && config.allowedGates.length > 0) {
    const disallowed = graph.nodes.filter(
      (n) => n.kind === 'GATE' && (!n.gateType || !config.allowedGates!.includes(n.gateType)),
    );
    if (disallowed.length > 0) {
      return {
        status: 'failed',
        evaluationSource: 'automated',
        scorePercent: 0,
        earnedPoints: 0,
        totalPoints: 100,
        feedback: [
          {
            label: 'Gate Constraint Violation',
            correct: false,
            earnedPoints: 0,
            maxPoints: 100,
            explanation: `Only [${config.allowedGates.join(', ')}] gates are permitted for this assessment. Found disallowed gate(s): ${disallowed.map((g) => g.gateType ?? g.label).join(', ')}.`,
          },
        ],
        executionLog: `Gate constraint failed: disallowed gates detected.`,
      };
    }
  }

  const validation = validateCircuit(graph);
  if (validation.hasBlockingErrors) {
    return {
      status: 'failed',
      evaluationSource: 'automated',
      scorePercent: 0,
      earnedPoints: 0,
      totalPoints: 100,
      feedback: validation.issues
        .filter((i) => i.severity === 'error')
        .slice(0, 6)
        .map((issue) => ({
          label: issue.title,
          correct: false,
          earnedPoints: 0,
          maxPoints: 100,
          explanation: `${issue.explanation} (${issue.hint})`,
        })),
      executionLog: `Connectivity validation failed with ${validation.issues.length} issue(s).`,
    };
  }

  const inputsByLabel = new Map(
    graph.nodes.filter((n) => n.kind === 'INPUT').map((n) => [n.label.trim(), n]),
  );
  const outputsByLabel = new Map(
    graph.nodes.filter((n) => n.kind === 'OUTPUT').map((n) => [n.label.trim(), n]),
  );

  for (const reqIn of config.inputNames) {
    if (!inputsByLabel.has(reqIn)) {
      return {
        status: 'failed',
        evaluationSource: 'automated',
        scorePercent: 0,
        earnedPoints: 0,
        totalPoints: 100,
        feedback: [
          {
            label: `Missing Input Port: ${reqIn}`,
            correct: false,
            earnedPoints: 0,
            maxPoints: 100,
            explanation: `Required primary input node "${reqIn}" was not found in the circuit.`,
          },
        ],
        executionLog: `Missing required primary input "${reqIn}".`,
      };
    }
  }

  for (const reqOut of config.outputNames) {
    if (!outputsByLabel.has(reqOut)) {
      return {
        status: 'failed',
        evaluationSource: 'automated',
        scorePercent: 0,
        earnedPoints: 0,
        totalPoints: 100,
        feedback: [
          {
            label: `Missing Output Port: ${reqOut}`,
            correct: false,
            earnedPoints: 0,
            maxPoints: 100,
            explanation: `Required primary output node "${reqOut}" was not found in the circuit.`,
          },
        ],
        executionLog: `Missing required primary output "${reqOut}".`,
      };
    }
  }

  let passedRows = 0;
  const totalRows = config.expectedRows.length;
  const feedback: LmsAssessmentFeedbackItem[] = [];
  const logLines: string[] = [];

  for (const row of config.expectedRows) {
    const overrides: Record<string, LogicBit> = {};
    for (const [label, bit] of Object.entries(row.inputs)) {
      const node = inputsByLabel.get(label);
      if (node) overrides[node.id] = bit;
    }

    const evalRes = evaluateCircuit(graph, overrides);
    let rowMatches = true;
    const actualSummary: string[] = [];
    const expectedSummary: string[] = [];

    for (const [outLabel, expectedBit] of Object.entries(row.outputs)) {
      const outNode = outputsByLabel.get(outLabel)!;
      const actualVal = evalRes.nodeOutputValues[outNode.id] ?? null;
      actualSummary.push(`${outLabel}=${actualVal === null ? 'X' : actualVal}`);
      expectedSummary.push(`${outLabel}=${expectedBit}`);
      if (actualVal !== expectedBit) {
        rowMatches = false;
      }
    }

    const inputDesc = Object.entries(row.inputs)
      .map(([k, v]) => `${k}=${v}`)
      .join(', ');

    if (rowMatches) {
      passedRows += 1;
      logLines.push(`PASS [${inputDesc}] -> ${actualSummary.join(', ')}`);
    } else {
      logLines.push(
        `FAIL [${inputDesc}] -> got ${actualSummary.join(', ')}, expected ${expectedSummary.join(', ')}`,
      );
      feedback.push({
        label: `Row (${inputDesc})`,
        correct: false,
        earnedPoints: 0,
        maxPoints: Math.round(100 / Math.max(1, totalRows)),
        explanation: `Got ${actualSummary.join(', ')}; expected ${expectedSummary.join(', ')}.`,
      });
    }
  }

  const scorePercent = totalRows > 0 ? Math.round((passedRows / totalRows) * 100) : 0;
  const passed = scorePercent >= passingPercent && passedRows === totalRows;

  if (passed) {
    feedback.push({
      label: `Truth Table Verification (${passedRows}/${totalRows} rows)`,
      correct: true,
      earnedPoints: 100,
      maxPoints: 100,
      explanation: `Circuit connectivity is valid and all ${totalRows} truth-table rows match the specification.`,
    });
  }

  return {
    status: passed ? 'passed' : 'failed',
    evaluationSource: 'automated',
    scorePercent,
    earnedPoints: scorePercent,
    totalPoints: 100,
    feedback,
    executionLog: logLines.join('\n'),
  };
}
