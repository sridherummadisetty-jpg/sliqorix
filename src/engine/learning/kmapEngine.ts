import type { LogicBit } from '../digitalLogic/types.ts';
import {
  evaluateBooleanAst,
  formatBooleanAst,
  type BooleanAstNode,
} from './booleanAlgebraEngine.ts';

export type KMapVariableCount = 2 | 3 | 4;
export type KMapCellValue = 0 | 1 | 'X';

export interface KMapGridLayout {
  numVars: KMapVariableCount;
  variables: string[];
  rowVarLabel: string;
  colVarLabel: string;
  rowHeaders: string[];
  colHeaders: string[];
  rowCodes: number[];
  colCodes: number[];
  cellMintermMatrix: number[][]; // [row][col] -> minterm index
  cellCoordByMinterm: Array<{ row: number; col: number }>;
}

export interface KMapGroup {
  id: string;
  kind: 'SOP' | 'POS';
  size: number;
  mintermIndices: number[];
  coordinates: Array<{ row: number; col: number }>;
  termExpression: string;
  eliminatedVariables: string[];
  constantVariables: Array<{ variable: string; value: LogicBit }>;
  wrapsHorizontal: boolean;
  wrapsVertical: boolean;
  isCornerGroup: boolean;
  isEssential: boolean;
  colorIndex: number;
  explanation: string;
}

export interface KMapTruthVerificationRow {
  index: number;
  inputs: LogicBit[];
  targetCell: KMapCellValue;
  sopValue: LogicBit;
  posValue: LogicBit;
  sopMatches: boolean;
  posMatches: boolean;
}

export interface KMapSolveResult {
  ok: true;
  numVars: KMapVariableCount;
  variables: string[];
  layout: KMapGridLayout;
  cells: KMapCellValue[];
  minterms: number[];
  maxterms: number[];
  dontCares: number[];
  sopGroups: KMapGroup[];
  posGroups: KMapGroup[];
  sopExpression: string;
  posExpression: string;
  sopVerified: boolean;
  posVerified: boolean;
  verificationSummary: string;
  truthTable: KMapTruthVerificationRow[];
}

export interface KMapParseError {
  ok: false;
  error: string;
}

const GRAY_1 = ['0', '1'];
const GRAY_1_CODES = [0, 1];
const GRAY_2 = ['00', '01', '11', '10'];
const GRAY_2_CODES = [0, 1, 3, 2];

export function getDefaultKMapVariables(numVars: KMapVariableCount): string[] {
  if (numVars === 2) return ['A', 'B'];
  if (numVars === 3) return ['A', 'B', 'C'];
  return ['A', 'B', 'C', 'D'];
}

export function buildKMapLayout(
  numVars: KMapVariableCount,
  customVariables?: string[],
): KMapGridLayout {
  const defaults = getDefaultKMapVariables(numVars);
  const variables =
    customVariables && customVariables.length === numVars ? customVariables : defaults;

  const rowHeaders = numVars === 4 ? GRAY_2 : GRAY_1;
  const rowCodes = numVars === 4 ? GRAY_2_CODES : GRAY_1_CODES;
  const colHeaders = numVars === 2 ? GRAY_1 : GRAY_2;
  const colCodes = numVars === 2 ? GRAY_1_CODES : GRAY_2_CODES;

  const colShift = numVars === 2 ? 1 : 2;
  const rowVarLabel = numVars === 4 ? `${variables[0]}${variables[1]}` : variables[0];
  const colVarLabel =
    numVars === 2
      ? variables[1]
      : numVars === 3
        ? `${variables[1]}${variables[2]}`
        : `${variables[2]}${variables[3]}`;

  const totalCells = 1 << numVars;
  const cellCoordByMinterm: Array<{ row: number; col: number }> = new Array(totalCells);
  const cellMintermMatrix: number[][] = rowCodes.map((rCode, rIdx) =>
    colCodes.map((cCode, cIdx) => {
      const m = (rCode << colShift) | cCode;
      cellCoordByMinterm[m] = { row: rIdx, col: cIdx };
      return m;
    }),
  );

  return {
    numVars,
    variables,
    rowVarLabel,
    colVarLabel,
    rowHeaders,
    colHeaders,
    rowCodes,
    colCodes,
    cellMintermMatrix,
    cellCoordByMinterm,
  };
}

