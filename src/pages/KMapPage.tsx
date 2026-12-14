import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Grid,
  Layers,
  RotateCcw,
} from 'lucide-react';
import {
  buildCellsFromTerms,
  parseIndexListInput,
  solveKMap,
  type KMapCellValue,
  type KMapGroup,
  type KMapVariableCount,
} from '../engine/learning/kmapEngine.ts';
import { PageHeader } from '../components/ui/PageHeader.tsx';
import { SurfacePanel } from '../components/ui/SurfacePanel.tsx';

const GROUP_STYLE_PALETTE = [
  {
    border: 'border-sky-400',
    bg: 'bg-sky-500/15',
    badge: 'border-sky-400/60 bg-sky-950/50 text-sky-200',
    ring: 'ring-2 ring-sky-400',
  },
  {
    border: 'border-emerald-400',
    bg: 'bg-emerald-500/15',
    badge: 'border-emerald-400/60 bg-emerald-950/50 text-emerald-200',
    ring: 'ring-2 ring-emerald-400',
  },
  {
    border: 'border-amber-400',
    bg: 'bg-amber-500/15',
    badge: 'border-amber-400/60 bg-amber-950/50 text-amber-200',
    ring: 'ring-2 ring-amber-400',
  },
  {
    border: 'border-violet-400',
    bg: 'bg-violet-500/15',
    badge: 'border-violet-400/60 bg-violet-950/50 text-violet-200',
    ring: 'ring-2 ring-violet-400',
  },
  {
    border: 'border-rose-400',
    bg: 'bg-rose-500/15',
    badge: 'border-rose-400/60 bg-rose-950/50 text-rose-200',
    ring: 'ring-2 ring-rose-400',
  },
  {
    border: 'border-cyan-300',
    bg: 'bg-cyan-500/15',
    badge: 'border-cyan-400/60 bg-cyan-950/50 text-cyan-200',
    ring: 'ring-2 ring-cyan-300',
  },
];

interface KMapPreset {
  label: string;
  numVars: KMapVariableCount;
  minterms: number[];
  dontCares: number[];
}

const KMAP_PRESETS: KMapPreset[] = [
  {
    label: '4-Var Corner Quad (m0,2,8,10)',
    numVars: 4,
    minterms: [0, 2, 8, 10],
    dontCares: [],
  },
  {
    label: '4-Var With Don\'t-Cares',
    numVars: 4,
    minterms: [0, 1, 2, 5, 7, 8, 9, 10],
    dontCares: [11, 13, 15],
  },
  {
    label: '3-Var Wrap-Around',
    numVars: 3,
    minterms: [0, 2, 4, 6],
    dontCares: [],
  },
  {
    label: '3-Var Majority Vote',
    numVars: 3,
    minterms: [3, 5, 6, 7],
    dontCares: [],
  },
  {
    label: '2-Var OR Function',
    numVars: 2,
    minterms: [1, 2, 3],
    dontCares: [],
  },
];

function nextCellValue(curr: KMapCellValue): KMapCellValue {
  if (curr === 0) return 1;
  if (curr === 1) return 'X';
  return 0;
}

