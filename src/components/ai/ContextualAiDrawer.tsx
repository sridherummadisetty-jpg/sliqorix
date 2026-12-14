import { useState } from 'react';
import { ArrowUpRight, Bot, Send, X } from 'lucide-react';
import type {
  AiAssistantStructuredResponse,
  AiSharedProjectContext,
} from '../../types/aiAssistant.ts';
import { callAiEndpoint, DEFAULT_AI_PRIVACY } from '../../utils/aiClient.ts';
import { AiResponsePanel } from './AiResponsePanel.tsx';

interface ContextualAiDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentPath: string;
  onNavigate: (path: string) => void;
  projectContext: AiSharedProjectContext;
  onInsertIntoEditor?: (code: string, filename?: string) => void;
  onCreateNewFile?: (code: string, filename: string) => void;
}

export function ContextualAiDrawer({
  isOpen,
  onClose,
  currentPath,
  onNavigate,
  projectContext,
  onInsertIntoEditor,
  onCreateNewFile,
}: ContextualAiDrawerProps) {
  const [prompt, setPrompt] = useState('');
  const [shareActiveFile, setShareActiveFile] = useState(true);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AiAssistantStructuredResponse | null>(null);

  if (!isOpen) return null;

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;
    setLoading(true);
    try {
      const res = await callAiEndpoint('/api/ai/chat', {
        prompt: `[Active Workspace Route: ${currentPath}] ${prompt.trim()}`,
        context: projectContext,
        privacy: {
          ...DEFAULT_AI_PRIVACY,
          shareActiveHdlFile: shareActiveFile,
        },
      });
      setResponse(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]">
      <aside
        aria-label="Contextual VLSI AI Assistant"
        className="flex h-full w-full max-w-xl flex-col border-l border-slate-800 bg-[#0B0E14] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-[#0D1119] px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <Bot className="h-4 w-4 text-cyan-400 shrink-0" />
              <span className="truncate">Contextual AI Assistant</span>
            </div>
            <div className="truncate font-mono text-[11px] text-slate-400">
              {projectContext.projectTitle} · {currentPath}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('/ai/assistant');
              }}
              className="flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-700 whitespace-nowrap"
            >
              <span>Full AI Suite</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close contextual AI assistant"
              className="cursor-pointer rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="flex items-center justify-between rounded-md border border-slate-800 bg-[#11151E] px-3 py-2 text-xs">
            <label className="flex cursor-pointer items-center gap-2 text-slate-300">
              <input
                type="checkbox"
                checked={shareActiveFile}
                onChange={(e) => setShareActiveFile(e.target.checked)}
                className="rounded border-slate-700 bg-slate-900"
              />
              <span>
                Share current HDL file ({projectContext.activeFileName ?? 'design.v'})
              </span>
            </label>
            <span className="font-mono text-[11px] text-slate-500">Minimal Context</span>
          </div>

          {!response && !loading && (
            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2.5 text-xs text-slate-400">
              <p className="font-semibold text-slate-200">
                Ask about your current workspace without leaving this page:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Explain the active Verilog module line by line',
                  'Check for blocking vs non-blocking assignment risks',
                  'Suggest testbench scenarios for this module',
                  'Explain how to interpret my latest DFT / Fault results',
                ].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setPrompt(q)}
                    className="cursor-pointer rounded border border-slate-800 bg-[#0D1119] px-2.5 py-1.5 text-left text-[11px] text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          <AiResponsePanel
            response={response}
            loading={loading}
            existingCodeForDiff={projectContext.activeFileContent}
            onInsertIntoEditor={onInsertIntoEditor}
            onCreateNewFile={onCreateNewFile}
          />
        </div>

        <form
          onSubmit={(e) => void handleAsk(e)}
          className="border-t border-slate-800 bg-[#0D1119] p-3 flex items-end gap-2"
        >
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={2}
            placeholder="Ask a VLSI, Verilog, synthesis, DFT, or physical-design question..."
            className="flex-1 resize-none rounded-md border border-slate-700 bg-[#0B0E14] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Ask</span>
          </button>
        </form>
      </aside>
    </div>
  );
}
