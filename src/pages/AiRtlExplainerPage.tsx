import { useEffect, useMemo, useState } from 'react';
import { GitBranch, Play, Sparkles } from 'lucide-react';
import { AiSubnavHeader } from '../components/ai/AiSubnavHeader.tsx';
import { AiResponsePanel } from '../components/ai/AiResponsePanel.tsx';
import type {
  AiAssistantStructuredResponse,
  AiProviderStatusResponse,
  AiSharedProjectContext,
} from '../types/aiAssistant.ts';
import { callAiEndpoint, fetchAiProviderStatus } from '../utils/aiClient.ts';

interface AiRtlExplainerPageProps {
  onNavigate: (path: string) => void;
  projectContext: AiSharedProjectContext;
}

interface ParsedRtlFactSummary {
  source: 'yosys_netlist' | 'verilog_header_parse';
  topModule: string;
  ports: { name: string; direction: string; width: number }[];
  cells: { name: string; type: string; category: string }[];
  netsCount: number;
  note: string;
}

function parseRtlStructureFromVerilog(code: string, fallbackTop: string): ParsedRtlFactSummary {
  const modMatch = code.match(/\bmodule\s+([A-Za-z_][A-Za-z0-9_$]*)/);
  const topModule = modMatch?.[1] ?? fallbackTop;
  const ports: { name: string; direction: string; width: number }[] = [];
  const portRegex = /\b(input|output|inout)\s+(?:wire|reg)?\s*(?:\[(\d+)\s*:\s*(\d+)\])?\s*([A-Za-z_][A-Za-z0-9_$,\s]*)/g;
  let m: RegExpExecArray | null;
  while ((m = portRegex.exec(code)) !== null) {
    const dir = m[1];
    const width = m[2] !== undefined && m[3] !== undefined ? Math.abs(Number(m[2]) - Number(m[3])) + 1 : 1;
    const names = m[4]
      .split(/[,\n;)]/)[0]
      .split(',')
      .map((s) => s.trim())
      .filter((s) => /^[A-Za-z_][A-Za-z0-9_$]*$/.test(s));
    for (const n of names) {
      if (!ports.some((p) => p.name === n)) {
        ports.push({ name: n, direction: dir, width });
      }
    }
  }

  const cells: { name: string; type: string; category: string }[] = [];
  const seqMatches = code.match(/always\s*@\s*\(\s*posedge|negedge/g) ?? [];
  seqMatches.forEach((_, idx) => {
    cells.push({
      name: `seq_block_${idx + 1}`,
      type: 'always @(edge)',
      category: 'sequential',
    });
  });
  const combMatches = code.match(/\bassign\b|always\s*@\s*\(\s*\*\s*\)/g) ?? [];
  combMatches.forEach((_, idx) => {
    cells.push({
      name: `comb_logic_${idx + 1}`,
      type: 'combinational_block',
      category: 'combinational',
    });
  });

  return {
    source: 'verilog_header_parse',
    topModule,
    ports,
    cells,
    netsCount: ports.length + cells.length,
    note: 'Extracted directly from Verilog source structure (host Yosys RTLIL JSON unavailable or not yet elaborated).',
  };
}

