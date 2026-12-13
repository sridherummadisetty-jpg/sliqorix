import React from 'react';
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import type { GateType, LogicBit, SignalState } from '../../engine/digitalLogic/types.ts';
import { GATE_LIBRARY } from '../../engine/digitalLogic/gates.ts';
import { GateSymbolSvg } from './GateSymbolSvg.tsx';

export interface FlowNodeData extends Record<string, unknown> {
  kind: 'INPUT' | 'OUTPUT' | 'GATE';
  label: string;
  gateType?: GateType;
  value?: LogicBit;
  evaluatedOutput: SignalState;
  pinValues: Record<string, SignalState>;
  hasNodeError: boolean;
  errorPins: string[];
  onToggleInput?: (nodeId: string) => void;
}

export type DigitalFlowNode = Node<FlowNodeData>;

function formatSignal(val: SignalState): string {
  if (val === 1) return '1';
  if (val === 0) return '0';
  return '?';
}

function pinColorClass(hasError: boolean, val: SignalState): string {
  if (hasError) return '!bg-rose-500 !border-rose-200';
  if (val === 1) return '!bg-sky-400 !border-sky-100';
  if (val === 0) return '!bg-slate-500 !border-slate-300';
  return '!bg-amber-400 !border-amber-100';
}

export const InputSwitchNode: React.FC<NodeProps<DigitalFlowNode>> = ({ id, data, selected }) => {
  const bit: LogicBit = data.value === 1 ? 1 : 0;
  const hasOutErr = data.errorPins.includes('out');

  return (
    <div
      className={`min-w-[124px] rounded-lg border bg-[#131720] px-3 py-2 shadow-lg transition-colors ${
        data.hasNodeError
          ? 'border-rose-500 ring-1 ring-rose-500/40'
          : selected
            ? 'border-sky-400 ring-1 ring-sky-400/40'
            : bit === 1
              ? 'border-sky-500/60'
              : 'border-slate-700'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
          Input
        </span>
        <span className="font-mono text-xs font-bold text-slate-100">{data.label}</span>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            data.onToggleInput?.(id);
          }}
          className={`nodrag nopan flex-1 cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs font-bold transition-colors ${
            bit === 1
              ? 'border-sky-400 bg-sky-500/20 text-sky-300 hover:bg-sky-500/30'
              : 'border-slate-700 bg-[#0B0E14] text-slate-300 hover:border-slate-500'
          }`}
          title="Click to toggle input 0/1"
        >
          {bit === 1 ? 'HIGH (1)' : 'LOW (0)'}
        </button>
      </div>

      <Handle
        id="out"
        type="source"
        position={Position.Right}
        className={`!h-3 !w-3 !border-2 ${pinColorClass(hasOutErr, bit)}`}
      />
    </div>
  );
};

export const OutputIndicatorNode: React.FC<NodeProps<DigitalFlowNode>> = ({ data, selected }) => {
  const val = data.evaluatedOutput;
  const hasInErr = data.errorPins.includes('in');

  return (
    <div
      className={`min-w-[124px] rounded-lg border bg-[#131720] px-3 py-2 shadow-lg transition-colors ${
        data.hasNodeError || hasInErr
          ? 'border-rose-500 ring-1 ring-rose-500/40'
          : selected
            ? 'border-sky-400 ring-1 ring-sky-400/40'
            : val === 1
              ? 'border-emerald-500/70'
              : 'border-slate-700'
      }`}
    >
      <Handle
        id="in"
        type="target"
        position={Position.Left}
        className={`!h-3 !w-3 !border-2 ${pinColorClass(hasInErr, val)}`}
      />

      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
          Output
        </span>
        <span className="font-mono text-xs font-bold text-slate-100">{data.label}</span>
      </div>

      <div
        className={`mt-2 flex items-center justify-center rounded-md border py-1 font-mono text-sm font-bold ${
          hasInErr || val === null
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
};

export const LogicGateNode: React.FC<NodeProps<DigitalFlowNode>> = ({ data, selected }) => {
  const gateType: GateType = data.gateType ?? 'AND';
  const meta = GATE_LIBRARY[gateType];
  const isSingleInput = meta.inputCount === 1;
  const valA = data.pinValues['a'] ?? null;
  const valB = data.pinValues['b'] ?? null;
  const valY = data.evaluatedOutput;

  const errA = data.errorPins.includes('a');
  const errB = data.errorPins.includes('b');
  const errY = data.errorPins.includes('y');

  return (
    <div
      className={`relative min-w-[164px] rounded-lg border bg-[#131720] px-3 py-2.5 shadow-lg transition-colors ${
        data.hasNodeError
          ? 'border-rose-500 ring-1 ring-rose-500/40'
          : selected
            ? 'border-sky-400 ring-1 ring-sky-400/40'
            : 'border-slate-700 hover:border-slate-600'
      }`}
    >
      {/* Input Handles */}
      {isSingleInput ? (
        <Handle
          id="a"
          type="target"
          position={Position.Left}
          style={{ top: '54%' }}
          className={`!h-3 !w-3 !border-2 ${pinColorClass(errA, valA)}`}
        />
      ) : (
        <>
          <Handle
            id="a"
            type="target"
            position={Position.Left}
            style={{ top: '38%' }}
            className={`!h-3 !w-3 !border-2 ${pinColorClass(errA, valA)}`}
          />
          <Handle
            id="b"
            type="target"
            position={Position.Left}
            style={{ top: '72%' }}
            className={`!h-3 !w-3 !border-2 ${pinColorClass(errB, valB)}`}
          />
        </>
      )}

      {/* Header */}
      <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-slate-800/80 pb-1">
        <span className="font-display text-[11px] font-bold tracking-wide text-sky-300">
          {meta.shortLabel}
        </span>
        <span className="max-w-[92px] truncate font-mono text-[10px] text-slate-400">
          {data.label}
        </span>
      </div>

      {/* Body with Pin Labels and Gate Symbol */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col justify-center gap-2 font-mono text-[10px]">
          <span
            className={`rounded px-1 ${
              errA
                ? 'bg-rose-950/60 text-rose-300'
                : valA === 1
                  ? 'text-sky-300'
                  : 'text-slate-400'
            }`}
          >
            A:{formatSignal(valA)}
          </span>
          {!isSingleInput && (
            <span
              className={`rounded px-1 ${
                errB
                  ? 'bg-rose-950/60 text-rose-300'
                  : valB === 1
                    ? 'text-sky-300'
                    : 'text-slate-400'
              }`}
            >
              B:{formatSignal(valB)}
            </span>
          )}
        </div>

        <GateSymbolSvg gateType={gateType} active={valY === 1} className="h-10 w-16 shrink-0" />

        <div className="flex items-center font-mono text-[10px]">
          <span
            className={`rounded px-1 font-bold ${
              errY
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

      {/* Output Handle */}
      <Handle
        id="y"
        type="source"
        position={Position.Right}
        style={{ top: '55%' }}
        className={`!h-3 !w-3 !border-2 ${pinColorClass(errY, valY)}`}
      />
    </div>
  );
};

export const CIRCUIT_NODE_TYPES = {
  inputSwitch: InputSwitchNode,
  outputIndicator: OutputIndicatorNode,
  logicGate: LogicGateNode,
};
