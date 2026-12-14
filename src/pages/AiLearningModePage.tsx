import { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Lock, Send, XCircle } from 'lucide-react';
import { AiSubnavHeader } from '../components/ai/AiSubnavHeader.tsx';
import { AiResponsePanel } from '../components/ai/AiResponsePanel.tsx';
import { AI_LEARNING_CATEGORIES } from '../data/aiLearningCatalog.ts';
import type {
  AiAssistantStructuredResponse,
  AiDifficultyLevel,
  AiProviderStatusResponse,
  AiSharedProjectContext,
} from '../types/aiAssistant.ts';
import {
  callAiEndpoint,
  DEFAULT_AI_PRIVACY,
  fetchAiProviderStatus,
} from '../utils/aiClient.ts';

interface AiLearningModePageProps {
  onNavigate: (path: string) => void;
  projectContext: AiSharedProjectContext;
}

export function AiLearningModePage({
  onNavigate,
  projectContext,
}: AiLearningModePageProps) {
  const [providerStatus, setProviderStatus] = useState<AiProviderStatusResponse | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState(AI_LEARNING_CATEGORIES[0].id);
  const [difficulty, setDifficulty] = useState<AiDifficultyLevel>('beginner');
  const [liveAssessmentMode, setLiveAssessmentMode] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AiAssistantStructuredResponse | null>(null);

  useEffect(() => {
    void fetchAiProviderStatus().then(setProviderStatus);
  }, []);

  const activeCategory =
    AI_LEARNING_CATEGORIES.find((c) => c.id === selectedCategoryId) ??
    AI_LEARNING_CATEGORIES[0];

  const handleSelectCategory = (id: string) => {
    setSelectedCategoryId(id);
    setSelectedOption(null);
    setResponse(null);
  };

  const handleAskTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    const promptText =
      question.trim() ||
      `Teach me ${activeCategory.title} at a ${difficulty} level with a clear engineering example and common pitfalls to avoid.`;
    if (loading) return;
    setLoading(true);
    try {
      const res = await callAiEndpoint('/api/ai/learning/tutor', {
        prompt: `[Topic: ${activeCategory.title} (${activeCategory.stageRef})] ${promptText}`,
        difficulty,
        liveAssessmentMode,
        context: projectContext,
        privacy: {
          ...DEFAULT_AI_PRIVACY,
          shareActiveHdlFile: false,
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
        currentPath="/ai/learning-mode"
        onNavigate={onNavigate}
        title="AI Learning Mode — Interactive VLSI Tutor"
        subtitle="14 structured VLSI topics from Digital Logic through Fault Simulation with adjustable explanation depth, worked Verilog examples, knowledge checks, and academic integrity controls."
        projectTitle={projectContext.projectTitle}
        providerConfigured={providerStatus?.configured ?? null}
        rightSlot={
          <label className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-700 bg-[#0B0E14] px-3 py-1.5 text-xs text-slate-200 whitespace-nowrap shrink-0">
            <input
              type="checkbox"
              checked={liveAssessmentMode}
              onChange={(e) => setLiveAssessmentMode(e.target.checked)}
              className="rounded border-slate-600 bg-slate-900"
            />
            <Lock className="h-3.5 w-3.5 text-amber-400" />
            <span>Live Assessment Mode</span>
          </label>
        }
      />

      <div className="mx-auto max-w-[1600px] space-y-5 px-5 py-5">
        {liveAssessmentMode && (
          <div className="rounded-lg border border-amber-500/40 bg-amber-950/20 px-4 py-2.5 text-xs text-amber-200">
            <strong>Academic Integrity Guardrail Active:</strong> Live Assessment Mode is
            enabled. Direct quiz answer keys are locked and the AI Tutor is instructed to
            provide conceptual study guidance only without revealing exam or graded answers.
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: 14 VLSI Categories */}
          <div className="rounded-lg border border-slate-800 bg-[#11151E] p-3.5 space-y-2 lg:col-span-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-xs">
              <span className="font-semibold text-slate-100">VLSI Curriculum (14 Topics)</span>
              <BookOpen className="h-3.5 w-3.5 text-cyan-400" />
            </div>
            <div className="space-y-1 max-h-[680px] overflow-y-auto pr-1">
              {AI_LEARNING_CATEGORIES.map((cat, idx) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border px-2.5 py-2 text-left text-xs transition-colors ${
                    cat.id === activeCategory.id
                      ? 'border-blue-500/60 bg-blue-600/20 text-blue-100'
                      : 'border-transparent bg-[#0D1119] text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  <span className="truncate font-medium">
                    {idx + 1}. {cat.title}
                  </span>
                  <span className="font-mono text-[10px] text-slate-500 shrink-0">
                    {cat.stageRef}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Structured Concept Card + Knowledge Check + AI Tutor */}
          <div className="space-y-4 lg:col-span-9">
            <div className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-100">
                    {activeCategory.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">{activeCategory.summary}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setDifficulty(lvl)}
                      className={`cursor-pointer rounded border px-2.5 py-1 text-[11px] font-medium capitalize whitespace-nowrap ${
                        difficulty === lvl
                          ? 'border-cyan-500/60 bg-cyan-500/15 text-cyan-200'
                          : 'border-slate-800 bg-[#0D1119] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 text-xs">
                <div className="space-y-2.5">
                  <h3 className="font-semibold text-cyan-300">Key Definitions</h3>
                  <div className="space-y-2">
                    {activeCategory.keyDefinitions.map((d) => (
                      <div
                        key={d.term}
                        className="rounded border border-slate-800 bg-[#0D1119] p-2.5"
                      >
                        <div className="font-semibold text-slate-100">{d.term}</div>
                        <div className="mt-0.5 text-slate-400">{d.definition}</div>
                      </div>
                    ))}
                  </div>

                  <h3 className="pt-1 font-semibold text-cyan-300">Step-by-Step Workflow</h3>
                  <ul className="space-y-1 text-slate-300">
                    {activeCategory.stepByStepExample.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <div>
                    <h3 className="mb-1.5 font-semibold text-cyan-300">
                      Reference Verilog / Flow Snippet
                    </h3>
                    <pre className="overflow-auto rounded-md border border-slate-800 bg-[#0B0E14] p-3 font-mono text-[11px] text-cyan-100">
                      {activeCategory.exampleVerilog}
                    </pre>
                  </div>

                  {/* Interactive Knowledge Check */}
                  <div className="rounded-md border border-slate-800 bg-[#0D1119] p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-100">Quick Knowledge Check</span>
                      {liveAssessmentMode && (
                        <span className="font-mono text-[10px] text-amber-300">
                          Answer Key Locked
                        </span>
                      )}
                    </div>
                    <p className="text-slate-300">{activeCategory.knowledgeCheck.question}</p>
                    <div className="space-y-1.5">
                      {activeCategory.knowledgeCheck.options.map((opt, idx) => {
                        const isPicked = selectedOption === idx;
                        const isCorrect =
                          idx === activeCategory.knowledgeCheck.correctIndex;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setSelectedOption(idx)}
                            className={`flex w-full cursor-pointer items-center justify-between rounded border px-2.5 py-1.5 text-left text-[11px] ${
                              isPicked
                                ? liveAssessmentMode
                                  ? 'border-blue-500/50 bg-blue-950/25 text-blue-100'
                                  : isCorrect
                                    ? 'border-emerald-500/60 bg-emerald-950/25 text-emerald-200'
                                    : 'border-rose-500/60 bg-rose-950/25 text-rose-200'
                                : 'border-slate-800 bg-[#11151E] text-slate-300 hover:border-slate-700'
                            }`}
                          >
                            <span>{opt}</span>
                            {isPicked && !liveAssessmentMode && (
                              isCorrect ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                              ) : (
                                <XCircle className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                              )
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {selectedOption !== null && !liveAssessmentMode && (
                      <div className="rounded border border-slate-800 bg-[#11151E] p-2 text-[11px] text-slate-300">
                        <strong className="text-cyan-300">Explanation: </strong>
                        {activeCategory.knowledgeCheck.explanation}
                      </div>
                    )}
                    {selectedOption !== null && liveAssessmentMode && (
                      <div className="text-[11px] text-amber-300">
                        Response recorded. Disable Live Assessment Mode to reveal explanations.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Gemini VLSI Tutor Q&A */}
            <form
              onSubmit={(e) => void handleAskTutor(e)}
              className="rounded-lg border border-slate-800 bg-[#11151E] p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-100">
                  Ask the AI VLSI Tutor about {activeCategory.title} ({difficulty})
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {liveAssessmentMode ? 'Exam Guardrail: Hints Only' : 'Guided Explanations & Examples'}
                </span>
              </div>
              <div className="flex items-end gap-2">
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  rows={2}
                  placeholder={`Ask a ${difficulty} question about ${activeCategory.title} (or leave blank for a full guided walkthrough)...`}
                  className="flex-1 resize-none rounded-md border border-slate-700 bg-[#0B0E14] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{loading ? 'Teaching...' : 'Ask Tutor'}</span>
                </button>
              </div>
            </form>

            <AiResponsePanel response={response} loading={loading} />
          </div>
        </div>
      </div>
    </div>
  );
}