export const KMapPage: React.FC = () => {
  const [numVars, setNumVars] = useState<KMapVariableCount>(4);
  const [cells, setCells] = useState<KMapCellValue[]>(() => {
    const init = buildCellsFromTerms(4, [0, 1, 2, 5, 7, 8, 9, 10], [11, 13, 15]);
    return init.ok ? init.cells : new Array(16).fill(0);
  });

  const [mintermText, setMintermText] = useState<string>('0, 1, 2, 5, 7, 8, 9, 10');
  const [maxtermText, setMaxtermText] = useState<string>('3, 4, 6, 12, 14');
  const [dontCareText, setDontCareText] = useState<string>('11, 13, 15');
  const [inputMode, setInputMode] = useState<'minterms' | 'maxterms'>('minterms');
  const [inputError, setInputError] = useState<string | null>(null);

  const [viewForm, setViewForm] = useState<'SOP' | 'POS'>('SOP');
  const [highlightedGroupId, setHighlightedGroupId] = useState<string | null>(null);
  const [showTruthTable, setShowTruthTable] = useState<boolean>(false);

  const solution = useMemo(() => solveKMap(numVars, cells), [numVars, cells]);

  const syncTextFromCells = (nextCells: KMapCellValue[]) => {
    const mins: number[] = [];
    const maxs: number[] = [];
    const dcs: number[] = [];
    nextCells.forEach((v, idx) => {
      if (v === 1) mins.push(idx);
      else if (v === 0) maxs.push(idx);
      else dcs.push(idx);
    });
    setMintermText(mins.join(', '));
    setMaxtermText(maxs.join(', '));
    setDontCareText(dcs.join(', '));
    setInputError(null);
  };

  const handleChangeVarCount = (nextCount: KMapVariableCount) => {
    setNumVars(nextCount);
    setHighlightedGroupId(null);
    const defaultMins =
      nextCount === 2 ? [1, 2, 3] : nextCount === 3 ? [0, 2, 4, 6] : [0, 2, 8, 10];
    const built = buildCellsFromTerms(nextCount, defaultMins, []);
    if (built.ok) {
      setCells(built.cells);
      syncTextFromCells(built.cells);
    }
  };

  const handleToggleCell = (mintermIdx: number) => {
    setHighlightedGroupId(null);
    const nextCells = cells.map((val, idx) =>
      idx === mintermIdx ? nextCellValue(val) : val,
    );
    setCells(nextCells);
    syncTextFromCells(nextCells);
  };

  const handleApplyTermInputs = (e: React.FormEvent) => {
    e.preventDefault();
    const maxIndex = (1 << numVars) - 1;
    const dcParsed = parseIndexListInput(dontCareText, maxIndex, "don't-care");
    if (!dcParsed.ok) {
      setInputError(dcParsed.error);
      return;
    }

    if (inputMode === 'minterms') {
      const minParsed = parseIndexListInput(mintermText, maxIndex, 'minterm');
      if (!minParsed.ok) {
        setInputError(minParsed.error);
        return;
      }
      const built = buildCellsFromTerms(numVars, minParsed.indices, dcParsed.indices);
      if (!built.ok) {
        setInputError(built.error);
        return;
      }
      setCells(built.cells);
      syncTextFromCells(built.cells);
    } else {
      const maxParsed = parseIndexListInput(maxtermText, maxIndex, 'maxterm');
      if (!maxParsed.ok) {
        setInputError(maxParsed.error);
        return;
      }
      const built = buildCellsFromTerms(numVars, [], dcParsed.indices, maxParsed.indices);
      if (!built.ok) {
        setInputError(built.error);
        return;
      }
      setCells(built.cells);
      syncTextFromCells(built.cells);
    }
    setHighlightedGroupId(null);
  };

  const handleApplyPreset = (preset: KMapPreset) => {
    setNumVars(preset.numVars);
    setInputMode('minterms');
    setHighlightedGroupId(null);
    const built = buildCellsFromTerms(preset.numVars, preset.minterms, preset.dontCares);
    if (built.ok) {
      setCells(built.cells);
      syncTextFromCells(built.cells);
    }
  };

  const handleClearMap = () => {
    const empty = new Array<KMapCellValue>(1 << numVars).fill(0);
    setCells(empty);
    setHighlightedGroupId(null);
    syncTextFromCells(empty);
  };

  const activeGroups: KMapGroup[] = useMemo(() => {
    if (!solution.ok) return [];
    return viewForm === 'SOP' ? solution.sopGroups : solution.posGroups;
  }, [solution, viewForm]);

  const highlightedGroup = activeGroups.find((g) => g.id === highlightedGroupId) ?? null;

  return (
    <div className="space-y-5">
      <PageHeader
        kicker="Learn · Visual Logic Minimization"
        title="Karnaugh Map (K-Map)"
        description="Minimize 2-, 3-, and 4-variable Boolean functions visually with Gray-code grids, don't-care terms, wrap-around prime implicant grouping, and verified SOP/POS expressions."
        statusKind="ready"
        statusLabel="Active"
      />

      {/* Top Controls: Variable Count + Planned Notice for 5/6 Vars */}
      <SurfacePanel className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-300">Variables:</span>
            {([2, 3, 4] as KMapVariableCount[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => handleChangeVarCount(v)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  numVars === v
                    ? 'border-sky-400 bg-blue-600 text-white'
                    : 'border-slate-700 bg-[#0B0E14] text-slate-300 hover:border-slate-600'
                }`}
              >
                {v}-Variable ({v === 2 ? 'A, B' : v === 3 ? 'A, B, C' : 'A, B, C, D'})
              </button>
            ))}
            <span
              title="5-variable and 6-variable multi-layer K-Maps are scheduled for a future update."
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-950/20 px-3 py-1.5 text-xs font-medium text-amber-300 whitespace-nowrap"
            >
              <Clock className="h-3.5 w-3.5" />
              <span>5-Var &amp; 6-Var K-Maps: Planned</span>
            </span>
          </div>

          <button
            type="button"
            onClick={handleClearMap}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset All to 0</span>
          </button>
        </div>

        {/* Term Inputs (Minterms / Maxterms / Don't Cares) */}
        <form onSubmit={handleApplyTermInputs} className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400">Input Mode:</span>
            <button
              type="button"
              onClick={() => setInputMode('minterms')}
              className={`cursor-pointer rounded-md border px-2.5 py-1 font-semibold ${
                inputMode === 'minterms'
                  ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                  : 'border-slate-800 bg-[#0B0E14] text-slate-400'
              }`}
            >
              Minterms Σm (1-cells)
            </button>
            <button
              type="button"
              onClick={() => setInputMode('maxterms')}
              className={`cursor-pointer rounded-md border px-2.5 py-1 font-semibold ${
                inputMode === 'maxterms'
                  ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                  : 'border-slate-800 bg-[#0B0E14] text-slate-400'
              }`}
            >
              Maxterms ΠM (0-cells)
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <label className="mb-1 block text-xs font-medium text-slate-300">
                {inputMode === 'minterms' ? 'Minterms Σm (outputs = 1)' : 'Maxterms ΠM (outputs = 0)'}
              </label>
              <input
                type="text"
                value={inputMode === 'minterms' ? mintermText : maxtermText}
                onChange={(e) =>
                  inputMode === 'minterms'
                    ? setMintermText(e.target.value)
                    : setMaxtermText(e.target.value)
                }
                placeholder={`0 to ${(1 << numVars) - 1}, comma-separated`}
                className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="md:col-span-5">
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Don&apos;t-Cares Σd (X cells, optional)
              </label>
              <input
                type="text"
                value={dontCareText}
                onChange={(e) => setDontCareText(e.target.value)}
                placeholder="e.g. 11, 13, 15"
                className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex items-end md:col-span-2">
              <button
                type="submit"
                className="w-full cursor-pointer rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap"
              >
                Apply &amp; Solve
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="text-[11px] font-medium text-slate-500">Presets:</span>
            {KMAP_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className="cursor-pointer rounded-md border border-slate-800 bg-[#0B0E14] px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-blue-500/40 hover:text-sky-200"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {inputError && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-950/20 px-3 py-2 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{inputError}</span>
            </div>
          )}
        </form>
      </SurfacePanel>

      {solution.ok && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Interactive Gray-Code K-Map Grid */}
          <SurfacePanel className="space-y-4 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-sm font-semibold text-slate-100">
                  Interactive {numVars}-Variable Gray-Code Grid
                </h2>
                <p className="text-xs text-slate-400">
                  Click any cell to cycle 0 → 1 → X (don&apos;t-care). Hover or click a group below to highlight coverage.
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B0E14] p-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setViewForm('SOP');
                    setHighlightedGroupId(null);
                  }}
                  className={`cursor-pointer rounded-md px-2.5 py-1 font-semibold whitespace-nowrap ${
                    viewForm === 'SOP' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  SOP Groups (1s)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewForm('POS');
                    setHighlightedGroupId(null);
                  }}
                  className={`cursor-pointer rounded-md px-2.5 py-1 font-semibold whitespace-nowrap ${
                    viewForm === 'POS' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  POS Groups (0s)
                </button>
              </div>
            </div>

            {/* Gray Code Table */}
            <div className="overflow-x-auto py-1">
              <table className="mx-auto border-separate border-spacing-2 font-mono tabular-nums">
                <thead>
                  <tr>
                    <th className="rounded-lg border border-slate-800 bg-[#0B0E14] px-3 py-2 text-xs text-slate-400">
                      {solution.layout.rowVarLabel} \ {solution.layout.colVarLabel}
                    </th>
                    {solution.layout.colHeaders.map((colCode) => (
                      <th
                        key={colCode}
                        className="min-w-[72px] rounded-lg border border-slate-800 bg-[#0B0E14] px-3 py-2 text-center text-xs font-bold text-sky-300"
                      >
                        {colCode}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {solution.layout.rowHeaders.map((rowCode, rIdx) => (
                    <tr key={rowCode}>
                      <th className="rounded-lg border border-slate-800 bg-[#0B0E14] px-3 py-2 text-center text-xs font-bold text-sky-300">
                        {rowCode}
                      </th>
                      {solution.layout.colHeaders.map((_, cIdx) => {
                        const mIdx = solution.layout.cellMintermMatrix[rIdx][cIdx];
                        const val = solution.cells[mIdx];
                        const coveringGroups = activeGroups.filter((g) =>
                          g.mintermIndices.includes(mIdx),
                        );
                        const primaryGroup =
                          highlightedGroup && coveringGroups.includes(highlightedGroup)
                            ? highlightedGroup
                            : coveringGroups[0] ?? null;
                        const palette = primaryGroup
                          ? GROUP_STYLE_PALETTE[primaryGroup.colorIndex]
                          : null;
                        const isHighlighted =
                          highlightedGroup !== null &&
                          highlightedGroup.mintermIndices.includes(mIdx);
                        const isDimmed =
                          highlightedGroup !== null && !isHighlighted;

                        return (
                          <td key={mIdx} className="p-0">
                            <button
                              type="button"
                              onClick={() => handleToggleCell(mIdx)}
                              aria-label={`Cell m${mIdx} value ${val}`}
                              className={`relative flex h-16 w-[72px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 transition-all ${
                                isHighlighted && palette
                                  ? `${palette.border} ${palette.bg} ${palette.ring}`
                                  : palette
                                    ? `${palette.border} ${palette.bg}`
                                    : 'border-slate-800 bg-[#0B0E14] hover:border-slate-600'
                              } ${isDimmed ? 'opacity-45' : 'opacity-100'}`}
                            >
                              <span className="absolute left-1.5 top-1 text-[10px] text-slate-500">
                                m{mIdx}
                              </span>
                              <span
                                className={`text-lg font-bold ${
                                  val === 1
                                    ? 'text-emerald-300'
                                    : val === 'X'
                                      ? 'text-amber-300'
                                      : 'text-slate-400'
                                }`}
                              >
                                {val}
                              </span>
                              {coveringGroups.length > 0 && (
                                <span className="absolute bottom-1 right-1.5 flex gap-0.5">
                                  {coveringGroups.map((cg, i) => (
                                    <span
                                      key={cg.id}
                                      className={`h-1.5 w-1.5 rounded-full ${
                                        GROUP_STYLE_PALETTE[cg.colorIndex].border.replace(
                                          'border-',
                                          'bg-',
                                        )
                                      }`}
                                      title={`Group ${i + 1}: ${cg.termExpression}`}
                                    />
                                  ))}
                                </span>
                              )}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Interactive Group Chips */}
            <div className="space-y-2 border-t border-slate-800/80 pt-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300">
                  {viewForm} Implicant Groups ({activeGroups.length})
                </span>
                {highlightedGroup && (
                  <button
                    type="button"
                    onClick={() => setHighlightedGroupId(null)}
                    className="cursor-pointer text-[11px] text-sky-400 hover:text-sky-300"
                  >
                    Show All Groups
                  </button>
                )}
              </div>

              {activeGroups.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No {viewForm === 'SOP' ? '1-cells' : '0-cells'} present to group.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {activeGroups.map((g, idx) => {
                    const p = GROUP_STYLE_PALETTE[g.colorIndex];
                    const selected = highlightedGroupId === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onMouseEnter={() => setHighlightedGroupId(g.id)}
                        onMouseLeave={() => setHighlightedGroupId(null)}
                        onClick={() =>
                          setHighlightedGroupId((prev) => (prev === g.id ? null : g.id))
                        }
                        className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-all ${
                          p.badge
                        } ${selected ? p.ring : ''}`}
                      >
                        G{idx + 1} ({g.size}): {g.termExpression}
                        {g.isCornerGroup ? ' · Corners' : g.wrapsHorizontal || g.wrapsVertical ? ' · Wrap' : ''}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </SurfacePanel>

          {/* Minimized Expressions & Grouping Explanations */}
          <SurfacePanel className="space-y-4 lg:col-span-6">
            <div
              className={`flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs ${
                solution.sopVerified && solution.posVerified
                  ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200'
                  : 'border-rose-500/40 bg-rose-950/20 text-rose-200'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{solution.verificationSummary}</span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-sky-500/35 bg-sky-950/15 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-300">
                  Simplified SOP (Sum of Products)
                </p>
                <p className="mt-1.5 font-mono text-sm font-bold text-slate-50">
                  F = {solution.sopExpression}
                </p>
                <p className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
                  Σm({solution.minterms.join(', ') || '∅'})
                  {solution.dontCares.length > 0 && ` + Σd(${solution.dontCares.join(', ')})`}
                </p>
              </div>

              <div className="rounded-lg border border-amber-500/35 bg-amber-950/15 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-300">
                  Simplified POS (Product of Sums)
                </p>
                <p className="mt-1.5 font-mono text-sm font-bold text-slate-50">
                  F = {solution.posExpression}
                </p>
                <p className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
                  ΠM({solution.maxterms.join(', ') || '∅'})
                  {solution.dontCares.length > 0 && ` · Πd(${solution.dontCares.join(', ')})`}
                </p>
              </div>
            </div>

            {/* Step-by-step grouping breakdown */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-100">
                  <Layers className="h-3.5 w-3.5 text-sky-400" />
                  <span>Step-by-Step {viewForm} Grouping Explanation</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowTruthTable((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300"
                >
                  <Grid className="h-3.5 w-3.5" />
                  <span>{showTruthTable ? 'Hide Truth Table' : 'Show Truth Table Check'}</span>
                </button>
              </div>

              <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                {activeGroups.length === 0 ? (
                  <p className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3 text-xs text-slate-400">
                    Function evaluates identically to constant {viewForm === 'SOP' ? '0' : '1'}.
                  </p>
                ) : (
                  activeGroups.map((g, idx) => {
                    const p = GROUP_STYLE_PALETTE[g.colorIndex];
                    return (
                      <div
                        key={g.id}
                        onMouseEnter={() => setHighlightedGroupId(g.id)}
                        onMouseLeave={() => setHighlightedGroupId(null)}
                        className={`rounded-lg border bg-[#0B0E14] p-3 text-xs transition-colors ${
                          highlightedGroupId === g.id ? p.border : 'border-slate-800'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono font-bold text-slate-100">
                            Group {idx + 1} (Size {g.size}) → {g.termExpression}
                          </span>
                          <span className="font-mono text-[11px] text-slate-400">
                            {g.isEssential ? 'Essential PI' : 'Prime Implicant'}
                          </span>
                        </div>
                        <p className="mt-1 leading-relaxed text-slate-300">{g.explanation}</p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {showTruthTable && (
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Truth-Table Verification ({solution.truthTable.length} rows)
                </p>
                <div className="max-h-56 overflow-auto">
                  <table className="w-full text-left font-mono text-xs tabular-nums">
                    <thead className="sticky top-0 bg-[#0B0E14]">
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-1 pr-2">m</th>
                        {solution.variables.map((v) => (
                          <th key={v} className="py-1 pr-2">
                            {v}
                          </th>
                        ))}
                        <th className="py-1 pr-2">Map</th>
                        <th className="py-1 pr-2">SOP</th>
                        <th className="py-1">POS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {solution.truthTable.map((row) => (
                        <tr key={row.index} className="border-b border-slate-800/50 text-slate-300">
                          <td className="py-1 pr-2 text-slate-500">{row.index}</td>
                          {row.inputs.map((b, i) => (
                            <td key={i} className="py-1 pr-2">
                              {b}
                            </td>
                          ))}
                          <td
                            className={`py-1 pr-2 font-bold ${
                              row.targetCell === 1
                                ? 'text-emerald-300'
                                : row.targetCell === 'X'
                                  ? 'text-amber-300'
                                  : 'text-slate-400'
                            }`}
                          >
                            {row.targetCell}
                          </td>
                          <td className="py-1 pr-2 text-sky-300">{row.sopValue}</td>
                          <td className="py-1 text-amber-300">{row.posValue}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </SurfacePanel>
        </div>
      )}
    </div>
  );
};
