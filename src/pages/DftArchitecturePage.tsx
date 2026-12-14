import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Cpu,
  GraduationCap,
  Info,
  Layers,
  ScanLine,
} from 'lucide-react';
import { DftSubnavHeader } from '../components/dft/DftSubnavHeader.tsx';
import type { DftMode, ScanInsertionRunResult } from '../types/dft.ts';

interface DftArchitecturePageProps {
  activeScanRun: ScanInsertionRunResult | null;
  onNavigate: (path: string) => void;
}

interface ArchComponentSpec {
  id: string;
  label: string;
  category: string;
  description: string;
  functionalRole: string;
  testRole: string;
  signalPins: string[];
}

const ARCH_COMPONENTS: ArchComponentSpec[] = [
  {
    id: 'func_logic',
    label: 'Combinational Functional Logic',
    category: 'User RTL Cone',
    description:
      'Standard logic gates (AND, OR, XOR, MUX, arithmetic) synthesized from RTL. Remains unmodified during Muxed-D scan insertion.',
    functionalRole: 'Computes next-state data (D) and primary outputs (PO) from primary inputs (PI) and current register state (Q).',
    testRole: 'Evaluated in a single Capture clock cycle (SE=0) between Scan Shift-In and Scan Shift-Out so ATPG sees pure combinational cones.',
    signalPins: ['PI', 'Q -> Logic -> D', 'PO'],
  },
  {
    id: 'orig_ff',
    label: 'Regular Flip-Flop (Pre-DFT)',
    category: 'Pre-Scan Sequential',
    description:
      'Standard D flip-flop (e.g., sky130_fd_sc_hd__dfxtp_1) without scan access. Difficult to initialize or observe directly from chip pins.',
    functionalRole: 'Captures D on rising CLK edge during normal chip operation.',
    testRole: 'Replaced one-for-one by a Muxed-D Scan Flip-Flop during real scan insertion.',
    signalPins: ['D', 'CLK', 'Q'],
  },
  {
    id: 'scan_ff',
    label: 'Muxed-D Scan Flip-Flop',
    category: 'DFT Sequential Cell',
    description:
      'Standard cell (e.g., sky130_fd_sc_hd__sdfxtp_1 / sdfrtp_1) combining a 2:1 test multiplexer with a D flip-flop.',
    functionalRole: 'When SE=0, selects D and behaves identically to the original functional flip-flop (with small MUX setup/area overhead).',
    testRole: 'When SE=1, selects SI (SCD) and connects serially to the previous scan cell Q output to form a shift register.',
    signalPins: ['D', 'SCD (SI)', 'SCE (SE)', 'CLK', 'Q (SO)'],
  },
  {
    id: 'si_port',
    label: 'Scan-In Port (SI)',
    category: 'Test Access Pin',
    description:
      'Dedicated or shared chip input pin feeding serial test vectors from Automatic Test Equipment (ATE) into the head of each scan chain.',
    functionalRole: 'Unused (or shared with a functional input pin via test-mode multiplexing).',
    testRole: 'Shifts stimulus bits serially into FF0 -> FF1 -> ... -> FFn-1 while SE = 1.',
    signalPins: ['sin_0', 'sin_1', '...'],
  },
  {
    id: 'so_port',
    label: 'Scan-Out Port (SO)',
    category: 'Test Access Pin',
    description:
      'Chip output pin driven by the Q output of the final scan flip-flop in a chain.',
    functionalRole: 'Unused (or shared with a functional output pin).',
    testRole: 'Streams captured internal register states out to the ATE comparator during Shift-Out (SE = 1).',
    signalPins: ['sout_0', 'sout_1', '...'],
  },
  {
    id: 'se_port',
    label: 'Scan Enable (SE / SCE)',
    category: 'Global Test Control',
    description:
      'High-fanout control signal routed to the select pin of every scan flip-flop multiplexer in the design.',
    functionalRole: 'Held at logic 0 during normal functional operation.',
    testRole: 'Asserted to 1 during Shift-In / Shift-Out cycles; de-asserted to 0 for 1 (or 2 for at-speed) Capture clock pulses.',
    signalPins: ['shift / scan_en -> SCE'],
  },
  {
    id: 'clk_mux',
    label: 'Test Clock / Functional Clock',
    category: 'Clock Control',
    description:
      'During test mode, internally generated/gated clocks are bypassed or controlled via a test clock source so ATE cleanly shifts and captures.',
    functionalRole: 'Normal PLL / functional clock tree drives sequential elements.',
    testRole: 'Test clock (and clock-gating override) ensures every scan flip-flop shifts reliably without hold-time races.',
    signalPins: ['func_clk', 'test_clk', 'test_mode'],
  },
  {
    id: 'atpg_io',
    label: 'ATPG Stimulus & Response Interface',
    category: 'Test Automation',
    description:
      'Automated test vectors specify primary input (PI) values + serial scan-load bits and compare primary outputs (PO) + serial scan-unload bits.',
    functionalRole: 'Not active on silicon during normal product operation.',
    testRole: 'Detects stuck-at and transition faults when observed response differs from fault-free golden response.',
    signalPins: ['ATPG Vector In', 'Expected Response Out'],
  },
];

