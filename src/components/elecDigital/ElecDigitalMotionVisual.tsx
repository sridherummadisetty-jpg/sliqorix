import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import type { ElecDigitalChapter } from '../../data/elecDigital/index.ts';

interface ElecDigitalMotionVisualProps {
  chapter: ElecDigitalChapter;
}

export const ElecDigitalMotionVisual: React.FC<ElecDigitalMotionVisualProps> = ({ chapter }) => {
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
            Step-by-Step Circuit &amp; Logic Visual · {chapter.code}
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
          aria-label={`Animated circuit diagram for ${chapter.title}: ${activeStep.title}`}
        >
          <defs>
            <pattern id={`edGrid-${chapter.code}`} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1E293B" strokeOpacity="0.35" strokeWidth="0.7" />
            </pattern>
          </defs>
          <rect width="640" height="220" fill={`url(#edGrid-${chapter.code})`} />
          <ElecDigitalScene chapterNumber={chapter.number} step={step} />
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

const ElecDigitalScene: React.FC<{ chapterNumber: number; step: number }> = ({ chapterNumber, step }) => {
  switch (chapterNumber) {
    /* 01: Electrical vs Electronic vs VLSI */
    case 1:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {[
            { x: 40, title: 'Electrical Power', sub: '120–240V AC → DC', col: '#F59E0B', active: step === 0 },
            { x: 245, title: 'Analog Sensing', sub: 'mV Signals & Filters', col: '#38BDF8', active: step === 1 },
            { x: 450, title: 'Digital & VLSI', sub: '0.8V GHz Silicon', col: '#10B981', active: step === 2 },
          ].map((b, i) => (
            <g key={b.title}>
              <rect x={b.x} y="50" width="150" height="118" rx="10" fill="#0E1420" stroke={b.active ? b.col : '#1E293B'} strokeWidth={b.active ? 2 : 1} />
              <text x={b.x + 75} y="102" textAnchor="middle" fill={b.active ? b.col : '#CBD5E1'} fontSize="11" fontWeight="700">{b.title}</text>
              <text x={b.x + 75} y="124" textAnchor="middle" fill="#94A3B8" fontSize="9.5">{b.sub}</text>
              {i < 2 && (
                <line x1={b.x + 154} y1="109" x2={b.x + 200} y2="109" stroke={step >= i + 1 ? '#F59E0B' : '#334155'} strokeWidth="2.5" strokeDasharray="6 4" className={step >= i + 1 ? 'vlsi-flow-dash' : ''} />
              )}
            </g>
          ))}
        </g>
      );

    /* 02: Basic Electrical Quantities */
    case 2:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <rect x="85" y="42" width="470" height="136" rx="12" fill="none" stroke="#475569" strokeWidth="2.5" />
          <line x1="85" y1="42" x2="555" y2="42" stroke="#F59E0B" strokeWidth="3" strokeDasharray="8 5" className="vlsi-flow-dash" />
          {/* Voltage Source Left */}
          <circle cx="85" cy="110" r="24" fill="#0E1420" stroke={step === 0 ? '#F59E0B' : '#38BDF8'} strokeWidth="2" />
          <text x="85" y="108" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="700">+ V −</text>
          <text x="85" y="122" textAnchor="middle" fill="#94A3B8" fontSize="8">Pressure</text>
          {/* Current Arrow Top */}
          <text x="320" y="32" textAnchor="middle" fill={step === 1 ? '#38BDF8' : '#CBD5E1'} fontSize="11" fontWeight="700">
            Current I = Q / t (Amperes) →
          </text>
          {/* Load Right */}
          <rect x="525" y="80" width="60" height="60" rx="8" fill="#0E1420" stroke={step === 2 ? '#10B981' : '#475569'} strokeWidth="2" />
          <text x="555" y="107" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="700">Load R</text>
          <text x="555" y="122" textAnchor="middle" fill="#94A3B8" fontSize="8.5">P = V·I</text>
          <text x="320" y="202" textAnchor="middle" fill="#94A3B8" fontSize="10">
            {step === 0 ? 'Voltage (V) = Energy per Coulomb' : step === 1 ? 'Current (A) = Coulombs per Second' : 'Power (W) = Voltage × Current (Joules/s)'}
          </text>
        </g>
      );

    /* 03: Basic Circuit Elements */
    case 3:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {[
            { x: 40, name: 'Resistor (R)', sub: 'Heat: V = I·R', col: '#F59E0B', active: step === 1 },
            { x: 190, name: 'Capacitor (C)', sub: 'E-Field: Q = C·V', col: '#38BDF8', active: step === 1 },
            { x: 340, name: 'Inductor (L)', sub: 'B-Field: V = L·dI/dt', col: '#A78BFA', active: step === 1 },
            { x: 490, name: 'Transistor', sub: 'Active Switch/Gain', col: '#10B981', active: step === 2 },
          ].map((e) => (
            <g key={e.name}>
              <rect x={e.x} y="46" width="118" height="126" rx="10" fill="#0E1420" stroke={e.active || step === 0 ? e.col : '#1E293B'} strokeWidth={e.active ? 2 : 1.2} />
              <text x={e.x + 59} y="102" textAnchor="middle" fill={e.col} fontSize="10.5" fontWeight="700">{e.name}</text>
              <text x={e.x + 59} y="126" textAnchor="middle" fill="#CBD5E1" fontSize="8.5">{e.sub}</text>
            </g>
          ))}
        </g>
      );

    /* 04: Ohm's Law & Power */
    case 4:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <line x1="90" y1="175" x2="310" y2="175" stroke="#475569" strokeWidth="1.5" />
          <line x1="90" y1="35" x2="90" y2="175" stroke="#475569" strokeWidth="1.5" />
          <line x1="90" y1="175" x2="290" y2="55" stroke="#10B981" strokeWidth="2.5" />
          <line x1="90" y1="175" x2="290" y2="122" stroke="#F59E0B" strokeWidth="2.5" />
          <text x="296" y="59" fill="#6EE7B7" fontSize="9">Low R (Steep)</text>
          <text x="296" y="126" fill="#FDE68A" fontSize="9">High R (Flat)</text>
          <text x="82" y="42" textAnchor="end" fill="#94A3B8" fontSize="9">I</text>
          <text x="308" y="192" textAnchor="end" fill="#94A3B8" fontSize="9">V →</text>
          <rect x="385" y="44" width="215" height="132" rx="10" fill="#0E1420" stroke="#F59E0B" strokeWidth="1.5" />
          <text x="492" y="76" textAnchor="middle" fill="#FDE68A" fontSize="13" fontWeight="700">V = I · R</text>
          <text x="492" y="106" textAnchor="middle" fill={step === 1 ? '#F43F5E' : '#CBD5E1'} fontSize="11">P = V·I = I²R = V²/R</text>
          <text x="492" y="138" textAnchor="middle" fill={step === 2 ? '#38BDF8' : '#94A3B8'} fontSize="9.5">
            {step === 2 ? 'Chip IR Drop: V_sag = I·R_grid' : '2× Current → 4× Heat Loss!'}
          </text>
        </g>
      );

    /* 05: Series vs Parallel */
    case 5:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {/* Series Box */}
          <rect x="40" y="34" width="265" height="152" rx="10" fill="#0E1420" stroke={step === 0 ? '#F59E0B' : '#1E293B'} strokeWidth={step === 0 ? 2 : 1} />
          <text x="172" y="56" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="700">Series (R_eq = R1 + R2)</text>
          <line x1="68" y1="108" x2="278" y2="108" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="6 4" className="vlsi-flow-dash" />
          <rect x="98" y="94" width="56" height="28" rx="4" fill="#1E293B" stroke="#F59E0B" />
          <text x="126" y="112" textAnchor="middle" fill="#FFFFFF" fontSize="10">R1</text>
          <rect x="192" y="94" width="56" height="28" rx="4" fill="#1E293B" stroke="#F59E0B" />
          <text x="220" y="112" textAnchor="middle" fill="#FFFFFF" fontSize="10">R2</text>
          <text x="172" y="158" textAnchor="middle" fill="#94A3B8" fontSize="9.5">Same Current · Divides Voltage</text>

          {/* Parallel Box */}
          <rect x="335" y="34" width="265" height="152" rx="10" fill="#0E1420" stroke={step >= 1 ? '#38BDF8' : '#1E293B'} strokeWidth={step >= 1 ? 2 : 1} />
          <text x="467" y="56" textAnchor="middle" fill="#7DD3FC" fontSize="11" fontWeight="700">Parallel (R_eq &lt; min(R1,R2))</text>
          <path d="M 365 110 L 405 110 M 405 84 L 530 84 M 405 134 L 530 134 M 405 84 L 405 134 M 530 84 L 530 134 M 530 110 L 570 110" fill="none" stroke="#38BDF8" strokeWidth="2" />
          <rect x="440" y="72" width="54" height="24" rx="4" fill="#1E293B" stroke="#38BDF8" />
          <text x="467" y="88" textAnchor="middle" fill="#FFFFFF" fontSize="10">R1</text>
          <rect x="440" y="122" width="54" height="24" rx="4" fill="#1E293B" stroke="#38BDF8" />
          <text x="467" y="138" textAnchor="middle" fill="#FFFFFF" fontSize="10">R2</text>
          <text x="467" y="166" textAnchor="middle" fill="#94A3B8" fontSize="9.5">Same Voltage · Splits Current</text>
        </g>
      );

    /* 06: Kirchhoff KCL & KVL */
    case 6:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <rect x="42" y="34" width="260" height="152" rx="10" fill="#0E1420" stroke={step === 0 ? '#10B981' : '#1E293B'} strokeWidth={step === 0 ? 2 : 1} />
          <text x="172" y="56" textAnchor="middle" fill="#6EE7B7" fontSize="11" fontWeight="700">KCL: Node Balance</text>
          <line x1="75" y1="114" x2="172" y2="114" stroke="#10B981" strokeWidth="3" strokeDasharray="6 4" className="vlsi-flow-dash" />
          <line x1="172" y1="114" x2="262" y2="80" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="5 3" className="vlsi-flow-dash" />
          <line x1="172" y1="114" x2="262" y2="148" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="5 3" className="vlsi-flow-dash" />
          <circle cx="172" cy="114" r="7" fill="#FFFFFF" />
          <text x="172" y="172" textAnchor="middle" fill="#CBD5E1" fontSize="10">I_in = I_out1 + I_out2</text>

          <rect x="338" y="34" width="260" height="152" rx="10" fill="#0E1420" stroke={step >= 1 ? '#F59E0B' : '#1E293B'} strokeWidth={step >= 1 ? 2 : 1} />
          <text x="468" y="56" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="700">KVL: Loop Balance</text>
          <rect x="392" y="76" width="152" height="72" rx="8" fill="none" stroke="#F59E0B" strokeWidth="2" strokeDasharray="7 4" className="vlsi-flow-dash" />
          <text x="468" y="116" textAnchor="middle" fill="#FFFFFF" fontSize="10.5">+V_S − V_1 − V_2 = 0</text>
          <text x="468" y="172" textAnchor="middle" fill="#CBD5E1" fontSize="10">Sum of Loop Voltages = 0 V</text>
        </g>
      );

    /* 07: RC Charging Curve */
    case 7: {
      const markerX = step === 0 ? 110 : step === 1 ? 215 : 495;
      const markerY = step === 0 ? 172 : step === 1 ? 88 : 48;
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <line x1="110" y1="172" x2="540" y2="172" stroke="#475569" strokeWidth="1.5" />
          <line x1="110" y1="36" x2="110" y2="172" stroke="#475569" strokeWidth="1.5" />
          <line x1="110" y1="48" x2="530" y2="48" stroke="#334155" strokeDasharray="4 3" />
          <text x="102" y="52" textAnchor="end" fill="#94A3B8" fontSize="9">V_DD</text>
          <path d="M 110 172 Q 160 66 280 54 T 525 48" fill="none" stroke="#38BDF8" strokeWidth="3" />
          <circle cx={markerX} cy={markerY} r="7" fill="#F59E0B" />
          <text x={markerX} y={markerY - 14} textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="700">
            {step === 0 ? 't=0 (0%)' : step === 1 ? 't=1τ (63.2%)' : 't=5τ (99.3%)'}
          </text>
          <text x="320" y="198" textAnchor="middle" fill="#6EE7B7" fontSize="10">τ = R · C · Digital 50% Delay ≈ 0.69·RC</text>
        </g>
      );
    }

    /* 08: RL Inductor & L*dI/dt */
    case 8:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <rect x="65" y="42" width="510" height="136" rx="10" fill="#0E1420" stroke="#1E293B" />
          {/* Inductor Coils */}
          <path d="M 165 110 Q 185 70 205 110 Q 225 70 245 110 Q 265 70 285 110 Q 305 70 325 110" fill="none" stroke={step === 2 ? '#F43F5E' : '#A78BFA'} strokeWidth="3" />
          <line x1="100" y1="110" x2="165" y2="110" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="6 4" className="vlsi-flow-dash" />
          <line x1="325" y1="110" x2="420" y2="110" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="6 4" className="vlsi-flow-dash" />
          <rect x="420" y="92" width="76" height="36" rx="6" fill="#1E293B" stroke="#F59E0B" />
          <text x="458" y="114" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="700">Load R</text>
          <text x="320" y="160" textAnchor="middle" fill={step === 2 ? '#FDA4AF' : '#CBD5E1'} fontSize="10.5" fontWeight="700">
            {step === 0 ? 'Turn-On: Inductor Opposes Sudden Current Jump (τ = L/R)' : step === 1 ? 'Steady DC: Zero Voltage Drop (Magnetic Energy ½LI²)' : 'Sudden Switch-Off: V = L·dI/dt Spike! (Needs Flyback / Low-L Bumps)'}
          </text>
        </g>
      );

    /* 09: AC Sinewave vs DC */
    case 9:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <line x1="60" y1="112" x2="580" y2="112" stroke="#475569" strokeWidth="1.2" />
          {/* DC Line */}
          <line x1="60" y1="68" x2="580" y2="68" stroke="#10B981" strokeWidth="2" strokeDasharray="6 4" />
          <text x="572" y="62" textAnchor="end" fill="#6EE7B7" fontSize="9.5">V_RMS = 0.707·V_peak (DC Equiv.)</text>
          {/* AC Sinewave */}
          <path
            d="M 60 112 C 100 32, 140 32, 180 112 C 220 192, 260 192, 300 112 C 340 32, 380 32, 420 112 C 460 192, 500 192, 540 112"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3"
          />
          <text x="120" y="42" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="700">+V_peak</text>
          <text x="240" y="194" textAnchor="middle" fill="#FDA4AF" fontSize="10" fontWeight="700">−V_peak</text>
          <text x="320" y="208" textAnchor="middle" fill="#CBD5E1" fontSize="9.5">
            {step === 2 ? 'High f → X_C drops (passes) · X_L rises (blocks)' : 'One Complete Period T = 1 / f'}
          </text>
        </g>
      );

    /* 10: Analog Op-Amp */
    case 10:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {/* Op-Amp Triangle */}
          <polygon points="245,56 245,164 365,110" fill="#0E1420" stroke="#38BDF8" strokeWidth="2.5" />
          <text x="262" y="92" fill="#6EE7B7" fontSize="14" fontWeight="700">+</text>
          <text x="262" y="138" fill="#FDA4AF" fontSize="14" fontWeight="700">−</text>
          {/* Input & Output Wires */}
          <line x1="115" y1="88" x2="245" y2="88" stroke="#10B981" strokeWidth="2.5" strokeDasharray="5 3" className="vlsi-flow-dash" />
          <line x1="365" y1="110" x2="520" y2="110" stroke="#F59E0B" strokeWidth="3" strokeDasharray="6 4" className="vlsi-flow-dash" />
          {/* Feedback Resistor Loop */}
          <path d="M 435 110 L 435 178 L 210 178 L 210 134 L 245 134" fill="none" stroke={step >= 1 ? '#F59E0B' : '#475569'} strokeWidth="2" />
          <rect x="295" y="166" width="60" height="22" rx="4" fill="#1E293B" stroke="#F59E0B" />
          <text x="325" y="181" textAnchor="middle" fill="#FDE68A" fontSize="9.5">R_f</text>
          <text x="110" y="78" fill="#6EE7B7" fontSize="10">Small V_in</text>
          <text x="520" y="98" textAnchor="end" fill="#FDE68A" fontSize="10" fontWeight="700">V_out = A_v · V_in</text>
        </g>
      );

    /* 11: Diode Rectifier & Filter */
    case 11:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <line x1="60" y1="155" x2="580" y2="155" stroke="#475569" strokeWidth="1.2" />
          {step === 0 && (
            <path d="M 80 155 Q 140 55 200 155 L 320 155 Q 380 55 440 155 L 550 155" fill="none" stroke="#F59E0B" strokeWidth="3" />
          )}
          {step === 1 && (
            <path d="M 80 155 Q 140 55 200 155 Q 260 55 320 155 Q 380 55 440 155 Q 500 55 560 155" fill="none" stroke="#38BDF8" strokeWidth="3" />
          )}
          {step === 2 && (
            <g>
              <path d="M 80 155 Q 140 55 200 155 Q 260 55 320 155 Q 380 55 440 155 Q 500 55 560 155" fill="none" stroke="#334155" strokeWidth="1.5" strokeDasharray="4 3" />
              <path d="M 140 76 L 240 94 L 260 76 L 360 94 L 380 76 L 480 94 L 500 76" fill="none" stroke="#10B981" strokeWidth="3" />
            </g>
          )}
          <text x="320" y="190" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="700">
            {step === 0 ? 'Half-Wave: Negative Cycles Blocked' : step === 1 ? 'Full-Wave Bridge: 2× Pulse Rate' : 'Filter Capacitor Smooths Pulses Into Low-Ripple DC'}
          </text>
        </g>
      );

    /* 12: Transistor Inverter VTC */
    case 12: {
      const pt = step === 0 ? [155, 58] : step === 1 ? [310, 112] : [465, 166];
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <line x1="115" y1="172" x2="520" y2="172" stroke="#475569" strokeWidth="1.5" />
          <line x1="115" y1="36" x2="115" y2="172" stroke="#475569" strokeWidth="1.5" />
          <path d="M 115 58 L 260 58 C 300 58, 320 166, 360 166 L 510 166" fill="none" stroke="#38BDF8" strokeWidth="3" />
          <circle cx={pt[0]} cy={pt[1]} r="8" fill="#F59E0B" />
          <text x={pt[0]} y={pt[1] - 14} textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="700">
            {step === 0 ? 'Cutoff (V_OUT = V_DD)' : step === 1 ? 'High-Gain Amplifier Zone' : 'Switch ON (V_OUT ≈ 0V)'}
          </text>
          <text x="106" y="58" textAnchor="end" fill="#94A3B8" fontSize="9">V_DD</text>
          <text x="515" y="190" textAnchor="end" fill="#94A3B8" fontSize="9">Input V_IN →</text>
        </g>
      );
    }

    /* 13: Digital Noise Margin */
    case 13:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <rect x="75" y="34" width="490" height="46" rx="6" fill="#10B981" fillOpacity="0.18" stroke="#10B981" />
          <text x="90" y="61" fill="#6EE7B7" fontSize="10.5" fontWeight="700">Valid Logic 1 Band (V_IH to V_DD)</text>
          <rect x="75" y="88" width="490" height="40" rx="6" fill="#F43F5E" fillOpacity="0.14" stroke="#F43F5E" strokeDasharray="5 3" />
          <text x="320" y="112" textAnchor="middle" fill="#FDA4AF" fontSize="10">Forbidden Uncertainty Region</text>
          <rect x="75" y="136" width="490" height="46" rx="6" fill="#38BDF8" fillOpacity="0.18" stroke="#38BDF8" />
          <text x="90" y="163" fill="#BAE6FD" fontSize="10.5" fontWeight="700">Valid Logic 0 Band (0 V to V_IL)</text>
          <circle cx={step === 0 ? 440 : step === 1 ? 470 : 515} cy={step === 0 ? 64 : step === 1 ? 58 : 44} r="7" fill="#F59E0B" />
          <text x="555" y="204" textAnchor="end" fill="#FDE68A" fontSize="9.5">
            {step === 2 ? 'CMOS Gate Restores Clean Rail-to-Rail 1.00 V!' : 'Noise stays inside Margin → Zero Bit Errors!'}
          </text>
        </g>
      );

    /* 14: Binary & Hex Grouping */
    case 14:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {['1', '0', '1', '0', '1', '1', '0', '1'].map((bit, i) => {
            const x = 68 + i * 64 + (i >= 4 ? 16 : 0);
            const isUpper = i < 4;
            return (
              <g key={i}>
                <rect x={x} y="60" width="52" height="58" rx="8" fill={bit === '1' ? '#F59E0B' : '#0E1420'} fillOpacity={bit === '1' ? 0.22 : 1} stroke={isUpper ? '#38BDF8' : '#10B981'} strokeWidth="1.8" />
                <text x={x + 26} y="96" textAnchor="middle" fill={bit === '1' ? '#FDE68A' : '#64748B'} fontSize="18" fontWeight="700">{bit}</text>
                <text x={x + 26} y="48" textAnchor="middle" fill="#94A3B8" fontSize="9">2^{7 - i}</text>
              </g>
            );
          })}
          <rect x="68" y="136" width="244" height="36" rx="6" fill="#38BDF8" fillOpacity="0.15" stroke="#38BDF8" />
          <text x="190" y="159" textAnchor="middle" fill="#BAE6FD" fontSize="11" fontWeight="700">Upper Nibble = 0xA (10)</text>
          <rect x="340" y="136" width="244" height="36" rx="6" fill="#10B981" fillOpacity="0.15" stroke="#10B981" />
          <text x="462" y="159" textAnchor="middle" fill="#6EE7B7" fontSize="11" fontWeight="700">Lower Nibble = 0xD (13)</text>
          <text x="320" y="198" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="700">
            8&apos;b1010_1101 = 0xAD = 173 Unsigned (−83 Signed 2&apos;s Comp)
          </text>
        </g>
      );

    /* 15: Boolean Logic & De Morgan */
    case 15:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <rect x="70" y="48" width="215" height="122" rx="10" fill="#0E1420" stroke={step === 0 ? '#F59E0B' : '#334155'} strokeWidth="1.8" />
          <text x="177" y="96" textAnchor="middle" fill="#FDE68A" fontSize="14" fontWeight="700">~(A · B)</text>
          <text x="177" y="122" textAnchor="middle" fill="#94A3B8" fontSize="10">2-Input CMOS NAND</text>
          <text x="177" y="144" textAnchor="middle" fill="#6EE7B7" fontSize="9.5">Only 4 Transistors!</text>

          <text x="320" y="114" textAnchor="middle" fill="#38BDF8" fontSize="20" fontWeight="700">≡</text>

          <rect x="355" y="48" width="215" height="122" rx="10" fill="#0E1420" stroke={step >= 1 ? '#38BDF8' : '#334155'} strokeWidth="1.8" />
          <text x="462" y="96" textAnchor="middle" fill="#7DD3FC" fontSize="14" fontWeight="700">(~A) + (~B)</text>
          <text x="462" y="122" textAnchor="middle" fill="#94A3B8" fontSize="10">De Morgan Equivalent</text>
          <text x="462" y="144" textAnchor="middle" fill="#FDE68A" fontSize="9.5">Universal Gate Basis</text>
        </g>
      );

    /* 16: Combinational MUX & Adder */
    case 16:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {/* Multiplexer Trapezoid */}
          <polygon points="210,42 365,68 365,152 210,178" fill="#0E1420" stroke="#F59E0B" strokeWidth="2" />
          <text x="285" y="114" textAnchor="middle" fill="#FDE68A" fontSize="13" fontWeight="700">4:1 MUX</text>
          {[68, 96, 124, 152].map((y, idx) => (
            <g key={y}>
              <line x1="115" y1={y} x2="210" y2={y} stroke={step === idx ? '#10B981' : '#475569'} strokeWidth={step === idx ? 3 : 1.5} strokeDasharray={step === idx ? '5 3' : undefined} className={step === idx ? 'vlsi-flow-dash' : ''} />
              <text x="104" y={y + 4} textAnchor="end" fill={step === idx ? '#6EE7B7' : '#94A3B8'} fontSize="10">D{idx}</text>
            </g>
          ))}
          <line x1="365" y1="110" x2="525" y2="110" stroke="#10B981" strokeWidth="3" strokeDasharray="6 4" className="vlsi-flow-dash" />
          <text x="532" y="114" fill="#6EE7B7" fontSize="11" fontWeight="700">Y = D{step}</text>
          <line x1="285" y1="166" x2="285" y2="202" stroke="#38BDF8" strokeWidth="2" />
          <text x="296" y="198" fill="#7DD3FC" fontSize="10">Select = 0{step}</text>
        </g>
      );

    /* 17: Edge-Triggered D Flip-Flop */
    case 17:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          <rect x="235" y="42" width="170" height="132" rx="10" fill="#0E1420" stroke={step === 1 ? '#F59E0B' : '#38BDF8'} strokeWidth="2.2" />
          <text x="320" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700">D Flip-Flop</text>
          <text x="320" y="118" textAnchor="middle" fill="#94A3B8" fontSize="10">Edge-Triggered</text>
          {/* Clock Triangle */}
          <polygon points="235,134 256,146 235,158" fill="none" stroke="#F59E0B" strokeWidth="2" />
          <line x1="110" y1="76" x2="235" y2="76" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="6 4" className="vlsi-flow-dash" />
          <text x="100" y="80" textAnchor="end" fill="#7DD3FC" fontSize="11" fontWeight="700">D</text>
          <line x1="110" y1="146" x2="235" y2="146" stroke="#F59E0B" strokeWidth="2.5" />
          <text x="100" y="150" textAnchor="end" fill="#FDE68A" fontSize="11" fontWeight="700">CLK ↑</text>
          <line x1="405" y1="76" x2="535" y2="76" stroke="#10B981" strokeWidth="3" strokeDasharray={step >= 1 ? '6 4' : undefined} className={step >= 1 ? 'vlsi-flow-dash' : ''} />
          <text x="545" y="80" fill="#6EE7B7" fontSize="11" fontWeight="700">Q</text>
          <text x="320" y="200" textAnchor="middle" fill="#FDE68A" fontSize="10">
            {step === 0 ? 'Between edges: Q ignores changes on D' : step === 1 ? 'Rising CLK ↑ captures D → Q!' : 'Multi-bit DFFs build Registers & Counters'}
          </text>
        </g>
      );

    /* 18: Setup & Hold Timing Window */
    case 18:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {/* Clock Waveform */}
          <text x="45" y="66" fill="#FDE68A" fontSize="10" fontWeight="700">CLK</text>
          <polyline points="85,78 290,78 290,42 465,42 465,78 585,78" fill="none" stroke="#F59E0B" strokeWidth="2.5" />
          <line x1="290" y1="32" x2="290" y2="188" stroke="#F59E0B" strokeDasharray="4 3" />
          {/* Setup & Hold Keep-Out Zone */}
          <rect x="235" y="102" width="55" height="62" fill="#38BDF8" fillOpacity="0.22" stroke="#38BDF8" />
          <text x="262" y="136" textAnchor="middle" fill="#BAE6FD" fontSize="9.5" fontWeight="700">t_setup</text>
          <rect x="290" y="102" width="48" height="62" fill="#F43F5E" fillOpacity="0.22" stroke="#F43F5E" />
          <text x="314" y="136" textAnchor="middle" fill="#FDA4AF" fontSize="9.5" fontWeight="700">t_hold</text>
          {/* Data Stable Bus */}
          <text x="45" y="136" fill="#6EE7B7" fontSize="10" fontWeight="700">DATA</text>
          <polyline points="85,114 200,114 218,152 385,152 405,114 585,114" fill="none" stroke="#10B981" strokeWidth="2.5" />
          <text x="320" y="202" textAnchor="middle" fill="#E2E8F0" fontSize="10">
            Data must stay quiet across both t_setup (before ↑) and t_hold (after ↑)
          </text>
        </g>
      );

    /* 19: Finite State Machine Bubbles */
    case 19:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {[
            { x: 140, label: 'IDLE', active: step === 0 },
            { x: 320, label: 'ACTIVE', active: step === 1 },
            { x: 500, label: 'DONE', active: step === 2 },
          ].map((st, idx) => (
            <g key={st.label}>
              <circle cx={st.x} cy="108" r="42" fill={st.active ? '#F59E0B' : '#0E1420'} fillOpacity={st.active ? 0.22 : 1} stroke={st.active ? '#F59E0B' : '#38BDF8'} strokeWidth={st.active ? 2.8 : 1.5} />
              <text x={st.x} y="112" textAnchor="middle" fill={st.active ? '#FDE68A' : '#CBD5E1'} fontSize="11" fontWeight="700">{st.label}</text>
              {idx < 2 && (
                <line x1={st.x + 46} y1="108" x2={st.x + 134} y2="108" stroke="#10B981" strokeWidth="2.5" strokeDasharray="6 4" className="vlsi-flow-dash" />
              )}
            </g>
          ))}
          <path d="M 500 152 Q 320 202 140 152" fill="none" stroke="#64748B" strokeWidth="1.8" strokeDasharray="5 3" />
          <text x="320" y="196" textAnchor="middle" fill="#94A3B8" fontSize="9.5">Next-State Logic advances cleanly on every Rising Clock Edge ↑</text>
        </g>
      );

    /* 20: Digital Systems to VLSI SoC */
    default:
      return (
        <g fontFamily="IBM Plex Mono, monospace">
          {[
            { x: 36, t: 'Circuits', s: 'R, C, V_DD', col: '#F59E0B', active: step === 0 },
            { x: 186, t: 'Gates & DFF', s: 'NAND, MUX, FF', col: '#38BDF8', active: step === 1 },
            { x: 336, t: 'RTL & FSM', s: 'ALU + Control', col: '#A78BFA', active: step === 1 },
            { x: 486, t: 'VLSI SoC', s: 'CPU·NPU·SRAM', col: '#10B981', active: step === 2 },
          ].map((box, i) => (
            <g key={box.t}>
              <rect x={box.x} y="54" width="118" height="112" rx="10" fill="#0E1420" stroke={box.active ? box.col : '#1E293B'} strokeWidth={box.active ? 2 : 1} />
              <text x={box.x + 59} y="102" textAnchor="middle" fill={box.col} fontSize="11" fontWeight="700">{box.t}</text>
              <text x={box.x + 59} y="124" textAnchor="middle" fill="#CBD5E1" fontSize="9">{box.s}</text>
              {i < 3 && (
                <line x1={box.x + 120} y1="110" x2={box.x + 148} y2="110" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 3" className="vlsi-flow-dash" />
              )}
            </g>
          ))}
        </g>
      );
  }
};
