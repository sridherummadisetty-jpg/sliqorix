import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import type { IntroAnimationKind, IntroAnimationStep } from '../../data/introVlsi/curriculumIndex.ts';

interface IntroVlsiAnimationsProps {
  kind: IntroAnimationKind;
  title: string;
  steps: IntroAnimationStep[];
}

export const IntroVlsiAnimations: React.FC<IntroVlsiAnimationsProps> = ({
  kind,
  title,
  steps,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [tick, setTick] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setPlaying(false);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    setStepIdx(0);
    setTick(0);
  }, [kind, title]);

  // Smooth animation clock (12 fps lightweight phase tick) + step auto-advance
  useEffect(() => {
    if (!playing || reducedMotion) return;
    const frameId = window.setInterval(() => {
      setTick((t) => (t + 1) % 360);
    }, 85);
    const stepTimer = window.setInterval(() => {
      setStepIdx((s) => (s + 1) % steps.length);
    }, 3400);
    return () => {
      window.clearInterval(frameId);
      window.clearInterval(stepTimer);
    };
  }, [playing, reducedMotion, steps.length]);

  const currentStep = steps[stepIdx] ?? steps[0];
  const phase = (tick % 60) / 60; // 0..1 repeating cycle

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
            Animated Visual Demonstration
          </span>
          <h2 className="text-base font-bold text-white">{title}</h2>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/50 hover:text-white"
          >
            {playing ? <Pause className="h-3.5 w-3.5 text-amber-400" /> : <Play className="h-3.5 w-3.5 text-amber-400" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx((s) => (s + 1) % steps.length);
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span>Step</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setStepIdx(0);
              setTick(0);
            }}
            aria-label="Reset animation"
            className="inline-flex cursor-pointer items-center rounded-lg border border-slate-700 bg-[#0B0F17] p-1.5 text-slate-400 transition-colors hover:border-slate-500 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Animated SVG Canvas */}
      <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-[#070B12] p-3">
        <AnimatedScene kind={kind} stepIdx={stepIdx} phase={phase} tick={tick} />
      </div>

      {/* Step Selector Bar */}
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {steps.map((st, idx) => {
          const active = idx === stepIdx;
          return (
            <button
              key={st.title}
              type="button"
              onClick={() => {
                setStepIdx(idx);
                setPlaying(false);
              }}
              className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                active
                  ? 'border-amber-500/60 bg-amber-500/10'
                  : 'border-slate-800 bg-[#0B0F17] hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                <span className={active ? 'font-bold text-amber-400' : 'text-slate-500'}>
                  STEP 0{idx + 1}
                </span>
                {active && <span className="text-amber-300">Active</span>}
              </div>
              <div className="mt-0.5 text-xs font-semibold text-white">{st.title}</div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{st.caption}</p>
            </button>
          );
        })}
      </div>

      <p className="sr-only">{currentStep?.caption}</p>
    </section>
  );
};

/* ============================================================================
 * DEDICATED ANIMATED SVG SCENES
 * ========================================================================== */
