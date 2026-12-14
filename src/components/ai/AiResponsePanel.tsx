import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  FilePlus2,
  GitCompare,
  Play,
  ShieldAlert,
} from 'lucide-react';
import type { AiAssistantStructuredResponse } from '../../types/aiAssistant.ts';
import { AI_AUTHORITY_DISCLAIMER } from '../../data/aiLearningCatalog.ts';

interface AiResponsePanelProps {
  response: AiAssistantStructuredResponse | null;
  loading?: boolean;
  existingCodeForDiff?: string;
  onInsertIntoEditor?: (code: string, filename?: string) => void;
  onCreateNewFile?: (code: string, filename: string) => void;
  onValidateCode?: (code: string) => void;
}

export function AiResponsePanel({
  response,
  loading = false,
  existingCodeForDiff,
  onInsertIntoEditor,
  onCreateNewFile,
  onValidateCode,
}: AiResponsePanelProps) {
  const [copied, setCopied] = useState(false);
  const [editableCode, setEditableCode] = useState<string | null>(null);
  const [showDiff, setShowDiff] = useState(false);

  if (loading) {
    return (
      <div className="rounded-lg border border-slate-800 bg-[#11151E] p-5 space-y-3">
        <div className="h-4 w-48 animate-pulse rounded bg-slate-800" />
        <div className="h-3 w-full animate-pulse rounded bg-slate-800/70" />
        <div className="h-3 w-5/6 animate-pulse rounded bg-slate-800/70" />
        <div className="h-24 w-full animate-pulse rounded bg-slate-900" />
      </div>
    );
  }

  if (!response) {
    return null;
  }

  const codeToDisplay =
    editableCode !== null ? editableCode : (response.generatedCode ?? '');

  const handleCopy = () => {
    if (!codeToDisplay) return;
    void navigator.clipboard?.writeText(codeToDisplay);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (!response.ok) {
    return (
      <div className="rounded-lg border border-amber-500/40 bg-amber-950/20 p-4 space-y-2.5 text-xs">
        <div className="flex items-center gap-2 font-semibold text-amber-300">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>AI Provider Unavailable or Request Error</span>
        </div>
        <p className="text-amber-100/90 leading-relaxed">
          {response.error ?? 'The AI service could not complete this request.'}
        </p>
        {response.reliability.recommendedValidationSteps.length > 0 && (
          <ul className="list-disc space-y-1 pl-5 text-slate-300">
            {response.reliability.recommendedValidationSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main Explanation */}
      <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-400">
            <span className="font-semibold text-slate-100">AI Engineering Response</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-cyan-300">{response.model}</span>
            <span aria-hidden="true">·</span>
            <span>
              Confidence:{' '}
              <strong
                className={
                  response.reliability.confidenceLevel === 'high'
                    ? 'text-emerald-400'
                    : response.reliability.confidenceLevel === 'moderate'
                      ? 'text-blue-300'
                      : 'text-amber-300'
                }
              >
                {response.reliability.confidenceLevel.toUpperCase()}
              </strong>
            </span>
          </div>
          {response.sharedContextKeys.length > 0 && (
            <span className="font-mono text-[11px] text-slate-400">
              Shared: {response.sharedContextKeys.join(' · ')}
            </span>
          )}
        </div>

        <div className="whitespace-pre-wrap text-xs leading-relaxed text-slate-200">
          {response.answerMarkdown}
        </div>
      </div>

      {/* Editable Generated Code Block (Unverified until compiled) */}
      {response.generatedCode && (
        <div className="rounded-lg border border-slate-800 bg-[#11151E] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#0D1119] px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-semibold text-slate-100">
                {response.generatedCodeFilename ?? 'ai_generated.v'}
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="font-medium text-amber-300">
                Unverified AI Code — Compile &amp; Simulate Before Use
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              {existingCodeForDiff !== undefined && (
                <button
                  type="button"
                  onClick={() => setShowDiff((d) => !d)}
                  className="flex cursor-pointer items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap"
                >
                  <GitCompare className="h-3.5 w-3.5" />
                  <span>{showDiff ? 'Hide Comparison' : 'Compare w/ Workspace'}</span>
                </button>
              )}
              {onCreateNewFile && (
                <button
                  type="button"
                  onClick={() =>
                    onCreateNewFile(
                      codeToDisplay,
                      response.generatedCodeFilename ?? 'ai_generated.v',
                    )
                  }
                  className="flex cursor-pointer items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap"
                >
                  <FilePlus2 className="h-3.5 w-3.5" />
                  <span>Create New HDL File</span>
                </button>
              )}
              {onInsertIntoEditor && (
                <button
                  type="button"
                  onClick={() =>
                    onInsertIntoEditor(
                      codeToDisplay,
                      response.generatedCodeFilename ?? undefined,
                    )
                  }
                  className="flex cursor-pointer items-center gap-1 rounded border border-blue-500/50 bg-blue-600/20 px-2.5 py-1 text-[11px] font-medium text-blue-200 hover:bg-blue-600/30 whitespace-nowrap"
                >
                  <span>Insert into Editor</span>
                </button>
              )}
              {onValidateCode && (
                <button
                  type="button"
                  onClick={() => onValidateCode(codeToDisplay)}
                  className="flex cursor-pointer items-center gap-1 rounded border border-emerald-500/45 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/25 whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Compile &amp; Verify</span>
                </button>
              )}
            </div>
          </div>

          {showDiff && existingCodeForDiff !== undefined ? (
            <div className="grid grid-cols-1 divide-y divide-slate-800 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
              <div className="p-3">
                <div className="mb-1.5 font-mono text-[11px] text-slate-400">
                  Existing Workspace Source (Preserved)
                </div>
                <pre className="max-h-72 overflow-auto rounded bg-[#0B0E14] p-3 font-mono text-[11px] text-slate-300">
                  {existingCodeForDiff}
                </pre>
              </div>
              <div className="p-3">
                <div className="mb-1.5 font-mono text-[11px] text-cyan-300">
                  AI Generated Candidate (Editable)
                </div>
                <textarea
                  value={codeToDisplay}
                  onChange={(e) => setEditableCode(e.target.value)}
                  rows={14}
                  className="w-full rounded border border-slate-800 bg-[#0B0E14] p-3 font-mono text-[11px] text-cyan-100 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div className="p-3">
              <textarea
                value={codeToDisplay}
                onChange={(e) => setEditableCode(e.target.value)}
                rows={12}
                className="w-full rounded border border-slate-800 bg-[#0B0E14] p-3 font-mono text-xs text-cyan-100 focus:border-blue-500 focus:outline-none"
              />
            </div>
          )}
        </div>
      )}

      {/* Structured Reliability Breakdown: Facts vs Suggestions */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-[#11151E] p-3.5 space-y-2 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>Observed Facts (From Supplied Inputs)</span>
          </div>
          {response.reliability.verifiedFacts.length === 0 ? (
            <p className="text-slate-500">No direct tool facts supplied in this request.</p>
          ) : (
            <ul className="list-disc space-y-1 pl-4 text-slate-300">
              {response.reliability.verifiedFacts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          )}

          {response.reliability.recommendedValidationSteps.length > 0 && (
            <div className="pt-2 border-t border-slate-800/80">
              <div className="font-semibold text-cyan-300">Recommended EDA Validation Steps</div>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-300">
                {response.reliability.recommendedValidationSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#11151E] p-3.5 space-y-2 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-amber-300">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            <span>AI Suggestions, Assumptions &amp; Missing Data</span>
          </div>
          {response.reliability.aiSuggestions.length > 0 && (
            <ul className="list-disc space-y-1 pl-4 text-slate-300">
              {response.reliability.aiSuggestions.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          )}
          {response.reliability.assumptions.length > 0 && (
            <div className="pt-1 text-slate-400">
              <span className="font-medium text-slate-200">Assumptions: </span>
              {response.reliability.assumptions.join(' · ')}
            </div>
          )}
          {response.reliability.unsupportedOrMissingData.length > 0 && (
            <div className="rounded border border-amber-500/30 bg-amber-950/20 p-2 text-amber-200">
              <strong>Missing / Unsupported Data: </strong>
              {response.reliability.unsupportedOrMissingData.join(' · ')}
            </div>
          )}
          <div className="text-[11px] text-slate-400">
            Confidence note: {response.reliability.confidenceReason}
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-800 bg-[#0D1119] px-4 py-2.5 text-[11px] text-slate-400">
        {AI_AUTHORITY_DISCLAIMER}
      </div>
    </div>
  );
}
