import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Info,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  BOOLEAN_CURRICULUM_TOPICS,
  type BooleanTopicSpec,
} from '../data/learning/booleanLaws.ts';
import { analyzeBooleanExpression } from '../engine/learning/booleanAlgebraEngine.ts';
import { PageHeader } from '../components/ui/PageHeader.tsx';
import { SurfacePanel } from '../components/ui/SurfacePanel.tsx';

const PRESET_EXPRESSIONS = [
  { label: "Y = A.B + A'.C", expr: "Y = A.B + A'.C" },
  { label: "De Morgan: (A.B)'", expr: "Y = (A.B)'" },
  { label: 'Absorption: A + A.B', expr: 'Y = A + A.B' },
  { label: "Redundancy: A + A'.B", expr: "Y = A + A'.B" },
  { label: "Consensus: A.B + A'.C + B.C", expr: "Y = A.B + A'.C + B.C" },
  { label: 'Distributive: (A+B).(A+C)', expr: 'Y = (A + B).(A + C)' },
  { label: '3-Var Majority', expr: 'Y = A.B + B.C + A.C' },
];

const TOPIC_CATEGORIES: BooleanTopicSpec['category'][] = [
  'Foundations',
  'Fundamental Laws',
  'Theorems & Duality',
  'Canonical Forms & Simplification',
];

