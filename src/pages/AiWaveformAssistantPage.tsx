import { useEffect, useMemo, useState } from 'react';
import { Activity, AlertTriangle, Play, Sparkles } from 'lucide-react';
import { AiSubnavHeader } from '../components/ai/AiSubnavHeader.tsx';
import { AiResponsePanel } from '../components/ai/AiResponsePanel.tsx';
import { parseVcdContent } from '../utils/vcdParser.ts';
import type {
  AiAssistantStructuredResponse,
  AiProviderStatusResponse,
  AiSharedProjectContext,
} from '../types/aiAssistant.ts';
import { callAiEndpoint, fetchAiProviderStatus } from '../utils/aiClient.ts';

interface AiWaveformAssistantPageProps {
  onNavigate: (path: string) => void;
  projectContext: AiSharedProjectContext;
}

const SAMPLE_VCD = `$date
  2026-12-14
$end
$version
  VLSI Studio Reference Sample VCD
$end
$timescale 1ns $end
$scope module testbench $end
$var wire 1 ! clk $end
$var wire 1 " rst $end
$var wire 1 # en $end
$var wire 4 $ count [3:0] $end
$upscope $end
$enddefinitions $end
#0
0!
1"
0#
bx $
#5
1!
b0000 $
#10
0!
#15
1!
0"
1#
#20
0!
#25
1!
b0001 $
#30
0!
#35
1!
b0010 $
#40
0!
#45
1!
b0011 $
`;

