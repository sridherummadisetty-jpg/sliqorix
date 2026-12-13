import React, { useState } from 'react';
import { ArrowRight, BookOpen, Cpu, CheckCircle2, Clock } from 'lucide-react';
import { ALL_GATE_TYPES, GATE_LIBRARY, evaluateGate } from '../../engine/digitalLogic/gates.ts';
import type { GateType, LogicBit } from '../../engine/digitalLogic/types.ts';
import {
  DIGITAL_LOGIC_LESSONS,
  type DigitalLogicLessonSpec,
  type LessonCategory,
  type LessonDiagramKind,
} from '../../data/digitalLogic/lessons.ts';
import { SurfacePanel } from '../ui/SurfacePanel.tsx';
import { GateSymbolSvg } from './GateSymbolSvg.tsx';

interface LearnModeViewProps {
  onOpenGateInBuilder: (gateType: GateType) => void;
  onOpenExperimentInBuilder: (experimentId: string) => void;
}

type LearnSubTab = 'gates' | 'lessons';

const LESSON_CATEGORIES: LessonCategory[] = [
  'BASIC DIGITAL LOGIC',
  'COMBINATIONAL LOGIC',
  'SEQUENTIAL LOGIC',
];

const LessonDiagramSvg: React.FC<{ kind: LessonDiagramKind; gateType?: GateType }> = ({
  kind,
  gateType,
}) => {
  if (kind === 'gate-overview' && gateType) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-slate-800 bg-[#0B0E14] p-4">
        <GateSymbolSvg gateType={gateType} active className="h-16 w-28" />
      </div>
    );
  }

  if (kind === 'half-adder') {
    return (
      <svg viewBox="0 0 360 120" className="h-28 w-full rounded-lg border border-slate-800 bg-[#0B0E14] p-2">
        <text x="16" y="34" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono">A</text>
        <text x="16" y="88" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono">B</text>
        <line x1="34" y1="30" x2="120" y2="30" stroke="#38BDF8" strokeWidth="1.5" />
        <line x1="34" y1="84" x2="120" y2="84" stroke="#38BDF8" strokeWidth="1.5" />
        <line x1="70" y1="30" x2="70" y2="74" stroke="#475569" strokeWidth="1.5" />
        <line x1="70" y1="74" x2="120" y2="74" stroke="#475569" strokeWidth="1.5" />
        <line x1="90" y1="84" x2="90" y2="42" stroke="#475569" strokeWidth="1.5" />
        <line x1="90" y1="42" x2="120" y2="42" stroke="#475569" strokeWidth="1.5" />
        <rect x="120" y="16" width="84" height="34" rx="6" fill="#131720" stroke="#38BDF8" strokeWidth="1.5" />
        <text x="162" y="37" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono">XOR</text>
        <rect x="120" y="64" width="84" height="34" rx="6" fill="#131720" stroke="#3B82F6" strokeWidth="1.5" />
        <text x="162" y="85" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono">AND</text>
        <line x1="204" y1="33" x2="290" y2="33" stroke="#34D399" strokeWidth="1.5" />
        <line x1="204" y1="81" x2="290" y2="81" stroke="#F59E0B" strokeWidth="1.5" />
        <text x="298" y="37" fill="#34D399" fontSize="11" fontFamily="JetBrains Mono">SUM</text>
        <text x="298" y="85" fill="#F59E0B" fontSize="11" fontFamily="JetBrains Mono">CARRY</text>
      </svg>
    );
  }

  if (kind === 'full-adder') {
    return (
      <svg viewBox="0 0 380 120" className="h-28 w-full rounded-lg border border-slate-800 bg-[#0B0E14] p-2">
        <rect x="30" y="24" width="88" height="64" rx="6" fill="#131720" stroke="#38BDF8" strokeWidth="1.5" />
        <text x="74" y="54" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontFamily="JetBrains Mono">Half</text>
        <text x="74" y="68" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">Adder 1</text>
        <rect x="154" y="24" width="88" height="64" rx="6" fill="#131720" stroke="#38BDF8" strokeWidth="1.5" />
        <text x="198" y="54" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontFamily="JetBrains Mono">Half</text>
        <text x="198" y="68" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">Adder 2</text>
        <rect x="274" y="66" width="54" height="30" rx="6" fill="#131720" stroke="#3B82F6" strokeWidth="1.5" />
        <text x="301" y="85" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontFamily="JetBrains Mono">OR</text>
        <line x1="8" y1="42" x2="30" y2="42" stroke="#64748B" strokeWidth="1.5" />
        <line x1="8" y1="70" x2="30" y2="70" stroke="#64748B" strokeWidth="1.5" />
        <line x1="118" y1="42" x2="154" y2="42" stroke="#38BDF8" strokeWidth="1.5" />
        <line x1="118" y1="74" x2="274" y2="88" stroke="#F59E0B" strokeWidth="1.5" />
        <line x1="242" y1="42" x2="352" y2="42" stroke="#34D399" strokeWidth="1.5" />
        <line x1="242" y1="74" x2="274" y2="74" stroke="#F59E0B" strokeWidth="1.5" />
        <line x1="328" y1="81" x2="352" y2="81" stroke="#F59E0B" strokeWidth="1.5" />
        <text x="355" y="45" fill="#34D399" fontSize="10" fontFamily="JetBrains Mono">S</text>
        <text x="355" y="85" fill="#F59E0B" fontSize="10" fontFamily="JetBrains Mono">C</text>
      </svg>
    );
  }

  if (kind === 'mux-2to1') {
    return (
      <svg viewBox="0 0 360 120" className="h-28 w-full rounded-lg border border-slate-800 bg-[#0B0E14] p-2">
        <polygon points="135,16 225,34 225,86 135,104" fill="#131720" stroke="#38BDF8" strokeWidth="1.5" />
        <text x="180" y="64" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono">2:1 MUX</text>
        <line x1="65" y1="38" x2="135" y2="38" stroke="#64748B" strokeWidth="1.5" />
        <line x1="65" y1="82" x2="135" y2="82" stroke="#64748B" strokeWidth="1.5" />
        <line x1="180" y1="95" x2="180" y2="115" stroke="#F59E0B" strokeWidth="1.5" />
        <line x1="225" y1="60" x2="295" y2="60" stroke="#34D399" strokeWidth="1.5" />
        <text x="40" y="42" fill="#CBD5E1" fontSize="11" fontFamily="JetBrains Mono">D0</text>
        <text x="40" y="86" fill="#CBD5E1" fontSize="11" fontFamily="JetBrains Mono">D1</text>
        <text x="188" y="114" fill="#F59E0B" fontSize="10" fontFamily="JetBrains Mono">SEL</text>
        <text x="303" y="64" fill="#34D399" fontSize="11" fontFamily="JetBrains Mono">Y</text>
      </svg>
    );
  }

  if (kind === 'decoder-2to4') {
    return (
      <svg viewBox="0 0 360 120" className="h-28 w-full rounded-lg border border-slate-800 bg-[#0B0E14] p-2">
        <rect x="125" y="16" width="110" height="88" rx="6" fill="#131720" stroke="#38BDF8" strokeWidth="1.5" />
        <text x="180" y="64" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="JetBrains Mono">2-to-4 DEC</text>
        <line x1="65" y1="42" x2="125" y2="42" stroke="#64748B" strokeWidth="1.5" />
        <line x1="65" y1="78" x2="125" y2="78" stroke="#64748B" strokeWidth="1.5" />
        <text x="40" y="46" fill="#CBD5E1" fontSize="11" fontFamily="JetBrains Mono">A1</text>
        <text x="40" y="82" fill="#CBD5E1" fontSize="11" fontFamily="JetBrains Mono">A0</text>
        {[28, 49, 71, 92].map((y, idx) => (
          <g key={y}>
            <line x1="235" y1={y} x2="292" y2={y} stroke="#34D399" strokeWidth="1.5" />
            <text x="300" y={y + 4} fill="#34D399" fontSize="10" fontFamily="JetBrains Mono">{`Y${idx}`}</text>
          </g>
        ))}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 100" className="h-24 w-full rounded-lg border border-slate-800 bg-[#0B0E14] p-2">
      <rect x="24" y="18" width="90" height="64" rx="6" fill="#131720" stroke="#475569" strokeWidth="1.3" />
      <text x="69" y="54" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">Inputs</text>
      <rect x="138" y="18" width="90" height="64" rx="6" fill="#131720" stroke="#38BDF8" strokeWidth="1.5" />
      <text x="183" y="54" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontFamily="JetBrains Mono">Logic Block</text>
      <rect x="252" y="18" width="84" height="64" rx="6" fill="#131720" stroke="#34D399" strokeWidth="1.3" />
      <text x="294" y="54" textAnchor="middle" fill="#34D399" fontSize="10" fontFamily="JetBrains Mono">Output</text>
      <line x1="114" y1="50" x2="138" y2="50" stroke="#38BDF8" strokeWidth="1.5" />
      <line x1="228" y1="50" x2="252" y2="50" stroke="#34D399" strokeWidth="1.5" />
    </svg>
  );
};

export const LearnModeView: React.FC<LearnModeViewProps> = ({
  onOpenGateInBuilder,
  onOpenExperimentInBuilder,
}) => {
  const [subTab, setSubTab] = useState<LearnSubTab>('gates');
  const [selectedGate, setSelectedGate] = useState<GateType>('AND');
  const [gateInputA, setGateInputA] = useState<LogicBit>(1);
  const [gateInputB, setGateInputB] = useState<LogicBit>(0);

  const [selectedLessonId, setSelectedLessonId] = useState<string>(DIGITAL_LOGIC_LESSONS[0].id);

  // Interactive demo states inside lessons
  const [nibbleBits, setNibbleBits] = useState<LogicBit[]>([1, 0, 1, 0]);
  const [dmA, setDmA] = useState<LogicBit>(0);
  const [dmB, setDmB] = useState<LogicBit>(1);
  const [nandDemoMode, setNandDemoMode] = useState<'NOT' | 'AND' | 'OR'>('AND');

  const gateMeta = GATE_LIBRARY[selectedGate];
  const gateEvalOut = evaluateGate(
    selectedGate,
    gateMeta.inputCount === 1 ? [gateInputA] : [gateInputA, gateInputB],
  );

  const activeLesson: DigitalLogicLessonSpec =
    DIGITAL_LOGIC_LESSONS.find((l) => l.id === selectedLessonId) ?? DIGITAL_LOGIC_LESSONS[0];

  const nibbleDecimal =
    nibbleBits[0] * 8 + nibbleBits[1] * 4 + nibbleBits[2] * 2 + nibbleBits[3];

  const dmLeft1 = dmA === 1 && dmB === 1 ? 0 : 1;
  const dmRight1 = dmA === 0 || dmB === 0 ? 1 : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#131720] p-1">
          <button
            type="button"
            onClick={() => setSubTab('gates')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === 'gates'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>Logic Gate Library (8 Gates)</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('lessons')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === 'lessons'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Digital Logic Lessons</span>
          </button>
        </div>
      </div>

      {subTab === 'gates' ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Gate Selector List */}
          <SurfacePanel className="lg:col-span-4 space-y-2">
            <h2 className="font-display text-xs font-semibold uppercase tracking-wide text-slate-400">
              Select a Logic Gate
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

          {/* Gate Inspector */}
          <SurfacePanel className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-50">{gateMeta.name}</h2>
                <p className="mt-1 font-mono text-xs text-sky-300">
                  {gateMeta.symbolicFormula} &nbsp;·&nbsp; {gateMeta.wordFormula}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenGateInBuilder(selectedGate)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap"
              >
                <span>Open in Build Mode</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Standard Symbol + Interactive Pin Tester */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#0B0E14] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Interactive Behavior Test
                </p>
                <div className="my-3 flex items-center justify-center gap-4">
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => setGateInputA((v) => (v === 1 ? 0 : 1))}
                      className={`cursor-pointer rounded border px-3 py-1 font-mono text-xs font-bold ${
                        gateInputA === 1
                          ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                          : 'border-slate-700 bg-[#131720] text-slate-300'
                      }`}
                    >
                      A = {gateInputA}
                    </button>
                    {gateMeta.inputCount === 2 && (
                      <button
                        type="button"
                        onClick={() => setGateInputB((v) => (v === 1 ? 0 : 1))}
                        className={`cursor-pointer rounded border px-3 py-1 font-mono text-xs font-bold ${
                          gateInputB === 1
                            ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                            : 'border-slate-700 bg-[#131720] text-slate-300'
                        }`}
                      >
                        B = {gateInputB}
                      </button>
                    )}
                  </div>

                  <GateSymbolSvg gateType={selectedGate} active={gateEvalOut === 1} className="h-14 w-24" />

                  <div
                    className={`rounded-md border px-3 py-2 font-mono text-sm font-bold ${
                      gateEvalOut === 1
                        ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300'
                        : 'border-slate-700 bg-[#131720] text-slate-400'
                    }`}
                  >
                    Y = {gateEvalOut}
                  </div>
                </div>
                <p className="font-mono text-[11px] text-slate-400">
                  Pins: {gateMeta.pins.map((p) => `${p.label} (${p.direction})`).join(', ')}
                </p>
              </div>

              {/* Gate Truth Table */}
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-4">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Truth Table
                </p>
                <div className="overflow-x-auto">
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
                      {gateMeta.truthTable.rows.map((row, idx) => {
                        const isCurrentRow =
                          gateMeta.inputCount === 1
                            ? row[0] === gateInputA
                            : row[0] === gateInputA && row[1] === gateInputB;
                        return (
                          <tr
                            key={idx}
                            className={`border-b border-slate-800/60 ${
                              isCurrentRow ? 'bg-blue-600/20 text-sky-200' : 'text-slate-300'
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
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
              <div className="rounded-lg border border-slate-800/80 bg-[#0B0E14] p-3.5">
                <p className="font-semibold text-slate-200">How It Works</p>
                <p className="mt-1 leading-relaxed text-slate-300">{gateMeta.explanation}</p>
              </div>
              <div className="rounded-lg border border-slate-800/80 bg-[#0B0E14] p-3.5">
                <p className="font-semibold text-slate-200">Practical Hardware Application</p>
                <p className="mt-1 leading-relaxed text-slate-300">
                  {gateMeta.practicalApplication}
                </p>
              </div>
            </div>
          </SurfacePanel>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Categorized Lesson Navigation */}
          <SurfacePanel className="lg:col-span-4 space-y-4">
            {LESSON_CATEGORIES.map((category) => {
              const items = DIGITAL_LOGIC_LESSONS.filter((l) => l.category === category);
              return (
                <div key={category}>
                  <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-500">
                    {category}
                  </p>
                  <div className="space-y-1">
                    {items.map((lesson) => {
                      const active = lesson.id === activeLesson.id;
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => setSelectedLessonId(lesson.id)}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                            active
                              ? 'border-sky-400 bg-blue-600/15 text-sky-200'
                              : 'border-slate-800/80 bg-[#0B0E14] text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <span className="truncate font-medium">{lesson.title}</span>
                          {lesson.status === 'Active' ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          ) : (
                            <span className="inline-flex shrink-0 items-center gap-1 text-[10px] text-amber-300">
                              <Clock className="h-3 w-3" />
                              Planned
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </SurfacePanel>

          {/* Lesson Content Panel */}
          <SurfacePanel className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800/80 pb-3">
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-sky-400">
                  {activeLesson.category}
                </p>
                <h2 className="mt-0.5 font-display text-lg font-bold text-slate-50">
                  {activeLesson.title}
                </h2>
              </div>
              {activeLesson.status === 'Planned' ? (
                <span className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-950/30 px-2.5 py-1 text-xs font-medium text-amber-300">
                  <Clock className="h-3.5 w-3.5" />
                  Planned
                </span>
              ) : (
                activeLesson.experimentId && (
                  <button
                    type="button"
                    onClick={() => onOpenExperimentInBuilder(activeLesson.experimentId!)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
                  >
                    <span>Try Live Circuit</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )
              )}
            </div>

            {activeLesson.plannedNote && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-950/20 px-3.5 py-2.5 text-xs text-amber-200">
                <strong>Planned Topic:</strong> {activeLesson.plannedNote}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
                <p className="font-semibold text-slate-200">Technical Definition</p>
                <p className="mt-1 leading-relaxed text-slate-300">{activeLesson.definition}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
                <p className="font-semibold text-slate-200">Easy Explanation</p>
                <p className="mt-1 leading-relaxed text-slate-300">{activeLesson.easyExplanation}</p>
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Circuit Architecture Diagram
              </p>
              <LessonDiagramSvg
                kind={activeLesson.diagramKind}
                gateType={activeLesson.diagramGateType}
              />
            </div>

            {activeLesson.booleanExpression && (
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] px-3.5 py-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Boolean Expression:{' '}
                </span>
                <span className="font-mono text-xs text-sky-300">
                  {activeLesson.booleanExpression}
                </span>
              </div>
            )}

            {activeLesson.truthTable && (
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Reference Truth Table
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs tabular-nums">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        {activeLesson.truthTable.headers.map((h) => (
                          <th key={h} className="py-1 pr-3">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {activeLesson.truthTable.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="border-b border-slate-800/60 text-slate-200">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="py-1 pr-3">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
                <p className="font-semibold text-slate-200">Working Principle</p>
                <p className="mt-1 leading-relaxed text-slate-300">
                  {activeLesson.workingPrinciple}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B0E14] p-3.5">
                <p className="font-semibold text-slate-200">Practical Application</p>
                <p className="mt-1 leading-relaxed text-slate-300">
                  {activeLesson.practicalApplication}
                </p>
              </div>
            </div>

            {/* Small Interactive Examples */}
            {activeLesson.interactiveKind === 'binary-converter' && (
              <div className="rounded-lg border border-sky-500/30 bg-sky-950/15 p-3.5 text-xs">
                <p className="font-semibold text-sky-300">
                  Interactive 4-Bit Binary Explorer (Click bits to toggle)
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-3">
                  {nibbleBits.map((bit, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setNibbleBits((prev) =>
                          prev.map((b, i) => (i === idx ? (b === 1 ? 0 : 1) : b)),
                        )
                      }
                      className={`cursor-pointer rounded-md border px-3 py-1.5 font-mono text-xs font-bold ${
                        bit === 1
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                          : 'border-slate-700 bg-[#0B0E14] text-slate-400'
                      }`}
                    >
                      {bit} <span className="text-[10px] opacity-70">(×{1 << (3 - idx)})</span>
                    </button>
                  ))}
                  <span className="font-mono text-sm font-bold text-emerald-300">
                    = {nibbleDecimal} (Decimal) / 0x{nibbleDecimal.toString(16).toUpperCase()}
                  </span>
                </div>
              </div>
            )}

            {activeLesson.interactiveKind === 'demorgan-tester' && (
              <div className="rounded-lg border border-sky-500/30 bg-sky-950/15 p-3.5 text-xs">
                <p className="font-semibold text-sky-300">
                  Interactive De Morgan Equivalence Verifier
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setDmA((v) => (v === 1 ? 0 : 1))}
                    className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1 font-mono font-bold text-slate-100"
                  >
                    A = {dmA}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDmB((v) => (v === 1 ? 0 : 1))}
                    className="cursor-pointer rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1 font-mono font-bold text-slate-100"
                  >
                    B = {dmB}
                  </button>
                  <span className="font-mono text-slate-200">
                    ¬(A·B) = <strong className="text-emerald-300">{dmLeft1}</strong> &nbsp;==&nbsp;
                    ¬A + ¬B = <strong className="text-emerald-300">{dmRight1}</strong>
                  </span>
                </div>
              </div>
            )}

            {activeLesson.interactiveKind === 'nand-universal-demo' && (
              <div className="rounded-lg border border-sky-500/30 bg-sky-950/15 p-3.5 text-xs">
                <p className="font-semibold text-sky-300">Universal NAND Equivalent Selector</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(['NOT', 'AND', 'OR'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setNandDemoMode(m)}
                      className={`cursor-pointer rounded border px-2.5 py-1 font-mono font-semibold ${
                        nandDemoMode === m
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                          : 'border-slate-700 bg-[#0B0E14] text-slate-300'
                      }`}
                    >
                      Build {m}
                    </button>
                  ))}
                </div>
                <p className="mt-2 font-mono text-slate-200">
                  {nandDemoMode === 'NOT' && '1 NAND gate: Y = A NAND A'}
                  {nandDemoMode === 'AND' && '2 NAND gates: Y = (A NAND B) NAND (A NAND B)'}
                  {nandDemoMode === 'OR' && '3 NAND gates: Y = (A NAND A) NAND (B NAND B)'}
                </p>
              </div>
            )}

            {activeLesson.interactiveKind === 'gate-explorer' && (
              <div className="rounded-lg border border-sky-500/30 bg-sky-950/15 p-3.5 text-xs flex items-center justify-between gap-2">
                <span className="text-slate-200">
                  Switch to the <strong>Logic Gate Library</strong> tab above to interactively test all 8 gate symbols and truth tables.
                </span>
                <button
                  type="button"
                  onClick={() => setSubTab('gates')}
                  className="cursor-pointer rounded bg-blue-600 px-3 py-1 font-semibold text-white whitespace-nowrap"
                >
                  Open Gate Library
                </button>
              </div>
            )}
          </SurfacePanel>
        </div>
      )}
    </div>
  );
};
