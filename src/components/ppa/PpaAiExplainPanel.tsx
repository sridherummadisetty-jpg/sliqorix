import React, { useState } from 'react';
import { Sparkles, Send, AlertCircle } from 'lucide-react';
import type { PpaComparisonResult, PpaDesignRunRecord } from '../../types/ppa.ts';
import type { AiAssistantStructuredResponse } from '../../types/aiAssistant.ts';
import { auth } from '../../lib/firebase.ts';

const PRESET_PPA_QUESTIONS = [
  'Why did area increase after synthesis?',
  'Why did timing become worse after placement?',
  'Why did CTS introduce additional cells?',
  'Why did routing affect timing?',
  'Why did buffer count increase?',
  'Which optimization should be explored next?',
];

interface PpaAiExplainPanelProps {
  run: PpaDesignRunRecord | null;
  comparison?: PpaComparisonResult | null;
}

export const PpaAiExplainPanel: React.FC<PpaAiExplainPanelProps> = ({ run, comparison }) => {
  const [question, setQuestion] = useState(PRESET_PPA_QUESTIONS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiAssistantStructuredResponse | null>(null);

  const askQuestion = async (qText: string) => {
    if (!run || !qText.trim()) return;
    setQuestion(qText);
    setLoading(true);
    setError(null);
    try {
      const token = auth?.currentUser ? await auth.currentUser.getIdToken() : null;
      const resp = await fetch('/api/ppa/ai-explain', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          run,
          question: qText.trim(),
          comparison: comparison ?? null,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || data.ok === false) {
        setError(data.error || 'AI explanation request could not be completed.');
        return;
      }
      setResult(data.response ?? data);
    } catch {
      setError('Network error while contacting the PPA AI explanation endpoint.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border border-[#1E2430] rounded-lg bg-[#11151E] p-4">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
          <h3 className="text-sm font-semibold text-slate-100">
            AI-Powered PPA Explanation (Grounded in Active Run)
          </h3>
        </div>
        {run && (
          <span className="text-[11px] font-mono text-slate-400">
            Source: {run.runId} · {run.stage}
          </span>
        )}
      </div>

      <p className="text-xs text-slate-400 mb-3">
        Ask targeted questions about the active run&apos;s area, timing, power, or physical-design
        progression. Responses cite actual report metrics and require new EDA measurements to verify
        any proposed change.
      </p>

      {/* Preset engineering questions */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {PRESET_PPA_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={!run || loading}
            onClick={() => void askQuestion(q)}
            className="text-[11px] text-slate-300 bg-[#0D1119] hover:bg-[#172133] hover:text-cyan-300 border border-[#242C3D] rounded px-2.5 py-1 transition-colors disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Custom question bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void askQuestion(question);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about cell area, critical path slack, clock tree buffers, or power..."
          className="flex-1 bg-[#0B0E14] border border-[#242C3D] rounded px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
        />
        <button
          type="submit"
          disabled={!run || loading || !question.trim()}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-cyan-600 hover:bg-cyan-500 text-slate-950 rounded whitespace-nowrap shrink-0 disabled:opacity-50 transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{loading ? 'Analyzing…' : 'Explain PPA'}</span>
        </button>
      </form>

      {error && (
        <div className="mt-3 p-2.5 rounded border border-amber-500/35 bg-amber-950/20 text-xs text-amber-200 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="mt-3 pt-3 border-t border-[#1E2430] space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
            <span>Source Report: {run?.runId}</span>
            <span>
              Model: {result.model} · Confidence: {result.reliability.confidenceLevel}
            </span>
          </div>
          <div className="bg-[#0D1119] border border-[#1E2430] rounded p-3 text-slate-200 leading-relaxed whitespace-pre-wrap">
            {result.answerMarkdown}
          </div>
          {result.reliability.verifiedFacts.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider mb-1">
                Verified Report Facts
              </div>
              <ul className="list-disc pl-4 space-y-0.5 text-slate-300">
                {result.reliability.verifiedFacts.map((fact, i) => (
                  <li key={i}>{fact}</li>
                ))}
              </ul>
            </div>
          )}
          {result.reliability.recommendedValidationSteps.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold text-cyan-300 uppercase tracking-wider mb-1">
                Required EDA Validation Steps
              </div>
              <ul className="list-disc pl-4 space-y-0.5 text-slate-300">
                {result.reliability.recommendedValidationSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="text-[11px] text-slate-500">
            {result.reliability.confidenceReason}
          </div>
        </div>
      )}
    </div>
  );
};