export function DftArchitecturePage({
  activeScanRun,
  onNavigate,
}: DftArchitecturePageProps) {
  const [mode, setMode] = useState<DftMode>('educational');
  const [selectedId, setSelectedId] = useState<string>('scan_ff');

  const selectedSpec =
    ARCH_COMPONENTS.find((c) => c.id === selectedId) ?? ARCH_COMPONENTS[0];

  const hasRealScanRun = Boolean(
    activeScanRun && activeScanRun.status === 'success' && activeScanRun.chains.length > 0,
  );

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <DftSubnavHeader
        currentPath="/dft/architecture"
        onNavigate={onNavigate}
        title="DFT Architecture Viewer"
        subtitle="Explore how functional RTL registers transform into Muxed-D scan chains, test clocks, and ATPG access points."
        mode={mode}
        rightSlot={
          <div className="flex items-center rounded-md border border-slate-700 bg-[#11151E] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setMode('educational')}
              className={`flex cursor-pointer items-center gap-1.5 rounded px-3 py-1 font-medium whitespace-nowrap shrink-0 transition-colors ${
                mode === 'educational'
                  ? 'bg-cyan-500/20 text-cyan-200'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Educational Mode</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('implementation')}
              className={`flex cursor-pointer items-center gap-1.5 rounded px-3 py-1 font-medium whitespace-nowrap shrink-0 transition-colors ${
                mode === 'implementation'
                  ? 'bg-amber-500/20 text-amber-200'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>Implementation Mode</span>
            </button>
          </div>
        }
      />

      <div className="mx-auto max-w-[1600px] px-5 py-5">
        {mode === 'educational' ? (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* Interactive Conceptual SVG Diagram */}
            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
                    EDUCATIONAL CONCEPTUAL ARCHITECTURE
                  </span>
                  <h2 className="text-sm font-semibold text-slate-100">
                    Full-Scan Muxed-D Chip Architecture (Click Any Block to Inspect)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/dft/scan-chain-lab')}
                  className="flex cursor-pointer items-center gap-1.5 rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
                >
                  <ScanLine className="h-3.5 w-3.5" />
                  <span>Simulate Shift/Capture</span>
                </button>
              </div>

              <div className="mt-4 overflow-x-auto rounded border border-slate-800 bg-[#0B0E14] p-3">
                <svg
                  viewBox="0 0 880 420"
                  className="h-auto w-full min-w-[680px]"
                  role="img"
                  aria-label="Interactive DFT Full-Scan Architecture Diagram"
                >
                  <defs>
                    <marker id="arr-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#22D3EE" />
                    </marker>
                    <marker id="arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#60A5FA" />
                    </marker>
                    <marker id="arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#FBBF24" />
                    </marker>
                  </defs>

                  {/* ATPG Pattern Input Banner */}
                  <g
                    onClick={() => setSelectedId('atpg_io')}
                    className="cursor-pointer"
                  >
                    <rect
                      x={20}
                      y={24}
                      width={136}
                      height={74}
                      rx={6}
                      fill={selectedId === 'atpg_io' ? '#1E293B' : '#111622'}
                      stroke={selectedId === 'atpg_io' ? '#38BDF8' : '#334155'}
                      strokeWidth={selectedId === 'atpg_io' ? 2 : 1.2}
                    />
                    <text x={88} y={50} textAnchor="middle" fill="#38BDF8" fontSize="10" fontFamily="monospace">
                      ATE / ATPG
                    </text>
                    <text x={88} y={68} textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="600">
                      Pattern Stimulus
                    </text>
                    <text x={88} y={84} textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">
                      PI + Serial SI Bits
                    </text>
                  </g>

                  {/* Scan-In Port */}
                  <g onClick={() => setSelectedId('si_port')} className="cursor-pointer">
                    <rect
                      x={20}
                      y={162}
                      width={116}
                      height={50}
                      rx={6}
                      fill={selectedId === 'si_port' ? '#164E63' : '#0F1A24'}
                      stroke="#22D3EE"
                      strokeWidth={selectedId === 'si_port' ? 2.2 : 1.3}
                    />
                    <text x={78} y={184} textAnchor="middle" fill="#67E8F9" fontSize="11" fontFamily="monospace" fontWeight="700">
                      Scan-In (SI)
                    </text>
                    <text x={78} y={200} textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">
                      Test Access Pin
                    </text>
                  </g>

                  {/* Scan Enable Control */}
                  <g onClick={() => setSelectedId('se_port')} className="cursor-pointer">
                    <rect
                      x={20}
                      y={242}
                      width={116}
                      height={50}
                      rx={6}
                      fill={selectedId === 'se_port' ? '#451A03' : '#181410'}
                      stroke="#FBBF24"
                      strokeWidth={selectedId === 'se_port' ? 2.2 : 1.3}
                    />
                    <text x={78} y={264} textAnchor="middle" fill="#FCD34D" fontSize="11" fontFamily="monospace" fontWeight="700">
                      Scan Enable (SE)
                    </text>
                    <text x={78} y={280} textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">
                      0=Func · 1=Shift
                    </text>
                  </g>

                  {/* Clock Controller */}
                  <g onClick={() => setSelectedId('clk_mux')} className="cursor-pointer">
                    <rect
                      x={20}
                      y={322}
                      width={155}
                      height={64}
                      rx={6}
                      fill={selectedId === 'clk_mux' ? '#1E293B' : '#111622'}
                      stroke={selectedId === 'clk_mux' ? '#60A5FA' : '#334155'}
                      strokeWidth={selectedId === 'clk_mux' ? 2 : 1.2}
                    />
                    <text x={97} y={346} textAnchor="middle" fill="#93C5FD" fontSize="10.5" fontFamily="monospace" fontWeight="600">
                      Clock MUX
                    </text>
                    <text x={97} y={364} textAnchor="middle" fill="#CBD5E1" fontSize="9.5">
                      Func CLK / Test CLK
                    </text>
                    <text x={97} y={378} textAnchor="middle" fill="#64748B" fontSize="8.5" fontFamily="monospace">
                      Gating Bypass in Test
                    </text>
                  </g>

                  {/* Combinational Logic Cloud 1 */}
                  <g onClick={() => setSelectedId('func_logic')} className="cursor-pointer">
                    <rect
                      x={208}
                      y={32}
                      width={200}
                      height={84}
                      rx={8}
                      fill={selectedId === 'func_logic' ? '#172554' : '#111827'}
                      stroke="#3B82F6"
                      strokeWidth={selectedId === 'func_logic' ? 2.2 : 1.4}
                    />
                    <text x={308} y={62} textAnchor="middle" fill="#93C5FD" fontSize="11" fontWeight="600">
                      Combinational Logic Cone A
                    </text>
                    <text x={308} y={80} textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
                      Next-State Functional Gates
                    </text>
                    <text x={308} y={98} textAnchor="middle" fill="#60A5FA" fontSize="9" fontFamily="monospace">
                      Drives Functional D Pins
                    </text>
                  </g>

                  {/* Combinational Logic Cloud 2 */}
                  <g onClick={() => setSelectedId('func_logic')} className="cursor-pointer">
                    <rect
                      x={462}
                      y={32}
                      width={200}
                      height={84}
                      rx={8}
                      fill={selectedId === 'func_logic' ? '#172554' : '#111827'}
                      stroke="#3B82F6"
                      strokeWidth={selectedId === 'func_logic' ? 2.2 : 1.4}
                    />
                    <text x={562} y={62} textAnchor="middle" fill="#93C5FD" fontSize="11" fontWeight="600">
                      Combinational Logic Cone B
                    </text>
                    <text x={562} y={80} textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
                      Output / Feedback Cone
                    </text>
                    <text x={562} y={98} textAnchor="middle" fill="#60A5FA" fontSize="9" fontFamily="monospace">
                      Observed at PO &amp; SFFs
                    </text>
                  </g>

                  {/* 3 Muxed-D Scan Flip-Flops in Chain */}
                  {[0, 1, 2].map((idx) => {
                    const x = 205 + idx * 170;
                    const y = 160;
                    return (
                      <g
                        key={idx}
                        onClick={() => setSelectedId('scan_ff')}
                        className="cursor-pointer"
                      >
                        <rect
                          x={x}
                          y={y}
                          width={132}
                          height={92}
                          rx={6}
                          fill={selectedId === 'scan_ff' ? '#132238' : '#121824'}
                          stroke={selectedId === 'scan_ff' ? '#22D3EE' : '#38BDF8'}
                          strokeWidth={selectedId === 'scan_ff' ? 2.2 : 1.4}
                        />
                        {/* 2:1 MUX visual box inside SFF */}
                        <rect
                          x={x + 8}
                          y={y + 18}
                          width={34}
                          height={52}
                          rx={3}
                          fill="#0B0E14"
                          stroke="#FBBF24"
                          strokeWidth={1}
                        />
                        <text x={x + 25} y={y + 34} textAnchor="middle" fill="#60A5FA" fontSize="8.5" fontFamily="monospace">
                          0:D
                        </text>
                        <text x={x + 25} y={y + 52} textAnchor="middle" fill="#22D3EE" fontSize="8.5" fontFamily="monospace">
                          1:SI
                        </text>
                        <text x={x + 25} y={y + 66} textAnchor="middle" fill="#FBBF24" fontSize="8" fontFamily="monospace">
                          MUX
                        </text>
                        {/* DFF box inside SFF */}
                        <rect
                          x={x + 52}
                          y={y + 18}
                          width={70}
                          height={52}
                          rx={3}
                          fill="#0B0E14"
                          stroke="#475569"
                          strokeWidth={1}
                        />
                        <text x={x + 87} y={y + 38} textAnchor="middle" fill="#E2E8F0" fontSize="10" fontFamily="monospace" fontWeight="700">
                          SFF_{idx}
                        </text>
                        <text x={x + 87} y={y + 54} textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="monospace">
                          Q / SO
                        </text>
                        <text x={x + 66} y={y + 84} textAnchor="middle" fill="#64748B" fontSize="8.5" fontFamily="monospace">
                          sdfxtp_1
                        </text>
                      </g>
                    );
                  })}

                  {/* Pre-DFT Regular FF Reference Inset */}
                  <g onClick={() => setSelectedId('orig_ff')} className="cursor-pointer">
                    <rect
                      x={250}
                      y={322}
                      width={240}
                      height={64}
                      rx={6}
                      fill={selectedId === 'orig_ff' ? '#1E293B' : '#0E121B'}
                      stroke={selectedId === 'orig_ff' ? '#94A3B8' : '#334155'}
                      strokeDasharray="4 3"
                      strokeWidth={1.3}
                    />
                    <text x={370} y={346} textAnchor="middle" fill="#CBD5E1" fontSize="10" fontFamily="monospace">
                      Pre-DFT Regular FF (dfxtp_1)
                    </text>
                    <text x={370} y={364} textAnchor="middle" fill="#64748B" fontSize="9">
                      Replaced during Scan Insertion → SFF_0..2
                    </text>
                  </g>

                  {/* Scan-Out Port */}
                  <g onClick={() => setSelectedId('so_port')} className="cursor-pointer">
                    <rect
                      x={736}
                      y={162}
                      width={124}
                      height={50}
                      rx={6}
                      fill={selectedId === 'so_port' ? '#164E63' : '#0F1A24'}
                      stroke="#22D3EE"
                      strokeWidth={selectedId === 'so_port' ? 2.2 : 1.3}
                    />
                    <text x={798} y={184} textAnchor="middle" fill="#67E8F9" fontSize="11" fontFamily="monospace" fontWeight="700">
                      Scan-Out (SO)
                    </text>
                    <text x={798} y={200} textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">
                      Serial Response
                    </text>
                  </g>

                  {/* Response Comparator */}
                  <g onClick={() => setSelectedId('atpg_io')} className="cursor-pointer">
                    <rect
                      x={724}
                      y={24}
                      width={136}
                      height={74}
                      rx={6}
                      fill={selectedId === 'atpg_io' ? '#1E293B' : '#111622'}
                      stroke={selectedId === 'atpg_io' ? '#38BDF8' : '#334155'}
                      strokeWidth={selectedId === 'atpg_io' ? 2 : 1.2}
                    />
                    <text x={792} y={50} textAnchor="middle" fill="#38BDF8" fontSize="10" fontFamily="monospace">
                      TEST RESPONSE
                    </text>
                    <text x={792} y={68} textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="600">
                      ATE Comparator
                    </text>
                    <text x={792} y={84} textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">
                      PO + Unloaded SO
                    </text>
                  </g>

                  {/* Wires: Scan Path (Cyan) */}
                  <line x1={136} y1={187} x2={202} y2={187} stroke="#22D3EE" strokeWidth={2} markerEnd="url(#arr-cyan)" />
                  <line x1={337} y1={204} x2={372} y2={204} stroke="#22D3EE" strokeWidth={2} markerEnd="url(#arr-cyan)" />
                  <line x1={507} y1={204} x2={542} y2={204} stroke="#22D3EE" strokeWidth={2} markerEnd="url(#arr-cyan)" />
                  <line x1={677} y1={187} x2={733} y2={187} stroke="#22D3EE" strokeWidth={2} markerEnd="url(#arr-cyan)" />

                  {/* Wires: Functional Path (Blue) */}
                  <line x1={156} y1={60} x2={204} y2={60} stroke="#60A5FA" strokeWidth={1.6} markerEnd="url(#arr-blue)" />
                  <line x1={270} y1={116} x2={270} y2={157} stroke="#60A5FA" strokeWidth={1.5} markerEnd="url(#arr-blue)" />
                  <line x1={408} y1={74} x2={458} y2={74} stroke="#60A5FA" strokeWidth={1.5} markerEnd="url(#arr-blue)" />
                  <line x1={440} y1={116} x2={440} y2={157} stroke="#60A5FA" strokeWidth={1.5} markerEnd="url(#arr-blue)" />
                  <line x1={610} y1={116} x2={610} y2={157} stroke="#60A5FA" strokeWidth={1.5} markerEnd="url(#arr-blue)" />
                  <line x1={662} y1={60} x2={720} y2={60} stroke="#60A5FA" strokeWidth={1.6} markerEnd="url(#arr-blue)" />

                  {/* Wire: SE Bus (Amber) */}
                  <path
                    d="M 136 268 L 570 268 L 570 254 M 230 268 L 230 254 M 400 268 L 400 254"
                    fill="none"
                    stroke="#FBBF24"
                    strokeWidth={1.5}
                  />

                  {/* Wire: Clock Bus */}
                  <path
                    d="M 175 354 L 220 354 L 220 296 L 635 296 L 635 254 M 292 296 L 292 254 M 462 296 L 462 254"
                    fill="none"
                    stroke="#64748B"
                    strokeWidth={1.3}
                    strokeDasharray="4 2"
                  />
                </svg>

                <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-slate-800 pt-2.5 font-mono text-[11px] text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <span className="h-0.5 w-4 bg-cyan-400" />
                    Scan Shift Path (SI → SFF → SO)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-0.5 w-4 bg-blue-400" />
                    Functional Data Path (PI → Logic → D)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-0.5 w-4 bg-amber-400" />
                    Scan Enable Bus (SE)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-0.5 w-4 border-t border-dashed border-slate-400" />
                    Clock Distribution (CLK)
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Component Inspector */}
            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 xl:col-span-4">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <Info className="h-4 w-4 text-cyan-400" />
                <h2 className="text-sm font-semibold text-slate-100">Component Inspector</h2>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {ARCH_COMPONENTS.map((comp) => (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => setSelectedId(comp.id)}
                    className={`cursor-pointer rounded border px-2 py-1 text-[11px] font-medium transition-colors ${
                      comp.id === selectedSpec.id
                        ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                        : 'border-slate-800 bg-[#0B0E14] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {comp.label.split(' (')[0]}
                  </button>
                ))}
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-400">
                    {selectedSpec.category}
                  </div>
                  <h3 className="mt-0.5 text-sm font-semibold text-slate-100">
                    {selectedSpec.label}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {selectedSpec.description}
                  </p>
                </div>

                <div className="rounded border border-slate-800 bg-[#0B0E14] p-3 text-xs">
                  <div className="font-mono text-[10px] uppercase text-blue-400">
                    Functional Mode Behavior (SE = 0)
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-300">
                    {selectedSpec.functionalRole}
                  </p>
                </div>

                <div className="rounded border border-cyan-500/30 bg-[#0B0E14] p-3 text-xs">
                  <div className="font-mono text-[10px] uppercase text-cyan-400">
                    Scan Test Mode Behavior (SE = 1)
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-300">{selectedSpec.testRole}</p>
                </div>

                <div>
                  <div className="font-mono text-[10px] uppercase text-slate-500">
                    Key Pins / Signals
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {selectedSpec.signalPins.map((pin) => (
                      <span
                        key={pin}
                        className="rounded border border-slate-700 bg-[#0B0E14] px-2 py-0.5 font-mono text-[11px] text-slate-200"
                      >
                        {pin}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Implementation Mode: Strictly Real Tool-Generated or Imported Scan Chains */
          <div className="rounded-lg border border-amber-500/30 bg-[#11151E] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                  IMPLEMENTATION MODE — REAL SCAN-INSERTED NETLIST TOPOLOGY
                </span>
                <h2 className="mt-0.5 text-sm font-semibold text-slate-100">
                  {hasRealScanRun
                    ? `${activeScanRun!.lineage.topModule} · ${activeScanRun!.chains.length} Real Scan Chain(s)`
                    : 'No Tool-Generated Scan-Inserted Design Active'}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/dft/scan-insertion')}
                  className="flex cursor-pointer items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 whitespace-nowrap shrink-0"
                >
                  <span>Go to Scan Insertion</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                {hasRealScanRun && (
                  <button
                    type="button"
                    onClick={() => onNavigate('/dft/scan-chain-viewer')}
                    className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-[#171C28] px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Open Chain Viewer</span>
                  </button>
                )}
              </div>
            </div>

            {!hasRealScanRun ? (
              <div className="mt-5 flex flex-col items-center justify-center rounded border border-dashed border-slate-700 bg-[#0B0E14] px-6 py-12 text-center">
                <AlertTriangle className="h-8 w-8 text-amber-400" />
                <h3 className="mt-3 text-sm font-semibold text-slate-100">
                  No Real Scan-Inserted Netlist Loaded
                </h3>
                <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-400">
                  Implementation Mode displays only genuine scan flip-flops, SI/SO ports, and clock connections extracted from a real scan-inserted gate-level Verilog netlist. Run Scan Insertion (when Fault/Yosys and SKY130A are installed) or import an externally generated scan-inserted Verilog netlist.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('/dft/scan-insertion')}
                    className="cursor-pointer rounded bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                  >
                    Open Scan Insertion / Import Netlist
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('educational')}
                    className="cursor-pointer rounded border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20"
                  >
                    Switch Back to Educational Mode
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                    <div className="font-mono text-[10px] uppercase text-slate-500">Tool Engine</div>
                    <div className="mt-1 font-mono text-xs font-semibold text-slate-200">
                      {activeScanRun!.toolName ?? 'External Import'}
                    </div>
                  </div>
                  <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                    <div className="font-mono text-[10px] uppercase text-slate-500">Scan Chains</div>
                    <div className="mt-1 font-mono text-sm font-semibold text-cyan-300 tabular-nums">
                      {activeScanRun!.chains.length}
                    </div>
                  </div>
                  <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                    <div className="font-mono text-[10px] uppercase text-slate-500">Stitched Scan Cells</div>
                    <div className="mt-1 font-mono text-sm font-semibold text-emerald-300 tabular-nums">
                      {activeScanRun!.insertedScanCellCount}
                    </div>
                  </div>
                  <div className="rounded border border-slate-800 bg-[#0B0E14] p-3">
                    <div className="font-mono text-[10px] uppercase text-slate-500">Source Synthesis Run</div>
                    <div className="mt-1 font-mono text-xs text-slate-300 truncate">
                      {activeScanRun!.lineage.synthesisRunId}
                    </div>
                  </div>
                </div>

                {activeScanRun!.chains.map((chain) => (
                  <div
                    key={chain.chainId}
                    className="rounded border border-slate-800 bg-[#0B0E14] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                      <span className="font-semibold text-cyan-300">
                        {chain.chainId} ({chain.length} cells)
                      </span>
                      <span className="text-slate-400">
                        SI: {chain.scanInPort} · SO: {chain.scanOutPort} · SE: {chain.scanEnablePort} · CLK: {chain.clockNet}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-2">
                      <div className="rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1.5 font-mono text-[11px] text-cyan-200 shrink-0">
                        SI ({chain.scanInPort})
                      </div>
                      {chain.cells.map((cell) => (
                        <div key={cell.instanceName} className="flex items-center gap-2 shrink-0">
                          <span className="font-mono text-cyan-400">→</span>
                          <div className="rounded border border-slate-700 bg-[#131926] px-2.5 py-1.5 font-mono text-[11px]">
                            <div className="font-semibold text-slate-100">{cell.instanceName}</div>
                            <div className="text-[10px] text-slate-400">{cell.cellType}</div>
                          </div>
                        </div>
                      ))}
                      <span className="font-mono text-cyan-400">→</span>
                      <div className="rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1.5 font-mono text-[11px] text-cyan-200 shrink-0">
                        SO ({chain.scanOutPort})
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
