import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Cpu,
  Maximize2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  convertCombinationalVerilogToCircuitGraph,
  type ParsedModuleInterface,
} from '../../utils/hdlAnalyzer.ts';
import type { CircuitGraph } from '../../engine/digitalLogic/types.ts';
import { EmptyState } from '../ui/EmptyState.tsx';

interface SchematicViewerProps {
  parsedModule: ParsedModuleInterface | null;
  isOutdated: boolean;
  highlightedSignal: string | null;
  onSelectSignal: (signalName: string, line: number) => void;
  yosysInstalled: boolean;
  onOpenInCircuitStudio?: (graph: CircuitGraph, title: string) => void;
}

export const SchematicViewer: React.FC<SchematicViewerProps> = ({
  parsedModule,
  isOutdated,
  highlightedSignal,
  onSelectSignal,
  yosysInstalled,
  onOpenInCircuitStudio,
}) => {
  const [zoom, setZoom] = useState(1);

  const inputs = parsedModule?.ports.filter((p) => p.direction === 'input') ?? [];
  const outputs = parsedModule?.ports.filter((p) => p.direction !== 'input') ?? [];
  const maxPorts = Math.max(inputs.length, outputs.length, 1);
  const blockHeight = Math.max(150, 56 + maxPorts * 34);

  const convertibleCircuitGraph = useMemo(() => {
    if (!parsedModule) return null;
    return convertCombinationalVerilogToCircuitGraph(parsedModule);
  }, [parsedModule]);

  return (
    <div className="flex h-full min-h-[300px] min-w-0 flex-col overflow-hidden rounded-xl border border-slate-800/80 bg-[#131720]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-3 py-2">
        <div className="min-w-0">
          <h3 className="truncate font-display text-xs font-semibold text-slate-100">
            Module &amp; RTL Inspector
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
            aria-label="Zoom out"
            title="Zoom out"
            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
            aria-label="Zoom in"
            title="Zoom in"
            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Fit to screen"
            title="Fit to screen"
            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {isOutdated && (
        <div className="flex items-center gap-2 border-b border-amber-500/30 bg-amber-950/30 px-3 py-1.5 text-[11px] text-amber-300">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            Showing last valid interface (outdated until syntax errors are fixed).
          </span>
        </div>
      )}

      <div className="flex-1 overflow-auto bg-[#0B0E14] p-3">
        {!parsedModule ? (
          <div className="flex h-full items-center justify-center">
            <EmptyState
              title="No valid RTL module parsed"
              description="Write a Verilog module header (module ... endmodule) to inspect its live ports, signals, and structural circuit bridge."
            />
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            {/* Code-to-Circuit Action */}
            {convertibleCircuitGraph && onOpenInCircuitStudio ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-sky-500/30 bg-sky-950/20 px-2.5 py-2">
                <div className="min-w-0">
                  <div className="font-semibold text-sky-300">
                    Combinational Gate Logic Detected
                  </div>
                  <div className="truncate text-[11px] text-slate-400">
                    Convert {parsedModule.moduleName} directly to Circuit Design Studio
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenInCircuitStudio(convertibleCircuitGraph, parsedModule.moduleName)
                  }
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-500 whitespace-nowrap"
                >
                  <span>Open Circuit</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <div className="flex items-start gap-2 rounded-lg border border-slate-800 bg-[#131720] px-2.5 py-2 text-[11px] text-slate-400">
                <Cpu className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                <span>
                  {yosysInstalled
                    ? 'Yosys RTL netlist viewer ready.'
                    : 'Full behavioral/sequential gate-level schematic synthesis is marked Planned (requires Yosys backend). Live port interface and signals are shown below.'}
                </span>
              </div>
            )}

            {/* SVG RTL Module Block */}
            <div className="overflow-auto rounded-lg border border-slate-800 bg-[#0E131D] p-2">
              <svg
                viewBox={`0 0 460 ${blockHeight + 40}`}
                style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}
                className="h-auto w-full min-w-[300px] transition-transform duration-150"
                role="img"
                aria-label={`Parsed RTL port interface for ${parsedModule.moduleName}`}
              >
                <rect
                  x="130"
                  y="20"
                  width="200"
                  height={blockHeight}
                  rx="10"
                  fill="#131720"
                  stroke="#3B82F6"
                  strokeWidth="1.5"
                />
                <text
                  x="230"
                  y="44"
                  textAnchor="middle"
                  fill="#F1F5F9"
                  fontSize="12"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                >
                  {parsedModule.moduleName}
                </text>

                {inputs.map((port, idx) => {
                  const y = 74 + idx * 32;
                  const active = highlightedSignal === port.name;
                  return (
                    <g
                      key={port.name}
                      onClick={() => onSelectSignal(port.name, port.line)}
                      className="cursor-pointer"
                    >
                      <line
                        x1="30"
                        y1={y}
                        x2="130"
                        y2={y}
                        stroke={active ? '#38BDF8' : '#475569'}
                        strokeWidth={active ? '2.5' : '1.5'}
                      />
                      <text
                        x="32"
                        y={y - 6}
                        fill={active ? '#38BDF8' : '#94A3B8'}
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {port.name} {port.width !== '1-bit' ? port.width : ''}
                      </text>
                      <circle cx="130" cy={y} r="3.5" fill={active ? '#38BDF8' : '#3B82F6'} />
                    </g>
                  );
                })}

                {outputs.map((port, idx) => {
                  const y = 74 + idx * 32;
                  const active = highlightedSignal === port.name;
                  return (
                    <g
                      key={port.name}
                      onClick={() => onSelectSignal(port.name, port.line)}
                      className="cursor-pointer"
                    >
                      <line
                        x1="330"
                        y1={y}
                        x2="430"
                        y2={y}
                        stroke={active ? '#38BDF8' : '#475569'}
                        strokeWidth={active ? '2.5' : '1.5'}
                      />
                      <text
                        x="338"
                        y={y - 6}
                        fill={active ? '#38BDF8' : '#94A3B8'}
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {port.name} {port.width !== '1-bit' ? port.width : ''}
                      </text>
                      <circle cx="330" cy={y} r="3.5" fill={active ? '#38BDF8' : '#06B6D4'} />
                    </g>
                  );
                })}

                <text
                  x="230"
                  y={blockHeight - 4}
                  textAnchor="middle"
                  fill="#64748B"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {inputs.length} IN · {outputs.length} OUT
                </text>
              </svg>
            </div>

            {/* Port Table */}
            <div className="space-y-1">
              <p className="text-[11px] font-medium text-slate-400">Module Ports</p>
              <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#131720]">
                {parsedModule.ports.length === 0 ? (
                  <p className="px-2.5 py-2 text-[11px] text-slate-500">No ports declared.</p>
                ) : (
                  <div className="divide-y divide-slate-800/70">
                    {parsedModule.ports.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => onSelectSignal(p.name, p.line)}
                        className={`flex w-full cursor-pointer items-center justify-between px-2.5 py-1.5 text-left font-mono text-[11px] hover:bg-slate-800/50 ${
                          highlightedSignal === p.name ? 'bg-blue-600/15 text-sky-300' : 'text-slate-300'
                        }`}
                      >
                        <span className="truncate">{p.name}</span>
                        <span className="shrink-0 text-[10px] text-slate-400">
                          {p.direction} {p.width}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Sub-module Instantiations */}
            {parsedModule.instantiations.length > 0 && (
              <div className="space-y-1">
                <p className="text-[11px] font-medium text-slate-400">
                  Sub-Module Instantiations
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {parsedModule.instantiations.map((inst) => (
                    <button
                      key={`${inst.instanceName}-${inst.line}`}
                      type="button"
                      onClick={() => onSelectSignal(inst.instanceName, inst.line)}
                      className="cursor-pointer rounded border border-slate-800 bg-[#131720] px-2 py-1 font-mono text-[11px] text-slate-300 hover:border-slate-700"
                    >
                      {inst.moduleType} {inst.instanceName}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Internal Signals */}
            {parsedModule.signals.length > 0 && (
              <div className="space-y-1">
                <p className="text-[11px] font-medium text-slate-400">
                  Declared Internal Signals
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {parsedModule.signals.map((sig) => (
                    <button
                      key={`${sig.name}-${sig.line}`}
                      type="button"
                      onClick={() => onSelectSignal(sig.name, sig.line)}
                      className={`cursor-pointer rounded border px-2 py-1 font-mono text-[11px] transition-colors ${
                        highlightedSignal === sig.name
                          ? 'border-sky-400 bg-sky-950/40 text-sky-300'
                          : 'border-slate-800 bg-[#131720] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {sig.kind} {sig.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
