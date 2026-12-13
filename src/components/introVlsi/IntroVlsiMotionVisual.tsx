import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Film,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { IntroVlsiChapter } from '../../data/introVlsi/index.ts';

interface IntroVlsiMotionVisualProps {
  chapter: IntroVlsiChapter;
}

export const IntroVlsiMotionVisual: React.FC<IntroVlsiMotionVisualProps> = ({ chapter }) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    setStepIdx(0);
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    setIsPlaying(!(mq && mq.matches));
  }, [chapter.id]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % chapter.visualSteps.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [isPlaying, chapter.visualSteps.length]);

  const currentStep = chapter.visualSteps[stepIdx] ?? chapter.visualSteps[0];

  return (
    <section className="rounded-xl border border-slate-800/90 bg-[#0E1420] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
        <div className="flex items-center gap-2">
          <Film className="h-4 w-4 text-amber-400" />
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-400">
            Visual Concept Animation
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((prev) => (prev - 1 + chapter.visualSteps.length) % chapter.visualSteps.length);
            }}
            aria-label="Previous step"
            className="cursor-pointer rounded-md border border-slate-700 bg-[#0B0F17] p-1.5 text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-amber-500/50 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-500/25"
          >
            {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIdx((prev) => (prev + 1) % chapter.visualSteps.length);
            }}
            aria-label="Next step"
            className="cursor-pointer rounded-md border border-slate-700 bg-[#0B0F17] p-1.5 text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setStepIdx(0);
              setIsPlaying(true);
            }}
            aria-label="Replay animation"
            className="cursor-pointer rounded-md border border-slate-700 bg-[#0B0F17] p-1.5 text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#070B13] p-3">
            <ChapterVisualCanvas chapterNumber={chapter.number} stepIdx={stepIdx} />
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {chapter.visualSteps.map((step, idx) => (
              <button
                key={step.title}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setStepIdx(idx);
                }}
                className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-medium transition-colors ${
                  idx === stepIdx
                    ? 'border-amber-500/60 bg-amber-500/15 text-amber-200'
                    : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <span className="font-mono text-[10px] opacity-80">STEP 0{idx + 1}</span>
                <span className="mt-0.5 block truncate">{step.title.replace(/^\d+\.\s*/, '')}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800/90 bg-[#0B0F17] p-4 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between font-mono text-[11px] text-slate-400 tabular-nums">
              <span>FRAME {stepIdx + 1} / {chapter.visualSteps.length}</span>
              <span className="text-amber-400">CHAPTER {chapter.code}</span>
            </div>
            <h4 className="mt-2 font-display text-base font-bold text-white">
              {currentStep.title}
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {currentStep.narration}
            </p>
          </div>
          <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-3">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <p className="text-xs leading-relaxed text-emerald-200">
                <strong className="font-semibold text-emerald-100">Key Takeaway: </strong>
                {currentStep.takeaway}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const ChapterVisualCanvas: React.FC<{ chapterNumber: number; stepIdx: number }> = ({
  chapterNumber,
  stepIdx,
}) => {
  switch (chapterNumber) {
    case 1:
      return (
        <svg viewBox="0 0 520 200" className="h-auto w-full" role="img" aria-label="Electronic system signal flow across chips on a PCB">
          <rect x="16" y="20" width="488" height="160" rx="12" fill="#0B1322" stroke="#1E293B" strokeWidth="1.5" />
          <rect x="34" y="64" width="102" height="72" rx="8" fill={stepIdx === 0 ? '#11303B' : '#111A2B'} stroke="#2DD4BF" strokeWidth={stepIdx === 0 ? 2.6 : 1.5} />
          <text x="85" y="96" textAnchor="middle" fill="#99F6E4" fontSize="11" fontWeight="700">SENSOR</text>
          <text x="85" y="114" textAnchor="middle" fill="#5EEAD4" fontSize="9">Touch / Audio</text>
          <line x1="136" y1="100" x2="196" y2="100" stroke="#38BDF8" strokeWidth="3" strokeDasharray="6 5" className="vlsi-flow-dash" />
          <rect x="196" y="46" width="132" height="108" rx="10" fill={stepIdx === 1 ? '#2E1F08' : '#141B2D'} stroke="#F59E0B" strokeWidth={stepIdx >= 1 ? 2.6 : 1.5} />
          <text x="262" y="88" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="700">SILICON CHIP</text>
          <text x="262" y="106" textAnchor="middle" fill="#CBD5E1" fontSize="9">Integrated Circuit</text>
          <rect x="220" y="118" width="84" height="22" rx="4" fill="#0B0F17" stroke="#F59E0B" strokeWidth="1" />
          <text x="262" y="133" textAnchor="middle" fill="#F59E0B" fontSize="8" fontFamily="monospace">BILLIONS OF SW</text>
          <line x1="328" y1="100" x2="386" y2="100" stroke="#34D399" strokeWidth="3" strokeDasharray="6 5" className={stepIdx === 2 ? 'vlsi-flow-dash' : ''} />
          <rect x="386" y="64" width="102" height="72" rx="8" fill={stepIdx === 2 ? '#083327' : '#111A2B'} stroke="#34D399" strokeWidth={stepIdx === 2 ? 2.6 : 1.5} />
          <text x="437" y="96" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="700">DISPLAY / RF</text>
          <text x="437" y="114" textAnchor="middle" fill="#6EE7B7" fontSize="9">Instant Output</text>
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 520 200" className="h-auto w-full" role="img" aria-label="Integration scaling from SSI to billion-transistor VLSI">
          {[
            { label: 'SSI', count: '10', h: 28, x: 56, c: '#64748B', active: stepIdx === 0 },
            { label: 'MSI', count: '100s', h: 52, x: 152, c: '#38BDF8', active: stepIdx === 0 },
            { label: 'LSI', count: '10K', h: 86, x: 248, c: '#A78BFA', active: stepIdx === 1 },
            { label: 'VLSI', count: '10M+', h: 120, x: 344, c: '#F59E0B', active: stepIdx === 1 || stepIdx === 2 },
            { label: 'SoC', count: '100B+', h: 150, x: 432, c: '#34D399', active: stepIdx === 2 },
          ].map((bar) => (
            <g key={bar.label}>
              <rect
                x={bar.x - 26}
                y={170 - bar.h}
                width="52"
                height={bar.h}
                rx="6"
                fill={bar.active ? bar.c : '#1E293B'}
                fillOpacity={bar.active ? 0.35 : 0.7}
                stroke={bar.c}
                strokeWidth={bar.active ? 2.5 : 1.2}
                className="transition-all duration-500"
              />
              <text x={bar.x} y={160 - bar.h} textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="700" fontFamily="monospace">{bar.count}</text>
              <text x={bar.x} y="188" textAnchor="middle" fill={bar.active ? '#FFFFFF' : '#94A3B8'} fontSize="11" fontWeight="700">{bar.label}</text>
            </g>
          ))}
          <path d="M56 142 Q210 120 432 22" fill="none" stroke="#F59E0B" strokeWidth="2.4" strokeDasharray="6 5" className="vlsi-flow-dash" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 520 200" className="h-auto w-full" role="img" aria-label="Global semiconductor ecosystem from fabless design to foundry and OSAT">
          {[
            { x: 22, title: 'FABLESS + EDA', sub: 'Design & IP', c: '#38BDF8', on: stepIdx === 0 },
            { x: 194, title: 'FOUNDRY FAB', sub: '300mm Wafer', c: '#F59E0B', on: stepIdx === 1 },
            { x: 366, title: 'OSAT & TEST', sub: 'Package & Ship', c: '#34D399', on: stepIdx === 2 },
          ].map((node, i) => (
            <g key={node.title}>
              <rect x={node.x} y="52" width="132" height="92" rx="10" fill={node.on ? '#162236' : '#0E1420'} stroke={node.c} strokeWidth={node.on ? 2.8 : 1.5} />
              <text x={node.x + 66} y="92" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">{node.title}</text>
              <text x={node.x + 66} y="112" textAnchor="middle" fill={node.c} fontSize="10" fontFamily="monospace">{node.sub}</text>
              {i < 2 && (
                <line x1={node.x + 132} y1="98" x2={node.x + 172} y2="98" stroke={node.c} strokeWidth="3" strokeDasharray="6 4" className="vlsi-flow-dash" />
              )}
            </g>
          ))}
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 520 200" className="h-auto w-full" role="img" aria-label="Silicon crystal lattice with N-type electrons and P-type holes">
          <rect x="44" y="24" width="432" height="152" rx="12" fill="#0B1322" stroke="#334155" strokeWidth="1.5" />
          {[0, 1, 2, 3].map((col) =>
            [0, 1].map((row) => {
              const cx = 112 + col * 98;
              const cy = 68 + row * 64;
              const isDopant = col === 2 && row === 0 && stepIdx >= 1;
              return (
                <g key={`${col}-${row}`}>
                  <circle cx={cx} cy={cy} r="20" fill={isDopant ? '#3B2508' : '#142033'} stroke={isDopant ? '#F59E0B' : '#38BDF8'} strokeWidth="2" />
                  <text x={cx} y={cy + 4} textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">{isDopant ? 'P+' : 'Si'}</text>
                </g>
              );
            })
          )}
          {stepIdx >= 1 && (
            <path d="M120 100 H420" stroke="#F59E0B" strokeWidth="2.8" strokeDasharray="8 6" className={stepIdx === 2 ? 'vlsi-flow-dash' : ''} />
          )}
          <text x="260" y="190" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
            {stepIdx === 0 ? 'PURE SILICON: ELECTRONS LOCKED IN BONDS' : stepIdx === 1 ? 'PHOSPHORUS DOPANT RELEASES FREE ELECTRON' : 'ELECTRIC FIELD DRIVES CONTROLLED ELECTRON CURRENT'}
          </text>
        </svg>
      );
    case 5:
      return (
        <svg viewBox="0 0 520 200" className="h-auto w-full" role="img" aria-label="MOSFET transistor gate forming a conducting channel between Source and Drain">
          {/* P-Substrate */}
          <rect x="64" y="96" width="392" height="80" rx="8" fill="#111C2D" stroke="#334155" strokeWidth="1.5" />
          <text x="260" y="160" textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="monospace">P-TYPE SILICON SUBSTRATE</text>
          {/* N+ Source & Drain */}
          <rect x="88" y="96" width="90" height="36" rx="4" fill="#172554" stroke="#38BDF8" strokeWidth="2" />
          <text x="133" y="118" textAnchor="middle" fill="#BAE6FD" fontSize="10" fontWeight="700">SOURCE (N+)</text>
          <rect x="342" y="96" width="90" height="36" rx="4" fill="#172554" stroke="#38BDF8" strokeWidth="2" />
          <text x="387" y="118" textAnchor="middle" fill="#BAE6FD" fontSize="10" fontWeight="700">DRAIN (N+)</text>
          {/* Oxide + Gate */}
          <rect x="184" y="84" width="152" height="12" fill="#334155" />
          <rect x="192" y="42" width="136" height="42" rx="6" fill={stepIdx >= 1 ? '#3B2508' : '#1E293B'} stroke={stepIdx >= 1 ? '#F59E0B' : '#64748B'} strokeWidth="2.2" />
          <text x="260" y="67" textAnchor="middle" fill={stepIdx >= 1 ? '#FDE68A' : '#94A3B8'} fontSize="11" fontWeight="700">
            GATE ({stepIdx === 0 ? '0V OFF' : '1.0V ON'})
          </text>
          {/* Conducting Channel */}
          {stepIdx >= 1 && (
            <rect x="178" y="96" width="164" height="16" fill="#F59E0B" fillOpacity="0.35" stroke="#F59E0B" strokeWidth="1.5" />
          )}
          {stepIdx === 2 && (
            <line x1="138" y1="104" x2="382" y2="104" stroke="#FDE68A" strokeWidth="3" strokeDasharray="8 6" className="vlsi-flow-dash" />
          )}
        </svg>
      );
    case 6:
      return (
        <svg viewBox="0 0 520 200" className="h-auto w-full" role="img" aria-label="CMOS Inverter switching PMOS and NMOS transistors">
          <line x1="210" y1="22" x2="310" y2="22" stroke="#F59E0B" strokeWidth="3" />
          <text x="260" y="16" textAnchor="middle" fill="#FDE68A" fontSize="10" fontFamily="monospace">VDD (LOGIC 1)</text>
          {/* PMOS */}
          <rect x="214" y="38" width="92" height="44" rx="8" fill={stepIdx !== 1 ? '#083327' : '#1E293B'} stroke={stepIdx !== 1 ? '#34D399' : '#475569'} strokeWidth="2" />
          <text x="260" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">PMOS {stepIdx !== 1 ? 'ON' : 'OFF'}</text>
          {/* NMOS */}
          <rect x="214" y="114" width="92" height="44" rx="8" fill={stepIdx === 1 ? '#083327' : '#1E293B'} stroke={stepIdx === 1 ? '#34D399' : '#475569'} strokeWidth="2" />
          <text x="260" y="140" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">NMOS {stepIdx === 1 ? 'ON' : 'OFF'}</text>
          <line x1="260" y1="22" x2="260" y2="38" stroke="#F59E0B" strokeWidth="2.5" />
          <line x1="260" y1="82" x2="260" y2="114" stroke="#38BDF8" strokeWidth="2.5" />
          <line x1="260" y1="158" x2="260" y2="178" stroke="#64748B" strokeWidth="2.5" />
          <line x1="220" y1="178" x2="300" y2="178" stroke="#64748B" strokeWidth="3" />
          <text x="260" y="194" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">GND (LOGIC 0)</text>
          {/* Input & Output */}
          <line x1="88" y1="98" x2="214" y2="98" stroke="#38BDF8" strokeWidth="2.8" strokeDasharray="6 5" className="vlsi-flow-dash" />
          <text x="58" y="102" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontWeight="700" fontFamily="monospace">IN={stepIdx === 1 ? '1' : '0'}</text>
          <line x1="260" y1="98" x2="412" y2="98" stroke="#34D399" strokeWidth="3" strokeDasharray="6 5" className="vlsi-flow-dash" />
          <text x="454" y="102" textAnchor="middle" fill="#6EE7B7" fontSize="11" fontWeight="700" fontFamily="monospace">OUT={stepIdx === 1 ? '0' : '1'}</text>
        </svg>
      );
    case 7:
      return (
        <svg viewBox="0 0 520 200" className="h-auto w-full" role="img" aria-label="Combinational logic feeding a clocked D Flip-Flop">
          <text x="26" y="34" fill="#38BDF8" fontSize="10" fontFamily="monospace" fontWeight="700">CLK</text>
          <path d="M62 38 H110 V18 H158 V38 H206 V18 H254 V38 H302 V18 H350 V38 H472" fill="none" stroke="#38BDF8" strokeWidth="2.2" strokeDasharray="10 4" className="vlsi-flow-dash" />
          <rect x="40" y="72" width="150" height="84" rx="14" fill={stepIdx === 0 ? '#1E293B' : '#0E1420'} stroke="#F59E0B" strokeWidth={stepIdx === 0 ? 2.6 : 1.6} />
          <text x="115" y="108" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="700">COMBINATIONAL</text>
          <text x="115" y="128" textAnchor="middle" fill="#94A3B8" fontSize="9">Adder / MUX Logic</text>
          <line x1="190" y1="114" x2="266" y2="114" stroke="#F59E0B" strokeWidth="3" strokeDasharray="6 5" className="vlsi-flow-dash" />
          <rect x="266" y="68" width="102" height="92" rx="8" fill={stepIdx === 1 ? '#2E2009' : '#141B2D'} stroke="#38BDF8" strokeWidth={stepIdx >= 1 ? 2.6 : 1.6} />
          <text x="282" y="104" fill="#E2E8F0" fontSize="11" fontWeight="700">D</text>
          <text x="348" y="104" fill="#34D399" fontSize="11" fontWeight="700">Q</text>
          <text x="317" y="130" textAnchor="middle" fill="#BAE6FD" fontSize="10" fontWeight="700">FLIP-FLOP</text>
          <polygon points="309,160 317,146 325,160" fill="#38BDF8" />
          <line x1="368" y1="114" x2="474" y2="114" stroke="#34D399" strokeWidth="3" strokeDasharray="6 5" className={stepIdx === 2 ? 'vlsi-flow-dash' : ''} />
        </svg>
      );
    case 8:
      return (
        <svg viewBox="0 0 520 200" className="h-auto w-full" role="img" aria-label="Comparison of FPGA, ASIC, SoC, and Analog IC categories">
          {[
            { x: 24, t: 'FPGA', s: 'Reprogrammable', c: '#38BDF8', on: stepIdx === 0 },
            { x: 146, t: 'MCU', s: 'Control Chip', c: '#A78BFA', on: stepIdx === 0 },
            { x: 268, t: 'ASIC / SoC', s: 'Custom High-Vol', c: '#F59E0B', on: stepIdx === 1 },
            { x: 390, t: 'ANALOG', s: 'RF / Power / ADC', c: '#34D399', on: stepIdx === 2 },
          ].map((box) => (
            <g key={box.t}>
              <rect x={box.x} y="46" width="108" height="108" rx="10" fill={box.on ? '#162033' : '#0E1420'} stroke={box.c} strokeWidth={box.on ? 2.6 : 1.4} />
              <text x={box.x + 54} y="96" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">{box.t}</text>
              <text x={box.x + 54} y="118" textAnchor="middle" fill={box.c} fontSize="9" fontFamily="monospace">{box.s}</text>
            </g>
          ))}
        </svg>
      );
    case 9:
      return (
        <svg viewBox="0 0 520 200" className="h-auto w-full" role="img" aria-label="Modern System-on-Chip architectural blocks">
          <rect x="44" y="20" width="432" height="160" rx="12" fill="#0B1322" stroke="#334155" strokeWidth="1.8" />
          <rect x="64" y="36" width="120" height="58" rx="8" fill={stepIdx === 0 ? '#2E2009' : '#141B2D'} stroke="#F59E0B" strokeWidth="2" />
          <text x="124" y="69" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="700">CPU CORES</text>
          <rect x="200" y="36" width="120" height="58" rx="8" fill={stepIdx === 0 ? '#112946' : '#141B2D'} stroke="#38BDF8" strokeWidth="2" />
          <text x="260" y="69" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="700">GPU ENGINE</text>
          <rect x="336" y="36" width="120" height="58" rx="8" fill={stepIdx === 0 ? '#1D1336' : '#141B2D'} stroke="#A78BFA" strokeWidth="2" />
          <text x="396" y="69" textAnchor="middle" fill="#DDD6FE" fontSize="11" fontWeight="700">AI NPU</text>
          <line x1="64" y1="108" x2="456" y2="108" stroke="#34D399" strokeWidth="3.5" strokeDasharray="8 5" className={stepIdx >= 1 ? 'vlsi-flow-dash' : ''} />
          <rect x="64" y="122" width="186" height="44" rx="8" fill={stepIdx === 1 ? '#093126' : '#141B2D'} stroke="#34D399" strokeWidth="1.8" />
          <text x="157" y="148" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="700">SHARED L3 SRAM CACHE</text>
          <rect x="266" y="122" width="190" height="44" rx="8" fill={stepIdx === 2 ? '#112946' : '#141B2D'} stroke="#38BDF8" strokeWidth="1.8" />
          <text x="361" y="148" textAnchor="middle" fill="#BAE6FD" fontSize="10" fontWeight="700">DDR / CHIPLET / PCIe I/O</text>
        </svg>
      );
    case 10:
      return (
        <svg viewBox="0 0 520 200" className="h-auto w-full" role="img" aria-label="Fetch Decode Execute Write-Back CPU cycle">
          {[
            { x: 20, t: '1. FETCH', s: 'PC → Inst', c: '#38BDF8', on: stepIdx === 0 },
            { x: 146, t: '2. DECODE', s: 'Read R1,R2', c: '#A78BFA', on: stepIdx === 1 },
            { x: 272, t: '3. EXECUTE', s: 'ALU 12+8', c: '#F59E0B', on: stepIdx === 2 },
            { x: 398, t: '4. WRITE', s: 'R3 ← 20', c: '#34D399', on: stepIdx === 2 },
          ].map((s, i) => (
            <g key={s.t}>
              <rect x={s.x} y="56" width="104" height="84" rx="10" fill={s.on ? '#182438' : '#0E1420'} stroke={s.c} strokeWidth={s.on ? 2.6 : 1.5} />
              <text x={s.x + 52} y="92" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">{s.t}</text>
              <text x={s.x + 52} y="114" textAnchor="middle" fill={s.c} fontSize="10" fontFamily="monospace">{s.s}</text>
              {i < 3 && (
                <line x1={s.x + 104} y1="98" x2={s.x + 126} y2="98" stroke={s.c} strokeWidth="2.8" strokeDasharray="5 4" className="vlsi-flow-dash" />
              )}
            </g>
          ))}
        </svg>
      );
    case 11:
      return (
        <svg viewBox="0 0 520 200" className="h-auto w-full" role="img" aria-label="VLSI RTL to GDSII to Silicon flow">
          {[
            { x: 18, t: 'SPEC & RTL', c: '#38BDF8', on: stepIdx === 0 },
            { x: 118, t: 'VERIFY', c: '#34D399', on: stepIdx === 0 },
            { x: 218, t: 'SYNTH & P&R', c: '#F59E0B', on: stepIdx === 1 },
            { x: 318, t: 'GDSII FAB', c: '#A78BFA', on: stepIdx === 2 },
            { x: 418, t: 'TEST CHIP', c: '#F472B6', on: stepIdx === 2 },
          ].map((st, idx) => (
            <g key={st.t}>
              <rect x={st.x} y="66" width="84" height="66" rx="8" fill={st.on ? '#1A2438' : '#0E1420'} stroke={st.c} strokeWidth={st.on ? 2.5 : 1.4} />
              <text x={st.x + 42} y="103" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="700">{st.t}</text>
              {idx < 4 && (
                <line x1={st.x + 84} y1="99" x2={st.x + 100} y2="99" stroke={st.c} strokeWidth="2.4" strokeDasharray="4 3" className="vlsi-flow-dash" />
              )}
            </g>
          ))}
        </svg>
      );
    case 12:
      return (
        <svg viewBox="0 0 520 200" className="h-auto w-full" role="img" aria-label="VLSI engineering domains collaboration hub">
          <circle cx="260" cy="100" r="36" fill="#2E2009" stroke="#F59E0B" strokeWidth="2.4" />
          <text x="260" y="104" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="700">SoC CHIP</text>
          {[
            { x: 86, y: 46, t: 'RTL DESIGN', c: '#38BDF8', on: stepIdx === 0 },
            { x: 434, y: 46, t: 'VERIFICATION', c: '#34D399', on: stepIdx === 1 },
            { x: 86, y: 154, t: 'PHYSICAL / STA', c: '#F59E0B', on: stepIdx === 2 },
            { x: 434, y: 154, t: 'ANALOG & DFT', c: '#A78BFA', on: stepIdx === 2 },
          ].map((d) => (
            <g key={d.t}>
              <line x1={d.x} y1={d.y} x2="260" y2="100" stroke={d.c} strokeWidth="2" strokeDasharray="5 5" className="vlsi-flow-dash" />
              <rect x={d.x - 62} y={d.y - 22} width="124" height="44" rx="8" fill={d.on ? '#172338' : '#0E1420'} stroke={d.c} strokeWidth={d.on ? 2.5 : 1.5} />
              <text x={d.x} y={d.y + 4} textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">{d.t}</text>
            </g>
          ))}
        </svg>
      );
    case 13:
      return (
        <svg viewBox="0 0 520 200" className="h-auto w-full" role="img" aria-label="VLSI hardware description, constraints, and automation languages">
          {[
            { x: 24, t: 'SystemVerilog', sub: 'Parallel RTL', c: '#38BDF8', on: stepIdx === 0 },
            { x: 194, t: 'SDC & UPF', sub: 'Speed & Power', c: '#F59E0B', on: stepIdx === 1 },
            { x: 364, t: 'Tcl & Python', sub: 'Flow Scripts', c: '#34D399', on: stepIdx === 2 },
          ].map((lang, i) => (
            <g key={lang.t}>
              <rect x={lang.x} y="48" width="132" height="102" rx="10" fill={lang.on ? '#162338' : '#0E1420'} stroke={lang.c} strokeWidth={lang.on ? 2.6 : 1.5} />
              <text x={lang.x + 66} y="92" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">{lang.t}</text>
              <text x={lang.x + 66} y="114" textAnchor="middle" fill={lang.c} fontSize="10" fontFamily="monospace">{lang.sub}</text>
              {i < 2 && <line x1={lang.x + 132} y1="99" x2={lang.x + 170} y2="99" stroke={lang.c} strokeWidth="2.5" strokeDasharray="5 4" className="vlsi-flow-dash" />}
            </g>
          ))}
        </svg>
      );
    case 14:
      return (
        <svg viewBox="0 0 520 200" className="h-auto w-full" role="img" aria-label="EDA software automation from simulation to physical signoff">
          <rect x="28" y="34" width="136" height="130" rx="10" fill={stepIdx === 0 ? '#112946' : '#0E1420'} stroke="#38BDF8" strokeWidth={stepIdx === 0 ? 2.5 : 1.5} />
          <text x="96" y="78" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="700">SIMULATORS</text>
          <text x="96" y="102" textAnchor="middle" fill="#94A3B8" fontSize="9">Verilator / VCS</text>
          <text x="96" y="122" textAnchor="middle" fill="#38BDF8" fontSize="9" fontFamily="monospace">Waveforms</text>

          <line x1="164" y1="99" x2="194" y2="99" stroke="#F59E0B" strokeWidth="2.6" strokeDasharray="5 4" className="vlsi-flow-dash" />

          <rect x="194" y="34" width="136" height="130" rx="10" fill={stepIdx === 1 ? '#2E2009' : '#0E1420'} stroke="#F59E0B" strokeWidth={stepIdx === 1 ? 2.5 : 1.5} />
          <text x="262" y="78" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="700">SYNTH &amp; P&amp;R</text>
          <text x="262" y="102" textAnchor="middle" fill="#94A3B8" fontSize="9">OpenROAD / Fusion</text>
          <text x="262" y="122" textAnchor="middle" fill="#F59E0B" fontSize="9" fontFamily="monospace">Gates &amp; Metal</text>

          <line x1="330" y1="99" x2="360" y2="99" stroke="#34D399" strokeWidth="2.6" strokeDasharray="5 4" className="vlsi-flow-dash" />

          <rect x="360" y="34" width="136" height="130" rx="10" fill={stepIdx === 2 ? '#083327' : '#0E1420'} stroke="#34D399" strokeWidth={stepIdx === 2 ? 2.5 : 1.5} />
          <text x="428" y="78" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="700">SIGN-OFF EDA</text>
          <text x="428" y="102" textAnchor="middle" fill="#94A3B8" fontSize="9">OpenSTA / Calibre</text>
          <text x="428" y="122" textAnchor="middle" fill="#34D399" fontSize="9" fontFamily="monospace">DRC / LVS / STA</text>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 520 200" className="h-auto w-full" role="img" aria-label="VLSI career growth and future semiconductor technologies">
          {[
            { x: 26, t: 'FOUNDATIONS', s: 'Digital + CMOS', c: '#38BDF8', on: stepIdx === 0 },
            { x: 194, t: 'PORTFOLIO LABS', s: 'RTL + OpenLane', c: '#F59E0B', on: stepIdx === 1 },
            { x: 362, t: 'FUTURE SILICON', s: 'AI / 3D / Optics', c: '#34D399', on: stepIdx === 2 },
          ].map((step, i) => (
            <g key={step.t}>
              <rect x={step.x} y="48" width="132" height="102" rx="10" fill={step.on ? '#162436' : '#0E1420'} stroke={step.c} strokeWidth={step.on ? 2.6 : 1.5} />
              <text x={step.x + 66} y="92" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">{step.t}</text>
              <text x={step.x + 66} y="114" textAnchor="middle" fill={step.c} fontSize="10" fontFamily="monospace">{step.s}</text>
              {i < 2 && <line x1={step.x + 132} y1="99" x2={step.x + 168} y2="99" stroke={step.c} strokeWidth="2.8" strokeDasharray="5 4" className="vlsi-flow-dash" />}
            </g>
          ))}
        </svg>
      );
  }
};
