import React, { useEffect } from 'react';
import {
  Handle,
  Position,
  useUpdateNodeInternals,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import {
  getComponentDefinition,
  isBasicGateType,
} from '../../engine/circuitStudio/catalog.ts';
import type {
  RotationDegrees,
  StudioComponentProperties,
  StudioComponentType,
  StudioPinSpec,
} from '../../engine/circuitStudio/types.ts';
import type { LogicBit, SignalState } from '../../engine/digitalLogic/types.ts';
import { GateSymbolSvg } from '../digitalLogic/GateSymbolSvg.tsx';

export interface StudioFlowNodeData extends Record<string, unknown> {
  componentType: StudioComponentType;
  name: string;
  rotation: RotationDegrees;
  properties: StudioComponentProperties;
  pinValues: Record<string, SignalState>;
  hasNodeError: boolean;
  errorPins: string[];
  onToggleSwitch?: (nodeId: string) => void;
}

export type StudioFlowNode = Node<StudioFlowNodeData>;

function formatSignal(val: SignalState): string {
  if (val === 1) return '1';
  if (val === 0) return '0';
  return '?';
}

function pinHandleColor(hasError: boolean, val: SignalState, planned: boolean): string {
  if (planned) return '!bg-amber-500 !border-amber-200';
  if (hasError) return '!bg-rose-500 !border-rose-200';
  if (val === 1) return '!bg-sky-400 !border-sky-100';
  if (val === 0) return '!bg-slate-500 !border-slate-300';
  return '!bg-amber-400 !border-amber-100';
}

function getEdgePosition(direction: 'input' | 'output', rotation: RotationDegrees): Position {
  if (direction === 'input') {
    switch (rotation) {
      case 90:
        return Position.Top;
      case 180:
        return Position.Right;
      case 270:
        return Position.Bottom;
      default:
        return Position.Left;
    }
  }
  switch (rotation) {
    case 90:
      return Position.Bottom;
    case 180:
      return Position.Left;
    case 270:
      return Position.Top;
    default:
      return Position.Right;
  }
}

function getHandleOffsetStyle(index: number, total: number, pos: Position): React.CSSProperties {
  const pct = total <= 1 ? 52 : Math.round(((index + 1) / (total + 1)) * 100);
  if (pos === Position.Left || pos === Position.Right) {
    return { top: `${pct}%` };
  }
  return { left: `${pct}%` };
}

function renderLedLampClass(
  val: SignalState,
  hasError: boolean,
  ledColor: StudioComponentProperties['ledColor'],
): string {
  if (hasError || val === null) {
    return 'border-rose-400 bg-rose-950/60 shadow-none';
  }
  if (val === 0) {
    return 'border-slate-600 bg-slate-900 shadow-inner';
  }
  if (ledColor === 'cyan') {
    return 'border-cyan-300 bg-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.65)]';
  }
  if (ledColor === 'amber') {
    return 'border-amber-300 bg-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.65)]';
  }
  return 'border-emerald-300 bg-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.65)]';
}

export const StudioComponentNodeView: React.FC<NodeProps<StudioFlowNode>> = ({
  id,
  data,
  selected,
}) => {
  const updateNodeInternals = useUpdateNodeInternals();
  const def = getComponentDefinition(data.componentType);
  const rotation: RotationDegrees = data.rotation ?? 0;

  useEffect(() => {
    updateNodeInternals(id);
  }, [id, rotation, updateNodeInternals]);

  const inputPins: StudioPinSpec[] = def.pins.filter((p) => p.direction === 'input');
  const outputPins: StudioPinSpec[] = def.pins.filter((p) => p.direction === 'output');

  const inputPos = getEdgePosition('input', rotation);
  const outputPos = getEdgePosition('output', rotation);

  const isPlanned = !def.supported;

  const borderClass = isPlanned
    ? 'border-dashed border-amber-500/70 bg-[#181510]'
    : data.hasNodeError
      ? 'border-rose-500 ring-1 ring-rose-500/40 bg-[#131720]'
      : selected
        ? 'border-sky-400 ring-1 ring-sky-400/40 bg-[#131720]'
        : 'border-slate-700 hover:border-slate-600 bg-[#131720]';

  const renderHandles = () => (
    <>
      {inputPins.map((pin, idx) => (
        <Handle
          key={`in-${pin.id}`}
          id={pin.id}
          type="target"
          position={inputPos}
          style={getHandleOffsetStyle(idx, inputPins.length, inputPos)}
          className={`!h-3 !w-3 !border-2 ${pinHandleColor(
            data.errorPins.includes(pin.id),
            data.pinValues[pin.id] ?? null,
            isPlanned,
          )}`}
        />
      ))}
      {outputPins.map((pin, idx) => (
        <Handle
          key={`out-${pin.id}`}
          id={pin.id}
          type="source"
          position={outputPos}
          style={getHandleOffsetStyle(idx, outputPins.length, outputPos)}
          className={`!h-3 !w-3 !border-2 ${pinHandleColor(
            data.errorPins.includes(pin.id),
            data.pinValues[pin.id] ?? null,
            isPlanned,
          )}`}
        />
      ))}
    </>
  );

  // 1. Input Switch
  if (data.componentType === 'INPUT_SWITCH') {
    const bit: LogicBit = data.properties.switchValue === 1 ? 1 : 0;
    return (
      <div className={`min-w-[132px] rounded-lg border px-3 py-2 shadow-lg transition-colors ${borderClass}`}>
        {renderHandles()}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Switch
          </span>
          <span className="max-w-[78px] truncate font-mono text-xs font-bold text-slate-100">
            {data.name}
          </span>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            data.onToggleSwitch?.(id);
          }}
          className={`nodrag nopan mt-2 w-full cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs font-bold transition-colors ${
            bit === 1
              ? 'border-sky-400 bg-sky-500/20 text-sky-300 hover:bg-sky-500/30'
              : 'border-slate-700 bg-[#0B0E14] text-slate-300 hover:border-slate-500'
          }`}
          title="Click to toggle 0/1"
        >
          {bit === 1 ? 'HIGH (1)' : 'LOW (0)'}
        </button>
      </div>
    );
  }

  // 2. Constant Logic 0 / Logic 1
  if (data.componentType === 'LOGIC_0' || data.componentType === 'LOGIC_1') {
    const isOne = data.componentType === 'LOGIC_1';
    return (
      <div className={`min-w-[116px] rounded-lg border px-3 py-2 shadow-lg transition-colors ${borderClass}`}>
        {renderHandles()}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Const
          </span>
          <span className="max-w-[68px] truncate font-mono text-xs font-bold text-slate-100">
            {data.name}
          </span>
        </div>
        <div
          className={`mt-1.5 rounded border px-2 py-1 text-center font-mono text-xs font-bold ${
            isOne
              ? 'border-sky-500/50 bg-sky-500/15 text-sky-300'
              : 'border-slate-700 bg-[#0B0E14] text-slate-300'
          }`}
        >
          {isOne ? '1 (VDD)' : '0 (GND)'}
        </div>
      </div>
    );
  }

  // 3. LED Output
  if (data.componentType === 'LED') {
    const val = data.pinValues['in'] ?? null;
    const hasErr = data.hasNodeError || data.errorPins.includes('in');
    return (
      <div className={`min-w-[130px] rounded-lg border px-3 py-2 shadow-lg transition-colors ${borderClass}`}>
        {renderHandles()}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            LED
          </span>
          <span className="max-w-[78px] truncate font-mono text-xs font-bold text-slate-100">
            {data.name}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-center gap-2.5 rounded-md border border-slate-800 bg-[#0B0E14] px-2.5 py-1.5">
          <span
            className={`h-4 w-4 shrink-0 rounded-full border-2 transition-all ${renderLedLampClass(
              val,
              hasErr,
              data.properties.ledColor,
            )}`}
            aria-hidden="true"
          />
          <span
            className={`font-mono text-xs font-bold ${
              hasErr || val === null
                ? 'text-rose-300'
                : val === 1
                  ? 'text-emerald-300'
                  : 'text-slate-400'
            }`}
          >
            {val === 1 ? 'ON (1)' : val === 0 ? 'OFF (0)' : 'ERR (?)'}
          </span>
        </div>
      </div>
    );
  }

  // 4. Output Indicator & Digital Probe
  if (data.componentType === 'OUTPUT_INDICATOR' || data.componentType === 'DIGITAL_PROBE') {
    const val = data.pinValues['in'] ?? null;
    const hasErr = data.hasNodeError || data.errorPins.includes('in');
    const isProbe = data.componentType === 'DIGITAL_PROBE';
    return (
      <div className={`min-w-[132px] rounded-lg border px-3 py-2 shadow-lg transition-colors ${borderClass}`}>
        {renderHandles()}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {isProbe ? 'Probe' : 'Output'}
          </span>
          <span className="max-w-[76px] truncate font-mono text-xs font-bold text-slate-100">
            {data.name}
          </span>
        </div>
        <div
          className={`mt-2 rounded-md border py-1 text-center font-mono text-xs font-bold ${
            hasErr || val === null
              ? 'border-rose-500/40 bg-rose-950/30 text-rose-300'
              : val === 1
                ? 'border-emerald-500/50 bg-emerald-950/40 text-emerald-300'
                : 'border-slate-700 bg-[#0B0E14] text-slate-400'
          }`}
        >
          {val === 1 ? '1 (HIGH)' : val === 0 ? '0 (LOW)' : '? (ERR)'}
        </div>
      </div>
    );
  }

  // 5. Planned Component Placeholder
  if (isPlanned) {
    return (
      <div className={`min-w-[172px] rounded-lg border px-3 py-2.5 shadow-lg ${borderClass}`}>
        {renderHandles()}
        <div className="flex items-center justify-between gap-2 border-b border-amber-500/30 pb-1">
          <span className="font-display text-[11px] font-bold text-amber-300">
            {def.shortLabel}
          </span>
          <span className="rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-amber-300">
            Planned
          </span>
        </div>
        <div className="mt-1.5 truncate text-xs font-medium text-slate-200">{data.name}</div>
        <p className="mt-1 text-[10px] leading-snug text-amber-200/80">
          Simulation model scheduled for future release.
        </p>
      </div>
    );
  }

  // 6. Basic Logic Gate (supports rotation visually on SVG)
  if (isBasicGateType(data.componentType)) {
    const valY = data.pinValues['y'] ?? null;
    return (
      <div className={`min-w-[168px] rounded-lg border px-3 py-2.5 shadow-lg transition-colors ${borderClass}`}>
        {renderHandles()}
        <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-slate-800/80 pb-1">
          <span className="font-display text-[11px] font-bold tracking-wide text-sky-300">
            {def.shortLabel}
          </span>
          <span className="max-w-[96px] truncate font-mono text-[10px] text-slate-400">
            {data.name}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col justify-center gap-1.5 font-mono text-[10px]">
            {inputPins.map((p) => {
              const v = data.pinValues[p.id] ?? null;
              const err = data.errorPins.includes(p.id);
              return (
                <span
                  key={p.id}
                  className={`rounded px-1 ${
                    err
                      ? 'bg-rose-950/60 text-rose-300'
                      : v === 1
                        ? 'text-sky-300'
                        : 'text-slate-400'
                  }`}
                >
                  {p.label}:{formatSignal(v)}
                </span>
              );
            })}
          </div>

          <div
            className="flex h-11 w-16 shrink-0 items-center justify-center transition-transform"
            style={{ transform: `rotate(${rotation}deg)` }}
          >
            <GateSymbolSvg
              gateType={data.componentType}
              active={valY === 1}
              className="h-10 w-16"
            />
          </div>

          <div className="flex items-center font-mono text-[10px]">
            <span
              className={`rounded px-1 font-bold ${
                data.errorPins.includes('y')
                  ? 'bg-rose-950/60 text-rose-300'
                  : valY === 1
                    ? 'text-emerald-300'
                    : valY === 0
                      ? 'text-slate-400'
                      : 'text-amber-300'
              }`}
            >
              Y:{formatSignal(valY)}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // 7. Combinational Multi-Pin IC Block (Half Adder, Full Adder, 2:1 Mux, 2-to-4 Decoder)
  return (
    <div className={`min-w-[186px] rounded-lg border px-3 py-2.5 shadow-lg transition-colors ${borderClass}`}>
      {renderHandles()}
      <div className="mb-2 flex items-center justify-between gap-2 border-b border-slate-800/80 pb-1">
        <span className="font-display text-[11px] font-bold tracking-wide text-cyan-300">
          {def.name}
        </span>
        <span className="max-w-[72px] truncate font-mono text-[10px] text-slate-400">
          {data.name}
        </span>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1 font-mono text-[10px]">
          {inputPins.map((p) => {
            const v = data.pinValues[p.id] ?? null;
            const err = data.errorPins.includes(p.id);
            return (
              <span
                key={p.id}
                className={`rounded px-1 ${
                  err
                    ? 'bg-rose-950/60 text-rose-300'
                    : v === 1
                      ? 'text-sky-300'
                      : 'text-slate-400'
                }`}
              >
                {p.label}:{formatSignal(v)}
              </span>
            );
          })}
        </div>

        <div className="rounded border border-slate-800 bg-[#0B0E14] px-2 py-1 font-mono text-[10px] font-bold text-slate-300">
          {def.shortLabel}
        </div>

        <div className="flex flex-col items-end gap-1 font-mono text-[10px]">
          {outputPins.map((p) => {
            const v = data.pinValues[p.id] ?? null;
            const err = data.errorPins.includes(p.id);
            return (
              <span
                key={p.id}
                className={`rounded px-1 font-bold ${
                  err
                    ? 'bg-rose-950/60 text-rose-300'
                    : v === 1
                      ? 'text-emerald-300'
                      : v === 0
                        ? 'text-slate-400'
                        : 'text-amber-300'
                }`}
              >
                {p.label}:{formatSignal(v)}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const STUDIO_NODE_TYPES = {
  studioComponent: StudioComponentNodeView,
};
