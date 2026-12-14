import type { LogicBit } from '../digitalLogic/types.ts';

export type BooleanAstNode =
  | { type: 'CONST'; value: LogicBit }
  | { type: 'VAR'; name: string }
  | { type: 'NOT'; child: BooleanAstNode }
  | { type: 'AND'; children: BooleanAstNode[] }
  | { type: 'OR'; children: BooleanAstNode[] }
  | { type: 'XOR'; left: BooleanAstNode; right: BooleanAstNode };

export interface OperatorUsageSummary {
  hasNot: boolean;
  hasAnd: boolean;
  hasOr: boolean;
  hasXor: boolean;
  operatorsFound: string[];
}

export interface SimplificationStep {
  stepNumber: number;
  lawName: string;
  ruleFormula: string;
  before: string;
  after: string;
  explanation: string;
}

export interface BooleanTruthTableRow {
  index: number;
  inputs: LogicBit[];
  originalOutput: LogicBit;
  simplifiedOutput: LogicBit;
  posOutput: LogicBit;
  isMinterm: boolean;
}

export interface BooleanAnalysisResult {
  ok: true;
  outputName: string;
  normalizedInput: string;
  variables: string[];
  operatorsUsed: OperatorUsageSummary;
  steps: SimplificationStep[];
  simplifiedExpression: string;
  minimalSop: string;
  minimalPos: string;
  canonicalSop: string;
  canonicalPos: string;
  dualExpression: string;
  minterms: number[];
  maxterms: number[];
  truthTable: BooleanTruthTableRow[];
  equivalenceVerified: boolean;
  equivalenceSummary: string;
}

export interface BooleanAnalysisError {
  ok: false;
  error: string;
  position?: number;
}

type TokenKind =
  | 'VAR'
  | 'CONST'
  | 'AND'
  | 'OR'
  | 'XOR'
  | 'PREFIX_NOT'
  | 'POSTFIX_NOT'
  | 'LPAREN'
  | 'RPAREN';

interface Token {
  kind: TokenKind;
  value: string;
  pos: number;
}

function splitOutputAssignment(raw: string): {
  outputName: string;
  rhs: string;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { outputName: 'Y', rhs: '', error: 'Enter a Boolean expression to evaluate.' };
  }

  const eqIdx = trimmed.indexOf('=');
  if (eqIdx === -1) {
    return { outputName: 'Y', rhs: trimmed };
  }

  if (trimmed.indexOf('=', eqIdx + 1) !== -1) {
    return {
      outputName: 'Y',
      rhs: '',
      error: 'Only one "=" assignment sign is allowed (e.g., Y = A.B + A\'.C).',
    };
  }

  const lhs = trimmed.slice(0, eqIdx).trim();
  const rhs = trimmed.slice(eqIdx + 1).trim();

  if (!lhs) {
    return { outputName: 'Y', rhs: '', error: 'Missing output symbol before "=". Use e.g. Y = A.B.' };
  }
  if (!rhs) {
    return { outputName: 'Y', rhs: '', error: 'Missing expression after "=". Enter terms like A.B + C.' };
  }

  const lhsMatch = lhs.match(/^([A-Za-z][A-Za-z0-9_]*)(?:\s*\([^)]*\))?$/);
  if (!lhsMatch) {
    return {
      outputName: 'Y',
      rhs: '',
      error: `Invalid left-hand side "${lhs}". Use a signal name like Y = ... or F(A,B,C) = ...`,
    };
  }

  return { outputName: lhsMatch[1].toUpperCase(), rhs };
}

