import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock, RotateCcw, Timer } from 'lucide-react';
import type { VlsiAssessmentTopic } from '../../data/vlsiAssessments/types.ts';

interface VlsiAssessmentExamRunnerProps {
  topic: VlsiAssessmentTopic;
  bestScore: number | undefined;
  onSaveScore: (scorePct: number) => void;
}

const TIMED_SECONDS = 300; // 5:00 exam clock

export const VlsiAssessmentExamRunner: React.FC<VlsiAssessmentExamRunnerProps> = ({
  topic,
  bestScore,
  onSaveScore,
}) => {
  const [mode, setMode] = useState<'practice' | 'timed'>('practice');
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(TIMED_SECONDS);
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => {
    setSelected({});
    setSubmitted(false);
    setSecondsLeft(TIMED_SECONDS);
    setTimerActive(false);
  }, [topic.id]);

  useEffect(() => {
    if (!timerActive || submitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerActive, submitted]);

  const correctCount = topic.examQuestions.reduce(
    (acc, q, idx) => acc + (selected[idx] === q.correctIndex ? 1 : 0),
    0
  );
  const scorePct = Math.round((correctCount / topic.examQuestions.length) * 100);
  const passed = scorePct >= topic.passThresholdPct;
  const allAnswered = topic.examQuestions.every((_, idx) => selected[idx] !== undefined);

  useEffect(() => {
    if (timerActive && secondsLeft === 0 && !submitted) {
      setSubmitted(true);
      setTimerActive(false);
      onSaveScore(scorePct);
    }
  }, [secondsLeft, timerActive, submitted, scorePct, onSaveScore]);

  const handleSubmit = () => {
    setSubmitted(true);
    setTimerActive(false);
    onSaveScore(scorePct);
  };

  const handleReset = (newMode: 'practice' | 'timed' = mode) => {
    setMode(newMode);
    setSelected({});
    setSubmitted(false);
    setSecondsLeft(TIMED_SECONDS);
    setTimerActive(newMode === 'timed');
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-violet-400">
            <Award className="h-3.5 w-3.5" />
            <span>Graded VLSI Assessment · Pass &gt;= {topic.passThresholdPct}%</span>
          </div>
          <h3 className="mt-0.5 text-base font-semibold text-white">
            {topic.title} — Evaluation Exam
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleReset('practice')}
            className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors ${
              mode === 'practice'
                ? 'border-violet-500 bg-violet-500/15 text-violet-300'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
            }`}
          >
            Practice Mode
          </button>
          <button
            type="button"
            onClick={() => handleReset('timed')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors ${
              mode === 'timed'
                ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
            }`}
          >
            <Timer className="h-3.5 w-3.5" />
            Timed Exam (5:00)
          </button>
          {mode === 'timed' && (
            <span
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold tabular-nums ${
                secondsLeft < 60
                  ? 'border-rose-500/60 bg-rose-500/15 text-rose-300'
                  : 'border-slate-700 bg-[#0B0F17] text-amber-300'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {mins}:{secs.toString().padStart(2, '0')}
            </span>
          )}
          {bestScore !== undefined && (
            <span
              className={`inline-flex items-center gap-1 font-mono text-xs font-semibold tabular-nums ${
                bestScore >= topic.passThresholdPct ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Best: {bestScore}%
            </span>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {topic.examQuestions.map((q, qIdx) => {
          const picked = selected[qIdx];
          return (
            <div key={q.question} className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="text-sm font-medium text-white">
                  {qIdx + 1}. {q.question}
                </p>
                <span className="shrink-0 font-mono text-[10px] uppercase text-slate-400">
                  {q.difficulty}
                </span>
              </div>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isPicked = picked === optIdx;
                  const isRight = optIdx === q.correctIndex;
                  let cls =
                    'border-slate-800 bg-[#0E1420] text-slate-300 hover:border-slate-600 hover:text-white';
                  if (submitted) {
                    if (isRight) {
                      cls = 'border-emerald-500/70 bg-emerald-500/15 text-emerald-200';
                    } else if (isPicked && !isRight) {
                      cls = 'border-rose-500/70 bg-rose-500/15 text-rose-200';
                    } else {
                      cls = 'border-slate-800/70 bg-[#0E1420] text-slate-500';
                    }
                  } else if (isPicked) {
                    cls = 'border-violet-500 bg-violet-500/15 text-violet-200';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        if (!submitted) {
                          setSelected((prev) => ({ ...prev, [qIdx]: optIdx }));
                        }
                      }}
                      className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-xs transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <p className="mt-2.5 border-t border-slate-800 pt-2 text-xs text-slate-300">
                  <span className="font-semibold text-violet-300">Explanation: </span>
                  {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {submitted ? (
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`font-mono text-sm font-bold tabular-nums ${
                passed ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              Result: {correctCount} / {topic.examQuestions.length} ({scorePct}%) —{' '}
              {passed
                ? 'PASSED! Assessment recorded toward certification.'
                : `BELOW ${topic.passThresholdPct}% THRESHOLD — Review explanations and retry.`}
            </span>
            <button
              type="button"
              onClick={() => handleReset(mode)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-300 hover:border-slate-500 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retake Exam
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmit}
            className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
              allAnswered
                ? 'bg-violet-500 text-white hover:bg-violet-400'
                : 'cursor-not-allowed bg-slate-800 text-slate-500'
            }`}
          >
            Submit Exam &amp; Grade
          </button>
        )}
      </div>
    </section>
  );
};
