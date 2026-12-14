import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Binary,
  CheckCircle2,
  Clock,
  Cpu,
  HelpCircle,
  Layers,
  RotateCcw,
  Sliders,
  XCircle,
} from 'lucide-react';
import { ALL_GATE_TYPES, GATE_LIBRARY, evaluateGate } from '../engine/digitalLogic/gates.ts';
import type { GateType, LogicBit } from '../engine/digitalLogic/types.ts';
import {
  COMBINATIONAL_BLOCKS,
  DIGITAL_LOGIC_EXERCISES,
  SEQUENTIAL_BLOCKS,
  convertNumberSystem,
  generateCombinationalTruthTable,
  type CombinationalBlockId,
  type NumberBase,
  type SequentialBlockId,
  type SequentialState,
} from '../engine/learning/digitalLogicEngine.ts';
import { GateSymbolSvg } from '../components/digitalLogic/GateSymbolSvg.tsx';
import { PageHeader } from '../components/ui/PageHeader.tsx';
import { SurfacePanel } from '../components/ui/SurfacePanel.tsx';

interface DigitalLogicLearnPageProps {
  onNavigate: (path: string) => void;
}

type SectionTab = 'numbers' | 'gates' | 'combinational' | 'sequential' | 'practice';

const BASE_LABELS: Array<{ base: NumberBase; label: string; placeholder: string }> = [
  { base: 10, label: 'Decimal (Base 10)', placeholder: 'e.g. 45' },
  { base: 2, label: 'Binary (Base 2)', placeholder: 'e.g. 101101' },
  { base: 8, label: 'Octal (Base 8)', placeholder: 'e.g. 55' },
  { base: 16, label: 'Hexadecimal (Base 16)', placeholder: 'e.g. 2D' },
];

