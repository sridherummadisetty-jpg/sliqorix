import assert from 'node:assert/strict';
import test from 'node:test';
import { LMS_LEARNING_PATHS, LMS_LESSONS } from '../src/data/lmsCurriculum.ts';
import { LMS_PROJECT_TEMPLATES } from '../src/data/lmsProjects.ts';
import { LMS_ACHIEVEMENT_DEFINITIONS, LMS_ASSESSMENTS } from '../src/data/lmsAssessments.ts';
import { APP_ROUTES } from '../src/config/navigation.ts';
import { INITIAL_ADMIN_EMAIL, isPrivilegedRole } from '../src/middleware/auth.ts';
import {
  evaluateHdlSimulationOutput,
  gradeCircuitDesignAssessment,
  gradeObjectiveAssessment,
  type GraderQuestionRow,
} from '../src/server/services/lmsGrading.ts';
import { computeActiveStreakDays } from '../src/server/services/lmsService.ts';
import type { CircuitAssessmentConfig, HdlAssessmentConfig } from '../src/types/lms.ts';
import type { CircuitGraph } from '../src/engine/digitalLogic/types.ts';

test('Curriculum covers all 6 required VLSI Learning Paths and 44 structured lessons', () => {
  assert.equal(LMS_LEARNING_PATHS.length, 6);
  const slugs = LMS_LEARNING_PATHS.map((p) => p.slug);
  assert.deepEqual(slugs, [
    'digital-electronics',
    'verilog-hdl',
    'rtl-design-verification',
    'synthesis-ppa',
    'physical-design',
    'design-for-testability',
  ]);
  assert.equal(LMS_LESSONS.length, 44);
  for (const lesson of LMS_LESSONS) {
    assert.ok(lesson.content.introduction.length > 20, `${lesson.lessonKey} needs intro`);
    assert.ok(lesson.content.technicalDefinition.length > 20, `${lesson.lessonKey} needs definition`);
    assert.ok(lesson.content.explanationWithExamples.length >= 1, `${lesson.lessonKey} needs example`);
    assert.ok(lesson.content.vlsiApplications.length >= 1, `${lesson.lessonKey} needs applications`);
    assert.ok(lesson.content.advantages.length >= 1, `${lesson.lessonKey} needs advantages`);
    assert.ok(lesson.content.limitations.length >= 1, `${lesson.lessonKey} needs limitations`);
    assert.ok(lesson.content.knowledgeChecks.length >= 1, `${lesson.lessonKey} needs knowledge check`);
    assert.ok(
      APP_ROUTES.some((r) => r.path === lesson.relatedToolRoute),
      `Lesson ${lesson.lessonKey} route ${lesson.relatedToolRoute} must exist in APP_ROUTES`,
    );
  }
});

test('Project Library includes all 18 guided templates (6 Beginner, 6 Intermediate, 6 Advanced)', () => {
  assert.equal(LMS_PROJECT_TEMPLATES.length, 18);
  assert.equal(LMS_PROJECT_TEMPLATES.filter((t) => t.difficulty === 'Beginner').length, 6);
  assert.equal(LMS_PROJECT_TEMPLATES.filter((t) => t.difficulty === 'Intermediate').length, 6);
  assert.equal(LMS_PROJECT_TEMPLATES.filter((t) => t.difficulty === 'Advanced').length, 6);
  for (const tpl of LMS_PROJECT_TEMPLATES) {
    assert.ok(tpl.starterVerilog.includes('module '), `${tpl.slug} missing starter Verilog module`);
    assert.ok(tpl.starterTestbench.includes('$finish'), `${tpl.slug} missing $finish in testbench`);
    assert.ok(tpl.spec.requirements.length >= 1);
    assert.ok(tpl.spec.evaluationCriteria.length >= 1);
  }
});

test('All 10 Stage 6.19 routes are registered in APP_ROUTES', () => {
  const requiredPaths = [
    '/student/dashboard',
    '/learning/paths',
    '/learning/lesson/:lessonId',
    '/projects/library',
    '/projects/workspace/:projectId',
    '/assessment/dashboard',
    '/student/progress',
    '/student/achievements',
    '/student/profile',
    '/admin/learning-management',
  ];
  for (const p of requiredPaths) {
    assert.ok(
      APP_ROUTES.some((r) => r.path === p),
      `Missing route in APP_ROUTES: ${p}`,
    );
  }
});