export function AiWaveformAssistantPage({
  onNavigate,
  projectContext,
}: AiWaveformAssistantPageProps) {
  const [providerStatus, setProviderStatus] = useState<AiProviderStatusResponse | null>(null);
  const [vcdText, setVcdText] = useState<string>('');
  const [selectedSignal, setSelectedSignal] = useState<string>('');
  const [windowStart, setWindowStart] = useState<number>(0);
  const [windowEnd, setWindowEnd] = useState<number>(50);
  const [question, setQuestion] = useState(
    'Explain the signal transitions, why count starts at X and becomes 0000, and how clock and reset govern the register updates.',
  );
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AiAssistantStructuredResponse | null>(null);

  useEffect(() => {
    void fetchAiProviderStatus().then((st) => setProviderStatus(st));
  }, []);

  const parsed = useMemo(() => (vcdText.trim() ? parseVcdContent(vcdText) : null), [vcdText]);

  const activeSignalObj = useMemo(() => {
    if (!parsed || !parsed.valid) return null;
    return (
      parsed.signals.find((s) => s.fullPath === selectedSignal || s.name === selectedSignal) ??
      parsed.signals[0] ??
      null
    );
  }, [parsed, selectedSignal]);

  const xzObservations = useMemo(() => {
    if (!parsed || !parsed.valid) return [];
    const hits: { signal: string; time: number; value: string }[] = [];
    for (const sig of parsed.signals) {
      for (const ch of sig.changes) {
        if (/[xXzZ]/.test(ch.value)) {
          hits.push({ signal: sig.fullPath, time: ch.time, value: ch.value });
        }
      }
    }
    return hits.slice(0, 20);
  }, [parsed]);

  const handleExplainWaveform = async () => {
    setLoading(true);
    try {
      const waveformSummary =
        parsed && parsed.valid
          ? {
              timescale: parsed.timescale,
              endTime: parsed.maxTime,
              selectedSignal: activeSignalObj?.fullPath,
              timeWindow: { start: windowStart, end: windowEnd },
              signals: parsed.signals.slice(0, 16).map((s) => ({
                name: s.fullPath,
                width: s.width,
                transitions: s.changes
                  .filter((c) => c.time >= windowStart && c.time <= windowEnd)
                  .slice(0, 40),
              })),
            }
          : undefined;

      const res = await callAiEndpoint('/api/ai/waveform/explain', {
        prompt: question,
        context: {
          ...projectContext,
          waveformSummary,
        },
        privacy: {
          shareActiveHdlFile: true,
          shareWaveformSummary: Boolean(waveformSummary),
        },
      });
      setResponse(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <AiSubnavHeader
        currentPath="/ai/waveform-assistant"
        onNavigate={onNavigate}
        title="AI Waveform Explanation Assistant"
        subtitle="Parses real IEEE 1364 VCD traces (Stage 6.4) and explains transitions, clock/reset behavior, register updates, and X/Z states without inventing waveform values."
        projectTitle={projectContext.projectTitle}
        providerConfigured={providerStatus?.configured ?? null}
        rightSlot={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setVcdText(SAMPLE_VCD);
                setWindowStart(0);
                setWindowEnd(50);
              }}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Load Sample VCD Trace</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/simulation/waveform')}
              className="cursor-pointer rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              Open Stage 6.4 Viewer
            </button>
          </div>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* VCD Input */}
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2.5 lg:col-span-5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-100">Actual VCD Trace Input</span>
              <span className="font-mono text-[11px] text-slate-400">
                {parsed?.valid
                  ? `${parsed.signals.length} signal(s) · 0..${parsed.maxTime} ${parsed.timescale}`
                  : 'No VCD parsed'}
              </span>
            </div>
            <textarea
              value={vcdText}
              onChange={(e) => setVcdText(e.target.value)}
              rows={11}
              placeholder="Paste a real .vcd file from Icarus Verilog simulation or click 'Load Sample VCD Trace'..."
              className="w-full rounded-md border border-slate-800 bg-[#0B0E14] p-3 font-mono text-[11px] text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Parsed Signal & Interval Selector */}
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-3 text-xs lg:col-span-7">
            <div className="flex items-center gap-2 font-semibold text-slate-100">
              <Activity className="h-4 w-4 text-cyan-400" />
              <span>Parsed VCD Signal Inspector &amp; Query</span>
            </div>

            {!parsed || !parsed.valid ? (
              <div className="flex items-start gap-2 rounded border border-amber-500/35 bg-amber-950/20 p-3 text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  No valid VCD trace is loaded yet. Paste real simulation VCD data or load the
                  sample counter VCD so explanations stay strictly grounded in parsed transitions.
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] text-slate-400">Select Signal</label>
                    <select
                      value={activeSignalObj?.fullPath ?? ''}
                      onChange={(e) => setSelectedSignal(e.target.value)}
                      className="mt-1 w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                    >
                      {parsed.signals.map((s) => (
                        <option key={s.fullPath} value={s.fullPath}>
                          {s.fullPath} [{s.width}b]
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400">
                      Start Time ({parsed.timescale})
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={windowStart}
                      onChange={(e) => setWindowStart(Math.max(0, Number(e.target.value)))}
                      className="mt-1 w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400">
                      End Time ({parsed.timescale})
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={windowEnd}
                      onChange={(e) => setWindowEnd(Math.max(windowStart, Number(e.target.value)))}
                      className="mt-1 w-full rounded border border-slate-700 bg-[#0B0E14] px-2.5 py-1.5 font-mono text-xs text-slate-100"
                    />
                  </div>
                </div>

                {/* Actual Transitions Table */}
                {activeSignalObj && (
                  <div className="rounded border border-slate-800 bg-[#0D1119] p-2.5">
                    <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
                      <span>Transitions for {activeSignalObj.fullPath}</span>
                      <span>
                        {xzObservations.length > 0
                          ? `Detected ${xzObservations.length} X/Z state transition(s)`
                          : 'No X/Z transitions detected'}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px]">
                      {activeSignalObj.changes
                        .filter((c) => c.time >= windowStart && c.time <= windowEnd)
                        .slice(0, 24)
                        .map((c, i) => (
                          <span
                            key={`${c.time}-${i}`}
                            className={`rounded border px-2 py-0.5 ${
                              /[xXzZ]/.test(c.value)
                                ? 'border-amber-500/40 bg-amber-950/30 text-amber-300'
                                : 'border-slate-800 bg-[#11151E] text-cyan-200'
                            }`}
                          >
                            t={c.time}: {c.value}
                          </span>
                        ))}
                    </div>
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-[11px] text-slate-400">Waveform Question</label>
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                rows={3}
                className="mt-1 w-full rounded-md border border-slate-800 bg-[#0B0E14] p-2.5 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => void handleExplainWaveform()}
              disabled={loading}
              className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{loading ? 'Analyzing VCD...' : 'Explain Waveform with AI'}</span>
            </button>
          </div>
        </div>

        <AiResponsePanel response={response} loading={loading} />
      </div>
    </div>
  );
}