export function parseIndexListInput(
  raw: string,
  maxIndex: number,
  label: string,
): { ok: true; indices: number[] } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, indices: [] };

  const tokens = trimmed
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const set = new Set<number>();
  for (const tok of tokens) {
    if (!/^\d+$/.test(tok)) {
      return {
        ok: false,
        error: `Invalid ${label} entry "${tok}". Enter integer indices between 0 and ${maxIndex} separated by commas or spaces.`,
      };
    }
    const n = Number.parseInt(tok, 10);
    if (n < 0 || n > maxIndex) {
      return {
        ok: false,
        error: `${label} index ${n} is out of range for ${Math.log2(maxIndex + 1)}-variable K-Map (allowed: 0–${maxIndex}).`,
      };
    }
    set.add(n);
  }

  return { ok: true, indices: Array.from(set).sort((a, b) => a - b) };
}

export function buildCellsFromTerms(
  numVars: KMapVariableCount,
  minterms: number[],
  dontCares: number[] = [],
  maxterms?: number[],
): { ok: true; cells: KMapCellValue[] } | KMapParseError {
  const total = 1 << numVars;
  const minSet = new Set(minterms);
  const dcSet = new Set(dontCares);
  const maxSet = new Set(maxterms ?? []);

  for (const m of minSet) {
    if (m < 0 || m >= total) {
      return { ok: false, error: `Minterm m${m} is out of range (0–${total - 1}).` };
    }
    if (dcSet.has(m)) {
      return { ok: false, error: `Index ${m} cannot be both a minterm (1) and a don't-care (X).` };
    }
    if (maxSet.has(m)) {
      return { ok: false, error: `Index ${m} cannot be both a minterm (1) and a maxterm (0).` };
    }
  }
  for (const d of dcSet) {
    if (d < 0 || d >= total) {
      return { ok: false, error: `Don't-care index d${d} is out of range (0–${total - 1}).` };
    }
    if (maxSet.has(d)) {
      return { ok: false, error: `Index ${d} cannot be both a maxterm (0) and a don't-care (X).` };
    }
  }

  const cells: KMapCellValue[] = new Array(total).fill(0);
  if (maxterms && maxterms.length > 0 && minterms.length === 0) {
    // Constructed via maxterms + don't cares -> remaining cells are 1
    for (let i = 0; i < total; i++) {
      if (dcSet.has(i)) cells[i] = 'X';
      else if (maxSet.has(i)) cells[i] = 0;
      else cells[i] = 1;
    }
  } else {
    for (let i = 0; i < total; i++) {
      if (dcSet.has(i)) cells[i] = 'X';
      else if (minSet.has(i)) cells[i] = 1;
      else cells[i] = 0;
    }
  }
  return { ok: true, cells };
}

interface RawImplicant {
  bits: number;
  mask: number;
  coveredCells: number[];
}

function popcount(n: number): number {
  let c = 0;
  let x = n;
  while (x > 0) {
    c += x & 1;
    x >>= 1;
  }
  return c;
}