const AnimatedScene: React.FC<{
  kind: IntroAnimationKind;
  stepIdx: number;
  phase: number;
  tick: number;
}> = ({ kind, stepIdx, phase, tick }) => {
  /* 1. ELECTRONICS CLOSED CIRCUIT & VOLTAGE/CURRENT/POWER */
  if (kind === 'electronics-flow' || kind === 'voltage-current-power') {
    const switchClosed = stepIdx >= 1;
    const electrons = [0, 0.16, 0.33, 0.5, 0.66, 0.83];
    const pointOnLoop = (u: number) => {
      const p = (u + (switchClosed ? phase : 0)) % 1;
      if (p < 0.28) return { x: 140 + (p / 0.28) * 540, y: 55 };
      if (p < 0.5) return { x: 680, y: 55 + ((p - 0.28) / 0.22) * 140 };
      if (p < 0.78) return { x: 680 - ((p - 0.5) / 0.28) * 540, y: 195 };
      return { x: 140, y: 195 - ((p - 0.78) / 0.22) * 140 };
    };

    return (
      <svg viewBox="0 0 820 250" className="h-auto w-full" role="img" aria-label="Animated electronic circuit">
        {/* Wire Loop */}
        <rect x="140" y="55" width="540" height="140" rx="14" fill="none" stroke="#334155" strokeWidth="4" />
        {switchClosed && (
          <rect x="140" y="55" width="540" height="140" rx="14" fill="none" stroke="#F59E0B" strokeOpacity="0.4" strokeWidth="6" />
        )}

        {/* Battery Source (Left) */}
        <rect x="96" y="88" width="88" height="74" rx="10" fill="#0E1420" stroke="#38BDF8" strokeWidth="2" />
        <text x="140" y="118" textAnchor="middle" fill="#38BDF8" fontSize="13" fontWeight="700" fontFamily="monospace">
          5.0 V DC
        </text>
        <text x="140" y="138" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
          Voltage Push
        </text>

        {/* Switch (Top Center) */}
        <rect x="330" y="34" width="140" height="42" rx="8" fill="#0E1420" stroke={switchClosed ? '#10B981' : '#F43F5E'} strokeWidth="2" />
        <line
          x1="362"
          y1="55"
          x2={switchClosed ? '438' : '426'}
          y2={switchClosed ? '55' : '38'}
          stroke={switchClosed ? '#10B981' : '#F43F5E'}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <text x="400" y="92" textAnchor="middle" fill={switchClosed ? '#34D399' : '#FB7185'} fontSize="11" fontWeight="700" fontFamily="monospace">
          {switchClosed ? 'SWITCH CLOSED — CURRENT FLOWING' : 'SWITCH OPEN — 0 mA'}
        </text>

        {/* LED / Load (Right) */}
        <circle
          cx="680"
          cy="125"
          r={switchClosed ? 36 : 26}
          fill={switchClosed ? '#F59E0B' : '#1E293B'}
          fillOpacity={switchClosed ? 0.22 + 0.08 * Math.sin(tick * 0.3) : 0.4}
        />
        <circle cx="680" cy="125" r="22" fill="#0E1420" stroke={switchClosed ? '#FBBF24' : '#475569'} strokeWidth="2.5" />
        <text x="680" y="129" textAnchor="middle" fill={switchClosed ? '#FDE68A' : '#64748B'} fontSize="12" fontWeight="700" fontFamily="monospace">
          LED
        </text>
        <text x="680" y="170" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
          {switchClosed ? 'P = V × I Active' : 'Idle (0 mW)'}
        </text>

        {/* Resistor (Bottom) */}
        <rect x="355" y="179" width="110" height="32" rx="6" fill="#0E1420" stroke="#A78BFA" strokeWidth="2" />
        <text x="410" y="199" textAnchor="middle" fill="#C4B5FD" fontSize="11" fontWeight="700" fontFamily="monospace">
          R = 250 Ω
        </text>

        {/* Moving Electron Dots */}
        {electrons.map((offset, idx) => {
          const pt = pointOnLoop(offset);
          return (
            <circle
              key={idx}
              cx={pt.x}
              cy={pt.y}
              r="5.5"
              fill={switchClosed ? '#FBBF24' : '#475569'}
            />
          );
        })}
      </svg>
    );
  }

  /* 2. ELECTRONIC COMPONENTS BEHAVIOR */
  if (kind === 'components-behavior') {
    const pulseX = 45 + phase * 170;
    const capCharge = Math.abs(Math.sin(phase * Math.PI));
    return (
      <svg viewBox="0 0 820 240" className="h-auto w-full" role="img" aria-label="Animated electronic components">
        {/* Card 1: Resistor */}
        <rect x="20" y="24" width="245" height="192" rx="12" fill="#0E1420" stroke={stepIdx === 0 ? '#F59E0B' : '#1E293B'} strokeWidth="2" />
        <text x="40" y="52" fill="#FBBF24" fontSize="13" fontWeight="700" fontFamily="monospace">RESISTOR (R)</text>
        <path d="M45 120 L95 120 L108 98 L124 142 L140 98 L156 142 L172 98 L184 120 L235 120" fill="none" stroke="#94A3B8" strokeWidth="3" />
        <circle cx={pulseX} cy="120" r="6" fill="#FBBF24" />
        <text x="40" y="176" fill="#CBD5E1" fontSize="11">Limits current flow smoothly</text>
        <text x="40" y="195" fill="#64748B" fontSize="10" fontFamily="monospace">V = I × R · Protects LEDs</text>

        {/* Card 2: Capacitor */}
        <rect x="288" y="24" width="245" height="192" rx="12" fill="#0E1420" stroke={stepIdx === 1 ? '#38BDF8' : '#1E293B'} strokeWidth="2" />
        <text x="308" y="52" fill="#38BDF8" fontSize="13" fontWeight="700" fontFamily="monospace">CAPACITOR (C)</text>
        <line x1="315" y1="120" x2="395" y2="120" stroke="#94A3B8" strokeWidth="3" />
        <line x1="395" y1="88" x2="395" y2="152" stroke="#38BDF8" strokeWidth="4" />
        <line x1="425" y1="88" x2="425" y2="152" stroke="#38BDF8" strokeWidth="4" />
        <line x1="425" y1="120" x2="505" y2="120" stroke="#94A3B8" strokeWidth="3" />
        <rect x="400" y={148 - capCharge * 54} width="20" height={capCharge * 54} fill="#38BDF8" fillOpacity="0.45" rx="3" />
        <text x="308" y="176" fill="#CBD5E1" fontSize="11">Stores electric charge</text>
        <text x="308" y="195" fill="#64748B" fontSize="10" fontFamily="monospace">Charge: {Math.round(capCharge * 100)}% · Decoupling</text>

        {/* Card 3: Diode / Transistor */}
        <rect x="556" y="24" width="245" height="192" rx="12" fill="#0E1420" stroke={stepIdx === 2 ? '#10B981' : '#1E293B'} strokeWidth="2" />
        <text x="576" y="52" fill="#34D399" fontSize="13" fontWeight="700" fontFamily="monospace">DIODE &amp; SWITCH</text>
        <line x1="582" y1="120" x2="650" y2="120" stroke="#94A3B8" strokeWidth="3" />
        <polygon points="650,96 650,144 696,120" fill="#10B981" fillOpacity="0.25" stroke="#34D399" strokeWidth="2.5" />
        <line x1="698" y1="96" x2="698" y2="144" stroke="#34D399" strokeWidth="3.5" />
        <line x1="698" y1="120" x2="770" y2="120" stroke="#94A3B8" strokeWidth="3" />
        <circle cx={582 + phase * 188} cy="120" r="6" fill="#34D399" />
        <text x="576" y="176" fill="#CBD5E1" fontSize="11">One-way valve / Active switch</text>
        <text x="576" y="195" fill="#64748B" fontSize="10" fontFamily="monospace">Forward ON · Reverse BLOCK</text>
      </svg>
    );
  }

  /* 3. SEMICONDUCTOR CRYSTAL LATTICE & DOPING */
  if (kind === 'semiconductor-lattice') {
    const mode = stepIdx === 0 ? 'PURE' : stepIdx === 1 ? 'N-TYPE' : 'P-TYPE';
    const carrierX = 160 + ((phase * 500) % 500);
    const carrierY = 125 + Math.sin(phase * Math.PI * 4) * 35;

    return (
      <svg viewBox="0 0 820 245" className="h-auto w-full" role="img" aria-label="Animated silicon semiconductor crystal">
        {/* Lattice Grid */}
        {[0, 1, 2, 3, 4].map((col) =>
          [0, 1, 2].map((row) => {
            const cx = 150 + col * 130;
            const cy = 58 + row * 68;
            const isCenterDopant = col === 2 && row === 1 && mode !== 'PURE';
            return (
              <g key={`${col}-${row}`}>
                {col < 4 && <line x1={cx + 18} y1={cy} x2={cx + 112} y2={cy} stroke="#1E293B" strokeWidth="2.5" />}
                {row < 2 && <line x1={cx} y1={cy + 18} x2={cx} y2={cy + 50} stroke="#1E293B" strokeWidth="2.5" />}
                <circle
                  cx={cx}
                  cy={cy}
                  r="19"
                  fill={isCenterDopant ? (mode === 'N-TYPE' ? '#0EA5E9' : '#EC4899') : '#0E1420'}
                  fillOpacity={isCenterDopant ? 0.28 : 1}
                  stroke={isCenterDopant ? (mode === 'N-TYPE' ? '#38BDF8' : '#F472B6') : '#475569'}
                  strokeWidth="2"
                />
                <text x={cx} y={cy + 4} textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="700" fontFamily="monospace">
                  {isCenterDopant ? (mode === 'N-TYPE' ? 'P+' : 'B-') : 'Si'}
                </text>
              </g>
            );
          })
        )}

        {/* Free Mobile Carrier */}
        {mode !== 'PURE' && (
          <g>
            <circle
              cx={carrierX}
              cy={carrierY}
              r="11"
              fill={mode === 'N-TYPE' ? '#38BDF8' : 'none'}
              stroke={mode === 'N-TYPE' ? '#BAE6FD' : '#F472B6'}
              strokeWidth="2.5"
              strokeDasharray={mode === 'P-TYPE' ? '3 2' : undefined}
            />
            <text
              x={carrierX}
              y={carrierY + 4}
              textAnchor="middle"
              fill={mode === 'N-TYPE' ? '#082F49' : '#F9A8D4'}
              fontSize="11"
              fontWeight="800"
              fontFamily="monospace"
            >
              {mode === 'N-TYPE' ? 'e-' : 'h+'}
            </text>
          </g>
        )}

        <text x="410" y="232" textAnchor="middle" fill="#CBD5E1" fontSize="12" fontFamily="monospace">
          {mode === 'PURE'
            ? 'INTRINSIC SILICON: Tight 4-electron covalent bonds (Low conductivity)'
            : mode === 'N-TYPE'
              ? 'N-TYPE (PHOSPHORUS DOPED): Extra free electron (e-) glides across silicon!'
              : 'P-TYPE (BORON DOPED): Mobile positive vacancy (h+ hole) carries current!'}
        </text>
      </svg>
    );
  }

  /* 4. MOSFET TRANSISTOR CHANNEL SWITCHING */
  if (kind === 'transistor-channel') {
    const channelOpen = stepIdx >= 1;
    const strongOn = stepIdx === 2;
    return (
      <svg viewBox="0 0 820 250" className="h-auto w-full" role="img" aria-label="Animated MOSFET transistor cross section">
        {/* P-Substrate Body */}
        <rect x="110" y="110" width="600" height="110" rx="10" fill="#131B2E" stroke="#334155" strokeWidth="2" />
        <text x="410" y="205" textAnchor="middle" fill="#64748B" fontSize="12" fontFamily="monospace">
          P-TYPE SILICON SUBSTRATE
        </text>

        {/* N+ Source & Drain Wells */}
        <rect x="145" y="110" width="130" height="58" rx="6" fill="#0369A1" fillOpacity="0.35" stroke="#38BDF8" strokeWidth="2" />
        <text x="210" y="144" textAnchor="middle" fill="#BAE6FD" fontSize="13" fontWeight="700" fontFamily="monospace">
          N+ SOURCE
        </text>

        <rect x="545" y="110" width="130" height="58" rx="6" fill="#0369A1" fillOpacity="0.35" stroke="#38BDF8" strokeWidth="2" />
        <text x="610" y="144" textAnchor="middle" fill="#BAE6FD" fontSize="13" fontWeight="700" fontFamily="monospace">
          N+ DRAIN
        </text>

        {/* Thin Gate Oxide */}
        <rect x="275" y="96" width="270" height="14" fill="#A78BFA" fillOpacity="0.35" stroke="#C4B5FD" strokeWidth="1.2" />
        <text x="410" y="107" textAnchor="middle" fill="#DDD6FE" fontSize="9" fontFamily="monospace">
          INSULATING GATE OXIDE (1–2 nm)
        </text>

        {/* Metal Gate Electrode */}
        <rect
          x="295"
          y="46"
          width="230"
          height="50"
          rx="8"
          fill={channelOpen ? '#F59E0B' : '#1E293B'}
          fillOpacity={channelOpen ? 0.25 : 0.9}
          stroke={channelOpen ? '#FBBF24' : '#64748B'}
          strokeWidth="2.5"
        />
        <text x="410" y="76" textAnchor="middle" fill={channelOpen ? '#FDE68A' : '#94A3B8'} fontSize="13" fontWeight="700" fontFamily="monospace">
          GATE: {stepIdx === 0 ? '0.0 V (OFF)' : stepIdx === 1 ? '0.5 V (FORMING)' : '0.8 V (ON!)'}
        </text>

        {/* Conducting Inversion Channel */}
        {channelOpen && (
          <rect
            x="275"
            y="112"
            width="270"
            height={strongOn ? 24 : 12}
            rx="4"
            fill="#10B981"
            fillOpacity={strongOn ? 0.55 : 0.3}
          />
        )}

        {/* Flowing Electrons in Channel */}
        {channelOpen &&
          [0, 0.2, 0.4, 0.6, 0.8].map((o, idx) => (
            <circle
              key={idx}
              cx={245 + ((phase + o) % 1) * 330}
              cy="124"
              r="5"
              fill="#6EE7B7"
            />
          ))}
      </svg>
    );
  }

  /* 5. TRANSISTORS TO CMOS LOGIC GATES */
  if (kind === 'transistors-to-gates') {
    const inputHigh = stepIdx === 1 || (stepIdx === 2 && phase > 0.5);
    const outHigh = !inputHigh;
    return (
      <svg viewBox="0 0 820 250" className="h-auto w-full" role="img" aria-label="Animated CMOS logic gate">
        {/* VDD Rail */}
        <line x1="250" y1="30" x2="570" y2="30" stroke="#F59E0B" strokeWidth="3" />
        <text x="410" y="22" textAnchor="middle" fill="#FBBF24" fontSize="12" fontWeight="700" fontFamily="monospace">
          VDD (LOGIC 1)
        </text>

        {/* GND Rail */}
        <line x1="250" y1="222" x2="570" y2="222" stroke="#64748B" strokeWidth="3" />
        <text x="410" y="240" textAnchor="middle" fill="#94A3B8" fontSize="12" fontWeight="700" fontFamily="monospace">
          GND (LOGIC 0)
        </text>

        {/* Vertical Conduction Path */}
        <line x1="410" y1="30" x2="410" y2="126" stroke={outHigh ? '#10B981' : '#334155'} strokeWidth={outHigh ? 4.5 : 2.5} />
        <line x1="410" y1="126" x2="410" y2="222" stroke={!outHigh ? '#38BDF8' : '#334155'} strokeWidth={!outHigh ? 4.5 : 2.5} />

        {/* PMOS Block */}
        <rect x="342" y="52" width="136" height="44" rx="8" fill="#0E1420" stroke={outHigh ? '#10B981' : '#475569'} strokeWidth="2" />
        <text x="410" y="78" textAnchor="middle" fill={outHigh ? '#6EE7B7' : '#64748B'} fontSize="12" fontWeight="700" fontFamily="monospace">
          PMOS: {outHigh ? 'ON' : 'OFF'}
        </text>

        {/* NMOS Block */}
        <rect x="342" y="156" width="136" height="44" rx="8" fill="#0E1420" stroke={!outHigh ? '#38BDF8' : '#475569'} strokeWidth="2" />
        <text x="410" y="182" textAnchor="middle" fill={!outHigh ? '#7DD3FC' : '#64748B'} fontSize="12" fontWeight="700" fontFamily="monospace">
          NMOS: {!outHigh ? 'ON' : 'OFF'}
        </text>

        {/* Input Box (Left) */}
        <line x1="220" y1="126" x2="342" y2="74" stroke="#A78BFA" strokeWidth="2" />
        <line x1="220" y1="126" x2="342" y2="178" stroke="#A78BFA" strokeWidth="2" />
        <rect x="90" y="98" width="130" height="56" rx="10" fill="#0E1420" stroke="#A78BFA" strokeWidth="2" />
        <text x="155" y="122" textAnchor="middle" fill="#C4B5FD" fontSize="11" fontFamily="monospace">INPUT A</text>
        <text x="155" y="142" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="800" fontFamily="monospace">
          {inputHigh ? '1 (HIGH)' : '0 (LOW)'}
        </text>

        {/* Output Box (Right) */}
        <line x1="410" y1="126" x2="600" y2="126" stroke={outHigh ? '#10B981' : '#38BDF8'} strokeWidth="3.5" />
        <rect x="600" y="98" width="140" height="56" rx="10" fill="#0E1420" stroke={outHigh ? '#10B981' : '#38BDF8'} strokeWidth="2.5" />
        <text x="670" y="122" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="monospace">OUTPUT Y = !A</text>
        <text x="670" y="142" textAnchor="middle" fill={outHigh ? '#6EE7B7' : '#7DD3FC'} fontSize="15" fontWeight="800" fontFamily="monospace">
          {outHigh ? '1 (VDD)' : '0 (GND)'}
        </text>

        {/* Moving Charge Dot */}
        <circle
          cx="410"
          cy={outHigh ? 30 + phase * 96 : 126 + phase * 96}
          r="5.5"
          fill={outHigh ? '#34D399' : '#38BDF8'}
        />
      </svg>
    );
  }

  /* 6. ANALOG VS DIGITAL WAVE SAMPLING ANIMATION */
  if (kind === 'analog-digital-wave') {
    const pts: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const x = 40 + i * 5.2;
      const y = 125 - Math.sin((i / 140) * Math.PI * 4 + phase * Math.PI * 2) * 65;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }

    const samples = Array.from({ length: 15 }, (_, k) => {
      const x = 40 + k * 52;
      const raw = Math.sin((k / 14) * Math.PI * 4 + phase * Math.PI * 2);
      const q = Math.round((raw + 1) * 3.5); // 0..7 (3-bit)
      const qy = 190 - (q / 7) * 130;
      return { x, qy, bits: q.toString(2).padStart(3, '0') };
    });

    const stepPath = samples
      .map((s, i) => {
        if (i === 0) return `M ${s.x} ${s.qy}`;
        return `L ${s.x} ${samples[i - 1].qy} L ${s.x} ${s.qy}`;
      })
      .join(' ');

    return (
      <svg viewBox="0 0 820 250" className="h-auto w-full" role="img" aria-label="Animated analog versus digital signal conversion">
        {/* Grid */}
        <line x1="40" y1="125" x2="775" y2="125" stroke="#1E293B" strokeDasharray="4 4" />
        {/* Smooth Analog Wave */}
        <polyline points={pts.join(' ')} fill="none" stroke="#38BDF8" strokeWidth="3" strokeOpacity="0.9" />
        {/* Digital Quantized Staircase */}
        {stepIdx >= 1 && <path d={stepPath} fill="none" stroke="#10B981" strokeWidth="2.8" />}
        {/* Sample Dots & Binary Labels */}
        {stepIdx >= 1 &&
          samples.map((s, idx) => (
            <g key={idx}>
              <line x1={s.x} y1="190" x2={s.x} y2={s.qy} stroke="#F59E0B" strokeOpacity="0.35" strokeWidth="1.2" />
              <circle cx={s.x} cy={s.qy} r="4" fill="#FBBF24" />
              {stepIdx === 2 && idx % 2 === 0 && (
                <text x={s.x} y="222" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontFamily="monospace">
                  {s.bits}
                </text>
              )}
            </g>
          ))}
        <text x="45" y="28" fill="#38BDF8" fontSize="11" fontWeight="700" fontFamily="monospace">
          ── Continuous Analog Wave
        </text>
        <text x="275" y="28" fill="#34D399" fontSize="11" fontWeight="700" fontFamily="monospace">
          ── Quantized Digital Staircase (3-bit)
        </text>
      </svg>
    );
  }

  /* 7. INSIDE A COMPUTER CHIP DIE FLOORPLAN */
  if (kind === 'inside-chip-die' || kind === 'chip-zoom') {
    const packetX = 160 + ((phase * 500) % 500);
    return (
      <svg viewBox="0 0 820 250" className="h-auto w-full" role="img" aria-label="Animated silicon die floorplan">
        <rect x="65" y="16" width="690" height="218" rx="14" fill="#0B1120" stroke="#475569" strokeWidth="2.5" />
        {/* CPU Cores */}
        <rect x="88" y="34" width="210" height="84" rx="8" fill="#1E293B" stroke={stepIdx === 0 ? '#F59E0B' : '#334155'} strokeWidth="2" />
        <text x="193" y="72" textAnchor="middle" fill="#FDE68A" fontSize="13" fontWeight="700" fontFamily="monospace">CPU CORES (x8)</text>
        <text x="193" y="92" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">Control &amp; Logic</text>

        {/* GPU / AI NPU */}
        <rect x="316" y="34" width="230" height="84" rx="8" fill="#1E293B" stroke={stepIdx === 0 ? '#38BDF8' : '#334155'} strokeWidth="2" />
        <text x="431" y="72" textAnchor="middle" fill="#7DD3FC" fontSize="13" fontWeight="700" fontFamily="monospace">GPU &amp; AI NPU</text>
        <text x="431" y="92" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">Parallel Matrix Compute</text>

        {/* PLL & Power */}
        <rect x="564" y="34" width="168" height="84" rx="8" fill="#1E293B" stroke={stepIdx === 2 ? '#A78BFA' : '#334155'} strokeWidth="2" />
        <text x="648" y="72" textAnchor="middle" fill="#DDD6FE" fontSize="12" fontWeight="700" fontFamily="monospace">PLL CLOCKS</text>
        <text x="648" y="92" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">GHz Sync &amp; Power</text>

        {/* Network-on-Chip Bus */}
        <rect x="88" y="130" width="644" height="24" rx="6" fill="#0F172A" stroke="#F59E0B" strokeOpacity="0.6" strokeWidth="1.5" />
        <text x="410" y="146" textAnchor="middle" fill="#FBBF24" fontSize="10" fontWeight="700" fontFamily="monospace">
          HIGH-SPEED NETWORK-ON-CHIP (NoC) INTERCONNECT
        </text>
        <circle cx={packetX} cy="142" r="5" fill="#FBBF24" />
        <circle cx={820 - packetX} cy="142" r="5" fill="#38BDF8" />

        {/* SRAM L3 Cache */}
        <rect x="88" y="166" width="370" height="52" rx="8" fill="#064E3B" fillOpacity="0.35" stroke={stepIdx === 1 ? '#10B981' : '#1E293B'} strokeWidth="2" />
        <text x="273" y="196" textAnchor="middle" fill="#6EE7B7" fontSize="12" fontWeight="700" fontFamily="monospace">
          L2 / L3 SRAM CACHE (Ultra-Fast On-Chip Memory)
        </text>

        {/* Memory Ctrl & I/O PHY */}
        <rect x="474" y="166" width="258" height="52" rx="8" fill="#1E1B4B" fillOpacity="0.55" stroke={stepIdx === 2 ? '#8B5CF6' : '#1E293B'} strokeWidth="2" />
        <text x="603" y="196" textAnchor="middle" fill="#C4B5FD" fontSize="12" fontWeight="700" fontFamily="monospace">
          DDR / PCIe / USB I/O PHYs
        </text>
      </svg>
    );
  }

  /* 8. INSIDE A CHIP PACKAGE CUTAWAY */
  if (kind === 'inside-package') {
    const heatOffset = phase * 22;
    return (
      <svg viewBox="0 0 820 255" className="h-auto w-full" role="img" aria-label="Animated chip package cross-section">
        {/* Rising Heat Arrows */}
        {[260, 360, 460, 560].map((hx) => (
          <path
            key={hx}
            d={`M ${hx} ${44 - heatOffset} Q ${hx - 8} ${34 - heatOffset} ${hx} ${24 - heatOffset}`}
            fill="none"
            stroke="#FB7185"
            strokeWidth="2.5"
            strokeOpacity={1 - phase * 0.7}
          />
        ))}
        <text x="410" y="18" textAnchor="middle" fill="#FDA4AF" fontSize="10" fontFamily="monospace">
          HEAT DISSIPATION TO COOLER / HEATSINK
        </text>

        {/* Copper IHS Lid */}
        <rect x="150" y="42" width="520" height="32" rx="6" fill="#475569" stroke={stepIdx === 0 ? '#F59E0B' : '#94A3B8'} strokeWidth="2" />
        <text x="410" y="62" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="700" fontFamily="monospace">
          INTEGRATED HEAT SPREADER (IHS COPPER LID)
        </text>

        {/* Thermal Paste TIM */}
        <rect x="275" y="76" width="270" height="12" fill="#38BDF8" fillOpacity="0.45" />

        {/* Bare Silicon Die */}
        <rect x="260" y="90" width="300" height="34" rx="4" fill="#1E293B" stroke={stepIdx === 1 ? '#38BDF8' : '#64748B'} strokeWidth="2.5" />
        <text x="410" y="111" textAnchor="middle" fill="#7DD3FC" fontSize="12" fontWeight="700" fontFamily="monospace">
          SILICON DIE (Billions of Transistors)
        </text>

        {/* Flip-Chip Micro-Bumps */}
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx={280 + i * 23.6} cy="132" r="4.5" fill="#FBBF24" />
        ))}

        {/* Multi-Layer Organic Substrate */}
        <rect x="130" y="140" width="560" height="44" rx="6" fill="#064E3B" fillOpacity="0.65" stroke={stepIdx === 2 ? '#10B981' : '#34D399'} strokeWidth="2" />
        <text x="410" y="166" textAnchor="middle" fill="#A7F3D0" fontSize="12" fontWeight="700" fontFamily="monospace">
          ORGANIC PACKAGE SUBSTRATE (Signal &amp; Power Fan-Out)
        </text>

        {/* BGA Solder Balls */}
        {Array.from({ length: 15 }, (_, i) => (
          <circle key={i} cx={166 + i * 35} cy="196" r="8" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
        ))}

        {/* Motherboard PCB */}
        <rect x="85" y="208" width="650" height="30" rx="6" fill="#0F172A" stroke="#334155" strokeWidth="2" />
        <text x="410" y="227" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="monospace">
          MOTHERBOARD PCB (System Power &amp; High-Speed Traces)
        </text>
      </svg>
    );
  }

  /* 9. CHIP MANUFACTURING EUV LITHOGRAPHY ANIMATION */
  if (kind === 'chip-manufacturing') {
    const scanX = 270 + Math.sin(phase * Math.PI * 2) * 140;
    return (
      <svg viewBox="0 0 820 250" className="h-auto w-full" role="img" aria-label="Animated EUV chip lithography">
        {/* EUV Source */}
        <rect x="330" y="14" width="160" height="32" rx="8" fill="#3B0764" stroke="#C084FC" strokeWidth="2" />
        <text x="410" y="34" textAnchor="middle" fill="#E9D5FF" fontSize="11" fontWeight="700" fontFamily="monospace">
          13.5 nm EUV LIGHT
        </text>

        {/* Photomask Reticle */}
        <rect x="250" y="68" width="320" height="18" rx="4" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
        <text x="410" y="81" textAnchor="middle" fill="#BAE6FD" fontSize="10" fontFamily="monospace">
          CIRCUIT PHOTOMASK (RETICLE)
        </text>

        {/* Light Cone Beam */}
        <polygon
          points={`360,46 460,46 ${scanX + 35},178 ${scanX - 35},178`}
          fill="#A855F7"
          fillOpacity="0.22"
        />
        <line x1="410" y1="86" x2={scanX} y2="178" stroke="#E879F9" strokeWidth="2.5" strokeDasharray="5 4" />

        {/* 300 mm Silicon Wafer */}
        <ellipse cx="410" cy="196" rx="285" ry="34" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
        {/* Die Grid Lines on Wafer */}
        {[-180, -120, -60, 0, 60, 120, 180].map((dx) => (
          <line key={dx} x1={410 + dx} y1="168" x2={410 + dx} y2="224" stroke="#1E293B" strokeWidth="1.5" />
        ))}
        {/* Active Litho Exposure Spot */}
        <rect x={scanX - 24} y="176" width="48" height="24" rx="3" fill="#C084FC" fillOpacity="0.55" stroke="#F5D0FE" strokeWidth="1.5" />
        <text x="410" y="244" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontFamily="monospace">
          300 mm SILICON WAFER — Printing Hundreds of Dies Simultaneously
        </text>
      </svg>
    );
  }

  /* 10. EVOLUTION OF CHIPS TIMELINE */
  if (kind === 'chip-evolution') {
    const eras = [
      { year: '1971', name: '4004', count: '2.3K', y: 196 },
      { year: '1989', name: '486', count: '1.2M', y: 164 },
      { year: '2006', name: 'Core 2', count: '291M', y: 122 },
      { year: '2012', name: 'FinFET', count: '1.4B', y: 84 },
      { year: '2026', name: '2nm GAA', count: '200B+', y: 38 },
    ];
    return (
      <svg viewBox="0 0 820 250" className="h-auto w-full" role="img" aria-label="Animated Moore's Law chip evolution">
        <path
          d="M 90 196 Q 290 185 410 122 T 730 38"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="3.5"
        />
        {eras.map((era, idx) => {
          const x = 90 + idx * 160;
          const active = Math.floor(phase * 5) === idx;
          return (
            <g key={era.year}>
              <line x1={x} y1="215" x2={x} y2={era.y} stroke="#1E293B" strokeDasharray="3 3" />
              <circle cx={x} cy={era.y} r={active ? 10 : 7} fill={active ? '#FBBF24' : '#0EA5E9'} />
              <text x={x} y={era.y - 16} textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="700" fontFamily="monospace">
                {era.count}
              </text>
              <text x={x} y="232" textAnchor="middle" fill="#CBD5E1" fontSize="11" fontWeight="700" fontFamily="monospace">
                {era.year} · {era.name}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  /* 11. STRUCTURED ANIMATED STAGE FLOW (Sensors, Memory, CPU/MCU, IC Types, VLSI, Apps) */
  const flowMap: Record<string, { label: string; sub: string; color: string }[]> = {
    'sensor-signal-chain': [
      { label: 'Sensor', sub: 'Heat · Light · Motion', color: '#F59E0B' },
      { label: 'Analog AFE', sub: 'Amplify & Filter', color: '#38BDF8' },
      { label: 'ADC', sub: 'Sample & Quantize', color: '#A78BFA' },
      { label: 'DSP / MCU', sub: 'Smart Action', color: '#10B981' },
    ],
    'memory-hierarchy': [
      { label: 'Registers', sub: '<0.3 ns · Bits', color: '#F59E0B' },
      { label: 'SRAM Cache', sub: '~1 ns · 6T Cells', color: '#38BDF8' },
      { label: 'DRAM', sub: '~50 ns · 1T1C GBs', color: '#A78BFA' },
      { label: 'NAND SSD', sub: 'Non-Volatile TBs', color: '#10B981' },
    ],
    'cpu-mcu-compare': [
      { label: 'Fetch', sub: 'Read Instruction', color: '#F59E0B' },
      { label: 'Decode', sub: 'Identify Opcode', color: '#38BDF8' },
      { label: 'Execute ALU', sub: 'Compute Result', color: '#A78BFA' },
      { label: 'Store / I/O', sub: 'Memory or Pins', color: '#10B981' },
    ],
    'ic-types': [
      { label: 'Custom ASIC', sub: 'Peak PPA · High Vol', color: '#F59E0B' },
      { label: 'FPGA', sub: 'Reprogrammable LUTs', color: '#38BDF8' },
      { label: 'SoC', sub: 'CPU + GPU + NPU', color: '#A78BFA' },
      { label: 'Analog & Mem', sub: 'PMIC · RF · DRAM', color: '#10B981' },
    ],
    'chip-applications': [
      { label: 'Mobile SoCs', sub: 'Ultra-Low Power', color: '#F59E0B' },
      { label: 'AI Servers', sub: '200B+ Transistors', color: '#38BDF8' },
      { label: 'EV & ADAS', sub: 'SiC · Safety ISO', color: '#A78BFA' },
      { label: 'Med & Space', sub: 'Sensors · Rad-Hard', color: '#10B981' },
    ],
    'vlsi-scale': [
      { label: 'Spec & RTL', sub: 'SystemVerilog', color: '#F59E0B' },
      { label: 'Verification', sub: 'Sim · UVM · Formal', color: '#38BDF8' },
      { label: 'Synth & PnR', sub: 'Gates & Metal Wires', color: '#A78BFA' },
      { label: 'Tape-Out', sub: 'GDSII -> Silicon', color: '#10B981' },
    ],
  };

  const nodes = flowMap[kind] ?? flowMap['vlsi-scale'];
  const pulseX = 95 + phase * 620;

  return (
    <svg viewBox="0 0 820 180" className="h-auto w-full" role="img" aria-label="Animated VLSI pipeline diagram">
      <line x1="95" y1="90" x2="725" y2="90" stroke="#334155" strokeWidth="3" strokeDasharray="6 6" />
      <circle cx={pulseX} cy="90" r="6.5" fill="#FBBF24" />
      {nodes.map((node, idx) => {
        const x = 16 + idx * 204;
        const highlight = idx === stepIdx || idx === Math.floor(phase * 4);
        return (
          <g key={node.label}>
            <rect
              x={x}
              y="44"
              width="176"
              height="92"
              rx="10"
              fill={highlight ? '#151E32' : '#0E1420'}
              stroke={highlight ? node.color : '#1E293B'}
              strokeWidth={highlight ? 2.2 : 1.5}
            />
            <text x={x + 14} y="68" fill={node.color} fontSize="10" fontWeight="700" fontFamily="monospace">
              0{idx + 1}
            </text>
            <text x={x + 14} y="94" fill="#FFFFFF" fontSize="13" fontWeight="700">
              {node.label}
            </text>
            <text x={x + 14} y="116" fill="#94A3B8" fontSize="10.5" fontFamily="monospace">
              {node.sub}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
