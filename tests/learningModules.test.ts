import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  COMBINATIONAL_BLOCKS,
  SEQUENTIAL_BLOCKS,
  convertNumberSystem,
  generateCombinationalTruthTable,
} from '../src/engine/learning/digitalLogicEngine.ts';
import {
  ALL_GATE_TYPES,
  GATE_LIBRARY,
  evaluateGate,
} from '../src/engine/digitalLogic/gates.ts';
import {
  analyzeBooleanExpression,
  evaluateBooleanAst,
  parseBooleanExpression,
} from '../src/engine/learning/booleanAlgebraEngine.ts';
import {
  buildCellsFromTerms,
  parseIndexListInput,
  solveKMap,
} from '../src/engine/learning/kmapEngine.ts';
import { APP_ROUTES, DASHBOARD_CATEGORIES } from '../src/config/navigation.ts';
import { BOOLEAN_CURRICULUM_TOPICS } from '../src/data/learning/booleanLaws.ts';

describe('Module A — Digital Logic Learning Engine', () => {
  it('converts Binary, Octal, Decimal, and Hexadecimal accurately and catches invalid digits', () => {
    const dec = convertNumberSystem('45', 10);
    assert.equal(dec.ok, true);
    if (dec.ok) {
      assert.equal(dec.binary, '101101');
      assert.equal(dec.octal, '55');
      assert.equal(dec.hexadecimal, '2D');
      assert.equal(dec.decimalValue, 45);
    }

    const hex = convertNumberSystem('0xD6', 16);
    assert.equal(hex.ok, true);
    if (hex.ok) {
      assert.equal(hex.decimalValue, 214);
      assert.equal(hex.binary, '11010110');
      assert.equal(hex.octal, '326');
    }

    const invalidBin = convertNumberSystem('1021', 2);
    assert.equal(invalidBin.ok, false);
  });

  it('evaluates all 8 standard logic gates accurately against their truth tables', () => {
    assert.equal(ALL_GATE_TYPES.length, 8);
    for (const g of ALL_GATE_TYPES) {
      const meta = GATE_LIBRARY[g];
      for (const row of meta.truthTable.rows) {
        const inputs = meta.inputCount === 1 ? [row[0]] : [row[0], row[1]];
        const expected = row[row.length - 1];
        assert.equal(evaluateGate(g, inputs), expected, `${g} mismatch on [${inputs.join(',')}]`);
      }
    }
  });

  it('evaluates combinational circuits (Full Adder, 4:1 MUX, Priority Encoder, 2:4 Decoder, 2-bit Comparator)', () => {
    const fa = COMBINATIONAL_BLOCKS.find((b) => b.id === 'full-adder')!;
    assert.deepEqual(fa.evaluate({ A: 1, B: 1, Cin: 1 }), { SUM: 1, Cout: 1 });
    assert.deepEqual(fa.evaluate({ A: 1, B: 0, Cin: 1 }), { SUM: 0, Cout: 1 });
    assert.equal(generateCombinationalTruthTable(fa).rows.length, 8);

    const mux4 = COMBINATIONAL_BLOCKS.find((b) => b.id === 'mux-4to1')!;
    assert.deepEqual(
      mux4.evaluate({ S1: 1, S0: 0, D0: 0, D1: 0, D2: 1, D3: 0 }),
      { Y: 1 },
    );

    const enc = COMBINATIONAL_BLOCKS.find((b) => b.id === 'encoder-4to2')!;
    assert.deepEqual(enc.evaluate({ D3: 0, D2: 1, D1: 1, D0: 1 }), { Y1: 1, Y0: 0, V: 1 });
    assert.deepEqual(enc.evaluate({ D3: 0, D2: 0, D1: 0, D0: 0 }), { Y1: 0, Y0: 0, V: 0 });

    const dec = COMBINATIONAL_BLOCKS.find((b) => b.id === 'decoder-2to4')!;
    assert.deepEqual(dec.evaluate({ En: 1, A1: 1, A0: 1 }), { Y0: 0, Y1: 0, Y2: 0, Y3: 1 });
    assert.deepEqual(dec.evaluate({ En: 0, A1: 1, A0: 1 }), { Y0: 0, Y1: 0, Y2: 0, Y3: 0 });

    const cmp = COMBINATIONAL_BLOCKS.find((b) => b.id === 'comparator-2bit')!;
    assert.deepEqual(cmp.evaluate({ A1: 1, A0: 0, B1: 0, B0: 1 }), { A_gt_B: 1, A_eq_B: 0, A_lt_B: 0 });
    assert.deepEqual(cmp.evaluate({ A1: 0, A0: 1, B1: 0, B0: 1 }), { A_gt_B: 0, A_eq_B: 1, A_lt_B: 0 });
  });

  it('steps sequential circuits accurately including SR forbidden warning, JK toggle, and counter wrap-around', () => {
    const sr = SEQUENTIAL_BLOCKS.find((b) => b.id === 'sr-latch')!;
    let srState = sr.createInitialState();
    srState = sr.step(srState, { S: 1, R: 0 });
    assert.deepEqual(srState.bits, [1]);
    assert.equal(srState.invalidCondition, false);
    srState = sr.step(srState, { S: 1, R: 1 });
    assert.equal(srState.invalidCondition, true);

    const jk = SEQUENTIAL_BLOCKS.find((b) => b.id === 'jk-flipflop')!;
    let jkState = jk.createInitialState();
    jkState = jk.step(jkState, { Rst: 0, J: 1, K: 1 }); // Toggle 0 -> 1
    assert.deepEqual(jkState.bits, [1]);
    jkState = jk.step(jkState, { Rst: 0, J: 1, K: 1 }); // Toggle 1 -> 0
    assert.deepEqual(jkState.bits, [0]);

    const counter = SEQUENTIAL_BLOCKS.find((b) => b.id === 'counter-4bit')!;
    let cntState = counter.createInitialState();
    for (let i = 0; i < 16; i++) {
      cntState = counter.step(cntState, { Rst: 0, En: 1 });
    }
    assert.deepEqual(cntState.bits, [0, 0, 0, 0]); // Wrapped 15 -> 0
  });
});