function findPrimeImplicants(
  numVars: number,
  requiredCells: number[],
  dontCareCells: number[],
): { primeImplicants: RawImplicant[]; selected: RawImplicant[]; essentialSet: Set<RawImplicant> } {
  const allAllowed = Array.from(new Set([...requiredCells, ...dontCareCells])).sort((a, b) => a - b);
  let current: RawImplicant[] = allAllowed.map((c) => ({
    bits: c,
    mask: 0,
    coveredCells: [c],
  }));

  const primeImplicants: RawImplicant[] = [];
  const seenKeys = new Set<string>();

  while (current.length > 0) {
    const used = new Set<number>();
    const nextMap = new Map<string, RawImplicant>();

    for (let i = 0; i < current.length; i++) {
      for (let j = i + 1; j < current.length; j++) {
        const a = current[i];
        const b = current[j];
        if (a.mask !== b.mask) continue;
        const diff = (a.bits ^ b.bits) & ~a.mask;
        if (popcount(diff) === 1) {
          used.add(i);
          used.add(j);
          const nextMask = a.mask | diff;
          const nextBits = a.bits & ~nextMask;
          const key = `${nextBits}:${nextMask}`;
          if (!nextMap.has(key)) {
            const merged = Array.from(new Set([...a.coveredCells, ...b.coveredCells])).sort(
              (x, y) => x - y,
            );
            nextMap.set(key, { bits: nextBits, mask: nextMask, coveredCells: merged });
          }
        }
      }
    }

    for (let i = 0; i < current.length; i++) {
      if (!used.has(i)) {
        const imp = current[i];
        const key = `${imp.bits}:${imp.mask}`;
        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          primeImplicants.push(imp);
        }
      }
    }
    current = Array.from(nextMap.values());
  }

  // Only keep prime implicants that cover at least one required cell (avoid pure don't-care groups!)
  const usefulPis = primeImplicants.filter((pi) =>
    requiredCells.some((req) => pi.coveredCells.includes(req)),
  );

  const selected: RawImplicant[] = [];
  const essentialSet = new Set<RawImplicant>();
  const uncovered = new Set<number>(requiredCells);

  for (const req of requiredCells) {
    const covering = usefulPis.filter((pi) => pi.coveredCells.includes(req));
    if (covering.length === 1) {
      const epi = covering[0];
      essentialSet.add(epi);
      if (!selected.includes(epi)) {
        selected.push(epi);
        epi.coveredCells.forEach((c) => uncovered.delete(c));
      }
    }
  }

  if (uncovered.size > 0) {
    const remTargets = Array.from(uncovered);
    const candidates = usefulPis.filter(
      (pi) => !selected.includes(pi) && remTargets.some((c) => pi.coveredCells.includes(c)),
    );
    let bestExtra: RawImplicant[] = [];
    let bestCost = Number.POSITIVE_INFINITY;

    const cost = (list: RawImplicant[]) =>
      list.length * 100 +
      list.reduce((acc, pi) => acc + (numVars - popcount(pi.mask)), 0);

    const search = (rem: number[], chosen: RawImplicant[]) => {
      const c = cost(chosen);
      if (c >= bestCost) return;
      if (rem.length === 0) {
        bestExtra = [...chosen];
        bestCost = c;
        return;
      }

      let pickCell = rem[0];
      let pickCands = candidates.filter(
        (pi) => !chosen.includes(pi) && pi.coveredCells.includes(pickCell),
      );
      for (const cell of rem) {
        const list = candidates.filter(
          (pi) => !chosen.includes(pi) && pi.coveredCells.includes(cell),
        );
        if (list.length < pickCands.length) {
          pickCell = cell;
          pickCands = list;
        }
      }
      pickCands.sort((a, b) => {
        const covA = rem.filter((m) => a.coveredCells.includes(m)).length;
        const covB = rem.filter((m) => b.coveredCells.includes(m)).length;
        if (covB !== covA) return covB - covA;
        return popcount(b.mask) - popcount(a.mask);
      });

      for (const pi of pickCands) {
        const nextRem = rem.filter((m) => !pi.coveredCells.includes(m));
        chosen.push(pi);
        search(nextRem, chosen);
        chosen.pop();
      }
    };

    search(remTargets, []);
    if (bestExtra.length > 0) {
      selected.push(...bestExtra);
    }
  }

  // Largest groups first for clearer visual layering
  selected.sort((a, b) => b.coveredCells.length - a.coveredCells.length);
  return { primeImplicants: usefulPis, selected, essentialSet };
}

