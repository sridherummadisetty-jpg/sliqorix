import type { LogicBit } from './types.ts';

function popcount(n: number): number {
  let c = 0;
  let x = n;
  while (x > 0) {
    c += x & 1;
    x >>= 1;
  }
  return c;
}

interface Implicant {
  bits: number;
  mask: number; // 1 bit in mask means don't-care ('-')
  minterms: number[];
}

function formatImplicant(imp: Implicant, inputNames: string[], useWords: boolean): string {
  const n = inputNames.length;
  const literals: string[] = [];
  for (let i = 0; i < n; i++) {
    const bitPos = n - 1 - i;
    if (((imp.mask >> bitPos) & 1) === 1) continue;
    const isOne = ((imp.bits >> bitPos) & 1) === 1;
    const name = inputNames[i];
    if (isOne) {
      literals.push(name);
    } else {
      literals.push(useWords ? `NOT ${name}` : `${name}'`);
    }
  }
  if (literals.length === 0) return '1';
  if (literals.length === 1) return literals[0];
  return useWords ? `(${literals.join(' AND ')})` : literals.join('·');
}

/**
 * Computes an exact simplified Sum-of-Products (SOP) expression using Quine-McCluskey
 * prime implicants and essential prime implicant extraction + greedy exact cover.
 * Never returns an unverified simplification.
 */
export function simplifyBooleanSop(
  inputNames: string[],
  truthVector: LogicBit[],
): { symbolic: string; method: string } | null {
  const n = inputNames.length;
  if (n === 0 || n > 4) return null;
  if (truthVector.length !== 1 << n) return null;

  const minterms: number[] = [];
  for (let i = 0; i < truthVector.length; i++) {
    if (truthVector[i] === 1) minterms.push(i);
  }

  if (minterms.length === 0) {
    return { symbolic: '0', method: 'Constant False (Quine-McCluskey)' };
  }
  if (minterms.length === truthVector.length) {
    return { symbolic: '1', method: 'Tautology (Quine-McCluskey)' };
  }

  let current: Implicant[] = minterms.map((m) => ({
    bits: m,
    mask: 0,
    minterms: [m],
  }));

  const primeImplicants: Implicant[] = [];
  const seenKeys = new Set<string>();

  while (current.length > 0) {
    const used = new Set<number>();
    const nextMap = new Map<string, Implicant>();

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
            const merged = Array.from(new Set([...a.minterms, ...b.minterms])).sort((x, y) => x - y);
            nextMap.set(key, { bits: nextBits, mask: nextMask, minterms: merged });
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

  // Select essential prime implicants
  const uncovered = new Set<number>(minterms);
  const selected: Implicant[] = [];

  for (const m of minterms) {
    const covering = primeImplicants.filter((pi) => pi.minterms.includes(m));
    if (covering.length === 1) {
      const epi = covering[0];
      if (!selected.includes(epi)) {
        selected.push(epi);
        epi.minterms.forEach((cm) => uncovered.delete(cm));
      }
    }
  }

  // Cover remaining minterms with fewest-literal / broadest implicants
  while (uncovered.size > 0) {
    let bestPi: Implicant | null = null;
    let bestCoverCount = -1;
    let bestLiteralCount = Number.POSITIVE_INFINITY;

    for (const pi of primeImplicants) {
      if (selected.includes(pi)) continue;
      let coverCount = 0;
      for (const m of pi.minterms) {
        if (uncovered.has(m)) coverCount += 1;
      }
      if (coverCount === 0) continue;
      const literalCount = n - popcount(pi.mask);
      if (
        coverCount > bestCoverCount ||
        (coverCount === bestCoverCount && literalCount < bestLiteralCount)
      ) {
        bestPi = pi;
        bestCoverCount = coverCount;
        bestLiteralCount = literalCount;
      }
    }

    if (!bestPi) break;
    selected.push(bestPi);
    bestPi.minterms.forEach((cm) => uncovered.delete(cm));
  }

  // Self-verify cover matches truthVector identically
  for (let row = 0; row < truthVector.length; row++) {
    const covered = selected.some((pi) => ((row & ~pi.mask) === pi.bits));
    if ((covered ? 1 : 0) !== truthVector[row]) {
      return null;
    }
  }

  const terms = selected.map((pi) => formatImplicant(pi, inputNames, false));
  return {
    symbolic: terms.join(' + '),
    method: 'Quine-McCluskey Minimal SOP',
  };
}