test('Server-side objective quiz grading validates MCQ, True/False, Fill-in-the-blank, and Numerical answers', () => {
  const questions: GraderQuestionRow[] = [
    {
      id: 1,
      questionType: 'mcq',
      prompt: 'XOR?',
      optionsJson: JSON.stringify(['AND', 'OR', 'XOR']),
      correctAnswerJson: JSON.stringify({ selectedIndex: 2 }),
      points: 25,
      explanation: 'XOR',
      topicTag: 'Logic Gates',
    },
    {
      id: 2,
      questionType: 'true_false',
      prompt: 'Hold fixed by clock?',
      optionsJson: JSON.stringify(['True', 'False']),
      correctAnswerJson: JSON.stringify({ booleanValue: false }),
      points: 25,
      explanation: 'Independent of T_clk',
      topicTag: 'Timing',
    },
    {
      id: 3,
      questionType: 'fill_blank',
      prompt: 'Theorem?',
      optionsJson: '[]',
      correctAnswerJson: JSON.stringify({ acceptedStrings: ['de morgan', 'demorgan'] }),
      points: 25,
      explanation: 'De Morgan',
      topicTag: 'Boolean',
    },
    {
      id: 4,
      questionType: 'numerical',
      prompt: '2^5?',
      optionsJson: '[]',
      correctAnswerJson: JSON.stringify({ numericValue: 32, tolerance: 0 }),
      points: 25,
      explanation: '32 states',
      topicTag: 'Counters',
    },
  ];

  const perfect = gradeObjectiveAssessment(
    questions,
    { '1': 2, '2': false, '3': '  De Morgan ', '4': '32' },
    70,
    true,
  );
  assert.equal(perfect.status, 'passed');
  assert.equal(perfect.scorePercent, 100);
  assert.equal(perfect.earnedPoints, 100);
  assert.equal(perfect.feedback.length, 4);
  assert.equal(perfect.feedback[0].correctAnswerDisplay, 'XOR');

  const hiddenKey = gradeObjectiveAssessment(
    questions,
    { '1': 0, '2': true, '3': 'wrong', '4': '16' },
    70,
    false,
  );
  assert.equal(hiddenKey.status, 'failed');
  assert.equal(hiddenKey.scorePercent, 0);
  assert.equal(hiddenKey.feedback[0].correctAnswerDisplay, undefined);
});

test('HDL Coding Grading NEVER awards credit for compile-only or tool-unavailable simulations', () => {
  const halfAdderSeed = LMS_ASSESSMENTS.find((a) => a.slug === 'hdl-half-adder-coding')!;
  const cfg = halfAdderSeed.config as HdlAssessmentConfig;

  // 1. Tool unavailable -> honest tool_unavailable, 0% score
  const unavail = evaluateHdlSimulationOutput(false, 'unavailable', '', '', cfg, 100);
  assert.equal(unavail.status, 'tool_unavailable');
  assert.equal(unavail.scorePercent, 0);

  // 2. Compiled cleanly, but testbench reported 2/4 cases failed -> MUST FAIL, not 100%!
  const partialFail = evaluateHdlSimulationOutput(
    true,
    'success',
    'EVAL_SUMMARY passed=2 total=4 failed=2\nEVAL_RESULT_FAIL',
    'iverilog ok',
    cfg,
    100,
  );
  assert.equal(partialFail.status, 'failed');
  assert.equal(partialFail.scorePercent, 50);

  // 3. Compiled cleanly, printed nothing (no pass token) -> 0% FAIL
  const compileOnlyNoPass = evaluateHdlSimulationOutput(
    true,
    'success',
    'simulation finished',
    'iverilog ok',
    cfg,
    100,
  );
  assert.equal(compileOnlyNoPass.status, 'failed');
  assert.equal(compileOnlyNoPass.scorePercent, 0);

  // 4. Genuine all-cases functional pass
  const passed = evaluateHdlSimulationOutput(
    true,
    'success',
    'EVAL_SUMMARY passed=4 total=4 failed=0\nEVAL_RESULT_PASS',
    'iverilog ok',
    cfg,
    100,
  );
  assert.equal(passed.status, 'passed');
  assert.equal(passed.scorePercent, 100);
});

