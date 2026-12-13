import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import type { SemiChapter } from '../../data/semiconductorFundamentals/index.ts';

interface SemiMotionVisualProps {
  chapter: SemiChapter;
}

export const SemiMotionVisual: React.FC<SemiMotionVisualProps> = ({ chapter }) => {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const totalSteps = chapter.visualSteps.length;
  const activeStep = chapter.visualSteps[step] ?? chapter.visualSteps[0];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setPlaying(false);
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    setStep(0);
    setPlaying(!reducedMotion);
  }, [chapter.id, reducedMotion]);

  useEffect(() => {
    if (!playing || reducedMotion) return;
    const timer = window.setInterval(() => {
      setStep((prev) => (prev + 1) % totalSteps);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [playing, reducedMotion, totalSteps]);

  return (
    <section className="rounded-xl border border-slate-800/90 bg-[#0E1420] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-sky-400">
            Step-by-Step Physics Visual · {chapter.code}
          </div>
          <h3 className="mt-0.5 font-display text-base font-bold text-white">
            {activeStep.title}
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep((prev) => (prev - 1 + totalSteps) % totalSteps);
            }}
            aria-label="Previous visual step"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-800 bg-[#0B0F17] text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause animation' : 'Play animation'}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/15 px-3 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStep((prev) => (prev + 1) % totalSteps);
            }}
            aria-label="Next visual step"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-800 bg-[#0B0F17] text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setPlaying(!reducedMotion);
            }}
            aria-label="Restart animation"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-800 bg-[#0B0F17] text-slate-400 transition-colors hover:border-slate-700 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Animated SVG Canvas */}
      <div className="overflow-hidden rounded-xl border border-slate-800/80 bg-[#080C14] p-3">
        <svg
          viewBox="0 0 640 220"
          className="h-auto w-full"
          role="img"
          aria-label={`Animated physics diagram for ${chapter.title}: ${activeStep.title}`}
        >
          <defs>
            <pattern id={`semiGrid-${chapter.code}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1E293B" strokeOpacity="0.35" strokeWidth="0.7" />
            </pattern>
          </defs>
          <rect width="640" height="220" fill={`url(#semiGrid-${chapter.code})`} />
          <ChapterPhysicsScene chapterNumber={chapter.number} step={step} />
        </svg>
      </div>

      {/* Step Selector & Narration */}
      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {chapter.visualSteps.map((vs, idx) => (
            <button
              key={vs.title}
              type="button"
              onClick={() => {
                setPlaying(false);
                setStep(idx);
              }}
              className={`cursor-pointer rounded-lg border px-3 py-2 text-left transition-colors ${
                step === idx
                  ? 'border-amber-500/60 bg-amber-500/15 text-amber-100'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-400 tabular-nums">
                Step 0{idx + 1}
              </div>
              <div className="mt-0.5 truncate text-xs font-medium">{vs.title}</div>
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 text-xs leading-relaxed">
          <p className="text-slate-200">{activeStep.narration}</p>
          <p className="mt-1.5 font-mono text-[11px] text-emerald-400">
            Key Takeaway: {activeStep.takeaway}
          </p>
        </div>
      </div>
    </section>
  );
};

interface SceneProps {
  chapterNumber: number;
  step: number;
}

const ChapterPhysicsScene: React.FC<SceneProps> = ({ chapterNumber, step }) => {
  switch (chapterNumber) {
    /* 01: Introduction to Semiconductor Physics */
    case 1:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {[
            { x: 40, label: 'Si Crystal', sub: '0.54 nm', active: step === 0 },
            { x: 245, label: 'MOSFET Switch', sub: '15 nm', active: step === 1 },
            { x: 455, label: '100B-Tr SoC', sub: '1 cm²', active: step === 2 },
          ].map((box, i) => (
            <g key={box.label}>
              <rect
                x={box.x}
                y="52"
                width="145"
                height="112"
                rx="10"
                fill={box.active ? '#1E293B' : '#0E1420'}
                stroke={box.active ? '#F59E0B' : '#334155'}
                strokeWidth={box.active ? 2 : 1}
              />
              <text x={box.x + 72} y="142" textAnchor="middle" fill={box.active ? '#FDE68A' : '#94A3B8'} fontSize="11" fontWeight="700">
                {box.label}
              </text>
              <text x={box.x + 72} y="156" textAnchor="middle" fill="#64748B" fontSize="9">
                {box.sub}
              </text>
              {i < 2 && (
                <path
                  d={`M ${box.x + 150} 108 L ${box.x + 198} 108`}
                  stroke={step >= i + 1 ? '#F59E0B' : '#334155'}
                  strokeWidth="2"
                  strokeDasharray="6 4"
                  className={step >= i + 1 ? 'vlsi-flow-dash' : ''}
                />
              )}
            </g>
          ))}
          {/* Mini Atom inside Box 1 */}
          <circle cx="112" cy="92" r="18" fill="none" stroke="#38BDF8" strokeDasharray="3 3" />
          <circle cx="112" cy="92" r="6" fill="#F59E0B" />
          <circle cx="130" cy="92" r="3" fill="#38BDF8" />
          <circle cx="94" cy="92" r="3" fill="#38BDF8" />
          {/* Mini MOSFET inside Box 2 */}
          <rect x="280" y="96" width="76" height="24" rx="4" fill="#1E293B" stroke="#475569" />
          <rect x="298" y="80" width="40" height="8" rx="2" fill={step === 1 ? '#F59E0B' : '#64748B'} />
          <rect x="298" y="90" width="40" height="4" fill="#38BDF8" />
          <line x1="292" y1="104" x2="344" y2="104" stroke="#10B981" strokeWidth="3" strokeDasharray="5 3" className={step === 1 ? 'vlsi-flow-dash' : ''} />
          {/* Mini Chip inside Box 3 */}
          <rect x="498" y="72" width="58" height="48" rx="6" fill="#0F172A" stroke="#10B981" strokeWidth="1.5" />
          <rect x="512" y="84" width="30" height="24" rx="3" fill={step === 2 ? '#F59E0B' : '#334155'} />
        </g>
      );

    /* 02: Atomic Structure & Basic Physics */
    case 2:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <circle cx="230" cy="110" r="22" fill="#F59E0B" fillOpacity={step === 0 ? 0.35 : 0.18} stroke="#F59E0B" strokeWidth={step === 0 ? 2.5 : 1.5} />
          <text x="230" y="108" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="700">14 p⁺</text>
          <text x="230" y="120" textAnchor="middle" fill="#CBD5E1" fontSize="9">14 n⁰</text>
          {/* Shell 1 (2 e-) */}
          <circle cx="230" cy="110" r="42" fill="none" stroke={step === 1 ? '#38BDF8' : '#334155'} strokeWidth={step === 1 ? 2 : 1} />
          <circle cx="230" cy="68" r="4" fill="#38BDF8" />
          <circle cx="230" cy="152" r="4" fill="#38BDF8" />
          {/* Shell 2 (8 e-) */}
          <circle cx="230" cy="110" r="66" fill="none" stroke={step === 1 ? '#38BDF8' : '#334155'} strokeWidth={step === 1 ? 2 : 1} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return <circle key={deg} cx={230 + Math.cos(rad) * 66} cy={110 + Math.sin(rad) * 66} r="3.5" fill="#38BDF8" opacity="0.85" />;
          })}
          {/* Shell 3 Valence (4 e-) */}
          <circle cx="230" cy="110" r="90" fill="none" stroke={step === 2 ? '#10B981' : '#475569'} strokeWidth={step === 2 ? 2.2 : 1} strokeDasharray="5 4" />
          {[0, 90, 180, 270].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={230 + Math.cos(rad) * 90}
                cy={110 + Math.sin(rad) * 90}
                r={step === 2 ? 6.5 : 5}
                fill="#10B981"
                stroke="#0B0F17"
                strokeWidth="1.5"
              />
            );
          })}
          {/* Legend Panel */}
          <rect x="375" y="42" width="225" height="136" rx="10" fill="#0E1420" stroke="#1E293B" />
          <text x="392" y="68" fill="#FDE68A" fontSize="12" fontWeight="700">Silicon Atom (Z = 14)</text>
          <text x="392" y="92" fill={step === 0 ? '#F59E0B' : '#94A3B8'} fontSize="10">• Nucleus: +14q fixed core</text>
          <text x="392" y="114" fill={step === 1 ? '#38BDF8' : '#94A3B8'} fontSize="10">• Inner Shells: 2 + 8 bound</text>
          <text x="392" y="136" fill={step === 2 ? '#10B981' : '#94A3B8'} fontSize="10">• Outer Shell: 4 Valence e⁻</text>
          <text x="392" y="160" fill="#64748B" fontSize="9">Config: 1s² 2s² 2p⁶ 3s² 3p²</text>
        </g>
      );

    /* 03: Electrons, Holes & Charge */
    case 3:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <rect x="60" y="36" width="520" height="148" rx="10" fill="#0E1420" stroke="#1E293B" />
          {/* Lattice Si Nodes */}
          {[140, 240, 340, 440, 520].map((x) => (
            <g key={x}>
              <circle cx={x} cy="110" r="16" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
              <text x={x} y="114" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontWeight="700">Si</text>
            </g>
          ))}
          {/* Step 0: Energy breaks bond */}
          {step === 0 && (
            <g>
              <path d="M 290 48 L 290 92" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 3" className="vlsi-flow-dash" />
              <text x="300" y="64" fill="#F59E0B" fontSize="10">Heat / Photon ≥ 1.12 eV</text>
              <circle cx="290" cy="110" r="8" fill="none" stroke="#F43F5E" strokeWidth="2.5" strokeDasharray="3 2" />
              <text x="290" y="136" textAnchor="middle" fill="#FDA4AF" fontSize="9">Hole (+q)</text>
              <circle cx="322" cy="72" r="6" fill="#38BDF8" />
              <text x="336" y="76" fill="#7DD3FC" fontSize="9">Free e⁻ (−q)</text>
            </g>
          )}
          {/* Step 1: E-Field Drift */}
          {step === 1 && (
            <g>
              <text x="90" y="58" fill="#F59E0B" fontSize="10" fontWeight="700">Electric Field E →</text>
              <line x1="220" y1="54" x2="490" y2="54" stroke="#F59E0B" strokeWidth="2" strokeDasharray="6 4" className="vlsi-flow-dash" />
              <circle cx="215" cy="78" r="7" fill="#38BDF8" />
              <line x1="255" y1="78" x2="225" y2="78" stroke="#38BDF8" strokeWidth="2" />
              <text x="155" y="82" fill="#7DD3FC" fontSize="9">← e⁻ drifts Left</text>
              <circle cx="405" cy="144" r="8" fill="none" stroke="#F43F5E" strokeWidth="2.5" />
              <line x1="365" y1="144" x2="395" y2="144" stroke="#F43F5E" strokeWidth="2" />
              <text x="420" y="148" fill="#FDA4AF" fontSize="9">h⁺ drifts Right →</text>
              <text x="320" y="174" textAnchor="middle" fill="#10B981" fontSize="10" fontWeight="700">
                Both Conventional Currents Add: I_total = I_e + I_h →
              </text>
            </g>
          )}
          {/* Step 2: Recombination */}
          {step === 2 && (
            <g>
              <circle cx="340" cy="72" r="6" fill="#38BDF8" />
              <path d="M 340 80 L 340 96" stroke="#10B981" strokeWidth="2" strokeDasharray="3 2" className="vlsi-flow-dash" />
              <circle cx="340" cy="110" r="9" fill="#10B981" fillOpacity="0.25" stroke="#10B981" strokeWidth="2" />
              <text x="340" y="156" textAnchor="middle" fill="#6EE7B7" fontSize="10">
                Free e⁻ refills hole → Releases Heat / Light Photon
              </text>
            </g>
          )}
        </g>
      );

    /* 04: Energy Levels & Energy Bands */
    case 4:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <line x1="70" y1="185" x2="580" y2="185" stroke="#475569" strokeWidth="1.5" />
          <line x1="70" y1="25" x2="70" y2="185" stroke="#475569" strokeWidth="1.5" />
          <text x="54" y="34" fill="#94A3B8" fontSize="9" textAnchor="end">E</text>
          <text x="578" y="202" fill="#94A3B8" fontSize="9" textAnchor="end">Atomic Spacing (r) →</text>
          {/* Conduction Band Wedge */}
          <path
            d="M 520 75 L 350 62 L 150 38 L 150 86 L 350 86 L 520 79 Z"
            fill="#38BDF8"
            fillOpacity={step === 2 ? 0.25 : 0.14}
            stroke="#38BDF8"
            strokeWidth="1.5"
          />
          {/* Valence Band Wedge */}
          <path
            d="M 520 142 L 350 132 L 150 132 L 150 175 L 350 162 L 520 148 Z"
            fill="#F59E0B"
            fillOpacity={step === 2 ? 0.25 : 0.14}
            stroke="#F59E0B"
            strokeWidth="1.5"
          />
          {/* Step vertical marker */}
          {(() => {
            const mx = step === 0 ? 500 : step === 1 ? 350 : 195;
            return (
              <g>
                <line x1={mx} y1="30" x2={mx} y2="185" stroke="#10B981" strokeWidth="2" strokeDasharray="4 3" />
                <text x={mx} y="24" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="700">
                  {step === 0 ? 'Isolated Atoms' : step === 1 ? 'Bands Splitting' : 'Crystal Equilibrium (a₀)'}
                </text>
                {step === 2 && (
                  <g>
                    <line x1="195" y1="86" x2="195" y2="132" stroke="#F43F5E" strokeWidth="3" />
                    <text x="206" y="113" fill="#FDA4AF" fontSize="10" fontWeight="700">E_g = 1.12 eV</text>
                  </g>
                )}
              </g>
            );
          })()}
          <text x="160" y="64" fill="#7DD3FC" fontSize="10" fontWeight="700">Conduction Band (E_C)</text>
          <text x="160" y="158" fill="#FDE68A" fontSize="10" fontWeight="700">Valence Band (E_V)</text>
        </g>
      );

    /* 05: Conductors, Insulators & Semiconductors */
    case 5:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {[
            { x: 55, title: 'Conductor (Cu)', eg: 'E_g = 0 eV', cbY: 74, vbY: 102, col: '#10B981', active: step === 0 },
            { x: 250, title: 'Semiconductor (Si)', eg: 'E_g = 1.12 eV', cbY: 54, vbY: 120, col: '#F59E0B', active: step === 1 },
            { x: 445, title: 'Insulator (SiO₂)', eg: 'E_g ≈ 9.0 eV', cbY: 36, vbY: 146, col: '#F43F5E', active: step === 2 },
          ].map((m) => (
            <g key={m.title}>
              <rect
                x={m.x}
                y="24"
                width="145"
                height="172"
                rx="10"
                fill="#0E1420"
                stroke={m.active ? m.col : '#1E293B'}
                strokeWidth={m.active ? 2 : 1}
              />
              <rect x={m.x + 20} y={m.cbY} width="105" height="36" rx="4" fill="#38BDF8" fillOpacity="0.22" stroke="#38BDF8" />
              <text x={m.x + 72} y={m.cbY + 21} textAnchor="middle" fill="#BAE6FD" fontSize="9">Conduction</text>
              <rect x={m.x + 20} y={m.vbY} width="105" height="36" rx="4" fill="#F59E0B" fillOpacity="0.25" stroke="#F59E0B" />
              <text x={m.x + 72} y={m.vbY + 21} textAnchor="middle" fill="#FDE68A" fontSize="9">Valence</text>
              <text x={m.x + 72} y="182" textAnchor="middle" fill={m.active ? '#FFFFFF' : '#94A3B8'} fontSize="10" fontWeight="700">
                {m.title}
              </text>
              <text x={m.x + 72} y={m.cbY + 50} textAnchor="middle" fill={m.col} fontSize="9" fontWeight="700">
                {m.eg}
              </text>
            </g>
          ))}
        </g>
      );

    /* 06: Semiconductor Materials & Crystal Structure */
    case 6:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {/* 3D-style Tetrahedral / Crystal Lattice */}
          {step === 0 && (
            <g>
              <line x1="240" y1="110" x2="170" y2="62" stroke="#F59E0B" strokeWidth="2.5" />
              <line x1="240" y1="110" x2="310" y2="62" stroke="#F59E0B" strokeWidth="2.5" />
              <line x1="240" y1="110" x2="180" y2="164" stroke="#F59E0B" strokeWidth="2.5" />
              <line x1="240" y1="110" x2="300" y2="164" stroke="#F59E0B" strokeWidth="2.5" />
              {[
                { cx: 240, cy: 110, r: 18, c: '#F59E0B' },
                { cx: 170, cy: 62, r: 13, c: '#38BDF8' },
                { cx: 310, cy: 62, r: 13, c: '#38BDF8' },
                { cx: 180, cy: 164, r: 13, c: '#38BDF8' },
                { cx: 300, cy: 164, r: 13, c: '#38BDF8' },
              ].map((n, i) => (
                <g key={i}>
                  <circle cx={n.cx} cy={n.cy} r={n.r} fill="#0E1420" stroke={n.c} strokeWidth="2" />
                  <text x={n.cx} y={n.cy + 4} textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="700">Si</text>
                </g>
              ))}
              <text x="460" y="96" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="700">Diamond Cubic Lattice</text>
              <text x="460" y="118" textAnchor="middle" fill="#94A3B8" fontSize="10">4 Symmetric Covalent Bonds</text>
              <text x="460" y="138" textAnchor="middle" fill="#38BDF8" fontSize="10">Lattice Constant a = 0.543 nm</text>
            </g>
          )}
          {step === 1 && (
            <g>
              {/* Single Crystal vs Poly vs Amorphous */}
              {[
                { x: 60, t: 'Single Crystal', sub: 'Zero Grain Boundaries', col: '#10B981' },
                { x: 255, t: 'Polycrystalline', sub: 'Small Grain Regions', col: '#F59E0B' },
                { x: 450, t: 'Amorphous', sub: 'Random Disorder', col: '#F43F5E' },
              ].map((b, idx) => (
                <g key={b.t}>
                  <rect x={b.x} y="36" width="145" height="146" rx="10" fill="#0E1420" stroke={b.col} strokeWidth="1.5" />
                  {[0, 1, 2].map((r) =>
                    [0, 1, 2, 3].map((c) => {
                      const jitterX = idx === 0 ? 0 : idx === 1 ? (r > 1 ? 6 : -3) : ((r * 7 + c * 11) % 13) - 6;
                      const jitterY = idx === 0 ? 0 : idx === 1 ? (c > 1 ? 5 : -2) : ((r * 13 + c * 5) % 13) - 6;
                      return (
                        <circle
                          key={`${r}-${c}`}
                          cx={b.x + 28 + c * 28 + jitterX}
                          cy={66 + r * 26 + jitterY}
                          r="4.5"
                          fill={b.col}
                          opacity="0.85"
                        />
                      );
                    }),
                  )}
                  <text x={b.x + 72} y="156" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">{b.t}</text>
                  <text x={b.x + 72} y="170" textAnchor="middle" fill="#94A3B8" fontSize="8.5">{b.sub}</text>
                </g>
              ))}
            </g>
          )}
          {step === 2 && (
            <g>
              {[
                { x: 65, mat: 'Si (1.12 eV)', role: 'CMOS Logic & Memory', col: '#F59E0B' },
                { x: 255, mat: 'GaAs (1.42 eV)', role: '5G RF & Laser Diodes', col: '#38BDF8' },
                { x: 445, mat: 'GaN / SiC (>3.2 eV)', role: 'EV Power & Chargers', col: '#10B981' },
              ].map((m) => (
                <g key={m.mat}>
                  <rect x={m.x} y="54" width="145" height="112" rx="10" fill="#0E1420" stroke={m.col} strokeWidth="1.5" />
                  <text x={m.x + 72} y="96" textAnchor="middle" fill={m.col} fontSize="11" fontWeight="700">{m.mat}</text>
                  <text x={m.x + 72} y="122" textAnchor="middle" fill="#CBD5E1" fontSize="9.5">{m.role}</text>
                </g>
              ))}
            </g>
          )}
        </g>
      );

    /* 07: Intrinsic Semiconductors */
    case 7:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <rect x="80" y="34" width="480" height="46" rx="6" fill="#38BDF8" fillOpacity="0.16" stroke="#38BDF8" />
          <text x="95" y="61" fill="#BAE6FD" fontSize="10" fontWeight="700">Conduction Band (E_C)</text>
          <line x1="80" y1="110" x2="560" y2="110" stroke="#10B981" strokeWidth="1.5" strokeDasharray="5 4" />
          <text x="550" y="104" textAnchor="end" fill="#6EE7B7" fontSize="9">Mid-Gap Intrinsic Level E_i</text>
          <rect x="80" y="140" width="480" height="46" rx="6" fill="#F59E0B" fillOpacity="0.18" stroke="#F59E0B" />
          <text x="95" y="167" fill="#FDE68A" fontSize="10" fontWeight="700">Valence Band (E_V)</text>
          {/* Equal electrons & holes depending on T step */}
          {(step === 0 ? [] : step === 1 ? [240, 380] : [180, 250, 320, 390, 460]).map((x) => (
            <g key={x}>
              <circle cx={x} cy="62" r="6" fill="#38BDF8" />
              <line x1={x} y1="146" x2={x} y2="72" stroke="#10B981" strokeWidth="1.2" strokeDasharray="3 3" className="vlsi-flow-dash" />
              <circle cx={x} cy="156" r="6" fill="none" stroke="#F43F5E" strokeWidth="2" />
            </g>
          ))}
          <text x="320" y="206" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="700">
            {step === 0 ? 'T = 0 K: n = p = 0 (Perfect Insulator)' : step === 1 ? 'T = 300 K: n = p = n_i ≈ 1.5 × 10¹⁰ cm⁻³' : 'T = 450 K: Thermal Pairs Surge Exponentially!'}
          </text>
        </g>
      );

    /* 08: Extrinsic Semiconductors & Doping */
    case 8:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {/* Left: Donor N-doping */}
          <rect x="40" y="30" width="265" height="160" rx="10" fill="#0E1420" stroke={step >= 1 ? '#38BDF8' : '#334155'} strokeWidth="1.5" />
          <text x="172" y="52" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontWeight="700">Group V Donor (Phosphorus P)</text>
          <circle cx="172" cy="112" r="18" fill="#38BDF8" fillOpacity="0.25" stroke="#38BDF8" strokeWidth="2" />
          <text x="172" y="116" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">P⁺</text>
          {[
            [112, 112],
            [232, 112],
            [172, 74],
            [172, 152],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <line x1="172" y1="112" x2={cx} y2={cy} stroke="#475569" strokeWidth="1.5" />
              <circle cx={cx} cy={cy} r="10" fill="#1E293B" stroke="#64748B" />
              <text x={cx} y={cy + 3} textAnchor="middle" fill="#CBD5E1" fontSize="8">Si</text>
            </g>
          ))}
          <circle cx={step === 2 ? 258 : 206} cy={step === 2 ? 78 : 88} r="6.5" fill="#10B981" />
          <text x={step === 2 ? 266 : 216} y={step === 2 ? 81 : 91} fill="#6EE7B7" fontSize="9" fontWeight="700">Free e⁻</text>

          {/* Right: Acceptor P-doping */}
          <rect x="335" y="30" width="265" height="160" rx="10" fill="#0E1420" stroke={step >= 1 ? '#F43F5E' : '#334155'} strokeWidth="1.5" />
          <text x="467" y="52" textAnchor="middle" fill="#FDA4AF" fontSize="11" fontWeight="700">Group III Acceptor (Boron B)</text>
          <circle cx="467" cy="112" r="18" fill="#F43F5E" fillOpacity="0.25" stroke="#F43F5E" strokeWidth="2" />
          <text x="467" y="116" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">B⁻</text>
          {[
            [407, 112],
            [527, 112],
            [467, 74],
            [467, 152],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <line x1="467" y1="112" x2={cx} y2={cy} stroke="#475569" strokeWidth="1.5" />
              <circle cx={cx} cy={cy} r="10" fill="#1E293B" stroke="#64748B" />
              <text x={cx} y={cy + 3} textAnchor="middle" fill="#CBD5E1" fontSize="8">Si</text>
            </g>
          ))}
          <circle cx={step === 2 ? 550 : 500} cy={step === 2 ? 142 : 134} r="7" fill="none" stroke="#F43F5E" strokeWidth="2.5" strokeDasharray="3 2" />
          <text x={step === 2 ? 556 : 510} y={step === 2 ? 146 : 138} fill="#FDA4AF" fontSize="9" fontWeight="700">Hole h⁺</text>
        </g>
      );

    /* 09: N-Type and P-Type Semiconductors */
    case 9:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {/* N-Type Band Box */}
          <rect x="45" y="28" width="255" height="164" rx="10" fill="#0E1420" stroke={step === 0 ? '#38BDF8' : '#1E293B'} strokeWidth={step === 0 ? 2 : 1} />
          <text x="172" y="48" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontWeight="700">N-Type Silicon (n ≫ p)</text>
          <line x1="70" y1="74" x2="275" y2="74" stroke="#38BDF8" strokeWidth="2" />
          <text x="72" y="69" fill="#7DD3FC" fontSize="9">E_C</text>
          <line x1="70" y1="90" x2="275" y2="90" stroke="#10B981" strokeWidth="2" strokeDasharray="5 3" />
          <text x="275" y="86" textAnchor="end" fill="#6EE7B7" fontSize="9" fontWeight="700">E_F (near E_C)</text>
          <line x1="70" y1="158" x2="275" y2="158" stroke="#F59E0B" strokeWidth="2" />
          <text x="72" y="172" fill="#FDE68A" fontSize="9">E_V</text>
          {[100, 130, 160, 190, 220, 250].map((cx) => (
            <circle key={cx} cx={cx} cy="66" r="4.5" fill="#38BDF8" />
          ))}
          <circle cx="172" cy="166" r="4.5" fill="none" stroke="#F43F5E" strokeWidth="1.8" />

          {/* P-Type Band Box */}
          <rect x="340" y="28" width="255" height="164" rx="10" fill="#0E1420" stroke={step === 1 ? '#F43F5E' : '#1E293B'} strokeWidth={step === 1 ? 2 : 1} />
          <text x="467" y="48" textAnchor="middle" fill="#FDA4AF" fontSize="11" fontWeight="700">P-Type Silicon (p ≫ n)</text>
          <line x1="365" y1="74" x2="570" y2="74" stroke="#38BDF8" strokeWidth="2" />
          <text x="367" y="69" fill="#7DD3FC" fontSize="9">E_C</text>
          <line x1="365" y1="142" x2="570" y2="142" stroke="#10B981" strokeWidth="2" strokeDasharray="5 3" />
          <text x="570" y="137" textAnchor="end" fill="#6EE7B7" fontSize="9" fontWeight="700">E_F (near E_V)</text>
          <line x1="365" y1="158" x2="570" y2="158" stroke="#F59E0B" strokeWidth="2" />
          <text x="367" y="172" fill="#FDE68A" fontSize="9">E_V</text>
          {[395, 425, 455, 485, 515, 545].map((cx) => (
            <circle key={cx} cx={cx} cy="166" r="4.5" fill="none" stroke="#F43F5E" strokeWidth="1.8" />
          ))}
          <circle cx="467" cy="66" r="4.5" fill="#38BDF8" />
        </g>
      );

    /* 10: Carrier Concentration & Statistics */
    case 10:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {/* 3 Panels: g(E) x f(E) = n(E) */}
          <rect x="30" y="28" width="175" height="164" rx="8" fill="#0E1420" stroke={step === 0 ? '#38BDF8' : '#1E293B'} strokeWidth={step === 0 ? 2 : 1} />
          <text x="117" y="48" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontWeight="700">1. Density g(E)</text>
          <path d="M 65 92 Q 95 72 170 58" fill="none" stroke="#38BDF8" strokeWidth="2.5" />
          <path d="M 65 138 Q 95 158 170 174" fill="none" stroke="#F59E0B" strokeWidth="2.5" />
          <line x1="55" y1="92" x2="185" y2="92" stroke="#334155" strokeDasharray="3 3" />
          <line x1="55" y1="138" x2="185" y2="138" stroke="#334155" strokeDasharray="3 3" />

          <text x="218" y="114" textAnchor="middle" fill="#F59E0B" fontSize="16" fontWeight="700">×</text>

          <rect x="232" y="28" width="175" height="164" rx="8" fill="#0E1420" stroke={step === 1 ? '#10B981' : '#1E293B'} strokeWidth={step === 1 ? 2 : 1} />
          <text x="319" y="48" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="700">2. Fermi-Dirac f(E)</text>
          <path d="M 265 62 C 265 92, 319 98, 319 112 C 319 126, 375 134, 375 170" fill="none" stroke="#10B981" strokeWidth="2.5" />
          <circle cx="319" cy="112" r="4" fill="#F59E0B" />
          <text x="330" y="116" fill="#FDE68A" fontSize="9">E_F (0.5)</text>

          <text x="421" y="114" textAnchor="middle" fill="#F59E0B" fontSize="16" fontWeight="700">=</text>

          <rect x="435" y="28" width="175" height="164" rx="8" fill="#0E1420" stroke={step === 2 ? '#F59E0B' : '#1E293B'} strokeWidth={step === 2 ? 2 : 1} />
          <text x="522" y="48" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="700">3. Carriers n(E)</text>
          <path d="M 465 92 Q 550 82 465 64 Z" fill="#38BDF8" fillOpacity="0.45" stroke="#38BDF8" strokeWidth="1.5" />
          <path d="M 465 138 Q 520 148 465 166 Z" fill="#F43F5E" fillOpacity="0.35" stroke="#F43F5E" strokeWidth="1.5" />
          <text x="540" y="84" fill="#BAE6FD" fontSize="9">n (e⁻)</text>
          <text x="530" y="154" fill="#FDA4AF" fontSize="9">p (h⁺)</text>
        </g>
      );

    /* 11: Carrier Transport Mechanisms */
    case 11:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <rect x="50" y="34" width="540" height="152" rx="10" fill="#0E1420" stroke="#1E293B" />
          {step === 0 && (
            <g>
              <text x="320" y="58" textAnchor="middle" fill="#F59E0B" fontSize="11" fontWeight="700">Drift: Electric Field E Pushes Carriers (v_d = μ·E)</text>
              <line x1="120" y1="80" x2="520" y2="80" stroke="#F59E0B" strokeWidth="2" strokeDasharray="6 4" className="vlsi-flow-dash" />
              <polyline
                points="500,132 435,108 380,142 300,115 225,144 135,122"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.5"
                strokeDasharray="6 4"
                className="vlsi-flow-dash"
              />
              <circle cx="135" cy="122" r="7" fill="#38BDF8" />
              <text x="320" y="168" textAnchor="middle" fill="#94A3B8" fontSize="9.5">Scatter-and-accelerate zig-zag creates net drift velocity</text>
            </g>
          )}
          {step === 1 && (
            <g>
              <text x="320" y="58" textAnchor="middle" fill="#10B981" fontSize="11" fontWeight="700">Diffusion: Spreading from High to Low Density (dn/dx)</text>
              {[95, 112, 130, 148, 120, 102, 140, 175, 225, 290, 380, 490].map((cx, i) => (
                <circle key={i} cx={cx} cy={92 + ((i * 29) % 58)} r="5.5" fill="#38BDF8" opacity={i < 7 ? 0.95 : 0.65} />
              ))}
              <line x1="180" y1="122" x2="480" y2="122" stroke="#10B981" strokeWidth="2.5" strokeDasharray="6 4" className="vlsi-flow-dash" />
              <text x="320" y="168" textAnchor="middle" fill="#6EE7B7" fontSize="9.5">Net particle flux flows toward empty side with zero E-field</text>
            </g>
          )}
          {step === 2 && (
            <g>
              <text x="320" y="54" textAnchor="middle" fill="#F43F5E" fontSize="11" fontWeight="700">High-Field Velocity Saturation (v_sat ≈ 10⁷ cm/s)</text>
              <line x1="130" y1="162" x2="520" y2="162" stroke="#475569" strokeWidth="1.5" />
              <line x1="130" y1="74" x2="130" y2="162" stroke="#475569" strokeWidth="1.5" />
              <path d="M 130 162 Q 210 92 310 88 L 500 88" fill="none" stroke="#F59E0B" strokeWidth="3" />
              <line x1="130" y1="88" x2="500" y2="88" stroke="#F43F5E" strokeDasharray="4 3" />
              <text x="498" y="81" textAnchor="end" fill="#FDA4AF" fontSize="9">v_sat Ceiling</text>
              <text x="515" y="176" textAnchor="end" fill="#94A3B8" fontSize="9">Electric Field E →</text>
            </g>
          )}
        </g>
      );

    /* 12: PN Junction Formation */
    case 12:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <rect x="65" y="40" width="255" height="120" rx="6" fill="#F43F5E" fillOpacity="0.12" stroke="#F43F5E" />
          <rect x="320" y="40" width="255" height="120" rx="6" fill="#38BDF8" fillOpacity="0.12" stroke="#38BDF8" />
          {/* Depletion region */}
          <rect
            x={step === 0 ? 312 : 260}
            y="40"
            width={step === 0 ? 16 : 120}
            height="120"
            fill="#F59E0B"
            fillOpacity="0.18"
            stroke="#F59E0B"
            strokeDasharray="4 3"
          />
          <text x="155" y="64" textAnchor="middle" fill="#FDA4AF" fontSize="11" fontWeight="700">P-Type (h⁺)</text>
          <text x="485" y="64" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontWeight="700">N-Type (e⁻)</text>
          {step >= 1 && (
            <g>
              {[278, 302].map((x) =>
                [75, 108, 140].map((y) => (
                  <text key={`${x}-${y}`} x={x} y={y} textAnchor="middle" fill="#F43F5E" fontSize="12" fontWeight="700">⊖</text>
                )),
              )}
              {[338, 362].map((x) =>
                [75, 108, 140].map((y) => (
                  <text key={`${x}-${y}`} x={x} y={y} textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700">⊕</text>
                )),
              )}
            </g>
          )}
          {step === 2 && (
            <g>
              <line x1="365" y1="184" x2="275" y2="184" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="5 3" className="vlsi-flow-dash" />
              <text x="320" y="204" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="700">
                ← Built-In Field E_bi (V_bi ≈ 0.7 V) · Drift = Diffusion
              </text>
            </g>
          )}
        </g>
      );

    /* 13: PN Junction Under Bias */
    case 13: {
      const depWidth = step === 0 ? 150 : step === 1 ? 44 : 185;
      const depX = 320 - depWidth / 2;
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <rect x="65" y="42" width="255" height="114" rx="6" fill="#F43F5E" fillOpacity="0.1" stroke="#F43F5E" />
          <rect x="320" y="42" width="255" height="114" rx="6" fill="#38BDF8" fillOpacity="0.1" stroke="#38BDF8" />
          <rect
            x={depX}
            y="42"
            width={depWidth}
            height="114"
            fill={step === 2 ? '#F43F5E' : '#F59E0B'}
            fillOpacity="0.22"
            stroke={step === 2 ? '#F43F5E' : '#F59E0B'}
            strokeWidth="2"
          />
          <text x="320" y="103" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">
            {step === 0 ? 'WIDE BARRIER (Reverse)' : step === 1 ? 'THIN' : 'BREAKDOWN!'}
          </text>
          {step === 1 && (
            <line x1="120" y1="130" x2="520" y2="130" stroke="#10B981" strokeWidth="3" strokeDasharray="6 4" className="vlsi-flow-dash" />
          )}
          <text x="320" y="186" textAnchor="middle" fill={step === 1 ? '#6EE7B7' : step === 2 ? '#FDA4AF' : '#FDE68A'} fontSize="11" fontWeight="700">
            {step === 0
              ? 'Reverse Bias (V_D < 0): Current Blocked (Only nA Leakage)'
              : step === 1
                ? 'Forward Bias (V_D ≈ +0.7 V): Exponential Diffusion Surge!'
                : 'Reverse Breakdown (V_D ≤ −V_BR): Zener / Avalanche Conduction'}
          </text>
        </g>
      );
    }

    /* 14: Semiconductor Diodes */
    case 14:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {[
            { x: 50, name: 'Schottky / PN', detail: 'V_F: 0.3V / 0.7V', col: '#F59E0B', active: step === 0 },
            { x: 248, name: 'Zener / ESD', detail: 'Reverse Clamp', col: '#38BDF8', active: step === 1 },
            { x: 446, name: 'LED / Photodiode', detail: 'e⁻ + h⁺ ↔ Photon', col: '#10B981', active: step === 2 },
          ].map((d) => (
            <g key={d.name}>
              <rect
                x={d.x}
                y="42"
                width="148"
                height="136"
                rx="10"
                fill="#0E1420"
                stroke={d.active ? d.col : '#1E293B'}
                strokeWidth={d.active ? 2 : 1}
              />
              {/* Diode Triangle + Bar Symbol */}
              <polygon
                points={`${d.x + 52},82 ${d.x + 52},116 ${d.x + 86},99`}
                fill={d.active ? d.col : '#334155'}
                fillOpacity="0.35"
                stroke={d.col}
                strokeWidth="2"
              />
              <line x1={d.x + 88} y1="82" x2={d.x + 88} y2="116" stroke={d.col} strokeWidth="2.5" />
              <line x1={d.x + 28} y1="99" x2={d.x + 52} y2="99" stroke="#94A3B8" strokeWidth="2" />
              <line x1={d.x + 88} y1="99" x2={d.x + 120} y2="99" stroke="#94A3B8" strokeWidth="2" />
              <text x={d.x + 74} y="145" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700">{d.name}</text>
              <text x={d.x + 74} y="162" textAnchor="middle" fill={d.col} fontSize="9">{d.detail}</text>
            </g>
          ))}
        </g>
      );

    /* 15: BJT */
    case 15:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <rect x="85" y="48" width="160" height="110" rx="6" fill="#38BDF8" fillOpacity="0.18" stroke="#38BDF8" strokeWidth="1.5" />
          <rect x="245" y="48" width="46" height="110" fill="#F43F5E" fillOpacity="0.22" stroke="#F43F5E" strokeWidth="1.5" />
          <rect x="291" y="48" width="260" height="110" rx="6" fill="#38BDF8" fillOpacity="0.12" stroke="#38BDF8" strokeWidth="1.5" />
          <text x="165" y="72" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="700">N+ Emitter</text>
          <text x="268" y="72" textAnchor="middle" fill="#FDA4AF" fontSize="10" fontWeight="700">P</text>
          <text x="421" y="72" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="700">N Collector</text>
          {/* Main electron stream */}
          <line
            x1="125"
            y1="108"
            x2={step === 0 ? 255 : step === 1 ? 315 : 510}
            y2="108"
            stroke="#10B981"
            strokeWidth="4"
            strokeDasharray="7 4"
            className="vlsi-flow-dash"
          />
          {/* Small Base current */}
          <line x1="268" y1="158" x2="268" y2="195" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 3" className="vlsi-flow-dash" />
          <text x="282" y="186" fill="#FDE68A" fontSize="10">Tiny Base Control I_B (1%)</text>
          <text x="421" y="132" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="700">
            {step === 2 ? 'Amplified I_C = β · I_B (99%)' : 'Thin Base Prevents Recombination'}
          </text>
        </g>
      );

    /* 16: MOSFET Fundamentals */
    case 16:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {/* P-Body */}
          <rect x="90" y="96" width="460" height="94" rx="8" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
          <text x="320" y="176" textAnchor="middle" fill="#94A3B8" fontSize="10">P-Type Silicon Body</text>
          {/* Source & Drain */}
          <rect x="115" y="96" width="95" height="44" rx="4" fill="#38BDF8" fillOpacity="0.3" stroke="#38BDF8" strokeWidth="1.5" />
          <text x="162" y="122" textAnchor="middle" fill="#BAE6FD" fontSize="10" fontWeight="700">N+ Source</text>
          <rect x="430" y="96" width="95" height="44" rx="4" fill="#38BDF8" fillOpacity="0.3" stroke="#38BDF8" strokeWidth="1.5" />
          <text x="477" y="122" textAnchor="middle" fill="#BAE6FD" fontSize="10" fontWeight="700">N+ Drain</text>
          {/* Oxide + Gate */}
          <rect x="210" y="82" width="220" height="14" fill="#A78BFA" fillOpacity="0.4" stroke="#A78BFA" />
          <text x="320" y="92" textAnchor="middle" fill="#EDE9FE" fontSize="8">Insulating Gate Oxide</text>
          <rect x="215" y="54" width="210" height="28" rx="4" fill={step >= 1 ? '#F59E0B' : '#334155'} />
          <text x="320" y="72" textAnchor="middle" fill={step >= 1 ? '#0B0F17' : '#CBD5E1'} fontSize="10" fontWeight="700">
            Gate ({step === 0 ? 'V_GS < V_TH : OFF' : step === 1 ? 'Linear Channel' : 'Saturation Pinch-Off'})
          </text>
          {/* Inversion Channel */}
          {step === 1 && (
            <rect x="210" y="96" width="220" height="16" fill="#10B981" fillOpacity="0.6" />
          )}
          {step === 2 && (
            <polygon points="210,96 430,96 430,99 210,116" fill="#10B981" fillOpacity="0.7" />
          )}
          {step >= 1 && (
            <line x1="175" y1="104" x2="465" y2="104" stroke="#6EE7B7" strokeWidth="2.5" strokeDasharray="6 4" className="vlsi-flow-dash" />
          )}
        </g>
      );

    /* 17: CMOS & Device Scaling */
    case 17:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {[
            { x: 45, name: 'Planar MOSFET', sides: '1-Side Top Gate', node: '≥ 28 nm', col: '#94A3B8', active: step === 0 },
            { x: 245, name: '3D FinFET', sides: '3-Side Fin Wrap', node: '22 nm – 3 nm', col: '#38BDF8', active: step === 1 },
            { x: 445, name: 'GAA Nanosheet', sides: '4-Side Full Wrap', node: '3 nm – 1.4 nm', col: '#10B981', active: step === 2 },
          ].map((gItem, idx) => (
            <g key={gItem.name}>
              <rect
                x={gItem.x}
                y="28"
                width="150"
                height="164"
                rx="10"
                fill="#0E1420"
                stroke={gItem.active ? gItem.col : '#1E293B'}
                strokeWidth={gItem.active ? 2 : 1}
              />
              {/* Geometry Cross-Section */}
              {idx === 0 && (
                <g>
                  <rect x={gItem.x + 30} y="92" width="90" height="28" rx="3" fill="#38BDF8" fillOpacity="0.3" stroke="#38BDF8" />
                  <rect x={gItem.x + 42} y="74" width="66" height="14" rx="2" fill="#F59E0B" />
                </g>
              )}
              {idx === 1 && (
                <g>
                  <path d={`M ${gItem.x + 48} 120 L ${gItem.x + 48} 66 L ${gItem.x + 102} 66 L ${gItem.x + 102} 120`} fill="none" stroke="#F59E0B" strokeWidth="10" />
                  <rect x={gItem.x + 62} y="78" width="26" height="44" rx="2" fill="#38BDF8" />
                </g>
              )}
              {idx === 2 && (
                <g>
                  <rect x={gItem.x + 36} y="60" width="78" height="62" rx="6" fill="#F59E0B" fillOpacity="0.85" />
                  {[68, 86, 104].map((sy) => (
                    <rect key={sy} x={gItem.x + 48} y={sy} width="54" height="10" rx="2" fill="#38BDF8" stroke="#0B0F17" />
                  ))}
                </g>
              )}
              <text x={gItem.x + 75} y="150" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700">{gItem.name}</text>
              <text x={gItem.x + 75} y="166" textAnchor="middle" fill={gItem.col} fontSize="9">{gItem.sides}</text>
              <text x={gItem.x + 75} y="180" textAnchor="middle" fill="#64748B" fontSize="8.5">{gItem.node}</text>
            </g>
          ))}
        </g>
      );

    /* 18: Semiconductor Physics in Real VLSI Engineering */
    default:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {[
            { x: 45, title: 'PVT Corners', sub: 'SS · TT · FF Signoff', metric: 'Setup & Hold', col: '#F59E0B', active: step === 0 },
            { x: 245, title: 'Multi-V_T & DVFS', sub: 'LVT / SVT / HVT', metric: 'Speed vs Leak', col: '#38BDF8', active: step === 1 },
            { x: 445, title: 'Reliability', sub: 'BTI · EM · Latch-Up', metric: '10+ Yr Life', col: '#10B981', active: step === 2 },
          ].map((c) => (
            <g key={c.title}>
              <rect
                x={c.x}
                y="40"
                width="150"
                height="138"
                rx="10"
                fill="#0E1420"
                stroke={c.active ? c.col : '#1E293B'}
                strokeWidth={c.active ? 2 : 1}
              />
              <text x={c.x + 75} y="82" textAnchor="middle" fill={c.col} fontSize="11" fontWeight="700">{c.title}</text>
              <text x={c.x + 75} y="108" textAnchor="middle" fill="#E2E8F0" fontSize="9.5">{c.sub}</text>
              <line x1={c.x + 22} y1="126" x2={c.x + 128} y2="126" stroke="#1E293B" />
              <text x={c.x + 75} y="150" textAnchor="middle" fill="#94A3B8" fontSize="9.5">{c.metric}</text>
            </g>
          ))}
        </g>
      );
  }
};