function buildGroupObject(
  imp: RawImplicant,
  kind: 'SOP' | 'POS',
  index: number,
  layout: KMapGridLayout,
  isEssential: boolean,
): { group: KMapGroup; astTerm: BooleanAstNode } {
  const n = layout.numVars;
  const coordinates = imp.coveredCells.map((m) => layout.cellCoordByMinterm[m]);
  const rowsUsed = new Set(coordinates.map((c) => c.row));
  const colsUsed = new Set(coordinates.map((c) => c.col));

  const maxRow = layout.rowHeaders.length - 1;
  const maxCol = layout.colHeaders.length - 1;
  const wrapsHorizontal =
    maxCol >= 3 && colsUsed.has(0) && colsUsed.has(maxCol) && colsUsed.size < layout.colHeaders.length;
  const wrapsVertical =
    maxRow >= 3 && rowsUsed.has(0) && rowsUsed.has(maxRow) && rowsUsed.size < layout.rowHeaders.length;
  const isCornerGroup = wrapsHorizontal && wrapsVertical;

  const eliminatedVariables: string[] = [];
  const constantVariables: Array<{ variable: string; value: LogicBit }> = [];
  const litNodes: BooleanAstNode[] = [];

  for (let i = 0; i < n; i++) {
    const bitPos = n - 1 - i;
    const varName = layout.variables[i];
    if (((imp.mask >> bitPos) & 1) === 1) {
      eliminatedVariables.push(varName);
      continue;
    }
    const isOne = ((imp.bits >> bitPos) & 1) === 1;
    constantVariables.push({ variable: varName, value: isOne ? 1 : 0 });
    const vNode: BooleanAstNode = { type: 'VAR', name: varName };
    if (kind === 'SOP') {
      litNodes.push(isOne ? vNode : { type: 'NOT', child: vNode });
    } else {
      // Maxterm literal rule: bit=0 -> uncomplemented A, bit=1 -> complemented A'
      litNodes.push(isOne ? { type: 'NOT', child: vNode } : vNode);
    }
  }

  let astTerm: BooleanAstNode;
  if (litNodes.length === 0) {
    astTerm = { type: 'CONST', value: kind === 'SOP' ? 1 : 0 };
  } else if (litNodes.length === 1) {
    astTerm = litNodes[0];
  } else {
    astTerm = { type: kind === 'SOP' ? 'AND' : 'OR', children: litNodes };
  }

  const termExpression =
    litNodes.length > 1 && kind === 'POS'
      ? `(${formatBooleanAst(astTerm)})`
      : formatBooleanAst(astTerm);

  const cellLabels = imp.coveredCells.map((m) => `m${m}`).join(', ');
  const wrapDesc = isCornerGroup
    ? ' (4-corner toroidal wrap-around)'
    : wrapsHorizontal && wrapsVertical
      ? ' (horizontal & vertical wrap-around)'
      : wrapsHorizontal
        ? ' (horizontal edge wrap-around)'
        : wrapsVertical
          ? ' (vertical edge wrap-around)'
          : '';
  const elimText =
    eliminatedVariables.length > 0
      ? `eliminating ${eliminatedVariables.join(', ')}`
      : 'with no eliminated variables';
  const constText =
    constantVariables.length > 0
      ? constantVariables.map((c) => `${c.variable}=${c.value}`).join(', ')
      : 'all variables vary';

  const explanation = `${isEssential ? 'Essential' : 'Covering'} ${kind} group of ${
    imp.coveredCells.length
  } cells {${cellLabels}}${wrapDesc}: keeps ${constText} while ${elimText}, producing ${termExpression}.`;

  return {
    group: {
      id: `${kind.toLowerCase()}-g-${index + 1}`,
      kind,
      size: imp.coveredCells.length,
      mintermIndices: imp.coveredCells,
      coordinates,
      termExpression,
      eliminatedVariables,
      constantVariables,
      wrapsHorizontal,
      wrapsVertical,
      isCornerGroup,
      isEssential,
      colorIndex: index % 6,
      explanation,
    },
    astTerm,
  };
}

