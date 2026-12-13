import React, { useState } from 'react';
import { Award, CheckCircle2, Sliders } from 'lucide-react';
import {
  VLSI_ASSESSMENT_TOPICS,
  type VlsiAssessmentTopic,
} from '../../data/vlsiAssessments/index.ts';

interface VlsiAssessmentToolsProps {
  topic: VlsiAssessmentTopic;
  bestScores: Record<string, number>;
}

/* ============================================================================
 * TOOL 1: READINESS & SKILL-LEVEL DIAGNOSTIC MATRIX (Section 1)
 * ============================================================================ */
const ReadinessDiagnosticWidget: React.FC = () => {
  const [ratings, setRatings] = useState({
    fundamentals: 3,
    rtl: 3,
    verif: 2,
    sta: 2,
    pd: 2,
  });

  const avg =
    (ratings.fundamentals + ratings.rtl + ratings.verif + ratings.sta + ratings.pd) / 5;
  const tier =
    avg >= 4.0
      ? 'ADVANCED (SIGN-OFF & LEAD TRACK)'
      : avg >= 2.6
      ? 'INTERMEDIATE (SUBSYSTEM & NEW-GRAD TRACK)'
      : 'BEGINNER (CORE FOUNDATION TRACK)';
  const tierColor =
    avg >= 4.0 ? 'text-emerald-400' : avg >= 2.6 ? 'text-sky-300' : 'text-amber-300';

  const pillars: Array<{ key: keyof typeof ratings; label: string; exam: string }> = [
    { key: 'fundamentals', label: 'Circuits, Device Physics & Digital Logic', exam: 'Exams 05–08' },
    { key: 'rtl', label: 'Verilog / SystemVerilog RTL Coding', exam: 'Exam 09' },
    { key: 'verif', label: 'UVM, SVA Assertions & Coverage', exam: 'Exams 10–11' },
    { key: 'sta', label: 'CDC, Synthesis & Static Timing Analysis', exam: 'Exams 12–14' },
    { key: 'pd', label: 'Physical Design, DRC/LVS & Specialist', exam: 'Exams 15–16' },
  ];

  const weakest = pillars.reduce((min, cur) =>
    ratings[cur.key] < ratings[min.key] ? cur : min
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
          {pillars.map((p) => (
            <div key={p.key}>
              <div className="flex justify-between font-mono text-xs">
                <span className="text-slate-300">{p.label}</span>
                <span className="font-bold tabular-nums text-violet-300">{ratings[p.key]} / 5</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={ratings[p.key]}
                onChange={(e) =>
                  setRatings((prev) => ({ ...prev, [p.key]: Number(e.target.value) }))
                }
                className="mt-1 w-full accent-violet-400"
              />
            </div>
          ))}
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4 font-mono text-xs">
          <div>
            <div className="text-[10px] uppercase text-slate-500">Diagnosed Placement Tier</div>
            <div className={`mt-1 text-base font-bold ${tierColor}`}>{tier}</div>
            <div className="mt-1 text-slate-400">
              Composite Confidence: <span className="font-bold text-white">{avg.toFixed(1)} / 5.0</span>
            </div>
          </div>

          <div className="rounded-lg border border-violet-500/30 bg-violet-500/10 p-3">
            <div className="text-[10px] uppercase text-violet-300">Priority Recommended Next Exam</div>
            <div className="mt-1 font-bold text-white">{weakest.exam} — {weakest.label}</div>
            <div className="mt-1 text-[11px] text-slate-300">
              Closing your lowest pillar first delivers the highest interview score boost.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * TOOL 2: INTERACTIVE NUMERICAL & TIMING DRILL (Sections 2 & 3)
 * ============================================================================ */
const ConceptChallengeWidget: React.FC<{ topic: VlsiAssessmentTopic }> = ({ topic }) => {
  // Interactive Setup/Hold + RC Timing Calc (great for STA/Synth/Electronics/Digital/Physics/CDC)
  const [tClkPs, setTClkPs] = useState(2000);
  const [tCombPs, setTCombPs] = useState(1450);
  const [tSkewPs, setTSkewPs] = useState(80);
  const [crossingType, setCrossingType] = useState<'level' | 'pulse' | 'bus'>('bus');

  if (topic.id === 'cdc-rdc-lowpower-assessments') {
    const rec =
      crossingType === 'level'
        ? {
            sol: 'Registered Source + 2-FF Synchronizer',
            why: 'Single-bit slow-to-fast level changes safely resolve metastability across 2 flip-flop stages.',
          }
        : crossingType === 'pulse'
        ? {
            sol: 'Toggle / Handshake Pulse Synchronizer',
            why: 'A fast 1-cycle pulse can slip between slow clock edges; toggling and acknowledging guarantees 100% capture.',
          }
        : {
            sol: 'Asynchronous Gray-Code FIFO or Req/Ack Mux-Sync',
            why: 'Independent 2-FF syncs on parallel binary bits suffer multi-bit skew corruption; Gray code ensures 1-bit transitions.',
          };

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {([
            ['level', '1-Bit Level (Slow → Fast)'],
            ['pulse', '1-Bit Narrow Pulse (Fast → Slow)'],
            ['bus', 'Multi-Bit Data Bus (8–64 bit)'],
          ] as const).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setCrossingType(k)}
              className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs ${
                crossingType === k
                  ? 'border-cyan-500 bg-cyan-500/15 text-cyan-300'
                  : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 font-mono text-xs">
          <div className="text-[10px] uppercase text-slate-500">Safe Sign-Off Architecture</div>
          <div className="mt-1 text-sm font-bold text-emerald-400">{rec.sol}</div>
          <p className="mt-1.5 font-sans text-xs text-slate-300">{rec.why}</p>
        </div>
      </div>
    );
  }

  // Default live STA / Timing Margin Interactive Calculator
  const tCqMax = 140;
  const tSetup = 90;
  const tCqMin = 70;
  const tCombMin = Math.round(tCombPs * 0.12);
  const tHold = 50;
  const setupSlack = tClkPs + tSkewPs - tSetup - (tCqMax + tCombPs);
  const holdSlack = tCqMin + tCombMin - (tSkewPs + tHold);

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
        <div>
          <div className="flex justify-between font-mono text-xs">
            <span className="text-slate-400">Clock Period (T_clk)</span>
            <span className="font-bold tabular-nums text-cyan-300">
              {tClkPs} ps ({(1e6 / tClkPs).toFixed(0)} MHz)
            </span>
          </div>
          <input type="range" min={1000} max={3500} step={50} value={tClkPs} onChange={(e) => setTClkPs(Number(e.target.value))} className="mt-1 w-full accent-cyan-400" />
        </div>
        <div>
          <div className="flex justify-between font-mono text-xs">
            <span className="text-slate-400">Combinational Path Delay (T_comb)</span>
            <span className="font-bold tabular-nums text-amber-300">{tCombPs} ps</span>
          </div>
          <input type="range" min={200} max={2600} step={50} value={tCombPs} onChange={(e) => setTCombPs(Number(e.target.value))} className="mt-1 w-full accent-amber-400" />
        </div>
        <div>
          <div className="flex justify-between font-mono text-xs">
            <span className="text-slate-400">Clock Skew (T_cap − T_launch)</span>
            <span className="font-bold tabular-nums text-violet-300">
              {tSkewPs >= 0 ? '+' : ''}
              {tSkewPs} ps
            </span>
          </div>
          <input type="range" min={-200} max={300} step={10} value={tSkewPs} onChange={(e) => setTSkewPs(Number(e.target.value))} className="mt-1 w-full accent-violet-400" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 font-mono text-xs">
        <div>
          <div className="text-[10px] uppercase text-slate-500">Setup Slack (Max)</div>
          <div className={`mt-1 text-lg font-bold tabular-nums ${setupSlack >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {setupSlack >= 0 ? '+' : ''}
            {setupSlack} ps
          </div>
          <div className="text-[10px] text-slate-400">{setupSlack >= 0 ? 'SETUP MET' : 'SETUP VIOLATION'}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-slate-500">Hold Slack (Min)</div>
          <div className={`mt-1 text-lg font-bold tabular-nums ${holdSlack >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {holdSlack >= 0 ? '+' : ''}
            {holdSlack} ps
          </div>
          <div className="text-[10px] text-slate-400">{holdSlack >= 0 ? 'HOLD MET' : 'HOLD VIOLATION'}</div>
        </div>
        <div className="col-span-2 border-t border-slate-800 pt-2 text-[11px] text-slate-300">
          Observe: Positive skew helps Setup (+{tSkewPs} ps) while tightening Hold by the exact same amount—and changing T_clk never moves Hold slack!
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * TOOL 3: 100-POINT PRACTICAL RUBRIC EVALUATOR (Section 4)
 * ============================================================================ */
const PracticalRubricWidget: React.FC = () => {
  const [scores, setScores] = useState({
    spec: 18,
    rtl: 18,
    verif: 20,
    impl: 15,
    docs: 13,
  });

  const total = scores.spec + scores.rtl + scores.verif + scores.impl + scores.docs;
  const grade =
    total >= 90
      ? 'GRADE S — TAPE-OUT / HIRE-READY'
      : total >= 80
      ? 'GRADE A — STRONG INTERVIEW PORTFOLIO'
      : total >= 65
      ? 'GRADE B — SOLID, CLOSE VERIF/PPA GAPS'
      : 'GRADE C — EARLY PROTOTYPE';
  const gradeColor =
    total >= 90
      ? 'text-emerald-400'
      : total >= 80
      ? 'text-cyan-300'
      : total >= 65
      ? 'text-amber-300'
      : 'text-rose-400';

  const items: Array<{ key: keyof typeof scores; label: string; max: number }> = [
    { key: 'spec', label: 'Architecture Spec, Diagrams & Port Table', max: 20 },
    { key: 'rtl', label: 'Parameterized SV RTL & 0-Warning Lint', max: 20 },
    { key: 'verif', label: 'Self-Checking Scoreboard, SVA & Coverage', max: 25 },
    { key: 'impl', label: 'Synthesis, STA Slack & Physical/DRC Metrics', max: 20 },
    { key: 'docs', label: 'Makefile Reproducibility & Live Defense', max: 15 },
  ];

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="space-y-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
        {items.map((it) => (
          <div key={it.key}>
            <div className="flex justify-between font-mono text-xs">
              <span className="text-slate-300">{it.label}</span>
              <span className="font-bold tabular-nums text-emerald-300">
                {scores[it.key]} / {it.max}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={it.max}
              step={1}
              value={scores[it.key]}
              onChange={(e) =>
                setScores((prev) => ({ ...prev, [it.key]: Number(e.target.value) }))
              }
              className="mt-1 w-full accent-emerald-400"
            />
          </div>
        ))}
      </div>

      <div className="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#0B0F17] p-4 font-mono">
        <div>
          <div className="text-[10px] uppercase text-slate-500">Weighted Project Evaluation Score</div>
          <div className="mt-1 text-3xl font-bold tabular-nums text-white">{total} / 100</div>
          <div className={`mt-1 text-xs font-bold ${gradeColor}`}>{grade}</div>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div className="h-full bg-emerald-400 transition-all" style={{ width: `${total}%` }} />
        </div>
        <div className="mt-2 font-sans text-xs text-slate-300">
          Aim for &gt;= 85/100 before publishing a VLSI project on your resume or GitHub portfolio.
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * TOOL 4: LIVE SILQORIX CERTIFICATION TRACKER & CERTIFICATE PREVIEW (Section 5)
 * ============================================================================ */
const CertificationTrackerWidget: React.FC<{ bestScores: Record<string, number> }> = ({
  bestScores,
}) => {
  const [learnerName, setLearnerName] = useState('VLSI Candidate');

  const totalExams = VLSI_ASSESSMENT_TOPICS.length;
  const passedExams = VLSI_ASSESSMENT_TOPICS.filter((t) => (bestScores[t.id] ?? 0) >= t.passThresholdPct);
  const takenScores = Object.values(bestScores);
  const avgScore =
    takenScores.length > 0
      ? Math.round(takenScores.reduce((a, b) => a + b, 0) / takenScores.length)
      : 0;

  const certTier =
    passedExams.length >= 20 && avgScore >= 80
      ? 'Master Silicon Specialist'
      : passedExams.length >= 12
      ? 'Associate VLSI Engineer'
      : passedExams.length >= 5
      ? 'Foundational VLSI Certified'
      : 'Candidate In Progress';

  const isUnlocked = passedExams.length >= 5;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
          <label className="block font-mono text-[11px] uppercase text-slate-400">
            Certificate Holder Name
            <input
              type="text"
              value={learnerName}
              onChange={(e) => setLearnerName(e.target.value)}
              placeholder="Enter your full name"
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0E1420] px-3 py-2 font-sans text-sm text-white focus:border-amber-500/60 focus:outline-none"
            />
          </label>
          <div className="grid grid-cols-3 gap-2 font-mono text-xs">
            <div className="rounded border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="text-[10px] text-slate-500">Passed</div>
              <div className="mt-0.5 text-base font-bold tabular-nums text-emerald-400">
                {passedExams.length}/{totalExams}
              </div>
            </div>
            <div className="rounded border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="text-[10px] text-slate-500">Avg Score</div>
              <div className="mt-0.5 text-base font-bold tabular-nums text-amber-300">
                {avgScore}%
              </div>
            </div>
            <div className="rounded border border-slate-800 bg-[#0E1420] p-2.5">
              <div className="text-[10px] text-slate-500">To Next Tier</div>
              <div className="mt-0.5 text-base font-bold tabular-nums text-violet-300">
                {passedExams.length < 5
                  ? `${5 - passedExams.length} exams`
                  : passedExams.length < 12
                  ? `${12 - passedExams.length} exams`
                  : passedExams.length < 20
                  ? `${20 - passedExams.length} exams`
                  : 'MAXED'}
              </div>
            </div>
          </div>
        </div>

        {/* Live Certificate Preview */}
        <div className="flex flex-col justify-between rounded-xl border border-amber-500/40 bg-gradient-to-br from-[#131929] to-[#0B0F17] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold tracking-wider text-amber-400">
              SILQORIX ACADEMY · SKILL VALIDATION
            </span>
            <Award className={`h-5 w-5 ${isUnlocked ? 'text-amber-400' : 'text-slate-600'}`} />
          </div>
          <div className="my-3">
            <div className="text-[11px] text-slate-400">Presented to</div>
            <div className="mt-0.5 truncate text-xl font-bold text-white">
              {learnerName.trim() || 'VLSI Candidate'}
            </div>
            <div className="mt-1 font-mono text-xs font-semibold text-emerald-400">
              {certTier}
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-slate-800 pt-2.5 font-mono text-[10px] text-slate-400">
            <span>Verified Exams: {passedExams.length} / {totalExams}</span>
            <span className="inline-flex items-center gap-1 text-amber-300">
              {isUnlocked ? (
                <>
                  <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                  ACTIVE CREDENTIAL
                </>
              ) : (
                'PASS 5 EXAMS TO UNLOCK'
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const VlsiAssessmentTools: React.FC<VlsiAssessmentToolsProps> = ({ topic, bestScores }) => {
  return (
    <section className="rounded-xl border border-slate-800 bg-[#0E1420] p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-violet-400">
            <Sliders className="h-3.5 w-3.5" />
            <span>Interactive Diagnostic &amp; Evaluation Tool</span>
          </div>
          <h3 className="mt-0.5 text-base font-semibold text-white">{topic.toolTitle}</h3>
        </div>
      </div>

      {topic.toolKind === 'readiness-diagnostic' ? (
        <ReadinessDiagnosticWidget />
      ) : topic.toolKind === 'concept-challenge' ? (
        <ConceptChallengeWidget topic={topic} />
      ) : topic.toolKind === 'practical-rubric' ? (
        <PracticalRubricWidget />
      ) : (
        <CertificationTrackerWidget bestScores={bestScores} />
      )}
    </section>
  );
};