describe('Module B — Boolean Algebra Parser, Simplifier & Equivalence Verifier', () => {
  it('parses textbook notation Y = A.B + A\'.C and alternative operators (*, &, |, !, ~, ^)', () => {
    const res1 = analyzeBooleanExpression("Y = A.B + A'.C");
    assert.equal(res1.ok, true);
    if (res1.ok) {
      assert.equal(res1.outputName, 'Y');
      assert.deepEqual(res1.variables, ['A', 'B', 'C']);
      assert.equal(res1.equivalenceVerified, true);
      assert.deepEqual(res1.minterms, [1, 3, 6, 7]);
    }

    const res2 = analyzeBooleanExpression('F = (A & B) | (!A * C)');
    assert.equal(res2.ok, true);
    if (res2.ok && res1.ok) {
      assert.deepEqual(res2.minterms, res1.minterms);
      assert.equal(res2.equivalenceVerified, true);
    }
  });

  it('simplifies De Morgan, Absorption, Redundancy, Distributive, and Consensus expressions with strict truth-table verification', () => {
    const cases = [
      { input: "Y = (A.B)'", expectedExpr: "A' + B'" },
      { input: 'Y = A + A.B', expectedExpr: 'A' },
      { input: "Y = A + A'.B", expectedExpr: 'A + B' },
      { input: 'Y = (A + B).(A + C)', expectedExpr: 'A + B · C' },
      { input: "Y = A.B + A'.C + B.C", expectedExpr: "A' · C + A · B" },
      { input: "Y = ((A)')'", expectedExpr: 'A' },
    ];

    for (const c of cases) {
      const res = analyzeBooleanExpression(c.input);
      assert.equal(res.ok, true, `Failed to analyze ${c.input}`);
      if (res.ok) {
        assert.equal(res.equivalenceVerified, true, `Equivalence failed for ${c.input}`);
        assert.ok(res.steps.length >= 1, `Expected reduction steps for ${c.input}`);

        // Cross-verify simplified expression AST directly against original AST
        const parsedOrig = parseBooleanExpression(c.input);
        const parsedSimp = parseBooleanExpression(res.simplifiedExpression);
        assert.equal(parsedOrig.ok, true);
        assert.equal(parsedSimp.ok, true);
        if (parsedOrig.ok && parsedSimp.ok) {
          const n = parsedOrig.variables.length;
          for (let row = 0; row < 1 << n; row++) {
            const env: Record<string, 0 | 1> = {};
            parsedOrig.variables.forEach((v, i) => {
              env[v] = ((row >> (n - 1 - i)) & 1) as 0 | 1;
            });
            assert.equal(
              evaluateBooleanAst(parsedOrig.ast, env),
              evaluateBooleanAst(parsedSimp.ast, env),
            );
          }
        }
        assert.equal(res.simplifiedExpression, c.expectedExpr);
      }
    }
  });

  it('returns clear syntax errors for malformed Boolean inputs and includes all 19 curriculum topics', () => {
    assert.equal(BOOLEAN_CURRICULUM_TOPICS.length, 19);
    const bad1 = analyzeBooleanExpression('Y = (A + B');
    const bad2 = analyzeBooleanExpression('Y = A + $');
    const bad3 = analyzeBooleanExpression('   ');
    assert.equal(bad1.ok, false);
    assert.equal(bad2.ok, false);
    assert.equal(bad3.ok, false);
  });
});