test('Circuit Design Assessment runs real Digital Logic Evaluator across all truth-table rows', () => {
  const circuitSeed = LMS_ASSESSMENTS.find((a) => a.slug === 'circuit-half-adder-design')!;
  const cfg = circuitSeed.config as CircuitAssessmentConfig;

  // Unwired starter graph must fail connectivity validation
  const unwired = gradeCircuitDesignAssessment(cfg.starterGraph, cfg, 100);
  assert.equal(unwired.status, 'failed');
  assert.equal(unwired.scorePercent, 0);

  // Correct Half Adder graph (XOR -> Sum, AND -> Carry) must pass 4/4 rows
  const validHalfAdder: CircuitGraph = {
    nodes: [
      ...cfg.starterGraph.nodes,
      { id: 'g_xor', kind: 'GATE', label: 'XOR1', gateType: 'XOR', position: { x: 240, y: 80 } },
      { id: 'g_and', kind: 'GATE', label: 'AND1', gateType: 'AND', position: { x: 240, y: 200 } },
    ],
    wires: [
      { id: 'w1', sourceNodeId: 'in_a', sourcePinId: 'out', targetNodeId: 'g_xor', targetPinId: 'a' },
      { id: 'w2', sourceNodeId: 'in_b', sourcePinId: 'out', targetNodeId: 'g_xor', targetPinId: 'b' },
      { id: 'w3', sourceNodeId: 'g_xor', sourcePinId: 'y', targetNodeId: 'out_sum', targetPinId: 'in' },
      { id: 'w4', sourceNodeId: 'in_a', sourcePinId: 'out', targetNodeId: 'g_and', targetPinId: 'a' },
      { id: 'w5', sourceNodeId: 'in_b', sourcePinId: 'out', targetNodeId: 'g_and', targetPinId: 'b' },
      { id: 'w6', sourceNodeId: 'g_and', sourcePinId: 'y', targetNodeId: 'out_carry', targetPinId: 'in' },
    ],
  };

  const passRes = gradeCircuitDesignAssessment(validHalfAdder, cfg, 100);
  assert.equal(passRes.status, 'passed');
  assert.equal(passRes.scorePercent, 100);

  // NAND-only assessment rejects an AND gate even if truth table matches
  const nandSeed = LMS_ASSESSMENTS.find((a) => a.slug === 'circuit-nand-inverter-and')!;
  const nandCfg = nandSeed.config as CircuitAssessmentConfig;
  const illegalAndGraph: CircuitGraph = {
    nodes: [
      ...nandCfg.starterGraph.nodes,
      { id: 'g_and', kind: 'GATE', label: 'AND1', gateType: 'AND', position: { x: 240, y: 140 } },
    ],
    wires: [
      { id: 'w1', sourceNodeId: 'in_a', sourcePinId: 'out', targetNodeId: 'g_and', targetPinId: 'a' },
      { id: 'w2', sourceNodeId: 'in_b', sourcePinId: 'out', targetNodeId: 'g_and', targetPinId: 'b' },
      { id: 'w3', sourceNodeId: 'g_and', sourcePinId: 'y', targetNodeId: 'out_y', targetPinId: 'in' },
    ],
  };
  const disallowedRes = gradeCircuitDesignAssessment(illegalAndGraph, nandCfg, 100);
  assert.equal(disallowedRes.status, 'failed');
  assert.ok(disallowedRes.feedback[0].label.includes('Gate Constraint Violation'));
});

test('RBAC role check grants admin/instructor and rejects students', () => {
  assert.equal(isPrivilegedRole('student', 'student@example.com'), false);
  assert.equal(isPrivilegedRole('admin', 'other@example.com'), true);
  assert.equal(isPrivilegedRole('instructor', 'prof@university.edu'), true);
  assert.equal(isPrivilegedRole('student', INITIAL_ADMIN_EMAIL), true);
});

test('Active streak calculation derives strictly from real consecutive activity dates', () => {
  assert.equal(computeActiveStreakDays([]), 0);
  const now = new Date();
  const yesterday = new Date(now.getTime() - 86_400_000);
  const twoDaysAgo = new Date(now.getTime() - 2 * 86_400_000);
  assert.equal(computeActiveStreakDays([now, yesterday, twoDaysAgo]), 3);

  const stale = new Date(now.getTime() - 5 * 86_400_000);
  assert.equal(computeActiveStreakDays([stale]), 0);
});

test('Achievement definitions include all 8 required milestones with unique keys', () => {
  assert.equal(LMS_ACHIEVEMENT_DEFINITIONS.length, 8);
  const keys = new Set(LMS_ACHIEVEMENT_DEFINITIONS.map((a) => a.key));
  assert.equal(keys.size, 8);
  assert.ok(keys.has('first_verilog_program'));
  assert.ok(keys.has('half_adder_designer'));
  assert.ok(keys.has('dft_fundamentals_completed'));
});
