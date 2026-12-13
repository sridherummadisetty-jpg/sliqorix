import React from 'react';
import type { GateType } from '../../engine/digitalLogic/types.ts';

interface GateSymbolSvgProps {
  gateType: GateType;
  className?: string;
  active?: boolean;
}

export const GateSymbolSvg: React.FC<GateSymbolSvgProps> = ({
  gateType,
  className = 'h-10 w-16',
  active = false,
}) => {
  const stroke = active ? '#38BDF8' : '#CBD5E1';
  const fill = active ? 'rgba(56, 189, 248, 0.12)' : 'rgba(15, 23, 42, 0.7)';

  switch (gateType) {
    case 'AND':
      return (
        <svg viewBox="0 0 88 52" className={className} aria-hidden="true">
          <line x1="4" y1="17" x2="22" y2="17" stroke={stroke} strokeWidth="2.2" />
          <line x1="4" y1="35" x2="22" y2="35" stroke={stroke} strokeWidth="2.2" />
          <path
            d="M 22 8 L 44 8 A 18 18 0 0 1 44 44 L 22 44 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.2"
          />
          <line x1="62" y1="26" x2="84" y2="26" stroke={stroke} strokeWidth="2.2" />
        </svg>
      );

    case 'NAND':
      return (
        <svg viewBox="0 0 88 52" className={className} aria-hidden="true">
          <line x1="4" y1="17" x2="20" y2="17" stroke={stroke} strokeWidth="2.2" />
          <line x1="4" y1="35" x2="20" y2="35" stroke={stroke} strokeWidth="2.2" />
          <path
            d="M 20 8 L 42 8 A 18 18 0 0 1 42 44 L 20 44 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.2"
          />
          <circle cx="65" cy="26" r="4.2" fill="#0B0E14" stroke={stroke} strokeWidth="2.2" />
          <line x1="69" y1="26" x2="84" y2="26" stroke={stroke} strokeWidth="2.2" />
        </svg>
      );

    case 'OR':
      return (
        <svg viewBox="0 0 88 52" className={className} aria-hidden="true">
          <line x1="4" y1="17" x2="25" y2="17" stroke={stroke} strokeWidth="2.2" />
          <line x1="4" y1="35" x2="25" y2="35" stroke={stroke} strokeWidth="2.2" />
          <path
            d="M 19 8 C 28 18, 28 34, 19 44 L 38 44 C 52 44, 61 36, 66 26 C 61 16, 52 8, 38 8 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <line x1="66" y1="26" x2="84" y2="26" stroke={stroke} strokeWidth="2.2" />
        </svg>
      );

    case 'NOR':
      return (
        <svg viewBox="0 0 88 52" className={className} aria-hidden="true">
          <line x1="4" y1="17" x2="23" y2="17" stroke={stroke} strokeWidth="2.2" />
          <line x1="4" y1="35" x2="23" y2="35" stroke={stroke} strokeWidth="2.2" />
          <path
            d="M 17 8 C 26 18, 26 34, 17 44 L 35 44 C 48 44, 57 36, 62 26 C 57 16, 48 8, 35 8 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="66.5" cy="26" r="4.2" fill="#0B0E14" stroke={stroke} strokeWidth="2.2" />
          <line x1="71" y1="26" x2="84" y2="26" stroke={stroke} strokeWidth="2.2" />
        </svg>
      );

    case 'XOR':
      return (
        <svg viewBox="0 0 88 52" className={className} aria-hidden="true">
          <line x1="4" y1="17" x2="19" y2="17" stroke={stroke} strokeWidth="2.2" />
          <line x1="4" y1="35" x2="19" y2="35" stroke={stroke} strokeWidth="2.2" />
          <path
            d="M 14 8 C 23 18, 23 34, 14 44"
            fill="none"
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M 22 8 C 31 18, 31 34, 22 44 L 40 44 C 53 44, 62 36, 67 26 C 62 16, 53 8, 40 8 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <line x1="67" y1="26" x2="84" y2="26" stroke={stroke} strokeWidth="2.2" />
        </svg>
      );

    case 'XNOR':
      return (
        <svg viewBox="0 0 88 52" className={className} aria-hidden="true">
          <line x1="4" y1="17" x2="17" y2="17" stroke={stroke} strokeWidth="2.2" />
          <line x1="4" y1="35" x2="17" y2="35" stroke={stroke} strokeWidth="2.2" />
          <path
            d="M 12 8 C 21 18, 21 34, 12 44"
            fill="none"
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M 20 8 C 29 18, 29 34, 20 44 L 37 44 C 49 44, 57 36, 62 26 C 57 16, 49 8, 37 8 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="66.5" cy="26" r="4.2" fill="#0B0E14" stroke={stroke} strokeWidth="2.2" />
          <line x1="71" y1="26" x2="84" y2="26" stroke={stroke} strokeWidth="2.2" />
        </svg>
      );

    case 'NOT':
      return (
        <svg viewBox="0 0 88 52" className={className} aria-hidden="true">
          <line x1="4" y1="26" x2="24" y2="26" stroke={stroke} strokeWidth="2.2" />
          <polygon
            points="24,10 58,26 24,42"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="63" cy="26" r="4.2" fill="#0B0E14" stroke={stroke} strokeWidth="2.2" />
          <line x1="67" y1="26" x2="84" y2="26" stroke={stroke} strokeWidth="2.2" />
        </svg>
      );

    case 'BUFFER':
      return (
        <svg viewBox="0 0 88 52" className={className} aria-hidden="true">
          <line x1="4" y1="26" x2="24" y2="26" stroke={stroke} strokeWidth="2.2" />
          <polygon
            points="24,10 62,26 24,42"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <line x1="62" y1="26" x2="84" y2="26" stroke={stroke} strokeWidth="2.2" />
        </svg>
      );
  }
};