export const BooleanAlgebraPage: React.FC = () => {
  const [selectedTopicId, setSelectedTopicId] = useState<string>(BOOLEAN_CURRICULUM_TOPICS[0].id);
  const [expressionInput, setExpressionInput] = useState<string>("Y = A.B + A'.C");
  const [showSyntaxHelp, setShowSyntaxHelp] = useState<boolean>(true);

  const selectedTopic =
    BOOLEAN_CURRICULUM_TOPICS.find((t) => t.id === selectedTopicId) ??
    BOOLEAN_CURRICULUM_TOPICS[0];

  const analysis = useMemo(
    () => analyzeBooleanExpression(expressionInput),
    [expressionInput],
  );

  return (
    <div className="space-y-5">
      <PageHeader
        kicker="Learn · Symbolic Logic & Minimization"
        title="Boolean Algebra"
        description="Master Boolean laws, De Morgan's theorems, duality, canonical SOP/POS forms, and simplify live expressions with strict truth-table verification."
        statusKind="ready"
        statusLabel="Active"
      />

      {/* Interactive Boolean Expression Solver */}
      <SurfacePanel className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-100">
              Interactive Boolean Expression Simplifier &amp; Equivalence Verifier
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Enter any expression up to 5 variables to inspect operators, law-by-law reduction, SOP/POS forms, minterms/maxterms, and verified truth tables.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSyntaxHelp((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-blue-500/50 hover:text-sky-300 whitespace-nowrap shrink-0"
          >
            <Info className="h-3.5 w-3.5" />
            <span>{showSyntaxHelp ? 'Hide Syntax Guide' : 'Show Syntax Guide'}</span>
          </button>
        </div>

        {showSyntaxHelp && (
          <div className="grid grid-cols-1 gap-2 rounded-lg border border-slate-800 bg-[#0B0E14] p-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <span className="font-semibold text-sky-300">AND Operators:</span>{' '}
              <code className="font-mono text-slate-200">. * &amp;</code> or juxtaposition{' '}
              <code className="font-mono text-slate-200">AB</code>
            </div>
            <div>
              <span className="font-semibold text-sky-300">OR Operators:</span>{' '}
              <code className="font-mono text-slate-200">+ |</code> or keyword{' '}
              <code className="font-mono text-slate-200">OR</code>
            </div>
            <div>
              <span className="font-semibold text-sky-300">NOT Operators:</span>{' '}
              <code className="font-mono text-slate-200">A&apos;</code> (postfix),{' '}
              <code className="font-mono text-slate-200">!A ~A</code> (prefix)
            </div>
            <div>
              <span className="font-semibold text-sky-300">Precedence &amp; Extras:</span>{' '}
              <code className="font-mono text-slate-200">() &gt; NOT &gt; AND &gt; XOR(^) &gt; OR</code>
            </div>
          </div>
        )}

        <div className="space-y-2.5">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              aria-label="Boolean expression input"
              value={expressionInput}
              onChange={(e) => setExpressionInput(e.target.value)}
              placeholder="e.g. Y = A.B + A'.C"
              className="flex-1 rounded-lg border border-slate-700 bg-[#0B0E14] px-3.5 py-2.5 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setExpressionInput("Y = A.B + A'.C")}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0E14] px-3.5 py-2 text-xs font-semibold text-slate-300 hover:border-slate-600 hover:text-white whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5 text-sky-400" />
              <span>Reset Example</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500">Examples:</span>
            {PRESET_EXPRESSIONS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setExpressionInput(preset.expr)}
                className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  expressionInput === preset.expr
                    ? 'border-sky-400 bg-blue-600/15 text-sky-200'
                    : 'border-slate-800 bg-[#0B0E14] text-slate-300 hover:border-slate-700'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {!analysis.ok ? (
          <div className="flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-950/20 px-3.5 py-3 text-xs text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <div>
              <p className="font-semibold">Syntax Validation Error</p>
              <p className="mt-0.5 text-rose-200/90">{analysis.error}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Equivalence Verification Banner */}
            <div
              className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs ${
                analysis.equivalenceVerified
                  ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
                  : 'border-rose-500/40 bg-rose-950/20 text-rose-200'
              }`}
            >
              <span className="inline-flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{analysis.equivalenceSummary}</span>
              </span>
              <span className="font-mono text-[11px] text-slate-300">
                Variables: {analysis.variables.length > 0 ? analysis.variables.join(', ') : 'Constant'}
                {analysis.operatorsUsed.operatorsFound.length > 0 &&
                  ` · Operators: ${analysis.operatorsUsed.operatorsFound.join(', ')}`}
              </span>
            </div>

            {/* Key Summary Grid */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-lg border border-sky-500/35 bg-sky-950/15 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-300">
                  Simplified Expression
                </p>
                <p className="mt-1.5 font-mono text-sm font-bold text-slate-50">
                  {analysis.outputName} = {analysis.simplifiedExpression}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Normalized input: {analysis.outputName} = {analysis.normalizedInput}
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Minimal SOP &amp; POS
                </p>
                <p className="mt-1.5 font-mono text-xs text-emerald-300">
                  SOP: {analysis.outputName} = {analysis.minimalSop}
                </p>
                <p className="mt-1 font-mono text-xs text-amber-300">
                  POS: {analysis.outputName} = {analysis.minimalPos}
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Minterms, Maxterms &amp; Dual
                </p>
                <p className="mt-1.5 font-mono text-xs text-slate-200 tabular-nums">
                  Σm({analysis.minterms.join(', ') || '∅'}) &nbsp;·&nbsp; ΠM(
                  {analysis.maxterms.join(', ') || '∅'})
                </p>
                <p className="mt-1 font-mono text-xs text-violet-300">
                  Dual: {analysis.dualExpression}
                </p>
              </div>
            </div>

            {/* Canonical Forms */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
                <span className="font-semibold text-slate-400">Canonical SOP: </span>
                <span className="font-mono text-slate-200">
                  {analysis.outputName} = {analysis.canonicalSop}
                </span>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
                <span className="font-semibold text-slate-400">Canonical POS: </span>
                <span className="font-mono text-slate-200">
                  {analysis.outputName} = {analysis.canonicalPos}
                </span>
              </div>
            </div>

            {/* Step-by-step Reduction + Truth Table */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-4 lg:col-span-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-100">
                    Step-by-Step Simplification Trace
                  </p>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {analysis.steps.length} step{analysis.steps.length === 1 ? '' : 's'}
                  </span>
                </div>

                {analysis.steps.length === 0 ? (
                  <div className="rounded-lg border border-slate-800/80 bg-[#131720] p-3 text-xs text-slate-300">
                    <Sparkles className="mb-1 h-4 w-4 text-sky-400" />
                    This expression is already in minimal SOP form (no redundant terms or algebraic reductions needed).
                  </div>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {analysis.steps.map((step) => (
                      <div
                        key={step.stepNumber}
                        className="rounded-lg border border-slate-800 bg-[#131720] p-3 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-sky-300">
                            Step {step.stepNumber}: {step.lawName}
                          </span>
                          <span className="font-mono text-[11px] text-amber-300">
                            {step.ruleFormula}
                          </span>
                        </div>
                        <p className="font-mono text-[11px] text-slate-200">
                          {step.before} <span className="text-sky-400">→</span>{' '}
                          <strong className="text-emerald-300">{step.after}</strong>
                        </p>
                        <p className="text-[11px] text-slate-400">{step.explanation}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-4 lg:col-span-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-100">
                    Equivalence Truth Table ({analysis.truthTable.length} rows)
                  </p>
                  <span className="text-[11px] text-slate-400">
                    Original vs Simplified SOP vs POS
                  </span>
                </div>

                <div className="max-h-72 overflow-auto">
                  <table className="w-full text-left font-mono text-xs tabular-nums">
                    <thead className="sticky top-0 bg-[#0B0E14]">
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-1.5 pr-2">Row</th>
                        {analysis.variables.map((v) => (
                          <th key={v} className="py-1.5 pr-2">
                            {v}
                          </th>
                        ))}
                        <th className="py-1.5 pr-2">Orig</th>
                        <th className="py-1.5 pr-2">SOP</th>
                        <th className="py-1.5">POS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analysis.truthTable.map((row) => (
                        <tr
                          key={row.index}
                          className={`border-b border-slate-800/50 ${
                            row.isMinterm ? 'bg-emerald-950/15 text-slate-100' : 'text-slate-400'
                          }`}
                        >
                          <td className="py-1 pr-2 text-slate-500">m{row.index}</td>
                          {row.inputs.map((b, i) => (
                            <td key={i} className="py-1 pr-2">
                              {b}
                            </td>
                          ))}
                          <td
                            className={`py-1 pr-2 font-bold ${
                              row.originalOutput === 1 ? 'text-emerald-300' : 'text-slate-400'
                            }`}
                          >
                            {row.originalOutput}
                          </td>
                          <td className="py-1 pr-2 text-sky-300">{row.simplifiedOutput}</td>
                          <td className="py-1 text-amber-300">{row.posOutput}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </SurfacePanel>

      {/* Curriculum Reference: All 19 Boolean Algebra Laws & Theorems */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SurfacePanel className="space-y-4 lg:col-span-5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-sky-400" />
            <h2 className="font-display text-sm font-semibold text-slate-100">
              Boolean Algebra Curriculum ({BOOLEAN_CURRICULUM_TOPICS.length} Topics)
            </h2>
          </div>

          <div className="max-h-[460px] space-y-4 overflow-y-auto pr-1">
            {TOPIC_CATEGORIES.map((category) => {
              const items = BOOLEAN_CURRICULUM_TOPICS.filter((t) => t.category === category);
              return (
                <div key={category}>
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {category}
                  </p>
                  <div className="space-y-1">
                    {items.map((topic) => {
                      const active = topic.id === selectedTopic.id;
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => setSelectedTopicId(topic.id)}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                            active
                              ? 'border-sky-400 bg-blue-600/15 text-sky-200'
                              : 'border-slate-800 bg-[#0B0E14] text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <span className="truncate font-medium">{topic.title}</span>
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-70" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </SurfacePanel>

        <SurfacePanel className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-400">
                {selectedTopic.category}
              </p>
              <h2 className="mt-0.5 font-display text-lg font-bold text-slate-50">
                {selectedTopic.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setExpressionInput(selectedTopic.exampleExpression)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Test Example in Solver</span>
            </button>
          </div>

          <div className="rounded-lg border border-sky-500/30 bg-[#0B0E14] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Identity / Rule Statement
            </p>
            <p className="mt-1.5 font-mono text-base font-bold text-sky-300">
              {selectedTopic.formula}
            </p>
            {selectedTopic.dualFormula && (
              <p className="mt-1.5 font-mono text-xs text-violet-300">
                {selectedTopic.dualFormula}
              </p>
            )}
          </div>

          <div className="space-y-3 text-xs">
            <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
              <p className="font-semibold text-slate-200">Key Takeaway</p>
              <p className="mt-1 leading-relaxed text-slate-300">{selectedTopic.summary}</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
              <p className="font-semibold text-slate-200">Detailed Explanation</p>
              <p className="mt-1 leading-relaxed text-slate-300">{selectedTopic.explanation}</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
              <p className="font-semibold text-slate-200">Interactive Expression Example</p>
              <p className="mt-1 font-mono text-emerald-300">{selectedTopic.exampleExpression}</p>
            </div>
          </div>
        </SurfacePanel>
      </div>
    </div>
  );
};