export function AiRtlExplainerPage({
  onNavigate,
  projectContext,
}: AiRtlExplainerPageProps) {
  const [providerStatus, setProviderStatus] = useState<AiProviderStatusResponse | null>(null);
  const [rtlCode, setRtlCode] = useState(projectContext.activeFileContent ?? '');
  const [elaborating, setElaborating] = useState(false);
  const [yosysSummary, setYosysSummary] = useState<ParsedRtlFactSummary | null>(null);
  const [selectedEntity, setSelectedEntity] = useState<string>('');
  const [question, setQuestion] = useState(
    'Explain the module structure, input/output ports, combinational vs sequential paths, and signal data flow. Distinguish direct netlist facts from inferred behavior.',
  );
  const [loadingAi, setLoadingAi] = useState(false);
  const [response, setResponse] = useState<AiAssistantStructuredResponse | null>(null);

  useEffect(() => {
    void fetchAiProviderStatus().then((st) => setProviderStatus(st));
  }, []);

  const factSummary = useMemo<ParsedRtlFactSummary>(
    () =>
      yosysSummary ??
      parseRtlStructureFromVerilog(rtlCode, projectContext.topModule ?? 'design_top'),
    [yosysSummary, rtlCode, projectContext.topModule],
  );

  const handleElaborateYosys = async () => {
    setElaborating(true);
    try {
      const res = await fetch('/api/hdl/rtl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          files: [
            {
              id: 'rtl-elab',
              name: projectContext.activeFileName ?? 'design.v',
              kind: 'rtl',
              content: rtlCode,
            },
          ],
          topModule: projectContext.topModule,
        }),
      });
      const data = await res.json();
      if (data?.available && data?.success && data?.netlist?.modules) {
        const modName =
          data.topModule && data.netlist.modules[data.topModule]
            ? data.topModule
            : Object.keys(data.netlist.modules)[0];
        const mod = data.netlist.modules[modName];
        const ports = Object.entries(mod?.ports ?? {}).map(([name, info]) => {
          const p = info as { direction?: string; bits?: unknown[] };
          return {
            name,
            direction: p.direction ?? 'unknown',
            width: Array.isArray(p.bits) ? p.bits.length : 1,
          };
        });
        const cells = Object.entries(mod?.cells ?? {}).map(([name, info]) => {
          const c = info as { type?: string };
          const t = c.type ?? 'cell';
          return {
            name,
            type: t,
            category: /dff|sdff|adff|latch/i.test(t) ? 'sequential' : 'combinational',
          };
        });
        setYosysSummary({
          source: 'yosys_netlist',
          topModule: modName,
          ports,
          cells,
          netsCount: Object.keys(mod?.netnames ?? {}).length,
          note: 'Elaborated directly by Yosys RTLIL JSON.',
        });
      } else {
        setYosysSummary(null);
      }
    } finally {
      setElaborating(false);
    }
  };

  const handleExplainRtl = async () => {
    setLoadingAi(true);
    try {
      const res = await callAiEndpoint('/api/ai/rtl/explain', {
        prompt: selectedEntity
          ? `Focus on selected entity "${selectedEntity}". ${question}`
          : question,
        code: rtlCode,
        context: {
          ...projectContext,
          activeFileContent: rtlCode,
          rtlSummary: {
            topModule: factSummary.topModule,
            ports: factSummary.ports,
            cells: factSummary.cells,
            netsCount: factSummary.netsCount,
            selectedEntity: selectedEntity || undefined,
          },
        },
        privacy: {
          shareActiveHdlFile: true,
          shareRtlSummary: true,
        },
      });
      setResponse(res);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200">
      <AiSubnavHeader
        currentPath="/ai/rtl-explainer"
        onNavigate={onNavigate}
        title="AI RTL Schematic & Netlist Explainer"
        subtitle="Connects to Stage 6.2 Yosys RTL elaboration and separates direct netlist facts (ports, cells, nets) from AI-inferred data-flow explanations."
        projectTitle={projectContext.projectTitle}
        providerConfigured={providerStatus?.configured ?? null}
        rightSlot={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleElaborateYosys()}
              disabled={elaborating}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{elaborating ? 'Elaborating...' : 'Elaborate via Yosys'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/rtl-visualization')}
              className="cursor-pointer rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              Open Stage 6.2 Viewer
            </button>
          </div>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2.5 lg:col-span-5">
            <label className="block text-xs font-semibold text-slate-100">
              RTL Source Input
            </label>
            <textarea
              value={rtlCode}
              onChange={(e) => {
                setRtlCode(e.target.value);
                setYosysSummary(null);
              }}
              rows={12}
              className="w-full rounded-md border border-slate-800 bg-[#0B0E14] p-3 font-mono text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-3 text-xs lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold text-slate-100">
                <GitBranch className="h-4 w-4 text-cyan-400" />
                <span>Direct Parsed RTL Facts — {factSummary.topModule}</span>
              </div>
              <span className="font-mono text-[11px] text-slate-400">
                {factSummary.source === 'yosys_netlist' ? 'Yosys RTLIL JSON' : 'Verilog Structural Parse'}
              </span>
            </div>

            <p className="text-[11px] text-slate-400">{factSummary.note}</p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded border border-slate-800 bg-[#0D1119] p-3">
                <div className="font-semibold text-slate-200">
                  Ports ({factSummary.ports.length}) — Click to focus
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px]">
                  {factSummary.ports.map((p) => (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => setSelectedEntity(`port:${p.name}`)}
                      className={`cursor-pointer rounded border px-2 py-0.5 ${
                        selectedEntity === `port:${p.name}`
                          ? 'border-blue-500/60 bg-blue-600/20 text-blue-200'
                          : 'border-slate-800 bg-[#11151E] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {p.direction} {p.name}[{p.width}]
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded border border-slate-800 bg-[#0D1119] p-3">
                <div className="font-semibold text-slate-200">
                  Logic Cells / Blocks ({factSummary.cells.length}) — Click to focus
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px]">
                  {factSummary.cells.slice(0, 18).map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedEntity(`cell:${c.name} (${c.type})`)}
                      className={`cursor-pointer rounded border px-2 py-0.5 ${
                        selectedEntity.startsWith(`cell:${c.name}`)
                          ? 'border-cyan-500/60 bg-cyan-600/20 text-cyan-200'
                          : 'border-slate-800 bg-[#11151E] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {c.name} · {c.category}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400">
                Question {selectedEntity ? `(Focused on ${selectedEntity})` : '(Whole Module)'}
              </label>
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                rows={3}
                className="mt-1 w-full rounded-md border border-slate-800 bg-[#0B0E14] p-2.5 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => void handleExplainRtl()}
              disabled={loadingAi}
              className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{loadingAi ? 'Explaining RTL...' : 'Explain RTL Structure with AI'}</span>
            </button>
          </div>
        </div>

        <AiResponsePanel response={response} loading={loadingAi} />
      </div>
    </div>
  );
}
