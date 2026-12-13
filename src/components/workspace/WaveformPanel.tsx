import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import { EmptyState } from '../ui/EmptyState.tsx';

interface VcdSignal {
  idCode: string;
  name: string;
  width: number;
  changes: { time: number; value: string }[];
}

function parseRealVcd(content: string): { signals: VcdSignal[]; maxTime: number } {
  const signalsById = new Map<string, VcdSignal>();
  const lines = content.split(/\r?\n/);
  let currentTime = 0;
  let maxTime = 0;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (line.startsWith('$var')) {
      const parts = line.split(/\s+/);
      // $var wire 1 ! clk $end
      if (parts.length >= 5) {
        const width = Number.parseInt(parts[2], 10) || 1;
        const idCode = parts[3];
        const name = parts[4];
        if (!signalsById.has(idCode)) {
          signalsById.set(idCode, { idCode, name, width, changes: [] });
        }
      }
      continue;
    }

    if (line.startsWith('#')) {
      const t = Number.parseInt(line.slice(1), 10);
      if (!Number.isNaN(t)) {
        currentTime = t;
        if (t > maxTime) maxTime = t;
      }
      continue;
    }

    if (line.startsWith('$')) continue;

    if (line.startsWith('b') || line.startsWith('B')) {
      const spaceIdx = line.search(/\s+/);
      if (spaceIdx > 1) {
        const val = line.slice(1, spaceIdx);
        const idCode = line.slice(spaceIdx).trim();
        const sig = signalsById.get(idCode);
        if (sig) sig.changes.push({ time: currentTime, value: val });
      }
    } else if (line.length >= 2) {
      const val = line[0];
      const idCode = line.slice(1);
      const sig = signalsById.get(idCode);
      if (sig) sig.changes.push({ time: currentTime, value: val });
    }
  }

  return {
    signals: Array.from(signalsById.values()),
    maxTime: Math.max(maxTime, 10),
  };
}

export const WaveformPanel: React.FC = () => {
  const [parsedVcd, setParsedVcd] = useState<{
    fileName: string;
    signals: VcdSignal[];
    maxTime: number;
  } | null>(null);

  const handleVcdUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const result = parseRealVcd(text);
    setParsedVcd({ fileName: file.name, ...result });
  };

  if (!parsedVcd) {
    return (
      <div className="space-y-3">
        <EmptyState
          title="No VCD simulation trace loaded"
          description="Live simulation waveforms require backend Icarus Verilog (vvp) execution (Stage 3). You can also open a real .vcd file from your machine to inspect signal transitions."
        />
        <div className="flex justify-center">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-[#131720] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-blue-500/50">
            <Upload className="h-3.5 w-3.5 text-sky-400" />
            <span>Load Real .vcd File</span>
            <input
              type="file"
              accept=".vcd"
              onChange={(e) => void handleVcdUpload(e)}
              className="hidden"
            />
          </label>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono text-slate-300">
          {parsedVcd.fileName} · {parsedVcd.signals.length} signals · 0–{parsedVcd.maxTime} ticks
        </span>
        <button
          type="button"
          onClick={() => setParsedVcd(null)}
          className="cursor-pointer text-slate-400 underline hover:text-slate-200"
        >
          Clear trace
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-800 bg-[#0B0E14] p-3">
        <div className="min-w-[480px] space-y-2">
          {parsedVcd.signals.map((sig) => (
            <div
              key={sig.idCode}
              className="flex items-center gap-3 border-b border-slate-800/60 pb-2 last:border-0 last:pb-0"
            >
              <span className="w-28 shrink-0 truncate font-mono text-[11px] text-slate-300">
                {sig.name}
              </span>
              <svg viewBox="0 0 400 28" className="h-7 flex-1">
                {sig.changes.length === 0 ? (
                  <line x1="0" y1="22" x2="400" y2="22" stroke="#475569" strokeWidth="1.5" />
                ) : (
                  sig.changes.map((chg, idx) => {
                    const nextTime =
                      idx + 1 < sig.changes.length
                        ? sig.changes[idx + 1].time
                        : parsedVcd.maxTime;
                    const x1 = (chg.time / parsedVcd.maxTime) * 400;
                    const x2 = Math.max(x1 + 2, (nextTime / parsedVcd.maxTime) * 400);
                    const y = chg.value === '1' ? 6 : chg.value === '0' ? 22 : 14;
                    return (
                      <line
                        key={`${chg.time}-${idx}`}
                        x1={x1}
                        y1={y}
                        x2={x2}
                        y2={y}
                        stroke={chg.value === '1' ? '#38BDF8' : '#64748B'}
                        strokeWidth="2"
                      />
                    );
                  })
                )}
              </svg>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
