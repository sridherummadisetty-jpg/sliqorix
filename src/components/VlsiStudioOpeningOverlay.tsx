import React, { useEffect, useRef, useState } from 'react';
import vlsiStudioLogoImg from '../assets/images/vlsi_studio_logo_1797178370579.jpg';

interface VlsiStudioOpeningOverlayProps {
  isOpen: boolean;
  onComplete: () => void;
}

export const VlsiStudioOpeningOverlay: React.FC<VlsiStudioOpeningOverlayProps> = ({
  isOpen,
  onComplete,
}) => {
  const [phase, setPhase] = useState<'opening' | 'exiting'>('opening');
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!isOpen) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      const quickTimer = window.setTimeout(() => {
        onCompleteRef.current();
      }, 150);
      return () => window.clearTimeout(quickTimer);
    }

    setPhase('opening');
    const exitTimer = window.setTimeout(() => {
      setPhase('exiting');
    }, 1500);

    const finishTimer = window.setTimeout(() => {
      onCompleteRef.current();
    }, 2050);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(finishTimer);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#0B0E14]"
      role="dialog"
      aria-modal="true"
      aria-label="VLSI Studio opening animation"
    >
      {/* Subtle Split Curtain Reveal */}
      <div
        className={`pointer-events-none absolute inset-y-0 left-0 w-1/2 border-r border-blue-500/20 bg-[#0B0E14] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          phase === 'exiting' ? '-translate-x-full' : 'translate-x-0'
        }`}
      />
      <div
        className={`pointer-events-none absolute inset-y-0 right-0 w-1/2 border-l border-blue-500/20 bg-[#0B0E14] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          phase === 'exiting' ? 'translate-x-full' : 'translate-x-0'
        }`}
      />

      {/* Skip Control */}
      <button
        type="button"
        onClick={() => onCompleteRef.current()}
        className="absolute right-5 top-5 z-20 cursor-pointer rounded-lg border border-slate-700/80 bg-[#131720] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
      >
        Skip
      </button>

      {/* Animated Microchip Emblem Lockup */}
      <div
        className={`relative z-10 flex flex-col items-center px-6 text-center transition-all duration-400 ${
          phase === 'exiting' ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <div className="relative h-44 w-44 overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0B0E14] sm:h-52 sm:w-52">
          {/* Center vertical spine light trace */}
          <div
            className="vlsi-spine-in pointer-events-none absolute inset-y-4 left-1/2 z-10 w-[2px] -translate-x-1/2 bg-gradient-to-b from-cyan-400/0 via-cyan-400/90 to-amber-400/0"
            aria-hidden="true"
          />

          {/* Left Die Half Unfolding */}
          <div
            className="vlsi-die-left absolute inset-0"
            style={{
              clipPath: 'inset(0 50% 0 0)',
              transformOrigin: '50% 50%',
            }}
          >
            <img
              src={vlsiStudioLogoImg}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="h-full w-full scale-[1.52] object-cover object-center"
            />
          </div>

          {/* Right Die Half Unfolding */}
          <div
            className="vlsi-die-right absolute inset-0"
            style={{
              clipPath: 'inset(0 0 0 50%)',
              transformOrigin: '50% 50%',
            }}
          >
            <img
              src={vlsiStudioLogoImg}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="h-full w-full scale-[1.52] object-cover object-center"
            />
          </div>

          {/* Unified Crisp Settled Emblem */}
          <img
            src={vlsiStudioLogoImg}
            alt="VLSI Studio microchip logo"
            referrerPolicy="no-referrer"
            className="vlsi-logo-settle relative z-20 h-full w-full scale-[1.52] object-cover object-center"
          />
        </div>

        <div className="vlsi-wordmark-in mt-5 space-y-1.5">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
            VLSI Studio
          </h2>
          <p className="text-xs font-medium tracking-wide text-slate-400 sm:text-sm">
            From HDL Code to Physical Chip Design
          </p>
        </div>
      </div>
    </div>
  );
};