function tokenizeBooleanRhs(rhs: string): { tokens: Token[] } | { error: string; position: number } {
  const rawTokens: Token[] = [];
  let i = 0;

  while (i < rhs.length) {
    const ch = rhs[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (ch === '.' || ch === '·' || ch === '*' || ch === '&') {
      if (ch === '&' && rhs[i + 1] === '&') {
        rawTokens.push({ kind: 'AND', value: '&&', pos: i });
        i += 2;
      } else {
        rawTokens.push({ kind: 'AND', value: ch, pos: i });
        i += 1;
      }
      continue;
    }
    if (ch === '+' || ch === '|') {
      if (ch === '|' && rhs[i + 1] === '|') {
        rawTokens.push({ kind: 'OR', value: '||', pos: i });
        i += 2;
      } else {
        rawTokens.push({ kind: 'OR', value: ch, pos: i });
        i += 1;
      }
      continue;
    }
    if (ch === '^' || ch === '⊕') {
      rawTokens.push({ kind: 'XOR', value: ch, pos: i });
      i += 1;
      continue;
    }
    if (ch === '!' || ch === '~' || ch === '¬') {
      rawTokens.push({ kind: 'PREFIX_NOT', value: ch, pos: i });
      i += 1;
      continue;
    }
    if (ch === '\'' || ch === '’') {
      rawTokens.push({ kind: 'POSTFIX_NOT', value: '\'', pos: i });
      i += 1;
      continue;
    }
    if (ch === '(') {
      rawTokens.push({ kind: 'LPAREN', value: '(', pos: i });
      i += 1;
      continue;
    }
    if (ch === ')') {
      rawTokens.push({ kind: 'RPAREN', value: ')', pos: i });
      i += 1;
      continue;
    }
    if (ch === '0' || ch === '1') {
      // Ensure not part of multi-digit number like 12
      if (/[0-9]/.test(rhs[i + 1] ?? '')) {
        return {
          error: `Unexpected multi-digit constant at position ${i + 1}. Boolean constants must be 0 or 1.`,
          position: i,
        };
      }
      rawTokens.push({ kind: 'CONST', value: ch, pos: i });
      i += 1;
      continue;
    }
    if (/[A-Za-z]/.test(ch)) {
      const start = i;
      while (i < rhs.length && /[A-Za-z0-9_]/.test(rhs[i])) {
        i += 1;
      }
      const word = rhs.slice(start, i);
      const upper = word.toUpperCase();
      if (upper === 'AND') {
        rawTokens.push({ kind: 'AND', value: 'AND', pos: start });
      } else if (upper === 'OR') {
        rawTokens.push({ kind: 'OR', value: 'OR', pos: start });
      } else if (upper === 'XOR') {
        rawTokens.push({ kind: 'XOR', value: 'XOR', pos: start });
      } else if (upper === 'NOT') {
        rawTokens.push({ kind: 'PREFIX_NOT', value: 'NOT', pos: start });
      } else if (/^[A-Za-z]+$/.test(word) && word.length > 1) {
        // Support textbook juxtaposition like AB -> A · B
        for (let k = 0; k < upper.length; k++) {
          if (k > 0) {
            rawTokens.push({ kind: 'AND', value: '·', pos: start + k });
          }
          rawTokens.push({ kind: 'VAR', value: upper[k], pos: start + k });
        }
      } else {
        rawTokens.push({ kind: 'VAR', value: upper, pos: start });
      }
      continue;
    }

    return {
      error: `Unsupported symbol "${ch}" at position ${i + 1}. Supported operators: . * & (AND), + | (OR), ' ! ~ (NOT), ^ (XOR), and parentheses.`,
      position: i,
    };
  }

  // Insert implicit AND where appropriate: A(B), (A)(B), A'B, A B, 1A
  const withImplicitAnd: Token[] = [];
  const isLeftValue = (k: TokenKind) =>
    k === 'VAR' || k === 'CONST' || k === 'POSTFIX_NOT' || k === 'RPAREN';
  const isRightValue = (k: TokenKind) =>
    k === 'VAR' || k === 'CONST' || k === 'PREFIX_NOT' || k === 'LPAREN';

  for (let idx = 0; idx < rawTokens.length; idx++) {
    const curr = rawTokens[idx];
    const prev = withImplicitAnd[withImplicitAnd.length - 1];
    if (prev && isLeftValue(prev.kind) && isRightValue(curr.kind)) {
      withImplicitAnd.push({ kind: 'AND', value: '·', pos: curr.pos });
    }
    withImplicitAnd.push(curr);
  }

  return { tokens: withImplicitAnd };
}

class BooleanParser {
  private pos = 0;
  constructor(private readonly tokens: Token[]) {}

  parse(): BooleanAstNode {
    if (this.tokens.length === 0) {
      throw { message: 'Expression is empty.', position: 0 };
    }
    const node = this.parseOr();
    if (this.pos < this.tokens.length) {
      const extra = this.tokens[this.pos];
      throw {
        message: `Unexpected token "${extra.value}" at position ${extra.pos + 1}.`,
        position: extra.pos,
      };
    }
    return node;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    const tok = this.tokens[this.pos];
    this.pos += 1;
    return tok;
  }

  private parseOr(): BooleanAstNode {
    const items: BooleanAstNode[] = [this.parseXor()];
    while (this.peek()?.kind === 'OR') {
      this.consume();
      items.push(this.parseXor());
    }
    return items.length === 1 ? items[0] : { type: 'OR', children: items };
  }

  private parseXor(): BooleanAstNode {
    let left = this.parseAnd();
    while (this.peek()?.kind === 'XOR') {
      this.consume();
      const right = this.parseAnd();
      left = { type: 'XOR', left, right };
    }
    return left;
  }

  private parseAnd(): BooleanAstNode {
    const items: BooleanAstNode[] = [this.parseUnary()];
    while (this.peek()?.kind === 'AND') {
      this.consume();
      items.push(this.parseUnary());
    }
    return items.length === 1 ? items[0] : { type: 'AND', children: items };
  }

  private parseUnary(): BooleanAstNode {
    if (this.peek()?.kind === 'PREFIX_NOT') {
      this.consume();
      return { type: 'NOT', child: this.parseUnary() };
    }
    return this.parsePostfix();
  }

  private parsePostfix(): BooleanAstNode {
    let node = this.parsePrimary();
    while (this.peek()?.kind === 'POSTFIX_NOT') {
      this.consume();
      node = { type: 'NOT', child: node };
    }
    return node;
  }

  private parsePrimary(): BooleanAstNode {
    const tok = this.peek();
    if (!tok) {
      const prev = this.tokens[this.tokens.length - 1];
      throw {
        message: `Unexpected end of expression after "${prev?.value ?? ''}".`,
        position: prev?.pos ?? 0,
      };
    }
    if (tok.kind === 'CONST') {
      this.consume();
      return { type: 'CONST', value: tok.value === '1' ? 1 : 0 };
    }
    if (tok.kind === 'VAR') {
      this.consume();
      return { type: 'VAR', name: tok.value };
    }
    if (tok.kind === 'LPAREN') {
      this.consume();
      if (this.peek()?.kind === 'RPAREN') {
        throw {
          message: `Empty parentheses "()" at position ${tok.pos + 1}.`,
          position: tok.pos,
        };
      }
      const inner = this.parseOr();
      if (this.peek()?.kind !== 'RPAREN') {
        throw {
          message: `Missing closing ")" for "(" opened at position ${tok.pos + 1}.`,
          position: tok.pos,
        };
      }
      this.consume();
      return inner;
    }
    throw {
      message: `Unexpected "${tok.value}" at position ${tok.pos + 1}. Expected a variable (A–Z), constant (0/1), or "(".`,
      position: tok.pos,
    };
  }
}

export function parseBooleanExpression(
  rawExpression: string,
):
  | { ok: true; outputName: string; ast: BooleanAstNode; variables: string[]; operatorsUsed: OperatorUsageSummary }
  | BooleanAnalysisError {
  const split = splitOutputAssignment(rawExpression);
  if (split.error) {
    return { ok: false, error: split.error };
  }

  const lexResult = tokenizeBooleanRhs(split.rhs);
  if ('error' in lexResult) {
    return { ok: false, error: lexResult.error, position: lexResult.position };
  }

  let ast: BooleanAstNode;
  try {
    ast = new BooleanParser(lexResult.tokens).parse();
  } catch (err) {
    const e = err as { message?: string; position?: number };
    return {
      ok: false,
      error: e.message ?? 'Syntax error in Boolean expression.',
      position: e.position,
    };
  }

  const varSet = new Set<string>();
  const ops: OperatorUsageSummary = {
    hasNot: false,
    hasAnd: false,
    hasOr: false,
    hasXor: false,
    operatorsFound: [],
  };

  const inspect = (node: BooleanAstNode) => {
    switch (node.type) {
      case 'CONST':
        return;
      case 'VAR':
        varSet.add(node.name);
        return;
      case 'NOT':
        ops.hasNot = true;
        inspect(node.child);
        return;
      case 'AND':
        ops.hasAnd = true;
        node.children.forEach(inspect);
        return;
      case 'OR':
        ops.hasOr = true;
        node.children.forEach(inspect);
        return;
      case 'XOR':
        ops.hasXor = true;
        inspect(node.left);
        inspect(node.right);
        return;
    }
  };
  inspect(ast);

  if (ops.hasNot) ops.operatorsFound.push("NOT (', !, ~)");
  if (ops.hasAnd) ops.operatorsFound.push('AND (., *, &)');
  if (ops.hasOr) ops.operatorsFound.push('OR (+, |)');
  if (ops.hasXor) ops.operatorsFound.push('XOR (^)');

  const variables = Array.from(varSet).sort((a, b) => a.localeCompare(b));
  if (variables.length > 5) {
    return {
      ok: false,
      error: `Found ${variables.length} variables (${variables.join(', ')}). Up to 5 variables are supported for full truth-table simplification.`,
    };
  }

  return {
    ok: true,
    outputName: split.outputName,
    ast,
    variables,
    operatorsUsed: ops,
  };
}

export function evaluateBooleanAst(
  node: BooleanAstNode,
  env: Record<string, LogicBit>,
): LogicBit {
  switch (node.type) {
    case 'CONST':
      return node.value;
    case 'VAR':
      return env[node.name] === 1 ? 1 : 0;
    case 'NOT':
      return evaluateBooleanAst(node.child, env) === 1 ? 0 : 1;
    case 'AND':
      return node.children.every((c) => evaluateBooleanAst(c, env) === 1) ? 1 : 0;
    case 'OR':
      return node.children.some((c) => evaluateBooleanAst(c, env) === 1) ? 1 : 0;
    case 'XOR': {
      const l = evaluateBooleanAst(node.left, env);
      const r = evaluateBooleanAst(node.right, env);
      return l !== r ? 1 : 0;
    }
  }
}

export function formatBooleanAst(node: BooleanAstNode, parentPrec = 0): string {
  // Precedence: OR=1, XOR=2, AND=3, NOT=4, ATOM=5
  switch (node.type) {
    case 'CONST':
      return String(node.value);
    case 'VAR':
      return node.name;
    case 'NOT': {
      const c = node.child;
      if (c.type === 'VAR' || c.type === 'CONST') {
        return `${formatBooleanAst(c, 5)}'`;
      }
      return `(${formatBooleanAst(c, 0)})'`;
    }
    case 'AND': {
      const inner = node.children.map((c) => formatBooleanAst(c, 3)).join(' · ');
      return parentPrec > 3 ? `(${inner})` : inner;
    }
    case 'XOR': {
      const inner = `${formatBooleanAst(node.left, 2)} ⊕ ${formatBooleanAst(node.right, 2)}`;
      return parentPrec > 2 ? `(${inner})` : inner;
    }
    case 'OR': {
      const inner = node.children.map((c) => formatBooleanAst(c, 1)).join(' + ');
      return parentPrec > 1 ? `(${inner})` : inner;
    }
  }
}

function astKey(node: BooleanAstNode): string {
  switch (node.type) {
    case 'CONST':
      return `C${node.value}`;
    case 'VAR':
      return `V:${node.name}`;
    case 'NOT':
      return `N(${astKey(node.child)})`;
    case 'AND':
      return `A(${node.children.map(astKey).sort().join(',')})`;
    case 'OR':
      return `O(${node.children.map(astKey).sort().join(',')})`;
    case 'XOR': {
      const keys = [astKey(node.left), astKey(node.right)].sort();
      return `X(${keys[0]},${keys[1]})`;
    }
  }
}

function isComplementPair(a: BooleanAstNode, b: BooleanAstNode): boolean {
  if (a.type === 'NOT' && astKey(a.child) === astKey(b)) return true;
  if (b.type === 'NOT' && astKey(b.child) === astKey(a)) return true;
  return false;
}

function flattenAssociative(node: BooleanAstNode): BooleanAstNode {
  switch (node.type) {
    case 'CONST':
    case 'VAR':
      return node;
    case 'NOT':
      return { type: 'NOT', child: flattenAssociative(node.child) };
    case 'XOR':
      return {
        type: 'XOR',
        left: flattenAssociative(node.left),
        right: flattenAssociative(node.right),
      };
    case 'AND': {
      const flat: BooleanAstNode[] = [];
      for (const ch of node.children) {
        const fc = flattenAssociative(ch);
        if (fc.type === 'AND') flat.push(...fc.children);
        else flat.push(fc);
      }
      return flat.length === 1 ? flat[0] : { type: 'AND', children: flat };
    }
    case 'OR': {
      const flat: BooleanAstNode[] = [];
      for (const ch of node.children) {
        const fc = flattenAssociative(ch);
        if (fc.type === 'OR') flat.push(...fc.children);
        else flat.push(fc);
      }
      return flat.length === 1 ? flat[0] : { type: 'OR', children: flat };
    }
  }
}

interface RewriteOutcome {
  node: BooleanAstNode;
  applied: boolean;
  lawName: string;
  ruleFormula: string;
  explanation: string;
}

function getAndFactors(node: BooleanAstNode): BooleanAstNode[] {
  return node.type === 'AND' ? node.children : [node];
}

function getOrTerms(node: BooleanAstNode): BooleanAstNode[] {
  return node.type === 'OR' ? node.children : [node];
}

function applySingleAlgebraicRule(root: BooleanAstNode): RewriteOutcome {
  const flat = flattenAssociative(root);

  const tryRewrite = (node: BooleanAstNode): RewriteOutcome => {
    if (node.type === 'CONST' || node.type === 'VAR') {
      return { node, applied: false, lawName: '', ruleFormula: '', explanation: '' };
    }

    if (node.type === 'XOR') {
      const leftKey = astKey(node.left);
      const rightKey = astKey(node.right);
      if (leftKey === rightKey) {
        return {
          node: { type: 'CONST', value: 0 },
          applied: true,
          lawName: 'XOR Self-Cancellation',
          ruleFormula: 'X ⊕ X = 0',
          explanation: `XORing ${formatBooleanAst(node.left)} with itself always equals 0.`,
        };
      }
      if (isComplementPair(node.left, node.right)) {
        return {
          node: { type: 'CONST', value: 1 },
          applied: true,
          lawName: 'XOR Complement Identity',
          ruleFormula: "X ⊕ X' = 1",
          explanation: `XORing complementary signals ${formatBooleanAst(node.left)} and ${formatBooleanAst(node.right)} always equals 1.`,
        };
      }
      // Expand XOR so Boolean laws can combine with surrounding AND/OR terms
      const expanded: BooleanAstNode = {
        type: 'OR',
        children: [
          { type: 'AND', children: [node.left, { type: 'NOT', child: node.right }] },
          { type: 'AND', children: [{ type: 'NOT', child: node.left }, node.right] },
        ],
      };
      return {
        node: expanded,
        applied: true,
        lawName: 'XOR Algebraic Expansion',
        ruleFormula: "A ⊕ B = A·B' + A'·B",
        explanation: 'Expanded exclusive-OR into standard Sum-of-Products form for algebraic reduction.',
      };
    }

    if (node.type === 'NOT') {
      const c = node.child;
      if (c.type === 'CONST') {
        return {
          node: { type: 'CONST', value: c.value === 1 ? 0 : 1 },
          applied: true,
          lawName: 'Constant Complement',
          ruleFormula: "0' = 1, 1' = 0",
          explanation: `Complemented binary constant ${c.value}.`,
        };
      }
      if (c.type === 'NOT') {
        return {
          node: c.child,
          applied: true,
          lawName: 'Involution Law (Double Negation)',
          ruleFormula: "(X')' = X",
          explanation: `Double inversion on ${formatBooleanAst(c.child)} cancels out.`,
        };
      }
      if (c.type === 'AND') {
        return {
          node: {
            type: 'OR',
            children: c.children.map((ch) => ({ type: 'NOT', child: ch })),
          },
          applied: true,
          lawName: "De Morgan's First Theorem",
          ruleFormula: "(A · B)' = A' + B'",
          explanation: `Converted negated AND (${formatBooleanAst(node)}) into OR of inverted terms.`,
        };
      }
      if (c.type === 'OR') {
        return {
          node: {
            type: 'AND',
            children: c.children.map((ch) => ({ type: 'NOT', child: ch })),
          },
          applied: true,
          lawName: "De Morgan's Second Theorem",
          ruleFormula: "(A + B)' = A' · B'",
          explanation: `Converted negated OR (${formatBooleanAst(node)}) into AND of inverted terms.`,
        };
      }
      const innerRes = tryRewrite(c);
      if (innerRes.applied) {
        return { ...innerRes, node: { type: 'NOT', child: innerRes.node } };
      }
      return { node, applied: false, lawName: '', ruleFormula: '', explanation: '' };
    }

    if (node.type === 'AND') {
      // Rewrite children first if needed? Actually top-level Null/Identity/Complement first for clarity
      for (const ch of node.children) {
        if (ch.type === 'CONST' && ch.value === 0) {
          return {
            node: { type: 'CONST', value: 0 },
            applied: true,
            lawName: 'Null (Dominance) Law',
            ruleFormula: 'X · 0 = 0',
            explanation: 'ANDing any expression with 0 forces the product to 0.',
          };
        }
      }
      if (node.children.some((ch) => ch.type === 'CONST' && ch.value === 1)) {
        const remaining = node.children.filter((ch) => !(ch.type === 'CONST' && ch.value === 1));
        return {
          node:
            remaining.length === 0
              ? { type: 'CONST', value: 1 }
              : remaining.length === 1
                ? remaining[0]
                : { type: 'AND', children: remaining },
          applied: true,
          lawName: 'Identity Law',
          ruleFormula: 'X · 1 = X',
          explanation: 'Removed redundant constant 1 factor from AND product.',
        };
      }
      // Complement law inside AND
      for (let i = 0; i < node.children.length; i++) {
        for (let j = i + 1; j < node.children.length; j++) {
          if (isComplementPair(node.children[i], node.children[j])) {
            return {
              node: { type: 'CONST', value: 0 },
              applied: true,
              lawName: 'Complement Law',
              ruleFormula: "X · X' = 0",
              explanation: `Factors ${formatBooleanAst(node.children[i])} and ${formatBooleanAst(node.children[j])} are complements, collapsing product to 0.`,
            };
          }
        }
      }
      // Idempotent law inside AND
      const seen = new Map<string, BooleanAstNode>();
      let hasDup = false;
      const deduped: BooleanAstNode[] = [];
      for (const ch of node.children) {
        const k = astKey(ch);
        if (seen.has(k)) {
          hasDup = true;
        } else {
          seen.set(k, ch);
          deduped.push(ch);
        }
      }
      if (hasDup) {
        return {
          node: deduped.length === 1 ? deduped[0] : { type: 'AND', children: deduped },
          applied: true,
          lawName: 'Idempotent Law',
          ruleFormula: 'X · X = X',
          explanation: 'Removed duplicate identical factors inside AND term.',
        };
      }

      // Absorption inside AND: A · (A + B) = A
      for (let i = 0; i < node.children.length; i++) {
        const sumCandidate = node.children[i];
        if (sumCandidate.type === 'OR') {
          const otherFactors = node.children.filter((_, idx) => idx !== i);
          const otherFactorKeys = new Set(otherFactors.map(astKey));
          if (sumCandidate.children.some((t) => otherFactorKeys.has(astKey(t)))) {
            return {
              node:
                otherFactors.length === 1
                  ? otherFactors[0]
                  : { type: 'AND', children: otherFactors },
              applied: true,
              lawName: 'Absorption Law',
              ruleFormula: 'X · (X + Y) = X',
              explanation: `Sum clause (${formatBooleanAst(sumCandidate)}) is already guaranteed whenever the shared factor is 1.`,
            };
          }
        }
      }

      // Try child rewrite before distributing
      for (let i = 0; i < node.children.length; i++) {
        const sub = tryRewrite(node.children[i]);
        if (sub.applied) {
          const nextChildren = node.children.map((ch, idx) => (idx === i ? sub.node : ch));
          return {
            ...sub,
            node: { type: 'AND', children: nextChildren },
          };
        }
      }

      // Distributive law: expand first OR child over remaining factors
      const orIdx = node.children.findIndex((ch) => ch.type === 'OR');
      if (orIdx !== -1) {
        const orChild = node.children[orIdx] as Extract<BooleanAstNode, { type: 'OR' }>;
        const others = node.children.filter((_, idx) => idx !== orIdx);
        const distributedTerms: BooleanAstNode[] = orChild.children.map((term) => ({
          type: 'AND',
          children: [...others, term],
        }));
        return {
          node: { type: 'OR', children: distributedTerms },
          applied: true,
          lawName: 'Distributive Law',
          ruleFormula: 'X · (Y + Z) = X·Y + X·Z',
          explanation: `Distributed ${others.map((o) => formatBooleanAst(o)).join('·')} across (${formatBooleanAst(orChild)}).`,
        };
      }
    }

    if (node.type === 'OR') {
      if (node.children.some((ch) => ch.type === 'CONST' && ch.value === 1)) {
        return {
          node: { type: 'CONST', value: 1 },
          applied: true,
          lawName: 'Null (Dominance) Law',
          ruleFormula: 'X + 1 = 1',
          explanation: 'ORing any expression with constant 1 forces output to 1.',
        };
      }
      if (node.children.some((ch) => ch.type === 'CONST' && ch.value === 0)) {
        const remaining = node.children.filter((ch) => !(ch.type === 'CONST' && ch.value === 0));
        return {
          node:
            remaining.length === 0
              ? { type: 'CONST', value: 0 }
              : remaining.length === 1
                ? remaining[0]
                : { type: 'OR', children: remaining },
          applied: true,
          lawName: 'Identity Law',
          ruleFormula: 'X + 0 = X',
          explanation: 'Removed redundant constant 0 term from OR sum.',
        };
      }

      // Complement law inside OR
      for (let i = 0; i < node.children.length; i++) {
        for (let j = i + 1; j < node.children.length; j++) {
          if (isComplementPair(node.children[i], node.children[j])) {
            return {
              node: { type: 'CONST', value: 1 },
              applied: true,
              lawName: 'Complement Law',
              ruleFormula: "X + X' = 1",
              explanation: `Terms ${formatBooleanAst(node.children[i])} and ${formatBooleanAst(node.children[j])} are complements, forcing the sum to 1.`,
            };
          }
        }
      }

      // Idempotent law inside OR
      const seen = new Map<string, BooleanAstNode>();
      let hasDup = false;
      const deduped: BooleanAstNode[] = [];
      for (const ch of node.children) {
        const k = astKey(ch);
        if (seen.has(k)) {
          hasDup = true;
        } else {
          seen.set(k, ch);
          deduped.push(ch);
        }
      }
      if (hasDup) {
        return {
          node: deduped.length === 1 ? deduped[0] : { type: 'OR', children: deduped },
          applied: true,
          lawName: 'Idempotent Law',
          ruleFormula: 'X + X = X',
          explanation: 'Collapsed duplicate identical terms in OR expression.',
        };
      }

      // Try rewriting children first so products are clean before absorption/adjacency
      for (let i = 0; i < node.children.length; i++) {
        const sub = tryRewrite(node.children[i]);
        if (sub.applied) {
          const nextChildren = node.children.map((ch, idx) => (idx === i ? sub.node : ch));
          return {
            ...sub,
            node: { type: 'OR', children: nextChildren },
          };
        }
      }

      // Absorption law: X + X·Y = X
      const terms = node.children;
      for (let i = 0; i < terms.length; i++) {
        const fA = getAndFactors(terms[i]);
        const keysA = fA.map(astKey);
        for (let j = 0; j < terms.length; j++) {
          if (i === j) continue;
          const fB = getAndFactors(terms[j]);
          const setB = new Set(fB.map(astKey));
          if (keysA.length < fB.length && keysA.every((k) => setB.has(k))) {
            const nextTerms = terms.filter((_, idx) => idx !== j);
            return {
              node: nextTerms.length === 1 ? nextTerms[0] : { type: 'OR', children: nextTerms },
              applied: true,
              lawName: 'Absorption Law',
              ruleFormula: 'X + X·Y = X',
              explanation: `Term ${formatBooleanAst(terms[j])} is absorbed by ${formatBooleanAst(terms[i])}.`,
            };
          }
        }
      }

      // Adjacency / Combining: X·Y + X·Y' = X
      for (let i = 0; i < terms.length; i++) {
        const fA = getAndFactors(terms[i]);
        for (let j = i + 1; j < terms.length; j++) {
          const fB = getAndFactors(terms[j]);
          if (fA.length !== fB.length) continue;

          // Sort by canonical key and check if they match except for 1 complement pair
          const unmatchedA: BooleanAstNode[] = [];
          const usedB = new Set<number>();
          const common: BooleanAstNode[] = [];

          for (const fa of fA) {
            const kA = astKey(fa);
            const matchIdx = fB.findIndex((fb, idx) => !usedB.has(idx) && astKey(fb) === kA);
            if (matchIdx !== -1) {
              usedB.add(matchIdx);
              common.push(fa);
            } else {
              unmatchedA.push(fa);
            }
          }
          const unmatchedB = fB.filter((_, idx) => !usedB.has(idx));
          if (
            unmatchedA.length === 1 &&
            unmatchedB.length === 1 &&
            isComplementPair(unmatchedA[0], unmatchedB[0])
          ) {
            const combinedTerm: BooleanAstNode =
              common.length === 0
                ? { type: 'CONST', value: 1 }
                : common.length === 1
                  ? common[0]
                  : { type: 'AND', children: common };
            const nextTerms = terms.filter((_, idx) => idx !== i && idx !== j);
            nextTerms.splice(i, 0, combinedTerm);
            return {
              node: nextTerms.length === 1 ? nextTerms[0] : { type: 'OR', children: nextTerms },
              applied: true,
              lawName: 'Adjacency (Combining) Theorem',
              ruleFormula: "X·Y + X·Y' = X",
              explanation: `Combined ${formatBooleanAst(terms[i])} and ${formatBooleanAst(terms[j])} by factoring common part and eliminating ${formatBooleanAst(unmatchedA[0])} / ${formatBooleanAst(unmatchedB[0])}.`,
            };
          }
        }
      }

      // Redundancy / Extended Absorption: X + X'·Y = X + Y (when X is single literal)
      for (let i = 0; i < terms.length; i++) {
        const fA = getAndFactors(terms[i]);
        if (fA.length !== 1) continue;
        const litA = fA[0];
        for (let j = 0; j < terms.length; j++) {
          if (i === j) continue;
          const fB = getAndFactors(terms[j]);
          const compIdx = fB.findIndex((fb) => isComplementPair(litA, fb));
          if (compIdx !== -1 && fB.length >= 2) {
            const reducedFactors = fB.filter((_, idx) => idx !== compIdx);
            const reducedTerm: BooleanAstNode =
              reducedFactors.length === 1
                ? reducedFactors[0]
                : { type: 'AND', children: reducedFactors };
            const nextTerms = terms.map((t, idx) => (idx === j ? reducedTerm : t));
            return {
              node: nextTerms.length === 1 ? nextTerms[0] : { type: 'OR', children: nextTerms },
              applied: true,
              lawName: 'Redundancy (Absorption) Law',
              ruleFormula: "X + X'·Y = X + Y",
              explanation: `Removed negated literal ${formatBooleanAst(fB[compIdx])} from ${formatBooleanAst(terms[j])} because ${formatBooleanAst(litA)} already covers the opposite case.`,
            };
          }
        }
      }
    }

    return { node, applied: false, lawName: '', ruleFormula: '', explanation: '' };
  };

  return tryRewrite(flat);
}

interface QmImplicant {
  bits: number;
  mask: number; // bit = 1 means eliminated (don't care)
  coveredRows: number[];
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

export function solveExactMinimalSop(
  variables: string[],
  targetOnes: number[],
  dontCares: number[] = [],
): { ast: BooleanAstNode; expression: string; termsCount: number; literalCount: number } {
  const n = variables.length;
  const totalRows = 1 << n;
  const allCovered = Array.from(new Set([...targetOnes, ...dontCares])).sort((a, b) => a - b);

  if (targetOnes.length === 0) {
    return { ast: { type: 'CONST', value: 0 }, expression: '0', termsCount: 0, literalCount: 0 };
  }
  if (allCovered.length === totalRows) {
    return { ast: { type: 'CONST', value: 1 }, expression: '1', termsCount: 1, literalCount: 0 };
  }

  // Quine-McCluskey prime implicant generation
  let current: QmImplicant[] = allCovered.map((m) => ({
    bits: m,
    mask: 0,
    coveredRows: [m],
  }));

  const primeImplicants: QmImplicant[] = [];
  const seenKeys = new Set<string>();

  while (current.length > 0) {
    const used = new Set<number>();
    const nextMap = new Map<string, QmImplicant>();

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
            const merged = Array.from(new Set([...a.coveredRows, ...b.coveredRows])).sort(
              (x, y) => x - y,
            );
            nextMap.set(key, { bits: nextBits, mask: nextMask, coveredRows: merged });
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

  // Essential prime implicants for targetOnes
  const uncovered = new Set<number>(targetOnes);
  const selected: QmImplicant[] = [];

  for (const m of targetOnes) {
    const covering = primeImplicants.filter((pi) => pi.coveredRows.includes(m));
    if (covering.length === 1) {
      const epi = covering[0];
      if (!selected.includes(epi)) {
        selected.push(epi);
        epi.coveredRows.forEach((cm) => uncovered.delete(cm));
      }
    }
  }

  // Exact cover for remaining rows using Petrick-style search (fast for <=5 vars)
  if (uncovered.size > 0) {
    const remainingTarget = Array.from(uncovered);
    const candidatePis = primeImplicants.filter(
      (pi) => !selected.includes(pi) && remainingTarget.some((m) => pi.coveredRows.includes(m)),
    );

    let bestExtra: QmImplicant[] = [];
    let bestExtraCost = Number.POSITIVE_INFINITY;

    const costOf = (list: QmImplicant[]) => {
      const termWeight = list.length * 100;
      const litWeight = list.reduce((acc, pi) => acc + (n - popcount(pi.mask)), 0);
      return termWeight + litWeight;
    };

    const search = (rem: number[], chosen: QmImplicant[]) => {
      const currCost = costOf(chosen);
      if (currCost >= bestExtraCost) return;
      if (rem.length === 0) {
        bestExtra = [...chosen];
        bestExtraCost = currCost;
        return;
      }
      // Choose most-constrained uncovered minterm first
      let targetM = rem[0];
      let targetCands = candidatePis.filter(
        (pi) => !chosen.includes(pi) && pi.coveredRows.includes(targetM),
      );
      for (const m of rem) {
        const cands = candidatePis.filter(
          (pi) => !chosen.includes(pi) && pi.coveredRows.includes(m),
        );
        if (cands.length < targetCands.length) {
          targetM = m;
          targetCands = cands;
        }
      }
      // Order candidates with largest cover & fewest literals first
      targetCands.sort((a, b) => {
        const covA = rem.filter((m) => a.coveredRows.includes(m)).length;
        const covB = rem.filter((m) => b.coveredRows.includes(m)).length;
        if (covB !== covA) return covB - covA;
        return popcount(b.mask) - popcount(a.mask);
      });

      for (const pi of targetCands) {
        const nextRem = rem.filter((m) => !pi.coveredRows.includes(m));
        chosen.push(pi);
        search(nextRem, chosen);
        chosen.pop();
      }
    };

    search(remainingTarget, []);
    if (bestExtra.length > 0) {
      selected.push(...bestExtra);
    }
  }

  const productNodes: BooleanAstNode[] = selected.map((pi) => {
    const lits: BooleanAstNode[] = [];
    for (let i = 0; i < n; i++) {
      const bitPos = n - 1 - i;
      if (((pi.mask >> bitPos) & 1) === 1) continue;
      const isOne = ((pi.bits >> bitPos) & 1) === 1;
      const v: BooleanAstNode = { type: 'VAR', name: variables[i] };
      lits.push(isOne ? v : { type: 'NOT', child: v });
    }
    if (lits.length === 0) return { type: 'CONST', value: 1 };
    if (lits.length === 1) return lits[0];
    return { type: 'AND', children: lits };
  });

  const ast: BooleanAstNode =
    productNodes.length === 1 ? productNodes[0] : { type: 'OR', children: productNodes };
  const literalCount = selected.reduce((acc, pi) => acc + (n - popcount(pi.mask)), 0);

  return {
    ast,
    expression: formatBooleanAst(ast),
    termsCount: selected.length,
    literalCount,
  };
}

export function solveExactMinimalPos(
  variables: string[],
  targetZeros: number[],
  dontCares: number[] = [],
): { ast: BooleanAstNode; expression: string } {
  const n = variables.length;
  const totalRows = 1 << n;
  if (targetZeros.length === 0) {
    return { ast: { type: 'CONST', value: 1 }, expression: '1' };
  }
  if (targetZeros.length + dontCares.length === totalRows) {
    return { ast: { type: 'CONST', value: 0 }, expression: '0' };
  }

  // Group 0-cells (F') as SOP, then apply De Morgan's Law to invert into minimal POS
  const fBarSop = solveExactMinimalSop(variables, targetZeros, dontCares);
  const sumNodes: BooleanAstNode[] = getOrTerms(fBarSop.ast).map((prod) => {
    const factors = getAndFactors(prod);
    const invertedLits: BooleanAstNode[] = factors.map((f) =>
      f.type === 'NOT' ? f.child : { type: 'NOT', child: f },
    );
    return invertedLits.length === 1
      ? invertedLits[0]
      : { type: 'OR', children: invertedLits };
  });

  const ast: BooleanAstNode =
    sumNodes.length === 1 ? sumNodes[0] : { type: 'AND', children: sumNodes };

  return {
    ast,
    expression: formatBooleanAst(ast),
  };
}

function buildCanonicalSop(variables: string[], minterms: number[]): string {
  if (minterms.length === 0) return '0';
  if (variables.length === 0) return '1';
  const n = variables.length;
  return minterms
    .map((m) => {
      const lits: string[] = [];
      for (let i = 0; i < n; i++) {
        const bit = (m >> (n - 1 - i)) & 1;
        lits.push(bit === 1 ? variables[i] : `${variables[i]}'`);
      }
      return lits.join('·');
    })
    .join(' + ');
}

function buildCanonicalPos(variables: string[], maxterms: number[]): string {
  if (maxterms.length === 0) return '1';
  if (variables.length === 0) return '0';
  const n = variables.length;
  return maxterms
    .map((m) => {
      const lits: string[] = [];
      for (let i = 0; i < n; i++) {
        const bit = (m >> (n - 1 - i)) & 1;
        lits.push(bit === 0 ? variables[i] : `${variables[i]}'`);
      }
      return lits.length === 1 ? lits[0] : `(${lits.join(' + ')})`;
    })
    .join(' · ');
}

function buildDualAst(node: BooleanAstNode): BooleanAstNode {
  switch (node.type) {
    case 'CONST':
      return { type: 'CONST', value: node.value === 1 ? 0 : 1 };
    case 'VAR':
      return node;
    case 'NOT':
      return { type: 'NOT', child: buildDualAst(node.child) };
    case 'AND':
      return { type: 'OR', children: node.children.map(buildDualAst) };
    case 'OR':
      return { type: 'AND', children: node.children.map(buildDualAst) };
    case 'XOR':
      return {
        type: 'NOT',
        child: {
          type: 'XOR',
          left: buildDualAst(node.left),
          right: buildDualAst(node.right),
        },
      };
  }
}

function countAstLiterals(node: BooleanAstNode): number {
  switch (node.type) {
    case 'CONST':
      return 0;
    case 'VAR':
      return 1;
    case 'NOT':
      return countAstLiterals(node.child);
    case 'AND':
    case 'OR':
      return node.children.reduce((acc, c) => acc + countAstLiterals(c), 0);
    case 'XOR':
      return countAstLiterals(node.left) + countAstLiterals(node.right);
  }
}

export function analyzeBooleanExpression(
  rawExpression: string,
): BooleanAnalysisResult | BooleanAnalysisError {
  const parsed = parseBooleanExpression(rawExpression);
  if (!parsed.ok) {
    return parsed;
  }

  const { outputName, ast, variables, operatorsUsed } = parsed;
  const normalizedInput = formatBooleanAst(ast);

  // Step-by-step algebraic simplification
  const steps: SimplificationStep[] = [];
  let currentAst = flattenAssociative(ast);
  const visitedKeys = new Set<string>([astKey(currentAst)]);

  for (let iter = 0; iter < 40; iter++) {
    const beforeStr = formatBooleanAst(currentAst);
    const outcome = applySingleAlgebraicRule(currentAst);
    if (!outcome.applied) break;
    const nextAst = flattenAssociative(outcome.node);
    const afterStr = formatBooleanAst(nextAst);
    const nextKey = astKey(nextAst);
    if (visitedKeys.has(nextKey) && beforeStr === afterStr) break;

    if (beforeStr !== afterStr) {
      steps.push({
        stepNumber: steps.length + 1,
        lawName: outcome.lawName,
        ruleFormula: outcome.ruleFormula,
        before: beforeStr,
        after: afterStr,
        explanation: outcome.explanation,
      });
    }
    currentAst = nextAst;
    if (visitedKeys.has(nextKey)) break;
    visitedKeys.add(nextKey);
  }

  // Truth table evaluation of original expression
  const n = variables.length;
  const totalRows = 1 << n;
  const minterms: number[] = [];
  const maxterms: number[] = [];
  const origOutputs: LogicBit[] = [];

  for (let rowIdx = 0; rowIdx < totalRows; rowIdx++) {
    const env: Record<string, LogicBit> = {};
    for (let v = 0; v < n; v++) {
      env[variables[v]] = (((rowIdx >> (n - 1 - v)) & 1) as LogicBit);
    }
    const origOut = evaluateBooleanAst(ast, env);
    origOutputs.push(origOut);
    if (origOut === 1) minterms.push(rowIdx);
    else maxterms.push(rowIdx);
  }

  const minimalSopResult =
    n === 0
      ? {
          ast: { type: 'CONST' as const, value: origOutputs[0] },
          expression: String(origOutputs[0]),
          termsCount: 1,
          literalCount: 0,
        }
      : solveExactMinimalSop(variables, minterms, []);

  const minimalPosResult =
    n === 0
      ? {
          ast: { type: 'CONST' as const, value: origOutputs[0] },
          expression: String(origOutputs[0]),
        }
      : solveExactMinimalPos(variables, maxterms, []);

  // Determine whether Quine-McCluskey achieved further reduction (e.g. Consensus theorem)
  const algebraicStr = formatBooleanAst(currentAst);
  const algebraicLits = countAstLiterals(currentAst);
  let finalAst = currentAst;
  let finalStr = algebraicStr;

  if (
    minimalSopResult.literalCount < algebraicLits ||
    (minimalSopResult.expression !== algebraicStr &&
      minimalSopResult.expression.length < algebraicStr.length)
  ) {
    if (algebraicStr !== minimalSopResult.expression) {
      steps.push({
        stepNumber: steps.length + 1,
        lawName: 'Consensus & Quine-McCluskey Minimization',
        ruleFormula: 'A·B + A\'·C + B·C = A·B + A\'·C',
        before: algebraicStr,
        after: minimalSopResult.expression,
        explanation:
          'Extracted minimal prime-implicant Sum-of-Products cover, removing any remaining consensus redundancy.',
      });
    }
    finalAst = minimalSopResult.ast;
    finalStr = minimalSopResult.expression;
  }

  // Strict row-by-row truth-table equivalence verification
  const truthTable: BooleanTruthTableRow[] = [];
  let allMatch = true;
  let mismatchRow = -1;

  for (let rowIdx = 0; rowIdx < totalRows; rowIdx++) {
    const env: Record<string, LogicBit> = {};
    const inputs: LogicBit[] = [];
    for (let v = 0; v < n; v++) {
      const bitVal = (((rowIdx >> (n - 1 - v)) & 1) as LogicBit);
      env[variables[v]] = bitVal;
      inputs.push(bitVal);
    }
    const origOut = origOutputs[rowIdx];
    const simpOut = evaluateBooleanAst(finalAst, env);
    const posOut = evaluateBooleanAst(minimalPosResult.ast, env);

    if (origOut !== simpOut || origOut !== posOut) {
      allMatch = false;
      if (mismatchRow === -1) mismatchRow = rowIdx;
    }

    truthTable.push({
      index: rowIdx,
      inputs,
      originalOutput: origOut,
      simplifiedOutput: simpOut,
      posOutput: posOut,
      isMinterm: origOut === 1,
    });
  }

  const canonicalSop = buildCanonicalSop(variables, minterms);
  const canonicalPos = buildCanonicalPos(variables, maxterms);
  const dualExpression = formatBooleanAst(buildDualAst(ast));

  return {
    ok: true,
    outputName,
    normalizedInput,
    variables,
    operatorsUsed,
    steps,
    simplifiedExpression: finalStr,
    minimalSop: minimalSopResult.expression,
    minimalPos: minimalPosResult.expression,
    canonicalSop,
    canonicalPos,
    dualExpression,
    minterms,
    maxterms,
    truthTable,
    equivalenceVerified: allMatch,
    equivalenceSummary: allMatch
      ? `Verified identical across all ${totalRows}/${totalRows} truth-table combinations (Original ≡ Simplified SOP ≡ Minimal POS).`
      : `Equivalence check failed at minterm row m${mismatchRow}.`,
  };
}