describe('Module C — Karnaugh Map (K-Map) 2/3/4-Variable Solver', () => {
  it('solves 2-variable OR function in both SOP and POS', () => {
    const built = buildCellsFromTerms(2, [1, 2, 3], []);
    assert.equal(built.ok, true);
    if (built.ok) {
      const res = solveKMap(2, built.cells);
      assert.equal(res.ok, true);
      if (res.ok) {
        assert.equal(res.sopVerified, true);
        assert.equal(res.posVerified, true);
        assert.equal(res.sopGroups.length, 2);
        assert.equal(res.posGroups.length, 1);
        assert.equal(res.posExpression, 'A + B');
      }
    }
  });

  it('solves 3-variable horizontal wrap-around quad m(0,2,4,6) -> C\'', () => {
    const built = buildCellsFromTerms(3, [0, 2, 4, 6], []);
    assert.equal(built.ok, true);
    if (built.ok) {
      const res = solveKMap(3, built.cells);
      assert.equal(res.ok, true);
      if (res.ok) {
        assert.equal(res.sopVerified, true);
        assert.equal(res.posVerified, true);
        assert.equal(res.sopExpression, "C'");
        assert.equal(res.sopGroups.length, 1);
        assert.equal(res.sopGroups[0].size, 4);
        assert.equal(res.sopGroups[0].wrapsHorizontal, true);
      }
    }
  });

  it('solves 4-variable 4-corner toroidal wrap-around quad m(0,2,8,10) -> B\'·D\'', () => {
    const built = buildCellsFromTerms(4, [0, 2, 8, 10], []);
    assert.equal(built.ok, true);
    if (built.ok) {
      const res = solveKMap(4, built.cells);
      assert.equal(res.ok, true);
      if (res.ok) {
        assert.equal(res.sopVerified, true);
        assert.equal(res.posVerified, true);
        assert.equal(res.sopExpression, "B' · D'");
        assert.equal(res.sopGroups.length, 1);
        assert.equal(res.sopGroups[0].isCornerGroup, true);
        assert.equal(res.sopGroups[0].size, 4);
      }
    }
  });

  it('uses don\'t-cares legally to form larger prime implicant groups and verifies SOP & POS', () => {
    const built = buildCellsFromTerms(4, [0, 1, 2, 5, 7, 8, 9, 10], [11, 13, 15]);
    assert.equal(built.ok, true);
    if (built.ok) {
      const res = solveKMap(4, built.cells);
      assert.equal(res.ok, true);
      if (res.ok) {
        assert.equal(res.sopVerified, true);
        assert.equal(res.posVerified, true);
        assert.ok(res.sopGroups.some((g) => g.size === 4));
      }
    }
  });

  it('rejects overlapping minterms/don\'t-cares and out-of-range indices', () => {
    const overlap = buildCellsFromTerms(3, [0, 1, 3], [3]);
    assert.equal(overlap.ok, false);

    const outOfRange = parseIndexListInput('0, 8', 7, 'minterm');
    assert.equal(outOfRange.ok, false);
  });
});

describe('Routing & Navigation Architecture Fix', () => {
  it('assigns distinct routes and unique sidebar items to Digital Logic, Boolean Algebra, and K-Map', () => {
    const dl = APP_ROUTES.find((r) => r.path === '/learn/digital-logic');
    const ba = APP_ROUTES.find((r) => r.path === '/learn/boolean-algebra');
    const km = APP_ROUTES.find((r) => r.path === '/learn/k-map');
    const lab = APP_ROUTES.find((r) => r.path === '/digital-logic-lab');
    const studio = APP_ROUTES.find((r) => r.path === '/circuit-designer');

    assert.ok(dl && dl.showInSidebar && dl.readiness === 'Active');
    assert.ok(ba && ba.showInSidebar && ba.readiness === 'Active');
    assert.ok(km && km.showInSidebar && km.readiness === 'Active');
    assert.ok(lab && lab.readiness === 'Active');
    assert.ok(studio && studio.readiness === 'Active');

    const paths = new Set([dl.path, ba.path, km.path, lab.path, studio.path]);
    assert.equal(paths.size, 5);

    const groupA = DASHBOARD_CATEGORIES.find((c) => c.code === 'A')!;
    const catPaths = groupA.items.map((i) => i.routePath);
    assert.ok(catPaths.includes('/learn/digital-logic'));
    assert.ok(catPaths.includes('/learn/boolean-algebra'));
    assert.ok(catPaths.includes('/learn/k-map'));
  });

  it('does not match unknown routes to Circuit Design Studio or Home', () => {
    const unknown = APP_ROUTES.find((r) => r.path === '/unknown-nonexistent-module');
    assert.equal(unknown, undefined);
  });
});
