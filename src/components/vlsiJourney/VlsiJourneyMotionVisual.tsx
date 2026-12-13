import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import type { VlsiStageItem } from '../../data/vlsiJourney/types.ts';

interface VlsiJourneyMotionVisualProps {
  stage: VlsiStageItem;
}

const PHASE_ACCENT_HEX: Record<number, { primary: string; secondary: string; soft: string }> = {
  1: { primary: '#F59E0B', secondary: '#FBBF24', soft: 'rgba(245,158,11,0.16)' },
  2: { primary: '#38BDF8', secondary: '#7DD3FC', soft: 'rgba(56,189,248,0.16)' },
  3: { primary: '#10B981', secondary: '#34D399', soft: 'rgba(16,185,129,0.16)' },
  4: { primary: '#A78BFA', secondary: '#C4B5FD', soft: 'rgba(167,139,250,0.16)' },
  5: { primary: '#FB7185', secondary: '#FDA4AF', soft: 'rgba(251,113,133,0.16)' },
  6: { primary: '#22D3EE', secondary: '#67E8F9', soft: 'rgba(34,211,238,0.16)' },
  7: { primary: '#A3E635', secondary: '#BEF264', soft: 'rgba(163,230,53,0.16)' },
};

export const VlsiJourneyMotionVisual: React.FC<VlsiJourneyMotionVisualProps> = ({ stage }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const steps = stage.visualSteps;
  const totalSteps = steps.length;
  const activeStep = steps[Math.min(stepIndex, totalSteps - 1)];
  const accent = PHASE_ACCENT_HEX[stage.phaseNumber] ?? PHASE_ACCENT_HEX[1];

  useEffect(() => {
    setStepIndex(0);
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setIsPlaying(!reduced);
  }, [stage.id]);

  useEffect(() => {
    if (!isPlaying || totalSteps <= 1) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => (prev + 1) % totalSteps);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [isPlaying, totalSteps]);

  const handlePrev = () => {
    setIsPlaying(false);
    setStepIndex((prev) => (prev - 1 + totalSteps) % totalSteps);
  };

  const handleNext = () => {
    setIsPlaying(false);
    setStepIndex((prev) => (prev + 1) % totalSteps);
  };

  const handleReplay = () => {
    setStepIndex(0);
    setIsPlaying(true);
  };

  const renderPhaseSvg = () => {
    const p = stage.phaseNumber;

    if (p === 1) {
      // Phase 1: Product Planning & Chip Definition — Market -> Feasibility -> System Spec -> Chip Spec PPA
      const nodes = [
        { x: 40, label: 'Market Need', sub: 'PRD & Volume' },
        { x: 205, label: 'Feasibility', sub: 'Cost & Node' },
        { x: 370, label: 'System Spec', sub: 'HW / SW Split' },
        { x: 535, label: 'Chip Spec', sub: 'Locked PPA' },
      ];
      return (
        <svg viewBox="0 0 680 230" className="h-auto w-full" role="img" aria-label={activeStep.title}>
          <rect x="8" y="8" width="664" height="214" rx="12" fill="#0A0F1A" stroke="#1E293B" />
          <text x="26" y="34" fill="#94A3B8" fontSize="11" fontFamily="monospace">
            CHIP DEFINITION FLOW · STAGE {stage.code} · {stage.title.toUpperCase()}
          </text>
          {nodes.map((node, i) => {
            const active = i === stepIndex;
            const reached = i <= stepIndex;
            return (
              <g key={node.label}>
                {i < nodes.length - 1 && (
                  <line
                    x1={node.x + 115}
                    y1={115}
                    x2={nodes[i + 1].x - 6}
                    y2={115}
                    stroke={i < stepIndex ? accent.primary : '#334155'}
                    strokeWidth={i === stepIndex - 1 ? 3 : 2}
                    className={i < stepIndex ? 'vlsi-flow-dash' : undefined}
                  />
                )}
                <rect
                  x={node.x}
                  y={74}
                  width={114}
                  height={82}
                  rx="10"
                  fill={active ? accent.soft : '#111827'}
                  stroke={active ? accent.primary : reached ? '#475569' : '#1E293B'}
                  strokeWidth={active ? 2.2 : 1.2}
                />
                <text x={node.x + 57} y={108} textAnchor="middle" fill={active ? '#FFFFFF' : '#CBD5E1'} fontSize="12" fontWeight="600">
                  {node.label}
                </text>
                <text x={node.x + 57} y={128} textAnchor="middle" fill={active ? accent.secondary : '#64748B'} fontSize="10" fontFamily="monospace">
                  {node.sub}
                </text>
                <text x={node.x + 57} y={146} textAnchor="middle" fill="#64748B" fontSize="9" fontFamily="monospace">
                  STEP 0{i + 1}
                </text>
              </g>
            );
          })}
          {/* PPA Budget Bar */}
          <rect x="40" y="176" width="600" height="28" rx="6" fill="#0F172A" stroke="#1E293B" />
          <text x="56" y="194" fill="#94A3B8" fontSize="10" fontFamily="monospace">
            PPA BUDGET:
          </text>
          <text x="155" y="194" fill={accent.secondary} fontSize="10" fontFamily="monospace">
            Power (mW/W) · Performance (GHz/TOPS) · Area (mm²) · Schedule
          </text>
        </svg>
      );
    }

    if (p === 2) {
      // Phase 2: Architecture & Front-End RTL Pipeline
      const stages = [
        { x: 34, w: 122, title: 'SoC Blocks', sub: 'CPU · NPU · NoC' },
        { x: 186, w: 132, title: 'Microarch', sub: 'Pipelines & FIFOs' },
        { x: 348, w: 134, title: 'IP + RTL Code', sub: 'SystemVerilog' },
        { x: 512, w: 134, title: 'Lint & Review', sub: '0 Latches / Clean' },
      ];
      return (
        <svg viewBox="0 0 680 230" className="h-auto w-full" role="img" aria-label={activeStep.title}>
          <rect x="8" y="8" width="664" height="214" rx="12" fill="#0A0F1A" stroke="#1E293B" />
          <text x="26" y="34" fill="#94A3B8" fontSize="11" fontFamily="monospace">
            FRONT-END RTL PIPELINE · STAGE {stage.code}
          </text>
          {stages.map((s, idx) => {
            const active = idx === stepIndex;
            return (
              <g key={s.title}>
                {idx < stages.length - 1 && (
                  <path
                    d={`M ${s.x + s.w} 112 L ${stages[idx + 1].x - 4} 112`}
                    stroke={idx < stepIndex ? accent.primary : '#334155'}
                    strokeWidth={2.5}
                    className={idx < stepIndex ? 'vlsi-flow-dash' : undefined}
                  />
                )}
                <rect
                  x={s.x}
                  y={64}
                  width={s.w}
                  height={96}
                  rx="10"
                  fill={active ? accent.soft : '#111827'}
                  stroke={active ? accent.primary : idx <= stepIndex ? '#475569' : '#1E293B'}
                  strokeWidth={active ? 2.2 : 1.2}
                />
                <text x={s.x + s.w / 2} y={102} textAnchor="middle" fill={active ? '#FFF' : '#CBD5E1'} fontSize="12" fontWeight="600">
                  {s.title}
                </text>
                <text x={s.x + s.w / 2} y={122} textAnchor="middle" fill={active ? accent.secondary : '#64748B'} fontSize="10" fontFamily="monospace">
                  {s.sub}
                </text>
                <rect x={s.x + 14} y={136} width={s.w - 28} height={10} rx="4" fill="#0B0F17" />
                <rect
                  x={s.x + 14}
                  y={136}
                  width={idx <= stepIndex ? s.w - 28 : (s.w - 28) * 0.25}
                  height={10}
                  rx="4"
                  fill={idx <= stepIndex ? accent.primary : '#1E293B'}
                />
              </g>
            );
          })}
          <text x="34" y="194" fill="#94A3B8" fontSize="10.5" fontFamily="monospace">
            HANDOFF → {stage.outputs[0] ?? 'Synthesizable RTL'}
          </text>
        </svg>
      );
    }

    if (p === 3) {
      // Phase 3: Verification, Formal, CDC & UPF Power
      return (
        <svg viewBox="0 0 680 230" className="h-auto w-full" role="img" aria-label={activeStep.title}>
          <rect x="8" y="8" width="664" height="214" rx="12" fill="#0A0F1A" stroke="#1E293B" />
          <text x="26" y="34" fill="#94A3B8" fontSize="11" fontFamily="monospace">
            VERIFICATION &amp; SIGN-OFF MATRIX · STAGE {stage.code}
          </text>
          {/* Stimulus Box */}
          <rect
            x="32"
            y="64"
            width="136"
            height="104"
            rx="10"
            fill={stepIndex === 0 ? accent.soft : '#111827'}
            stroke={stepIndex === 0 ? accent.primary : '#334155'}
            strokeWidth={stepIndex === 0 ? 2.2 : 1.2}
          />
          <text x="100" y="98" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="600">
            Stimulus / Spec
          </text>
          <text x="100" y="118" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
            UVM · SVA · UPF
          </text>
          <path d="M 54 144 h 18 v -14 h 18 v 14 h 18 v -14 h 18 v 14 h 18" fill="none" stroke={accent.secondary} strokeWidth="2" />

          {/* Arrow 1 */}
          <line x1="168" y1="116" x2="236" y2="116" stroke={stepIndex >= 1 ? accent.primary : '#334155'} strokeWidth="2.5" className={stepIndex >= 1 ? 'vlsi-flow-dash' : undefined} />

          {/* DUT Center */}
          <rect
            x="238"
            y="56"
            width="190"
            height="120"
            rx="10"
            fill={stepIndex === 1 || stepIndex === 2 ? accent.soft : '#111827'}
            stroke={stepIndex === 1 || stepIndex === 2 ? accent.primary : '#334155'}
            strokeWidth={stepIndex === 1 || stepIndex === 2 ? 2.2 : 1.2}
          />
          <text x="333" y="88" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700">
            DUT (RTL Design)
          </text>
          <rect x="256" y="102" width="70" height="54" rx="6" fill="#0F172A" stroke="#38BDF8" strokeDasharray="3 2" />
          <text x="291" y="126" textAnchor="middle" fill="#7DD3FC" fontSize="9.5" fontFamily="monospace">CLK_A</text>
          <text x="291" y="142" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="monospace">VDD_ON</text>
          <line x1="326" y1="129" x2="342" y2="129" stroke={accent.primary} strokeWidth="2" />
          <rect x="342" y="102" width="70" height="54" rx="6" fill="#0F172A" stroke="#F59E0B" strokeDasharray="3 2" />
          <text x="377" y="126" textAnchor="middle" fill="#FCD34D" fontSize="9.5" fontFamily="monospace">CLK_B</text>
          <text x="377" y="142" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="monospace">ISO/RET</text>

          {/* Arrow 2 */}
          <line x1="428" y1="116" x2="496" y2="116" stroke={stepIndex >= 2 ? accent.primary : '#334155'} strokeWidth="2.5" className={stepIndex >= 2 ? 'vlsi-flow-dash' : undefined} />

          {/* Checkers / Signoff */}
          <rect
            x="498"
            y="64"
            width="150"
            height="104"
            rx="10"
            fill={stepIndex === 3 ? accent.soft : '#111827'}
            stroke={stepIndex === 3 ? accent.primary : '#334155'}
            strokeWidth={stepIndex === 3 ? 2.2 : 1.2}
          />
          <text x="573" y="96" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="600">
            Scoreboard &amp; Proof
          </text>
          <text x="573" y="118" textAnchor="middle" fill={stepIndex >= 3 ? '#34D399' : '#94A3B8'} fontSize="10" fontFamily="monospace">
            {stepIndex >= 3 ? '100% PASS / 0 BUGS' : 'CHECKING ASSERTIONS'}
          </text>
          <text x="573" y="140" textAnchor="middle" fill="#64748B" fontSize="9.5" fontFamily="monospace">
            CDC · RDC · UPF · COV
          </text>

          <text x="32" y="202" fill="#94A3B8" fontSize="10.5" fontFamily="monospace">
            STEP {stepIndex + 1}/{totalSteps}: {activeStep.title}
          </text>
        </svg>
      );
    }

    if (p === 4) {
      // Phase 4: Logic Synthesis, DFT, Equivalence, Pre-Layout STA
      const cols = [
        { x: 30, title: 'RTL + SDC', detail: 'Behavioral Code' },
        { x: 190, title: 'Synthesis', detail: 'Std Cell Gates' },
        { x: 350, title: 'DFT + LEC', detail: 'Scan & Formal Eq' },
        { x: 510, title: 'Pre-Layout STA', detail: 'Setup / Hold' },
      ];
      return (
        <svg viewBox="0 0 680 230" className="h-auto w-full" role="img" aria-label={activeStep.title}>
          <rect x="8" y="8" width="664" height="214" rx="12" fill="#0A0F1A" stroke="#1E293B" />
          <text x="26" y="34" fill="#94A3B8" fontSize="11" fontFamily="monospace">
            RTL-TO-GATE IMPLEMENTATION · STAGE {stage.code}
          </text>
          {cols.map((col, idx) => {
            const active = idx === stepIndex;
            return (
              <g key={col.title}>
                {idx < cols.length - 1 && (
                  <line
                    x1={col.x + 136}
                    y1={115}
                    x2={cols[idx + 1].x - 4}
                    y2={115}
                    stroke={idx < stepIndex ? accent.primary : '#334155'}
                    strokeWidth="2.5"
                    className={idx < stepIndex ? 'vlsi-flow-dash' : undefined}
                  />
                )}
                <rect
                  x={col.x}
                  y={66}
                  width={136}
                  height={98}
                  rx="10"
                  fill={active ? accent.soft : '#111827'}
                  stroke={active ? accent.primary : idx <= stepIndex ? '#475569' : '#1E293B'}
                  strokeWidth={active ? 2.2 : 1.2}
                />
                <text x={col.x + 68} y={104} textAnchor="middle" fill={active ? '#FFF' : '#CBD5E1'} fontSize="12" fontWeight="600">
                  {col.title}
                </text>
                <text x={col.x + 68} y={126} textAnchor="middle" fill={active ? accent.secondary : '#64748B'} fontSize="10" fontFamily="monospace">
                  {col.detail}
                </text>
                <text x={col.x + 68} y={148} textAnchor="middle" fill="#64748B" fontSize="9" fontFamily="monospace">
                  {idx <= stepIndex ? 'ACTIVE' : 'QUEUED'}
                </text>
              </g>
            );
          })}
          <text x="30" y="198" fill="#94A3B8" fontSize="10.5" fontFamily="monospace">
            OUTPUT: {stage.outputs[0] ?? 'Gate-Level Netlist'}
          </text>
        </svg>
      );
    }

    if (p === 5) {
      // Phase 5: Physical Design Die Canvas (Floorplan -> Place -> CTS -> Route -> Signoff)
      return (
        <svg viewBox="0 0 680 230" className="h-auto w-full" role="img" aria-label={activeStep.title}>
          <rect x="8" y="8" width="664" height="214" rx="12" fill="#0A0F1A" stroke="#1E293B" />
          <text x="26" y="34" fill="#94A3B8" fontSize="11" fontFamily="monospace">
            SILICON DIE PHYSICAL LAYOUT · STAGE {stage.code} ({stage.title.toUpperCase()})
          </text>
          {/* Die outline */}
          <rect x="36" y="48" width="320" height="158" rx="8" fill="#0F172A" stroke={accent.primary} strokeWidth="1.8" />
          {/* Power ring */}
          <rect
            x="44"
            y="56"
            width="304"
            height="142"
            rx="4"
            fill="none"
            stroke="#F59E0B"
            strokeWidth={stepIndex >= 0 ? 2 : 0.8}
            strokeDasharray="6 3"
          />
          {/* SRAM Macros */}
          <rect x="54" y="66" width="84" height="52" rx="4" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.2" />
          <text x="96" y="96" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontFamily="monospace">SRAM_0</text>
          <rect x="254" y="66" width="84" height="52" rx="4" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.2" />
          <text x="296" y="96" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontFamily="monospace">SRAM_1</text>

          {/* Standard Cell Rows (appear strongly on step >= 1) */}
          {[132, 152, 172].map((rowY) => (
            <g key={rowY} opacity={stepIndex >= 1 ? 1 : 0.3}>
              <rect x="56" y={rowY} width="280" height="13" rx="2" fill="#172033" stroke="#334155" />
              <rect x="64" y={rowY + 2} width="32" height="9" rx="1.5" fill={accent.primary} opacity="0.7" />
              <rect x="108" y={rowY + 2} width="44" height="9" rx="1.5" fill="#A78BFA" opacity="0.7" />
              <rect x="166" y={rowY + 2} width="36" height="9" rx="1.5" fill="#10B981" opacity="0.7" />
              <rect x="218" y={rowY + 2} width="52" height="9" rx="1.5" fill={accent.primary} opacity="0.7" />
              <rect x="282" y={rowY + 2} width="44" height="9" rx="1.5" fill="#38BDF8" opacity="0.7" />
            </g>
          ))}

          {/* Clock H-Tree & Routing Overlay (step >= 2) */}
          {stepIndex >= 2 && (
            <g stroke="#22D3EE" strokeWidth="2" fill="none" className="vlsi-flow-dash">
              <path d="M 196 56 L 196 128 M 116 128 L 276 128 M 116 128 L 116 178 M 276 128 L 276 178" />
            </g>
          )}

          {/* Right-side Sign-off Checklist */}
          <rect x="382" y="48" width="266" height="158" rx="8" fill="#111827" stroke="#1E293B" />
          <text x="398" y="72" fill="#F8FAFC" fontSize="11.5" fontWeight="600">
            Physical Sign-Off Checks
          </text>
          {[
            { label: 'Floorplan & Power Grid', ok: stepIndex >= 0 },
            { label: 'Placement & Clock Tree', ok: stepIndex >= 1 },
            { label: 'Multi-Layer Metal Routing', ok: stepIndex >= 2 },
            { label: 'RC Extraction + DRC / LVS / STA', ok: stepIndex >= 3 },
          ].map((item, idx) => (
            <g key={item.label} transform={`translate(398, ${90 + idx * 28})`}>
              <rect
                x="0"
                y="-11"
                width="14"
                height="14"
                rx="3"
                fill={item.ok ? accent.soft : '#0B0F17'}
                stroke={item.ok ? accent.primary : '#334155'}
              />
              {item.ok && (
                <path d="M 3 -4 L 6 -1 L 11 -7" fill="none" stroke={accent.secondary} strokeWidth="1.8" />
              )}
              <text x="22" y="0" fill={item.ok ? '#E2E8F0' : '#64748B'} fontSize="10.5" fontFamily="monospace">
                {item.label}
              </text>
            </g>
          ))}
        </svg>
      );
    }

    if (p === 6) {
      // Phase 6: Tape-Out, Mask Lithography, 300mm Wafer Fabrication & Probe
      return (
        <svg viewBox="0 0 680 230" className="h-auto w-full" role="img" aria-label={activeStep.title}>
          <rect x="8" y="8" width="664" height="214" rx="12" fill="#0A0F1A" stroke="#1E293B" />
          <text x="26" y="34" fill="#94A3B8" fontSize="11" fontFamily="monospace">
            TAPE-OUT TO 300 MM SILICON WAFER · STAGE {stage.code}
          </text>
          {/* GDSII Mask Box */}
          <rect
            x="34"
            y="66"
            width="138"
            height="104"
            rx="10"
            fill={stepIndex === 0 ? accent.soft : '#111827'}
            stroke={stepIndex === 0 ? accent.primary : '#334155'}
            strokeWidth={stepIndex === 0 ? 2.2 : 1.2}
          />
          <text x="103" y="102" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="600">GDSII / OASIS</text>
          <text x="103" y="122" textAnchor="middle" fill={accent.secondary} fontSize="10" fontFamily="monospace">OPC &amp; Photomasks</text>
          <text x="103" y="144" textAnchor="middle" fill="#64748B" fontSize="9" fontFamily="monospace">80+ Mask Layers</text>

          <line x1="172" y1="118" x2="232" y2="118" stroke={stepIndex >= 1 ? accent.primary : '#334155'} strokeWidth="2.5" className={stepIndex >= 1 ? 'vlsi-flow-dash' : undefined} />

          {/* EUV Litho Box */}
          <rect
            x="234"
            y="66"
            width="148"
            height="104"
            rx="10"
            fill={stepIndex === 1 || stepIndex === 2 ? accent.soft : '#111827'}
            stroke={stepIndex === 1 || stepIndex === 2 ? accent.primary : '#334155'}
            strokeWidth={stepIndex === 1 || stepIndex === 2 ? 2.2 : 1.2}
          />
          <text x="308" y="96" textAnchor="middle" fill="#FFF" fontSize="12" fontWeight="600">Cleanroom Fab</text>
          <text x="308" y="116" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">EUV · Etch · Implant</text>
          <text x="308" y="136" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">CMP · Copper BEOL</text>
          <text x="308" y="156" textAnchor="middle" fill={accent.secondary} fontSize="9" fontFamily="monospace">1000+ Process Steps</text>

          <line x1="382" y1="118" x2="448" y2="118" stroke={stepIndex >= 2 ? accent.primary : '#334155'} strokeWidth="2.5" className={stepIndex >= 2 ? 'vlsi-flow-dash' : undefined} />

          {/* 300mm Wafer Circle with Die Grid */}
          <circle
            cx="548"
            cy="118"
            r="68"
            fill="#0F172A"
            stroke={stepIndex === 3 ? accent.primary : '#475569'}
            strokeWidth={stepIndex === 3 ? 2.5 : 1.5}
          />
          {[-36, -18, 0, 18, 36].map((dx) =>
            [-36, -18, 0, 18, 36].map((dy) => {
              if (dx * dx + dy * dy > 48 * 48) return null;
              const isBad = (dx === 18 && dy === -18) || (dx === -36 && dy === 18);
              return (
                <rect
                  key={`${dx}-${dy}`}
                  x={548 + dx - 7}
                  y={118 + dy - 7}
                  width="14"
                  height="14"
                  rx="2"
                  fill={stepIndex >= 3 ? (isBad ? '#E11D48' : '#10B981') : '#1E293B'}
                  stroke="#0B0F17"
                  strokeWidth="1"
                />
              );
            })
          )}
          <text x="548" y="204" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
            300 MM WAFER SORT MAP
          </text>
        </svg>
      );
    }

    // Phase 7: Packaging, ATE Testing & Silicon Validation
    const p7Nodes = [
      { x: 34, title: 'Saw & Bond', sub: 'Flip-Chip / BGA' },
      { x: 200, title: 'Encapsulate', sub: 'IHS & Solder Balls' },
      { x: 366, title: 'ATE Production', sub: 'Scan + Speed Bin' },
      { x: 532, title: 'EVB Bring-Up', sub: 'OS & Shmoo Signoff' },
    ];
    return (
      <svg viewBox="0 0 680 230" className="h-auto w-full" role="img" aria-label={activeStep.title}>
        <rect x="8" y="8" width="664" height="214" rx="12" fill="#0A0F1A" stroke="#1E293B" />
        <text x="26" y="34" fill="#94A3B8" fontSize="11" fontFamily="monospace">
          PACKAGING, ATE &amp; POST-SILICON VALIDATION · STAGE {stage.code}
        </text>
        {p7Nodes.map((n, idx) => {
          const active = idx === stepIndex;
          return (
            <g key={n.title}>
              {idx < p7Nodes.length - 1 && (
                <line
                  x1={n.x + 124}
                  y1={116}
                  x2={p7Nodes[idx + 1].x - 4}
                  y2={116}
                  stroke={idx < stepIndex ? accent.primary : '#334155'}
                  strokeWidth="2.5"
                  className={idx < stepIndex ? 'vlsi-flow-dash' : undefined}
                />
              )}
              <rect
                x={n.x}
                y={68}
                width="124"
                height="96"
                rx="10"
                fill={active ? accent.soft : '#111827'}
                stroke={active ? accent.primary : idx <= stepIndex ? '#475569' : '#1E293B'}
                strokeWidth={active ? 2.2 : 1.2}
              />
              <text x={n.x + 62} y={106} textAnchor="middle" fill={active ? '#FFF' : '#CBD5E1'} fontSize="12" fontWeight="600">
                {n.title}
              </text>
              <text x={n.x + 62} y={128} textAnchor="middle" fill={active ? accent.secondary : '#64748B'} fontSize="10" fontFamily="monospace">
                {n.sub}
              </text>
              <text x={n.x + 62} y={148} textAnchor="middle" fill="#64748B" fontSize="9" fontFamily="monospace">
                0{idx + 1} / 0{totalSteps}
              </text>
            </g>
          );
        })}
        <text x="34" y="200" fill="#A3E635" fontSize="10.5" fontFamily="monospace">
          FINAL RESULT: MASS-PRODUCTION QUALIFIED MICROCHIP READY FOR CUSTOMERS
        </text>
      </svg>
    );
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Animated Stage Flow Visualizer
          </span>
          <h3 className="text-base font-semibold text-white">
            Step {stepIndex + 1} of {totalSteps}: {activeStep.title}
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous visual step"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-700 bg-[#0B0F17] text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/15 px-3 text-xs font-medium text-amber-300 transition-colors hover:bg-amber-500/25"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next visual step"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-700 bg-[#0B0F17] text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay animation"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-700 bg-[#0B0F17] text-slate-400 transition-colors hover:border-slate-500 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-800/90 bg-[#0A0F1A]">
        {renderPhaseSvg()}
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-4">
        {steps.map((s, idx) => {
          const active = idx === stepIndex;
          return (
            <button
              key={s.title}
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIndex(idx);
              }}
              className={`cursor-pointer rounded-lg border px-2.5 py-2 text-left transition-colors ${
                active
                  ? 'border-amber-500/60 bg-amber-500/10 text-white'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <div className="font-mono text-[10px] text-amber-400">STEP 0{idx + 1}</div>
              <div className="mt-0.5 line-clamp-1 text-xs font-medium">{s.title}</div>
            </button>
          );
        })}
      </div>

      <div className="mt-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
        <p className="text-sm leading-relaxed text-slate-200">{activeStep.narration}</p>
        <p className="mt-2 border-t border-slate-800/80 pt-2 text-xs text-amber-300">
          <span className="font-mono font-semibold uppercase tracking-wide text-amber-400">
            Key Takeaway:{' '}
          </span>
          {activeStep.takeaway}
        </p>
      </div>
    </section>
  );
};
