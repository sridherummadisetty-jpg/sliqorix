export interface BooleanTopicSpec {
  id: string;
  title: string;
  category: 'Foundations' | 'Fundamental Laws' | 'Theorems & Duality' | 'Canonical Forms & Simplification';
  formula: string;
  dualFormula?: string;
  summary: string;
  explanation: string;
  exampleExpression: string;
}

export const BOOLEAN_CURRICULUM_TOPICS: BooleanTopicSpec[] = [
  {
    id: 'intro-boolean',
    title: 'Introduction to Boolean Algebra',
    category: 'Foundations',
    formula: 'B = {0, 1}',
    summary: 'Two-valued algebraic system invented by George Boole for symbolic logic and digital hardware design.',
    explanation:
      'Every wire in a combinational digital circuit carries either logic LOW (0) or logic HIGH (1). Boolean algebra lets hardware engineers analyze, optimize, and minimize logic networks before synthesis into standard cells.',
    exampleExpression: "Y = A.B + A'.C",
  },
  {
    id: 'variables-operators',
    title: 'Boolean Variables & Operators',
    category: 'Foundations',
    formula: "NOT ('), AND (·), OR (+)",
    summary: 'Variables represent binary signals; three primary operators form all combinational functions.',
    explanation:
      "A Boolean variable (such as A, B, C) takes only 0 or 1. Primary operators are Complement/NOT (A' or !A), Conjunction/AND (A·B), and Disjunction/OR (A+B). Precedence is Parentheses → NOT → AND → OR.",
    exampleExpression: "Y = (A + B).C'",
  },
  {
    id: 'postulates',
    title: 'Boolean Postulates (Huntington Axioms)',
    category: 'Foundations',
    formula: 'Closure, Identity (0, 1), Commutativity, Distributivity, Complement',
    summary: 'The fundamental axioms from which all Boolean theorems and minimization rules are derived.',
    explanation:
      'Boolean algebra is closed under + and ·, has additive identity 0 and multiplicative identity 1, satisfies commutativity and distributivity of each operator over the other, and guarantees every variable A has a complement A\'.',
    exampleExpression: "Y = A.(B + C)",
  },
  {
    id: 'identity-law',
    title: 'Identity Law',
    category: 'Fundamental Laws',
    formula: 'A + 0 = A   |   A · 1 = A',
    dualFormula: 'Dual of A + 0 = A is A · 1 = A',
    summary: 'ORing with 0 or ANDing with 1 leaves a signal unchanged.',
    explanation:
      '0 is the identity element for OR (+), and 1 is the identity element for AND (·). Redundant constant ties can be pruned cleanly during RTL optimization.',
    exampleExpression: 'Y = A.1 + B.0',
  },
  {
    id: 'null-law',
    title: 'Null (Dominance) Law',
    category: 'Fundamental Laws',
    formula: 'A + 1 = 1   |   A · 0 = 0',
    dualFormula: 'Dual of A + 1 = 1 is A · 0 = 0',
    summary: 'ORing with 1 forces output 1; ANDing with 0 forces output 0.',
    explanation:
      '1 dominates OR gates regardless of other inputs, and 0 dominates AND gates. Synthesis tools use constant propagation to remove dead logic governed by null conditions.',
    exampleExpression: 'Y = (A + B).0 + C',
  },
  {
    id: 'idempotent-law',
    title: 'Idempotent Law',
    category: 'Fundamental Laws',
    formula: 'A + A = A   |   A · A = A',
    dualFormula: 'Dual of A + A = A is A · A = A',
    summary: 'Repeating the same variable with OR or AND collapses to a single copy.',
    explanation:
      'Unlike ordinary arithmetic where x + x = 2x, Boolean signals carry truth values only, so A + A = A and A · A = A.',
    exampleExpression: 'Y = A.B + A.B',
  },
  {
    id: 'complement-law',
    title: 'Complement Law',
    category: 'Fundamental Laws',
    formula: "A + A' = 1   |   A · A' = 0",
    dualFormula: "Dual of A + A' = 1 is A · A' = 0",
    summary: 'Combining a signal with its own inverse produces a constant tautology (1) or contradiction (0).',
    explanation:
      'Because either A or A\' must be 1 while the other is 0, their OR is always 1 and their AND is always 0.',
    exampleExpression: "Y = A.B + A.B'",
  },
  {
    id: 'involution-law',
    title: 'Involution (Double Negation) Law',
    category: 'Fundamental Laws',
    formula: "(A')' = A",
    summary: 'Inverting a signal twice restores the original logic value.',
    explanation:
      'Two series NOT gates cancel logically (though they still add physical propagation delay and power).',
    exampleExpression: "Y = ((A.B)')'",
  },
  {
    id: 'commutative-law',
    title: 'Commutative Law',
    category: 'Fundamental Laws',
    formula: 'A + B = B + A   |   A · B = B · A',
    dualFormula: 'Dual of A + B = B + A is A · B = B · A',
    summary: 'Pin ordering on symmetric AND and OR gates does not affect Boolean function.',
    explanation:
      'Allows reordering literals and product terms freely when grouping terms for simplification or physical pin swapping.',
    exampleExpression: 'Y = B.A + C.A',
  },
  {
    id: 'associative-law',
    title: 'Associative Law',
    category: 'Fundamental Laws',
    formula: '(A + B) + C = A + (B + C)   |   (A · B) · C = A · (B · C)',
    dualFormula: 'Swap + and ·',
    summary: 'Grouping of cascaded identical OR or AND operations can be re-balanced freely.',
    explanation:
      'Multi-input chains of AND or OR gates can be restructured into balanced trees to minimize critical-path logic depth in static timing analysis.',
    exampleExpression: 'Y = (A + B) + (B + C)',
  },
  {
    id: 'distributive-law',
    title: 'Distributive Law',
    category: 'Fundamental Laws',
    formula: 'A · (B + C) = A·B + A·C   |   A + (B · C) = (A + B) · (A + C)',
    dualFormula: 'Both forms are exact duals of each other!',
    summary: 'AND distributes over OR (just like arithmetic), and OR also distributes over AND (unique to Boolean algebra).',
    explanation:
      'Crucial for factoring shared literals to reduce gate count or expanding POS expressions into SOP form.',
    exampleExpression: 'Y = (A + B).(A + C)',
  },
  {
    id: 'absorption-law',
    title: 'Absorption Law',
    category: 'Theorems & Duality',
    formula: "A + A·B = A   |   A · (A + B) = A   |   A + A'·B = A + B",
    dualFormula: "A · (A' + B) = A · B",
    summary: 'Eliminates redundant product or sum terms already implied by a stronger literal.',
    explanation:
      'When A = 1, A + A·B is already 1 regardless of B; when A = 0, both A and A·B are 0. Thus A·B is absorbed into A.',
    exampleExpression: "Y = A + A.B + A'.C",
  },
  {
    id: 'demorgan-theorems',
    title: "De Morgan's Theorems",
    category: 'Theorems & Duality',
    formula: "(A · B)' = A' + B'   |   (A + B)' = A' · B'",
    dualFormula: 'Break the bar and flip the operator',
    summary: 'Converts negated AND/OR networks into equivalent NAND/NOR CMOS structures.',
    explanation:
      'First theorem: NAND equals OR with inverted inputs (bubble pushing). Second theorem: NOR equals AND with inverted inputs. Fundamental to CMOS standard-cell mapping.',
    exampleExpression: "Y = (A.B)' + (C + D)'",
  },
  {
    id: 'duality-principle',
    title: 'Principle of Duality',
    category: 'Theorems & Duality',
    formula: 'Swap (+ ↔ ·) and (0 ↔ 1) while keeping literals unchanged',
    summary: 'Every valid Boolean identity produces a second valid dual identity automatically.',
    explanation:
      'If two expressions are logically equivalent, replacing every OR with AND, every AND with OR, 0 with 1, and 1 with 0 yields an equally valid identity.',
    exampleExpression: "Y = A.(A + B)",
  },
  {
    id: 'simplification',
    title: 'Boolean Expression Simplification',
    category: 'Canonical Forms & Simplification',
    formula: 'Fewer literals & fewer terms → smaller silicon area & faster timing',
    summary: 'Reduces algebraic expressions systematically using laws or Quine-McCluskey minimization.',
    explanation:
      'Simplifying expressions removes redundant logic gates, reduces transistor area, lowers dynamic switching power, and shortens combinational propagation delay.',
    exampleExpression: "Y = A.B + A.B' + A'.B",
  },
  {
    id: 'sop-form',
    title: 'SOP (Sum of Products) Form',
    category: 'Canonical Forms & Simplification',
    formula: "Y = A·B' + B·C + A'·C'",
    summary: 'OR (+) of multiple AND (product) terms — maps directly to two-level AND-OR or NAND-NAND logic.',
    explanation:
      'A canonical SOP expression sums all minterms where the output equals 1; a minimal SOP combines adjacent minterms to shrink each product term.',
    exampleExpression: "Y = A'.B' + A'.B + A.B",
  },
  {
    id: 'pos-form',
    title: 'POS (Product of Sums) Form',
    category: 'Canonical Forms & Simplification',
    formula: "Y = (A + B') · (B + C)",
    summary: 'AND (·) of multiple OR (sum) clauses — maps directly to two-level OR-AND or NOR-NOR logic.',
    explanation:
      'A canonical POS expression multiplies all maxterms where the output equals 0; minimal POS groups 0-cells instead of 1-cells.',
    exampleExpression: "Y = (A + B).(A' + B)",
  },
  {
    id: 'minterms',
    title: 'Minterms (Σm)',
    category: 'Canonical Forms & Simplification',
    formula: 'm_i = product of all N variables, true only at row i',
    summary: 'Standard product term containing every variable in true or complemented form for a single 1-row.',
    explanation:
      'For 3 variables (A, B, C), row 5 (101) corresponds to minterm m5 = A · B\' · C. Summing minterms produces the unique Canonical SOP expression.',
    exampleExpression: "Y = A'.B'.C + A.B'.C + A.B.C",
  },
  {
    id: 'maxterms',
    title: 'Maxterms (ΠM)',
    category: 'Canonical Forms & Simplification',
    formula: 'M_i = sum of all N variables, false only at row i',
    summary: 'Standard sum clause containing every variable (bit 0 → uncomplemented, bit 1 → complemented) for a single 0-row.',
    explanation:
      'For row 5 (101), maxterm M5 = (A\' + B + C\'), which evaluates to 0 exclusively at A=1, B=0, C=1. Multiplying maxterms forms the Canonical POS.',
    exampleExpression: "Y = (A + B).(A' + B')",
  },
];