export const DigitalLogicLearnPage: React.FC<DigitalLogicLearnPageProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<SectionTab>('numbers');

  // Section A — Number Systems state
  const [inputBase, setInputBase] = useState<NumberBase>(10);
  const [numberInput, setNumberInput] = useState<string>('45');
  const [explorerBits, setExplorerBits] = useState<LogicBit[]>([0, 0, 1, 0, 1, 1, 0, 1]);

  const conversion = useMemo(
    () => convertNumberSystem(numberInput, inputBase),
    [numberInput, inputBase],
  );

  const explorerDecimal = useMemo(
    () => explorerBits.reduce<number>((acc, b, idx) => acc + b * (1 << (7 - idx)), 0),
    [explorerBits],
  );

  // Section B — Logic Gates state
  const [selectedGate, setSelectedGate] = useState<GateType>('AND');
  const [gateInputA, setGateInputA] = useState<LogicBit>(1);
  const [gateInputB, setGateInputB] = useState<LogicBit>(0);

  const gateMeta = GATE_LIBRARY[selectedGate];
  const gateOutput = evaluateGate(
    selectedGate,
    gateMeta.inputCount === 1 ? [gateInputA] : [gateInputA, gateInputB],
  );

  // Section C — Combinational Logic state
  const [selectedCombId, setSelectedCombId] = useState<CombinationalBlockId>('half-adder');
  const [combInputs, setCombInputs] = useState<Record<string, LogicBit>>(
    () => ({ ...COMBINATIONAL_BLOCKS[0].defaultInputs }),
  );

  const activeComb =
    COMBINATIONAL_BLOCKS.find((b) => b.id === selectedCombId) ?? COMBINATIONAL_BLOCKS[0];

  const combOutputs = useMemo(
    () => activeComb.evaluate(combInputs),
    [activeComb, combInputs],
  );

  const combTruthTable = useMemo(
    () => generateCombinationalTruthTable(activeComb),
    [activeComb],
  );

  const handleSelectComb = (id: CombinationalBlockId) => {
    const spec = COMBINATIONAL_BLOCKS.find((b) => b.id === id);
    if (!spec) return;
    setSelectedCombId(id);
    setCombInputs({ ...spec.defaultInputs });
  };

  // Section D — Sequential Logic state
  const [selectedSeqId, setSelectedSeqId] = useState<SequentialBlockId>('d-flipflop');
  const activeSeq =
    SEQUENTIAL_BLOCKS.find((b) => b.id === selectedSeqId) ?? SEQUENTIAL_BLOCKS[0];
  const [seqControls, setSeqControls] = useState<Record<string, LogicBit>>(
    () => ({ ...activeSeq.defaultControls }),
  );
  const [seqState, setSeqState] = useState<SequentialState>(() => activeSeq.createInitialState());

  const handleSelectSeq = (id: SequentialBlockId) => {
    const spec = SEQUENTIAL_BLOCKS.find((b) => b.id === id);
    if (!spec) return;
    setSelectedSeqId(id);
    setSeqControls({ ...spec.defaultControls });
    setSeqState(spec.createInitialState());
  };

  // Practice Exercises state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const totalAnswered = Object.keys(answers).length;
  const totalCorrect = DIGITAL_LOGIC_EXERCISES.filter(
    (ex) => answers[ex.id] === ex.correctIndex,
  ).length;

  return (
    <div className="space-y-5">
      <PageHeader
        kicker="Learn · Fundamentals"
        title="Digital Logic"
        description="Interactive digital electronics curriculum covering number systems, all 8 logic gates, combinational circuits, sequential storage elements, and practice exercises."
        statusKind="ready"
        statusLabel="Active"
        actions={
          <button
            type="button"
            onClick={() => onNavigate('/digital-logic-lab')}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#131720] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-blue-500/50 hover:text-sky-300 whitespace-nowrap shrink-0"
          >
            <span>Open Interactive Circuit Lab</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        }
      />

      {/* Section Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800/80 bg-[#131720] p-1.5">
        {(
          [
            { id: 'numbers', label: 'A. Number Systems', icon: Binary },
            { id: 'gates', label: 'B. Logic Gates (8)', icon: Cpu },
            { id: 'combinational', label: 'C. Combinational Logic', icon: Layers },
            { id: 'sequential', label: 'D. Sequential Logic', icon: Clock },
            { id: 'practice', label: 'Practice Exercises', icon: HelpCircle },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SECTION A — NUMBER SYSTEMS */}
      {activeTab === 'numbers' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <SurfacePanel className="space-y-4 lg:col-span-5">
              <div>
                <h2 className="font-display text-sm font-semibold text-slate-100">
                  Interactive Base Converter
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Convert unsigned integers across Binary, Octal, Decimal, and Hexadecimal with radix breakdown.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {BASE_LABELS.map((item) => {
                  const selected = inputBase === item.base;
                  return (
                    <button
                      key={item.base}
                      type="button"
                      onClick={() => {
                        setInputBase(item.base);
                        if (conversion.ok) {
                          const map: Record<NumberBase, string> = {
                            2: conversion.binary,
                            8: conversion.octal,
                            10: conversion.decimal,
                            16: conversion.hexadecimal,
                          };
                          setNumberInput(map[item.base]);
                        }
                      }}
                      className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors whitespace-nowrap ${
                        selected
                          ? 'border-sky-400 bg-blue-600/15 text-sky-200'
                          : 'border-slate-800 bg-[#0B0E14] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Input Value ({BASE_LABELS.find((b) => b.base === inputBase)?.label})
                </label>
                <input
                  type="text"
                  value={numberInput}
                  onChange={(e) => setNumberInput(e.target.value)}
                  placeholder={BASE_LABELS.find((b) => b.base === inputBase)?.placeholder}
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-2 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {!conversion.ok ? (
                <div className="rounded-lg border border-rose-500/40 bg-rose-950/20 px-3 py-2 text-xs text-rose-200">
                  {conversion.error}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
                    <p className="text-[11px] font-medium text-slate-400">Binary (Base 2)</p>
                    <p className="mt-1 break-all font-mono text-sm font-bold text-sky-300 tabular-nums">
                      {conversion.binaryGrouped}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
                    <p className="text-[11px] font-medium text-slate-400">Decimal (Base 10)</p>
                    <p className="mt-1 font-mono text-sm font-bold text-emerald-300 tabular-nums">
                      {conversion.decimal}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
                    <p className="text-[11px] font-medium text-slate-400">Octal (Base 8)</p>
                    <p className="mt-1 font-mono text-sm font-bold text-amber-300 tabular-nums">
                      0o{conversion.octal}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
                    <p className="text-[11px] font-medium text-slate-400">Hexadecimal (Base 16)</p>
                    <p className="mt-1 font-mono text-sm font-bold text-violet-300 tabular-nums">
                      0x{conversion.hexadecimal}
                    </p>
                  </div>
                </div>
              )}
            </SurfacePanel>

            <SurfacePanel className="space-y-4 lg:col-span-7">
              <h2 className="font-display text-sm font-semibold text-slate-100">
                Positional Weight &amp; Repeated-Division Steps
              </h2>

              {conversion.ok ? (
                <div className="space-y-4 text-xs">
                  <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
                    <p className="font-semibold text-slate-200">
                      Step 1: Positional Expansion to Decimal (Base {conversion.inputBase})
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-slate-300 tabular-nums">
                      {conversion.weightedSteps.map((s, idx) => (
                        <React.Fragment key={idx}>
                          <span className="rounded border border-slate-800 bg-[#131720] px-2 py-1">
                            {s.digit}×{conversion.inputBase}
                            <sup>{s.position}</sup> ({s.contribution})
                          </span>
                          {idx < conversion.weightedSteps.length - 1 && (
                            <span className="text-slate-500">+</span>
                          )}
                        </React.Fragment>
                      ))}
                      <span className="font-bold text-emerald-300">
                        = {conversion.decimalValue}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
                      <p className="font-semibold text-slate-200">
                        Step 2A: Decimal → Binary (÷ 2)
                      </p>
                      <div className="mt-2 max-h-44 space-y-1 overflow-y-auto font-mono text-[11px] text-slate-300 tabular-nums">
                        {conversion.divisionStepsByBase[2].map((step, idx) => (
                          <div key={idx} className="flex justify-between border-b border-slate-800/50 py-0.5">
                            <span>
                              {step.dividend} ÷ 2 = {step.quotient}
                            </span>
                            <span className="font-bold text-sky-300">
                              rem {step.remainderDigit}
                            </span>
                          </div>
                        ))}
                      </div>
                      <p className="mt-2 font-mono text-[11px] text-slate-400">
                        Read remainders bottom-to-top → <strong className="text-sky-300">{conversion.binary}</strong>
                      </p>
                    </div>

                    <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
                      <p className="font-semibold text-slate-200">
                        Step 2B: Decimal → Hex (÷ 16)
                      </p>
                      <div className="mt-2 max-h-44 space-y-1 overflow-y-auto font-mono text-[11px] text-slate-300 tabular-nums">
                        {conversion.divisionStepsByBase[16].map((step, idx) => (
                          <div key={idx} className="flex justify-between border-b border-slate-800/50 py-0.5">
                            <span>
                              {step.dividend} ÷ 16 = {step.quotient}
                            </span>
                            <span className="font-bold text-violet-300">
                              rem {step.remainder} ({step.remainderDigit})
                            </span>
                          </div>
                        ))}
                      </div>
                      <p className="mt-2 font-mono text-[11px] text-slate-400">
                        Read remainders bottom-to-top → <strong className="text-violet-300">0x{conversion.hexadecimal}</strong>
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  Enter a valid value on the left to inspect conversion steps.
                </p>
              )}
            </SurfacePanel>
          </div>

          {/* 8-Bit Interactive Binary Weight Explorer */}
          <SurfacePanel className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-100">
                  8-Bit Positional Weight Explorer
                </h3>
                <p className="text-xs text-slate-400">
                  Toggle individual bit switches (MSB bit 7 down to LSB bit 0) to see how hardware registers represent values.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums">
                <span className="text-slate-300">
                  Dec: <strong className="text-emerald-300">{explorerDecimal}</strong>
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-slate-300">
                  Oct: <strong className="text-amber-300">0o{explorerDecimal.toString(8)}</strong>
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-slate-300">
                  Hex:{' '}
                  <strong className="text-violet-300">
                    0x{explorerDecimal.toString(16).toUpperCase().padStart(2, '0')}
                  </strong>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {explorerBits.map((b, idx) => {
                const bitIndex = 7 - idx;
                const weight = 1 << bitIndex;
                return (
                  <button
                    key={bitIndex}
                    type="button"
                    onClick={() =>
                      setExplorerBits((prev) =>
                        prev.map((v, i) => (i === idx ? (v === 1 ? 0 : 1) : v)),
                      )
                    }
                    className={`flex cursor-pointer flex-col items-center rounded-lg border p-2.5 transition-colors tabular-nums ${
                      b === 1
                        ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                        : 'border-slate-800 bg-[#0B0E14] text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <span className="text-[10px] text-slate-500">Bit {bitIndex}</span>
                    <span className="mt-1 font-mono text-base font-bold">{b}</span>
                    <span className="mt-1 font-mono text-[10px] opacity-80">×{weight}</span>
                  </button>
                );
              })}
            </div>
          </SurfacePanel>
        </div>
      )}

      {/* SECTION B — LOGIC GATES */}
      {activeTab === 'gates' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <SurfacePanel className="space-y-3 lg:col-span-4">
            <h2 className="font-display text-xs font-semibold uppercase tracking-wide text-slate-400">
              Standard Logic Gates (8)
            </h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
              {ALL_GATE_TYPES.map((g) => {
                const meta = GATE_LIBRARY[g];
                const active = selectedGate === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setSelectedGate(g)}
                    className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border p-2.5 text-center transition-colors ${
                      active
                        ? 'border-sky-400 bg-blue-600/15 text-sky-200'
                        : 'border-slate-800 bg-[#0B0E14] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <GateSymbolSvg gateType={g} active={active} className="h-8 w-14" />
                    <span className="font-display text-xs font-semibold">{meta.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </SurfacePanel>

          <SurfacePanel className="space-y-5 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-50">{gateMeta.name}</h2>
                <p className="mt-1 font-mono text-xs text-sky-300">
                  {gateMeta.symbolicFormula} &nbsp;·&nbsp; {gateMeta.wordFormula}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/digital-logic-lab')}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-blue-500/50 hover:text-sky-300 whitespace-nowrap shrink-0"
              >
                <span>Build with Gates in Lab</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#0B0E14] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Interactive Switch &amp; Live Output
                </p>
                <div className="my-4 flex items-center justify-center gap-4">
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => setGateInputA((v) => (v === 1 ? 0 : 1))}
                      className={`cursor-pointer rounded-md border px-3 py-1.5 font-mono text-xs font-bold tabular-nums ${
                        gateInputA === 1
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                          : 'border-slate-700 bg-[#131720] text-slate-300'
                      }`}
                    >
                      A = {gateInputA} ({gateInputA === 1 ? 'HIGH' : 'LOW'})
                    </button>
                    {gateMeta.inputCount === 2 && (
                      <button
                        type="button"
                        onClick={() => setGateInputB((v) => (v === 1 ? 0 : 1))}
                        className={`cursor-pointer rounded-md border px-3 py-1.5 font-mono text-xs font-bold tabular-nums ${
                          gateInputB === 1
                            ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                            : 'border-slate-700 bg-[#131720] text-slate-300'
                        }`}
                      >
                        B = {gateInputB} ({gateInputB === 1 ? 'HIGH' : 'LOW'})
                      </button>
                    )}
                  </div>

                  <GateSymbolSvg gateType={selectedGate} active={gateOutput === 1} className="h-14 w-24" />

                  <div
                    className={`rounded-md border px-3 py-2 font-mono text-sm font-bold tabular-nums ${
                      gateOutput === 1
                        ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300'
                        : 'border-slate-700 bg-[#131720] text-slate-400'
                    }`}
                  >
                    Y = {gateOutput}
                  </div>
                </div>
                <p className="font-mono text-[11px] text-slate-400">
                  Pins: {gateMeta.pins.map((p) => `${p.label} (${p.direction})`).join(' · ')}
                </p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-4">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Truth Table
                </p>
                <table className="w-full text-left font-mono text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      {gateMeta.truthTable.headers.map((h) => (
                        <th key={h} className="py-1.5 pr-3">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {gateMeta.truthTable.rows.map((row, rIdx) => {
                      const isActiveRow =
                        gateMeta.inputCount === 1
                          ? row[0] === gateInputA
                          : row[0] === gateInputA && row[1] === gateInputB;
                      return (
                        <tr
                          key={rIdx}
                          className={`border-b border-slate-800/60 ${
                            isActiveRow ? 'bg-blue-600/20 text-sky-200' : 'text-slate-300'
                          }`}
                        >
                          {row.map((val, cIdx) => (
                            <td
                              key={cIdx}
                              className={`py-1.5 pr-3 ${
                                cIdx === row.length - 1
                                  ? val === 1
                                    ? 'font-bold text-emerald-300'
                                    : 'text-slate-400'
                                  : ''
                              }`}
                            >
                              {val}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 text-xs md:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
                <p className="font-semibold text-slate-200">Explanation</p>
                <p className="mt-1 leading-relaxed text-slate-300">{gateMeta.explanation}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
                <p className="font-semibold text-slate-200">Hardware Application</p>
                <p className="mt-1 leading-relaxed text-slate-300">
                  {gateMeta.practicalApplication}
                </p>
              </div>
            </div>
          </SurfacePanel>
        </div>
      )}

      {/* SECTION C — COMBINATIONAL LOGIC */}
      {activeTab === 'combinational' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <SurfacePanel className="space-y-2 lg:col-span-4">
            <h2 className="font-display text-xs font-semibold uppercase tracking-wide text-slate-400">
              Combinational Building Blocks
            </h2>
            <div className="space-y-1.5">
              {COMBINATIONAL_BLOCKS.map((block) => {
                const active = block.id === activeComb.id;
                return (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() => handleSelectComb(block.id)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      active
                        ? 'border-sky-400 bg-blue-600/15 text-sky-200'
                        : 'border-slate-800 bg-[#0B0E14] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="font-semibold">{block.name}</span>
                    <span className="font-mono text-[10px] text-slate-400">{block.shortTag}</span>
                  </button>
                );
              })}
            </div>
          </SurfacePanel>

          <SurfacePanel className="space-y-4 lg:col-span-8">
            <div className="border-b border-slate-800/80 pb-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-400">
                Combinational Circuit Simulator
              </p>
              <h2 className="mt-0.5 font-display text-lg font-bold text-slate-50">
                {activeComb.name}
              </h2>
              <div className="mt-2 flex flex-wrap gap-3 font-mono text-xs text-sky-300">
                {activeComb.booleanExpressions.map((expr) => (
                  <span key={expr.output} className="rounded border border-slate-800 bg-[#0B0E14] px-2.5 py-1">
                    {expr.output} = {expr.expression}
                  </span>
                ))}
              </div>
            </div>

            {/* Interactive Inputs & Outputs */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-4 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Interactive Input Switches
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeComb.inputNames.map((pin) => {
                    const val = combInputs[pin] ?? 0;
                    return (
                      <button
                        key={pin}
                        type="button"
                        onClick={() =>
                          setCombInputs((prev) => ({
                            ...prev,
                            [pin]: prev[pin] === 1 ? 0 : 1,
                          }))
                        }
                        className={`cursor-pointer rounded-lg border px-3 py-2 font-mono text-xs font-bold tabular-nums transition-colors ${
                          val === 1
                            ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                            : 'border-slate-700 bg-[#131720] text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        {pin} = {val}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-4 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Real-Time Calculated Outputs
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeComb.outputNames.map((pin) => {
                    const val = combOutputs[pin] ?? 0;
                    return (
                      <div
                        key={pin}
                        className={`rounded-lg border px-3 py-2 font-mono text-xs font-bold tabular-nums ${
                          val === 1
                            ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300'
                            : 'border-slate-800 bg-[#131720] text-slate-400'
                        }`}
                      >
                        {pin} = {val}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 text-xs md:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
                <p className="font-semibold text-slate-200">How It Works</p>
                <p className="mt-1 leading-relaxed text-slate-300">{activeComb.explanation}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
                <p className="font-semibold text-slate-200">VLSI Application</p>
                <p className="mt-1 leading-relaxed text-slate-300">
                  {activeComb.practicalApplication}
                </p>
              </div>
            </div>

            {/* Truth Table */}
            <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Complete Truth Table ({combTruthTable.rows.length} combinations)
                </p>
                <span className="text-[11px] text-slate-500">Highlighted row matches active switches</span>
              </div>
              <div className="max-h-64 overflow-auto">
                <table className="w-full text-left font-mono text-xs tabular-nums">
                  <thead className="sticky top-0 bg-[#0B0E14]">
                    <tr className="border-b border-slate-800 text-slate-400">
                      {combTruthTable.headers.map((h) => (
                        <th key={h} className="py-1.5 pr-3">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {combTruthTable.rows.map((row, idx) => {
                      const isMatch = activeComb.inputNames.every(
                        (pin, i) => row[i] === (combInputs[pin] ?? 0),
                      );
                      return (
                        <tr
                          key={idx}
                          className={`border-b border-slate-800/50 ${
                            isMatch ? 'bg-blue-600/20 text-sky-200' : 'text-slate-300'
                          }`}
                        >
                          {row.map((val, cIdx) => {
                            const isOutputCol = cIdx >= activeComb.inputNames.length;
                            return (
                              <td
                                key={cIdx}
                                className={`py-1 pr-3 ${
                                  isOutputCol
                                    ? val === 1
                                      ? 'font-bold text-emerald-300'
                                      : 'text-slate-400'
                                    : ''
                                }`}
                              >
                                {val}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </SurfacePanel>
        </div>
      )}

      {/* SECTION D — SEQUENTIAL LOGIC */}
      {activeTab === 'sequential' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <SurfacePanel className="space-y-2 lg:col-span-4">
            <h2 className="font-display text-xs font-semibold uppercase tracking-wide text-slate-400">
              Sequential Memory &amp; Registers
            </h2>
            <div className="space-y-1.5">
              {SEQUENTIAL_BLOCKS.map((block) => {
                const active = block.id === activeSeq.id;
                return (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() => handleSelectSeq(block.id)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      active
                        ? 'border-sky-400 bg-blue-600/15 text-sky-200'
                        : 'border-slate-800 bg-[#0B0E14] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="font-semibold">{block.name}</span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {block.bitWidth}-bit
                    </span>
                  </button>
                );
              })}
            </div>
          </SurfacePanel>

          <SurfacePanel className="space-y-4 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-400">
                  {activeSeq.triggerKind === 'level-sensitive'
                    ? 'Asynchronous Level-Sensitive Storage'
                    : 'Synchronous Rising-Edge (posedge clk) Simulator'}
                </p>
                <h2 className="mt-0.5 font-display text-lg font-bold text-slate-50">
                  {activeSeq.name}
                </h2>
                <p className="mt-1 font-mono text-xs text-sky-300">
                  {activeSeq.characteristicSummary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSeqState(activeSeq.createInitialState())}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0E14] px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear State</span>
              </button>
            </div>

            {seqState.invalidCondition && (
              <div className="rounded-lg border border-rose-500/50 bg-rose-950/25 px-3.5 py-2.5 text-xs text-rose-200">
                <strong>Forbidden Input Combination:</strong> {seqState.lastAction}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-4 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Inputs &amp; Clock Trigger
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeSeq.controlNames.map((pin) => {
                    const val = seqControls[pin] ?? 0;
                    return (
                      <button
                        key={pin}
                        type="button"
                        onClick={() =>
                          setSeqControls((prev) => ({
                            ...prev,
                            [pin]: prev[pin] === 1 ? 0 : 1,
                          }))
                        }
                        className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold tabular-nums ${
                          val === 1
                            ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                            : 'border-slate-700 bg-[#131720] text-slate-400'
                        }`}
                      >
                        {pin} = {val}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setSeqState((prev) => activeSeq.step(prev, seqControls))}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap"
                >
                  <Sliders className="h-3.5 w-3.5" />
                  <span>
                    {activeSeq.triggerKind === 'level-sensitive'
                      ? 'Apply S/R Inputs'
                      : 'Pulse Rising Clock Edge (↑ posedge clk)'}
                  </span>
                </button>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-4 space-y-3">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  <span>Stored Register State</span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    Steps: {seqState.cycleCount}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {activeSeq.bitWidth === 1 ? (
                    <>
                      <div
                        className={`rounded-lg border px-3.5 py-2 font-mono text-sm font-bold tabular-nums ${
                          seqState.bits[0] === 1
                            ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300'
                            : 'border-slate-700 bg-[#131720] text-slate-300'
                        }`}
                      >
                        Q = {seqState.bits[0]}
                      </div>
                      <div
                        className={`rounded-lg border px-3.5 py-2 font-mono text-sm font-bold tabular-nums ${
                          seqState.qBar === 1
                            ? 'border-sky-500/50 bg-sky-950/30 text-sky-300'
                            : 'border-slate-700 bg-[#131720] text-slate-400'
                        }`}
                      >
                        Qbar = {seqState.qBar}
                      </div>
                    </>
                  ) : (
                    <>
                      {seqState.bits.map((b, idx) => (
                        <div
                          key={idx}
                          className={`rounded-lg border px-3 py-2 font-mono text-sm font-bold tabular-nums ${
                            b === 1
                              ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300'
                              : 'border-slate-700 bg-[#131720] text-slate-400'
                          }`}
                        >
                          Q{3 - idx}={b}
                        </div>
                      ))}
                      <span className="font-mono text-xs text-slate-400 tabular-nums">
                        (Dec:{' '}
                        {seqState.bits[0] * 8 +
                          seqState.bits[1] * 4 +
                          seqState.bits[2] * 2 +
                          seqState.bits[3]}
                        )
                      </span>
                    </>
                  )}
                </div>
                <p className="font-mono text-[11px] text-slate-300">{seqState.lastAction}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 text-xs md:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
                <p className="font-semibold text-slate-200">Operation Principle</p>
                <p className="mt-1 leading-relaxed text-slate-300">{activeSeq.explanation}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
                <p className="font-semibold text-slate-200">Hardware Application</p>
                <p className="mt-1 leading-relaxed text-slate-300">
                  {activeSeq.practicalApplication}
                </p>
              </div>
            </div>
          </SurfacePanel>
        </div>
      )}

      {/* PRACTICE EXERCISES */}
      {activeTab === 'practice' && (
        <div className="space-y-4">
          <SurfacePanel className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-sm font-semibold text-slate-100">
                Digital Logic Practice Check
              </h2>
              <p className="text-xs text-slate-400">
                Test understanding across Number Systems, Logic Gates, Combinational, and Sequential circuits.
              </p>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
              <span className="text-slate-300">
                Score: <strong className="text-emerald-300">{totalCorrect}</strong> /{' '}
                {DIGITAL_LOGIC_EXERCISES.length} ({totalAnswered} answered)
              </span>
              {totalAnswered > 0 && (
                <button
                  type="button"
                  onClick={() => setAnswers({})}
                  className="cursor-pointer rounded-md border border-slate-700 bg-[#0B0E14] px-2.5 py-1 text-xs text-slate-300 hover:text-white"
                >
                  Reset Quiz
                </button>
              )}
            </div>
          </SurfacePanel>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {DIGITAL_LOGIC_EXERCISES.map((ex, idx) => {
              const chosen = answers[ex.id];
              const isAnswered = chosen !== undefined;
              const isCorrect = chosen === ex.correctIndex;
              return (
                <SurfacePanel key={ex.id} className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wide text-sky-400">
                    <span>
                      Q{idx + 1} · {ex.topic}
                    </span>
                    {isAnswered && (
                      <span
                        className={`inline-flex items-center gap-1 ${
                          isCorrect ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        {isCorrect ? 'Correct' : 'Incorrect'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium leading-relaxed text-slate-100">{ex.question}</p>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {ex.options.map((opt, optIdx) => {
                      const picked = chosen === optIdx;
                      const showRight = isAnswered && optIdx === ex.correctIndex;
                      const showWrong = isAnswered && picked && !isCorrect;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [ex.id]: optIdx }))}
                          className={`cursor-pointer rounded-lg border px-3 py-2 text-left font-mono text-xs transition-colors ${
                            showRight
                              ? 'border-emerald-500/70 bg-emerald-950/30 text-emerald-200'
                              : showWrong
                                ? 'border-rose-500/70 bg-rose-950/30 text-rose-200'
                                : picked
                                  ? 'border-sky-400 bg-blue-600/15 text-sky-200'
                                  : 'border-slate-800 bg-[#0B0E14] text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && (
                    <p className="rounded-lg border border-slate-800 bg-[#0B0E14] px-3 py-2 text-xs text-slate-300">
                      <strong className="text-slate-100">Explanation:</strong> {ex.explanation}
                    </p>
                  )}
                </SurfacePanel>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