export function solveKMap(
  numVars: KMapVariableCount,
  cellsInput: KMapCellValue[],
  customVariables?: string[],
): KMapSolveResult | KMapParseError {
  const expectedLen = 1 << numVars;
  if (cellsInput.length !== expectedLen) {
    return {
      ok: false,
      error: `Expected ${expectedLen} cells for a ${numVars}-variable K-Map, received ${cellsInput.length}.`,
    };
  }

  const cells = [...cellsInput];
  const layout = buildKMapLayout(numVars, customVariables);

  const minterms: number[] = [];
  const maxterms: number[] = [];
  const dontCares: number[] = [];

  for (let i = 0; i < cells.length; i++) {
    if (cells[i] === 1) minterms.push(i);
    else if (cells[i] === 0) maxterms.push(i);
    else dontCares.push(i);
  }

  // Solve SOP (group 1s with X allowed)
  let sopAst: BooleanAstNode;
  const sopGroups: KMapGroup[] = [];
  if (minterms.length === 0) {
    sopAst = { type: 'CONST', value: 0 };
  } else if (minterms.length + dontCares.length === expectedLen) {
    sopAst = { type: 'CONST', value: 1 };
    sopGroups.push({
      id: 'sop-g-1',
      kind: 'SOP',
      size: expectedLen,
      mintermIndices: Array.from({ length: expectedLen }, (_, i) => i),
      coordinates: Array.from({ length: expectedLen }, (_, i) => layout.cellCoordByMinterm[i]),
      termExpression: '1',
      eliminatedVariables: [...layout.variables],
      constantVariables: [],
      wrapsHorizontal: false,
      wrapsVertical: false,
      isCornerGroup: false,
      isEssential: true,
      colorIndex: 0,
      explanation: `All ${expectedLen} cells are 1 (or X), covering the entire map to yield tautology 1.`,
    });
  } else {
    const { selected, essentialSet } = findPrimeImplicants(numVars, minterms, dontCares);
    const termAsts: BooleanAstNode[] = [];
    selected.forEach((imp, idx) => {
      const built = buildGroupObject(imp, 'SOP', idx, layout, essentialSet.has(imp));
      sopGroups.push(built.group);
      termAsts.push(built.astTerm);
    });
    sopAst = termAsts.length === 1 ? termAsts[0] : { type: 'OR', children: termAsts };
  }

  // Solve POS (group 0s with X allowed)
  let posAst: BooleanAstNode;
  const posGroups: KMapGroup[] = [];
  if (maxterms.length === 0) {
    posAst = { type: 'CONST', value: 1 };
  } else if (maxterms.length + dontCares.length === expectedLen) {
    posAst = { type: 'CONST', value: 0 };
    posGroups.push({
      id: 'pos-g-1',
      kind: 'POS',
      size: expectedLen,
      mintermIndices: Array.from({ length: expectedLen }, (_, i) => i),
      coordinates: Array.from({ length: expectedLen }, (_, i) => layout.cellCoordByMinterm[i]),
      termExpression: '0',
      eliminatedVariables: [...layout.variables],
      constantVariables: [],
      wrapsHorizontal: false,
      wrapsVertical: false,
      isCornerGroup: false,
      isEssential: true,
      colorIndex: 0,
      explanation: `All ${expectedLen} cells are 0 (or X), yielding constant 0.`,
    });
  } else {
    const { selected, essentialSet } = findPrimeImplicants(numVars, maxterms, dontCares);
    const clauseAsts: BooleanAstNode[] = [];
    selected.forEach((imp, idx) => {
      const built = buildGroupObject(imp, 'POS', idx, layout, essentialSet.has(imp));
      posGroups.push(built.group);
      clauseAsts.push(built.astTerm);
    });
    posAst = clauseAsts.length === 1 ? clauseAsts[0] : { type: 'AND', children: clauseAsts };
  }

  const sopExpression = formatBooleanAst(sopAst);
  const posExpression = formatBooleanAst(posAst);

  // Strict truth-table verification
  const truthTable: KMapTruthVerificationRow[] = [];
  let sopVerified = true;
  let posVerified = true;

  for (let idx = 0; idx < expectedLen; idx++) {
    const env: Record<string, LogicBit> = {};
    const inputs: LogicBit[] = [];
    for (let v = 0; v < numVars; v++) {
      const b = (((idx >> (numVars - 1 - v)) & 1) as LogicBit);
      env[layout.variables[v]] = b;
      inputs.push(b);
    }
    const sopValue = evaluateBooleanAst(sopAst, env);
    const posValue = evaluateBooleanAst(posAst, env);
    const targetCell = cells[idx];
    const sopMatches = targetCell === 'X' ? true : sopValue === targetCell;
    const posMatches = targetCell === 'X' ? true : posValue === targetCell;
    if (!sopMatches) sopVerified = false;
    if (!posMatches) posVerified = false;

    truthTable.push({
      index: idx,
      inputs,
      targetCell,
      sopValue,
      posValue,
      sopMatches,
      posMatches,
    });
  }

  const verificationSummary =
    sopVerified && posVerified
      ? `Verified across all ${expectedLen}/${expectedLen} cells: SOP and POS satisfy every 0 and 1 cell (${dontCares.length} don't-care cells).`
      : 'Verification mismatch detected in generated K-Map expression.';

  return {
    ok: true,
    numVars,
    variables: layout.variables,
    layout,
    cells,
    minterms,
    maxterms,
    dontCares,
    sopGroups,
    posGroups,
    sopExpression,
    posExpression,
    sopVerified,
    posVerified,
    verificationSummary,
    truthTable,
  };
}
