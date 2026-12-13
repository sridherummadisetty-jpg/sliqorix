import type { VlsiAssessmentTopic } from './types.ts';

export const VLSI_ASSESSMENTS_01_TO_10: VlsiAssessmentTopic[] = [
  {
    id: 'intro-vlsi-assessments',
    number: 1,
    code: '01',
    sectionId: 'assessment-foundations',
    title: 'Introduction to VLSI Assessments, Quizzes and Certifications',
    tagline: 'Turn passive reading into verified, measurable semiconductor engineering competency.',
    estimatedMinutes: 12,
    passThresholdPct: 75,
    plainEnglishIntro:
      'In semiconductor engineering, knowing that you *read* a chapter on Static Timing Analysis or SystemVerilog is very different from proving you can solve a setup-slack equation or spot an inferred latch under time pressure. Structured assessments, quizzes, and certifications reveal blind spots early, reinforce long-term memory through active recall, and produce credible proof of readiness for internships and full-time roles.',
    analogyTitle: 'Calibration Checks on Precision Oscilloscopes',
    analogyBody:
      'An engineer never trusts an uncalibrated oscilloscope before measuring a 5 GHz chip. Regular VLSI assessments calibrate your personal knowledge—confirming where your intuition is sharp and where drift needs correction.',
    learningObjectives: [
      'Understand why active recall and timed diagnostics dramatically accelerate VLSI retention.',
      'Distinguish formative practice quizzes from summative skill certifications.',
      'Map SILQORIX assessment scores to concrete career readiness milestones.',
    ],
    testedCompetencies: [
      'Active recall & diagnostic self-assessment',
      'Certification readiness criteria',
      'Gap-driven study iteration',
    ],
    evaluationFormats: [
      'Timed multiple-choice concept exams',
      'Waveform & RTL code-bug identification',
      'Rubric-scored hands-on project evaluations',
    ],
    commonPitfalls: [
      'Re-reading notes passively instead of testing under exam conditions',
      'Memorizing answer keys without reading engineering explanations',
      'Skipping weak domains like STA or CDC because they feel uncomfortable',
    ],
    samplePromptLabel: 'Certification Passing Standard',
    samplePromptTitle: 'SILQORIX Competency Scoring Tiers',
    samplePromptContent: `SCORE BAND   | STATUS            | ENGINEERING MEANING
-------------+-------------------+---------------------------------------------
90% - 100%   | Mastery Honors    | Interview-ready depth; can explain trade-offs
75% -  89%   | Certified Pass    | Solid working fluency; ready for next module
50% -  74%   | Developing        | Review explanations & re-run lab experiments
 0% -  49%   | Foundation Needed | Revisit core chapter before retesting`,
    coreConcepts: [
      {
        title: 'Active Recall vs Passive Familiarity',
        beginnerExplanation:
          'Recognizing a formula while reading tricks your brain into feeling confident; solving a problem from scratch proves real mastery.',
        examFocus: 'Timed quizzes force retrieval of exact definitions, equations, and protocol rules.',
        commonTrap: 'Assuming you know FIFO pointers or Setup/Hold equations because they looked clear in a video.',
      },
      {
        title: 'Formative vs Summative Assessments',
        beginnerExplanation:
          'Formative quizzes help you learn safely during study; summative exams validate overall mastery at the end of a track.',
        examFocus: 'Use Practice Mode for formative learning and Timed Mode for summative validation.',
        commonTrap: 'Taking final certification tests before fixing gaps exposed in formative quizzes.',
      },
      {
        title: 'Credential Credibility in VLSI',
        beginnerExplanation:
          'A certificate opens doors best when paired with real project deliverables and the ability to defend every concept live.',
        examFocus: 'Every exam question here mirrors real screening tests at fabless and EDA companies.',
        commonTrap: 'Collecting certificates without being able to draw a timing diagram or write clean RTL on a whiteboard.',
      },
    ],
    visualTitle: 'Closed-Loop VLSI Skill Validation Cycle',
    visualSteps: [
      { title: 'Baseline Diagnostic', caption: 'Measure starting strength across fundamentals, RTL, verification, and physical design.', highlightNode: 0 },
      { title: 'Targeted Practice', caption: 'Study weak areas using labs and interactive projects rather than re-reading mastered topics.', highlightNode: 1 },
      { title: 'Timed Domain Exams', caption: 'Validate >=75% accuracy under realistic semiconductor test time constraints.', highlightNode: 2 },
      { title: 'Certified Credential', caption: 'Combine passing domain exams and capstone sign-off into verified readiness.', highlightNode: 3 },
    ],
    toolKind: 'readiness-diagnostic',
    toolTitle: 'VLSI Skill Readiness & Assessment Path Diagnostic',
    keyTerms: [
      { term: 'Active Recall', meaning: 'Learning strategy of retrieving answers from memory via tests rather than passive rereading.' },
      { term: 'Formative Quiz', meaning: 'Low-stakes diagnostic check designed to uncover knowledge gaps during study.' },
      { term: 'Summative Exam', meaning: 'Comprehensive graded evaluation certifying mastery at the end of a learning track.' },
      { term: 'Pass Threshold', meaning: 'Minimum accuracy score (75%+) required to verify competency in a VLSI domain.' },
    ],
    examQuestions: [
      {
        question: 'Why do timed technical quizzes build stronger VLSI readiness than passively rereading notes?',
        options: [
          'They reduce the number of topics you need to learn',
          'Active recall under time pressure exposes hidden knowledge gaps and strengthens retrieval for interviews',
          'They eliminate the need to run EDA tools',
          'Passive reading is impossible for digital electronics',
        ],
        correctIndex: 1,
        explanation: 'Retrieving formulas, RTL rules, and timing logic under exam pressure builds genuine fluency rather than false familiarity.',
        difficulty: 'Beginner',
      },
      {
        question: 'What is the difference between a formative assessment and a summative certification exam?',
        options: [
          'Formative quizzes guide ongoing improvement; summative exams formally validate mastery at track completion',
          'Formative quizzes are only for physical design',
          'Summative exams have no passing score',
          'There is no difference between them',
        ],
        correctIndex: 0,
        explanation: 'Formative assessments provide rapid feedback during learning, whereas summative exams verify overall proficiency.',
        difficulty: 'Beginner',
      },
      {
        question: 'What makes a VLSI certification genuinely persuasive to a semiconductor hiring manager?',
        options: [
          'Printing it on glossy paper',
          'Backing it with verifiable RTL/verification projects and the ability to explain core trade-offs live',
          'Only memorizing definitions without understanding waveforms',
          'Skipping practical lab evaluations',
        ],
        correctIndex: 1,
        explanation: 'Hiring teams value credentials backed by hands-on projects and clear first-principles reasoning.',
        difficulty: 'Intermediate',
      },
      {
        question: 'When you score 60% on a domain quiz, what is the highest-leverage next step?',
        options: [
          'Immediately skip to the final capstone',
          'Study every missed explanation, run the matching interactive lab, and retake in Timed Mode',
          'Ignore the missed domain permanently',
          'Only memorize the option letters',
        ],
        correctIndex: 1,
        explanation: 'Closing specific gaps via explanations and hands-on simulation turns weak areas into durable strengths.',
        difficulty: 'Beginner',
      },
    ],
  },
  {
    id: 'assessment-types-methods',
    number: 2,
    code: '02',
    sectionId: 'assessment-foundations',
    title: 'Understanding Assessment Types and Evaluation Methods',
    tagline: 'Know every testing format used in VLSI exams and hiring—MCQs, waveform debug, RTL coding, and rubrics.',
    estimatedMinutes: 13,
    passThresholdPct: 75,
    plainEnglishIntro:
      'Semiconductor companies and universities never rely on a single test format. Online screening tests combine fast conceptual MCQs and numerical STA/circuit calculations; technical rounds test live Verilog/SystemVerilog coding and waveform bug-hunting; and senior evaluations use rubric-based architecture and project reviews.',
    analogyTitle: 'A Complete Medical Checkup Panel',
    analogyBody:
      'A doctor does not diagnose overall health using only a thermometer—they combine blood work, X-rays, and stress tests. Likewise, VLSI evaluation combines MCQs, timing math, live coding, and hands-on EDA reviews.',
    learningObjectives: [
      'Compare MCQ screening tests, numerical calculation problems, live HDL coding, and practical EDA labs.',
      'Understand how rubric-based grading evaluates RTL quality, testbench completeness, and PPA closure.',
      'Apply format-specific strategies to avoid silly time-outs or syntax penalties.',
    ],
    testedCompetencies: [
      'MCQ distractor elimination & dimensional checks',
      'Live RTL coding & lint hygiene under time limits',
      'Waveform root-cause debugging methodology',
    ],
    evaluationFormats: [
      'Conceptual & Numerical MCQs (Screening Tests)',
      'Live RTL / Testbench Coding Challenges',
      'Waveform & Timing Report Diagnostics',
    ],
    commonPitfalls: [
      'Spending 10 minutes on one hard MCQ while leaving 5 easy questions unanswered',
      'Forgetting reset logic or bit-width sizing during timed Verilog coding tests',
      'Ignoring units (ps vs ns, pF vs fF, MHz vs GHz) in numerical calculation questions',
    ],
    samplePromptLabel: 'Evaluation Method Matrix',
    samplePromptTitle: 'How Semiconductor Teams Evaluate Each Skill Dimension',
    samplePromptContent: `ASSESSMENT FORMAT      | WHAT IT MEASURES                       | KEY STRATEGY
-----------------------+----------------------------------------+------------------------------------
1. Concept MCQ         | Breadth, definitions, edge-case rules  | Eliminate physically impossible options
2. Numerical STA/RC    | Setup/Hold slack, RC delay, power math | Always normalize units (ps, fF, mW)
3. Live HDL Coding     | Clean FSM, FIFO, arbiter, width safety | Draw ports & state diagram first
4. Waveform / Log Debug| Root-cause analysis speed              | Trace backwards from first failing edge
5. Project Rubric      | End-to-end ownership & sign-off rigor  | Present PPA, coverage & bugs fixed`,
    coreConcepts: [
      {
        title: 'Dimensional Sanity Checks in Numerical Tests',
        beginnerExplanation:
          'Before clicking an answer for RC delay, Setup slack, or power, check whether picoseconds vs nanoseconds make physical sense.',
        examFocus: '10× and 1000× unit conversion traps (ns ↔ ps, MHz ↔ GHz) are the #1 distractor in VLSI exams.',
        commonTrap: 'Mixing 500 ps with 2.0 ns as `500 + 2` instead of `500 ps + 2000 ps = 2500 ps`.',
      },
      {
        title: 'Code-Review & Lint-Style Questions',
        beginnerExplanation:
          'Many screening tests show 12 lines of Verilog and ask "What hardware will this synthesize?" or "Spot the bug."',
        examFocus: 'Scan immediately for blocking `=` in `always_ff`, missing `else` latches, and unsigned/signed width mismatches.',
        commonTrap: 'Reading Verilog like C software instead of visualizing the synthesized flip-flops and multiplexers.',
      },
      {
        title: 'Rubric-Based Project Evaluation',
        beginnerExplanation:
          'Practical projects are scored across weighted pillars: Functionality (30%), Verification (25%), Coding Quality (20%), Timing/PPA (15%), Documentation (10%).',
        examFocus: 'A flashy design with zero testbench or 15 lint warnings scores lower than a clean, thoroughly verified block.',
        commonTrap: 'Over-engineering features while leaving verification and documentation incomplete.',
      },
    ],
    visualTitle: 'Multi-Modal VLSI Evaluation Architecture',
    visualSteps: [
      { title: 'MCQ Screening', caption: 'Verify fast conceptual breadth and dimensional accuracy across core physics and digital logic.', highlightNode: 0 },
      { title: 'HDL & Debug Test', caption: 'Prove clean synthesizable coding and rapid waveform/log root-cause debugging.', highlightNode: 1 },
      { title: 'Hands-On EDA Lab', caption: 'Execute synthesis, STA constraints, or floorplan closure on real design files.', highlightNode: 2 },
      { title: 'Rubric & Defense', caption: 'Defend architecture decisions, trade-offs, and PPA metrics in a structured review.', highlightNode: 3 },
    ],
    toolKind: 'readiness-diagnostic',
    toolTitle: 'Evaluation Method & Exam Readiness Analyzer',
    keyTerms: [
      { term: 'Rubric', meaning: 'Weighted scoring matrix evaluating functionality, verification, code hygiene, PPA, and docs.' },
      { term: 'Dimensional Analysis', meaning: 'Checking physical units (ps, ns, µm, mW) to catch order-of-magnitude calculation errors.' },
      { term: 'Distractor', meaning: 'A plausible-looking wrong MCQ option crafted around a common engineering misconception.' },
      { term: 'Code-to-Hardware', meaning: 'Ability to mentally map Verilog/SystemVerilog lines directly to gates, muxes, and flip-flops.' },
    ],
    examQuestions: [
      {
        question: 'In a timed VLSI numerical exam, a path has T_clk = 2.0 ns, T_cq = 150 ps, T_comb = 1.4 ns, and T_setup = 100 ps. What is the Setup Slack?',
        options: ['+350 ps', '-350 ps', '+1750 ps', '+50 ps'],
        correctIndex: 0,
        explanation: 'Normalize all units to ps: 2000 − (150 + 1400 + 100) = 2000 − 1650 = +350 ps.',
        difficulty: 'Intermediate',
      },
      {
        question: 'When inspecting a 10-line Verilog snippet in an online screening test, what are the top three hazards to scan for immediately?',
        options: [
          'Comment length, variable alphabetization, and file size',
          'Inferred latches, blocking `=` in `always_ff`, and bit-width/signedness mismatches',
          'Font color, indentation spaces, and copyright header',
          'Number of blank lines',
        ],
        correctIndex: 1,
        explanation: 'Latches, blocking sequential assignments, and width truncation are the top three real-world RTL exam bugs.',
        difficulty: 'Beginner',
      },
      {
        question: 'Why do semiconductor assessments combine MCQs with practical rubric-scored projects?',
        options: [
          'MCQs test breadth quickly while projects prove end-to-end debugging, verification, and closure execution',
          'MCQs cannot test digital electronics',
          'Projects require no technical knowledge',
          'To avoid grading students',
        ],
        correctIndex: 0,
        explanation: 'Combining rapid concept checks with practical project rubrics evaluates both theoretical breadth and real execution depth.',
        difficulty: 'Beginner',
      },
      {
        question: 'In waveform-based debugging assessments, what is the fastest way to isolate an RTL bug?',
        options: [
          'Rewrite the entire module from scratch',
          'Start at the exact first cycle an output diverges from spec and trace fan-in signals backward',
          'Zoom out to the entire 10 ms trace at once',
          'Ignore reset signals',
        ],
        correctIndex: 1,
        explanation: 'Backward cone-of-influence tracing from the first failing clock edge pinpoints root causes cleanly.',
        difficulty: 'Intermediate',
      },
    ],
  },
  {
    id: 'learning-assessment-roadmap',
    number: 3,
    code: '03',
    sectionId: 'assessment-foundations',
    title: 'Designing a VLSI Learning and Assessment Roadmap',
    tagline: 'Sequence your study milestones and mock exams cleanly toward Front-End, Verification, or Physical Design.',
    estimatedMinutes: 14,
    passThresholdPct: 75,
    plainEnglishIntro:
      'VLSI is vast—spanning quantum bandgaps at one end and 30-stage nanometer tape-out flows at the other. Trying to study everything randomly leads to burnout. A deliberate learning-and-assessment roadmap locks down universal foundations first, then branches into your target specialization with scheduled checkpoint exams every two weeks.',
    analogyTitle: 'A GPS Route with Planned Fuel Stops',
    analogyBody:
      'Driving cross-country without milestones leaves you lost or stranded. A VLSI roadmap schedules clear checkpoints: Foundation Exam → RTL/Verif Checkpoint → Specialization Mock → Final Capstone & Certification.',
    learningObjectives: [
      'Structure a phased 12-to-24-week VLSI study and assessment schedule.',
      'Align domain checkpoint exams with your target job role (RTL, DV, STA, PD, or Analog).',
      'Use spaced repetition and error logs to eliminate recurring conceptual blind spots.',
    ],
    testedCompetencies: [
      'Dependency-ordered prerequisite sequencing',
      'Role-aligned specialization exam selection',
      'Error-log driven spaced review',
    ],
    evaluationFormats: [
      'Milestone gate quizzes every 2–3 weeks',
      'Role-specific mock technical assessments',
      'Cumulative full-syllabus readiness exam',
    ],
    commonPitfalls: [
      'Jumping straight to UVM or Physical Design before mastering sequential logic and timing basics',
      'Studying without setting calendar dates for checkpoint assessments',
      'Never logging and re-testing previously missed concepts',
    ],
    samplePromptLabel: '16-Week Roadmap Template',
    samplePromptTitle: 'Structured VLSI Learning & Assessment Checkpoint Plan',
    samplePromptContent: `WEEKS  | PHASE                      | REQUIRED ASSESSMENT GATE
-------+----------------------------+---------------------------------------------
01-04  | Core Foundations           | Pass Exams 05, 06, 07, 08 (>= 75%)
05-08  | RTL & Verification Core    | Pass Exams 09, 10, 11 + Build ALU/UART/FIFO
09-12  | Specialization Deep Dive   | Pass Track Exams (12/13/14/15/16) + EDA Lab
13-16  | Capstone & Interview Prep  | Pass Exams 17-20 + Capstone Sign-Off Review`,
    coreConcepts: [
      {
        title: 'Universal Foundation First',
        beginnerExplanation:
          'Whether you become a Verification Engineer or a Physical Designer, you MUST master CMOS basics, digital logic, FSMs, and Setup/Hold timing.',
        examFocus: 'Exams 05–08 form the shared core tested in almost every semiconductor entry-level round.',
        commonTrap: 'Skipping Digital Electronics or Computer Architecture because you think "I only want Physical Design".',
      },
      {
        title: 'Branching by Specialization',
        beginnerExplanation:
          'After core fluency, Front-End/DV engineers go deep on SystemVerilog, UVM, SVA, and CDC, while Back-End engineers go deep on Synthesis, STA, CTS, and DRC/LVS.',
        examFocus: 'Target >=90% mastery in your primary track and >=75% working fluency in adjacent domains.',
        commonTrap: 'Spreading effort thinly across 10 domains without achieving deep mastery in one.',
      },
      {
        title: 'The Engineering Error Log',
        beginnerExplanation:
          'Keep a running notebook of every quiz question or lab bug you missed and re-test those exact concepts 7 days later.',
        examFocus: 'Spaced re-testing converts fragile short-term fixes into automatic interview instincts.',
        commonTrap: 'Closing a quiz after seeing the score without recording *why* you missed a question.',
      },
    ],
    visualTitle: 'Four-Quarter VLSI Mastery & Assessment Roadmap',
    visualSteps: [
      { title: 'Lock Core Bedrock', caption: 'Clear Electrical, Semiconductor Physics, Digital Logic, and Architecture exams.', highlightNode: 0 },
      { title: 'Build RTL & Verif Core', caption: 'Pair SystemVerilog/UVM exams with working ALU, UART, and FIFO builds.', highlightNode: 1 },
      { title: 'Specialize & Close Flow', caption: 'Master domain assessments in CDC, Synthesis, STA, Physical Design, or Analog.', highlightNode: 2 },
      { title: 'Certify & Interview', caption: 'Pass timed recruitment mocks, capstone review, and final certification exam.', highlightNode: 3 },
    ],
    toolKind: 'readiness-diagnostic',
    toolTitle: 'Personalized VLSI Roadmap & Track Planner',
    keyTerms: [
      { term: 'Checkpoint Gate', meaning: 'Scheduled assessment verifying mastery of one phase before advancing to the next.' },
      { term: 'Spaced Repetition', meaning: 'Revisiting previously missed concepts at increasing intervals to cement long-term recall.' },
      { term: 'T-Shaped Engineer', meaning: 'Broad working fluency across the whole RTL-to-GDSII flow plus deep expertise in one specialization.' },
      { term: 'Error Log', meaning: 'Structured record of missed quiz questions, root misconceptions, and verified corrections.' },
    ],
    examQuestions: [
      {
        question: 'What does it mean to build a "T-Shaped" VLSI skill profile?',
        options: [
          'Learning only transistor physics and nothing else',
          'Having broad working fluency across the RTL-to-GDSII flow combined with deep mastery in one core specialization',
          'Studying strictly for 1 week before interviews',
          'Avoiding both RTL and physical design',
        ],
        correctIndex: 1,
        explanation: 'T-shaped engineers collaborate smoothly across teams while delivering high-impact expertise in their chosen domain.',
        difficulty: 'Beginner',
      },
      {
        question: 'Which prerequisite sequence avoids wasted struggle when preparing for Static Timing Analysis (STA) exams?',
        options: [
          'Start with STA before learning what a flip-flop is',
          'Master RC delay + CMOS switching + flip-flop setup/hold fundamentals first, then tackle multi-corner STA',
          'Skip digital electronics completely',
          'Memorize Tcl commands without understanding clock skew',
        ],
        correctIndex: 1,
        explanation: 'STA builds directly on RC interconnect delay, gate timing arcs, and flip-flop setup/hold physics.',
        difficulty: 'Intermediate',
      },
      {
        question: 'How does maintaining an assessment Error Log accelerate exam performance?',
        options: [
          'It lets you target and re-test your exact recurring misconceptions instead of repeating topics you already know',
          'It lowers the passing threshold',
          'It replaces all hands-on coding',
          'It increases memorization of irrelevant trivia',
        ],
        correctIndex: 0,
        explanation: 'Focused spaced review on missed items produces the highest score gain per hour studied.',
        difficulty: 'Beginner',
      },
      {
        question: 'For a candidate targeting a Design Verification (DV) role, which domain exams should achieve >=90% mastery?',
        options: [
          'Only Semiconductor Physics',
          'RTL/SystemVerilog, Functional Verification/UVM, Formal/SVA/Coverage, and CDC/RDC',
          'Only Packaging and Mask Prep',
          'Only Analog Layout',
        ],
        correctIndex: 1,
        explanation: 'DV engineers need top-tier mastery of SystemVerilog, UVM, SVA/coverage, and protocol/CDC verification.',
        difficulty: 'Intermediate',
      },
    ],
  },
  {
    id: 'learning-levels-framework',
    number: 4,
    code: '04',
    sectionId: 'assessment-foundations',
    title: 'Understanding Learning Levels: Beginner, Intermediate and Advanced',
    tagline: 'Benchmark your proficiency clearly across Foundational, Working Subsystem, and Silicon Sign-Off tiers.',
    estimatedMinutes: 13,
    passThresholdPct: 75,
    plainEnglishIntro:
      'Understanding what separates a Beginner from an Intermediate or Advanced VLSI engineer removes guesswork from career preparation. Beginners recognize building blocks and solve single-concept problems; Intermediate engineers design and verify multi-block subsystems; Advanced engineers resolve cross-domain trade-offs across PPA, CDC, timing closure, and silicon sign-off.',
    analogyTitle: 'Belt Ranks in Engineering Mastery',
    analogyBody:
      'A white belt learns clean basic stances (gates & flip-flops); a blue belt combines moves fluidly (UART/FIFO/ALU subsystems); a black belt adapts instantly under live pressure (multi-corner STA, CDC closure, and full-chip tape-out).',
    learningObjectives: [
      'Differentiate Beginner, Intermediate, and Advanced competency criteria across VLSI domains.',
      'Self-diagnose your current tier honestly without overestimating or underestimating readiness.',
      'Identify the exact skill leap needed to advance from one tier to the next.',
    ],
    testedCompetencies: [
      'Tiered problem-solving expectations',
      'Single-block vs subsystem vs chip-level reasoning',
      'Cross-domain PPA trade-off analysis',
    ],
    evaluationFormats: [
      'Tier-tagged exam questions (Beginner / Intermediate / Advanced)',
      'Complexity-scaled design challenges',
      'Trade-off & root-cause scenario questions',
    ],
    commonPitfalls: [
      'Confusing syntax familiarity (Beginner) with architectural mastery (Advanced)',
      'Attempting advanced low-power UPF or multi-clock CDC before mastering single-clock FSMs',
      'Undervaluing Intermediate subsystem mastery—which actually wins most campus & junior offers',
    ],
    samplePromptLabel: 'Proficiency Rubric',
    samplePromptTitle: 'Beginner vs Intermediate vs Advanced VLSI Competency Benchmarks',
    samplePromptContent: `LEVEL        | TYPICAL CAPABILITY                                     | TARGET ROLES
-------------+--------------------------------------------------------+-----------------------------
Beginner     | Gates, Ohm/RC math, simple FSMs, basic Verilog TB      | Academic Lab / Early Intern
Intermediate | ALU, UART, FIFO, self-checking TB, SVA, basic STA/Synth| New-Grad VLSI Engineer (IC1)
Advanced     | Async CDC, UVM VIP, multi-corner STA, P&R/DRC tape-out | Senior / Staff Silicon (IC2+)`,
    coreConcepts: [
      {
        title: 'Beginner Level: Building-Block Fluency',
        beginnerExplanation:
          'You understand *what* MOSFETs, gates, flip-flops, and K-maps do and can write small single-module Verilog circuits.',
        examFocus: 'Expect direct truth tables, Ohm’s Law/RC time constants, and basic combinational/sequential syntax.',
        commonTrap: 'Stopping at textbook exercises without building self-checking testbenches.',
      },
      {
        title: 'Intermediate Level: Subsystem & Protocol Ownership',
        beginnerExplanation:
          'You integrate registers, FSMs, counters, and memory into working subsystems (ALU, UART, FIFO) and verify them automatically.',
        examFocus: 'Expect protocol timing diagrams, corner-case scoreboard bugs, and standard Setup/Hold calculations.',
        commonTrap: 'Coding happy-path RTL that breaks on reset, backpressure stalls, or wrap-around boundaries.',
      },
      {
        title: 'Advanced Level: Sign-Off & Cross-Domain Trade-Offs',
        beginnerExplanation:
          'You solve hard silicon physics problems: metastability/CDC, multi-corner PVT timing closure, power-area trade-offs, and DRC/LVS clean tape-outs.',
        examFocus: 'Expect multi-variable trade-off scenarios where fixing one issue (e.g., upsizing cells for Setup) impacts power or congestion.',
        commonTrap: 'Applying blind rules without checking side effects on adjacent stages.',
      },
    ],
    visualTitle: 'Three-Tier VLSI Engineering Mastery Progression',
    visualSteps: [
      { title: 'Beginner Tier', caption: 'Master circuits, device physics, Boolean gates, and single-clock flip-flops.', highlightNode: 0 },
      { title: 'Intermediate Tier', caption: 'Build and verify parameterized ALU, UART, FIFO, and bus-attached subsystems.', highlightNode: 1 },
      { title: 'Advanced Tier', caption: 'Close CDC, formal proofs, multi-corner STA, power, and physical DRC/LVS.', highlightNode: 2 },
      { title: 'Silicon Lead', caption: 'Balance full-chip PPA trade-offs across Architecture, Verif, and Tape-Out.', highlightNode: 3 },
    ],
    toolKind: 'readiness-diagnostic',
    toolTitle: 'Interactive Proficiency Tier Self-Assessment Matrix',
    keyTerms: [
      { term: 'Beginner Tier', meaning: 'Foundational mastery of circuits, physics, gates, and basic single-block HDL.' },
      { term: 'Intermediate Tier', meaning: 'Ability to architect, verify, and synthesize complete multi-block subsystems (UART, FIFO, ALU).' },
      { term: 'Advanced Tier', meaning: 'Production-level mastery of CDC, UVM/Formal, multi-corner STA, low power, and RTL-to-GDSII sign-off.' },
      { term: 'PPA Trade-Off', meaning: 'Balancing conflicting Power, Performance, and Area constraints during engineering closure.' },
    ],
    examQuestions: [
      {
        question: 'Which task best represents an INTERMEDIATE-level VLSI engineering capability?',
        options: [
          'Identifying an AND gate symbol',
          'Designing a parameterized FIFO/UART subsystem and verifying all corner cases with a self-checking scoreboard',
          'Installing a text editor',
          'Naming two semiconductor companies',
        ],
        correctIndex: 1,
        explanation: 'Intermediate engineers reliably build and verify multi-block, protocol-compliant hardware subsystems.',
        difficulty: 'Beginner',
      },
      {
        question: 'What most clearly distinguishes an ADVANCED VLSI engineer from a Beginner during an assessment?',
        options: [
          'Typing speed on a keyboard',
          'Solving cross-domain trade-offs (e.g., CDC, multi-corner STA closure, power vs speed, congestion vs area)',
          'Memorizing resistor color bands',
          'Avoiding simulation tools',
        ],
        correctIndex: 1,
        explanation: 'Advanced engineering is defined by navigating real physical and architectural trade-offs across the full chip flow.',
        difficulty: 'Intermediate',
      },
      {
        question: 'In an advanced STA scenario, upsizing a slow standard cell fixes a Setup violation but introduces which potential trade-off?',
        options: [
          'Zero side effects whatsoever',
          'Higher input pin capacitance on the previous stage, increased cell area, and higher dynamic/leakage power',
          'Lower supply voltage automatically',
          'Removal of all flip-flops',
        ],
        correctIndex: 1,
        explanation: 'Larger drive-strength cells speed up downstream loads but cost area, leakage power, and extra capacitive load upstream.',
        difficulty: 'Advanced',
      },
      {
        question: 'Which competency tier is most commonly expected to pass top new-graduate (IC1) VLSI technical interviews?',
        options: [
          'Solid Intermediate fluency (clean RTL, FSM/FIFO/ALU, self-checking verification, and Setup/Hold fundamentals)',
          'No digital logic knowledge required',
          '30 years of 2nm foundry process physics',
          'Only HTML and CSS knowledge',
        ],
        correctIndex: 0,
        explanation: 'Most new-grad silicon roles test rock-solid Intermediate digital, RTL/verification, and basic STA mastery.',
        difficulty: 'Beginner',
      },
    ],
  },
  {
    id: 'electronics-electrical-quizzes',
    number: 5,
    code: '05',
    sectionId: 'fundamental-assessments',
    title: 'Electronics and Electrical Engineering Quizzes',
    tagline: 'Test mastery of Ohm’s Law, KVL/KCL, RC/RL transients, op-amps, diodes, and BJT/MOSFET biasing.',
    estimatedMinutes: 16,
    passThresholdPct: 75,
    plainEnglishIntro:
      'Electrical fundamentals underpin every signal wire, power grid, and I/O pad on a modern microchip. This assessment tests your quantitative command of Ohm’s Law, Kirchhoff’s Laws, Thevenin equivalents, RC charging time constants (directly governing on-chip interconnect delay!), diode rectification, and basic transistor amplifier operation.',
    analogyTitle: 'The Structural Physics Behind Every Bridge',
    analogyBody:
      'Even a digital 0 or 1 is physically a capacitor charging through a resistive transistor channel. Mastering electrical circuit analysis ensures you understand *why* signals slow down, ring, or overheat in real silicon.',
    learningObjectives: [
      'Solve multi-loop resistor networks rapidly using KVL, KCL, and Thevenin equivalents.',
      'Calculate RC transient voltage `V(t) = V0(1 - e^-t/RC)`, 50% delay (`0.69 RC`), and stored energy `½CV²`.',
      'Analyze diode clamping, rectifiers, and basic single-stage transistor biasing.',
    ],
    testedCompetencies: [
      'KVL / KCL / Voltage & Current Division',
      'RC & RL step transient response',
      'Power dissipation & impedance matching',
    ],
    evaluationFormats: [
      'Quantitative circuit calculation MCQs',
      'Transient waveform interpretation',
      'Equivalent resistance/capacitance simplification',
    ],
    commonPitfalls: [
      'Adding parallel resistors directly instead of using `(R1*R2)/(R1+R2)`',
      'Confusing 63.2% time constant (`1τ = RC`) with 50% digital propagation delay (`0.69 RC`)',
      'Forgetting that capacitors act as open circuits in DC steady state and short circuits at `t = 0+`',
    ],
    samplePromptLabel: 'High-Yield Formula Sheet',
    samplePromptTitle: 'Essential Electrical & RC Equations Tested in VLSI Screening',
    samplePromptContent: `1. Ohm's Law & Power  : V = I * R   |   P = V * I = I^2 * R = V^2 / R
2. Parallel Resistors : R_eq = (R1 * R2) / (R1 + R2)   [Note: Capacitors ADD in parallel!]
3. RC Step Charging   : V_c(t) = V_dd * (1 - exp(-t / (R*C)))
4. Key Delay Points   : t_50% = 0.693 * RC  |  t_63% = 1.0 * RC  |  t_10-90% = 2.2 * RC
5. Dynamic CMOS Power : P_dyn = alpha * C_load * V_dd^2 * f_clk`,
    coreConcepts: [
      {
        title: 'RC Time Constants in On-Chip Interconnects',
        beginnerExplanation:
          'Every metal wire on a chip has resistance R and capacitance C; doubling both R and C quadruples the RC delay!',
        examFocus: 'Expect numerical questions asking for `τ = RC` and 50% propagation delay `0.693 RC`.',
        commonTrap: 'Forgetting that parallel capacitors *add* (`C_eq = C1 + C2`), opposite to parallel resistors.',
      },
      {
        title: 'Capacitor & Inductor Boundary Behavior',
        beginnerExplanation:
          'Capacitor voltage cannot jump instantaneously; inductor current cannot jump instantaneously.',
        examFocus: 'At DC steady state, treat capacitors as open circuits and inductors as short circuits.',
        commonTrap: 'Assuming current through an uncharged capacitor at `t = 0+` is zero (it is actually maximum `V/R`!).',
      },
      {
        title: 'Dynamic Energy & Voltage Scaling',
        beginnerExplanation:
          'Charging a capacitor to `V_dd` draws `C·V_dd²` energy from the supply—half stored in the capacitor, half burned as heat in the resistor/PMOS.',
        examFocus: 'Reducing `V_dd` by 20% cuts dynamic power by ~36% because of the `V_dd²` dependence.',
        commonTrap: 'Thinking total energy drawn from the supply is `½CV²` (that is only the stored portion; total drawn is `CV²`).',
      },
    ],
    visualTitle: 'Electrical Circuit Problem-Solving Flow',
    visualSteps: [
      { title: 'Simplify Network', caption: 'Combine series/parallel R and C elements or form a Thevenin equivalent.', highlightNode: 0 },
      { title: 'Check DC / t=0+', caption: 'Apply capacitor/inductor boundary rules to find initial and steady-state values.', highlightNode: 1 },
      { title: 'Compute τ & Delays', caption: 'Calculate `τ = RC`, `0.69τ`, and `2.2τ` with consistent units.', highlightNode: 2 },
      { title: 'Verify Power & Units', caption: 'Double-check current limits, wattage dissipation, and unit scaling.', highlightNode: 3 },
    ],
    toolKind: 'concept-challenge',
    toolTitle: 'Quick Electrical & RC Calculation Warm-Up',
    keyTerms: [
      { term: 'Time Constant (τ)', meaning: 'Product `R·C` (seconds) at which a charging capacitor reaches 63.2% of final voltage.' },
      { term: 'Thevenin Equivalent', meaning: 'Simplifying any linear resistor network into a single voltage source `V_th` and series `R_th`.' },
      { term: '50% Delay (0.69 RC)', meaning: 'Time for a step-driven RC node to cross `0.5·V_dd`—the standard digital propagation delay metric.' },
      { term: 'Dynamic Power', meaning: 'Switching power `α·C·V_dd²·f` consumed when charging and discharging load capacitances.' },
    ],
    examQuestions: [
      {
        question: 'An on-chip buffer with R_on = 500 Ω drives a wire load of C_load = 400 fF. What is the 50% propagation delay (0.693 · RC)?',
        options: ['138.6 ps', '200 ps', '440 ps', '1.38 ns'],
        correctIndex: 0,
        explanation: 'τ = 500 Ω × 400e-15 F = 200 ps. Thus t_50% = 0.693 × 200 ps = 138.6 ps.',
        difficulty: 'Intermediate',
      },
      {
        question: 'Two capacitors of 10 pF and 30 pF are connected in PARALLEL. What is their total equivalent capacitance?',
        options: ['7.5 pF', '20 pF', '40 pF', '300 pF'],
        correctIndex: 2,
        explanation: 'Parallel capacitors share the same voltage and sum their plates: C_eq = 10 + 30 = 40 pF.',
        difficulty: 'Beginner',
      },
      {
        question: 'When a CMOS inverter charges a load capacitor C from 0 V to V_dd through a PMOS switch, how much total energy is drawn from the V_dd supply?',
        options: ['¼ C V_dd²', '½ C V_dd²', 'C V_dd²', '2 C V_dd²'],
        correctIndex: 2,
        explanation: 'Total supply energy is `C·V_dd²`: half (`½CV²`) is stored on C and half (`½CV²`) is dissipated as heat in the PMOS.',
        difficulty: 'Intermediate',
      },
      {
        question: 'At DC steady state (long after all switches stop moving), how does an ideal capacitor behave?',
        options: ['Like a short circuit (0 Ω)', 'Like an open circuit (zero DC current)', 'Like a battery doubling V_dd', 'Like a negative resistor'],
        correctIndex: 1,
        explanation: 'Since `I = C·(dV/dt)` and `dV/dt = 0` at DC steady state, zero current flows through an ideal capacitor.',
        difficulty: 'Beginner',
      },
    ],
  },
  {
    id: 'semiconductor-physics-assessments',
    number: 6,
    code: '06',
    sectionId: 'fundamental-assessments',
    title: 'Semiconductor Physics and Semiconductor Device Assessments',
    tagline: 'Validate mastery of energy bands, doping, PN junctions, MOSFET regions, FinFETs, and CMOS VTC.',
    estimatedMinutes: 17,
    passThresholdPct: 75,
    plainEnglishIntro:
      'Understanding semiconductor device physics explains why chips leak power when hot, why scaling down to 3nm required FinFETs and Gate-All-Around nanosheets, and how PMOS/NMOS sizing shapes inverter speed and noise margins. This assessment tests carrier transport, PN junction behavior, MOSFET operating regions, and CMOS switching.',
    analogyTitle: 'Knowing Metallurgy Before Designing Jet Turbines',
    analogyBody:
      'You can write Verilog without knowing quantum mechanics, just as you can drive a car without metallurgy—but top silicon engineers understand the underlying transistor physics so they can solve leakage, timing, and reliability challenges.',
    learningObjectives: [
      'Apply mass-action law `n·p = n_i²` and predict Fermi-level shifts under N-type and P-type doping.',
      'Determine MOSFET operating regions (Cutoff, Linear/Triode, Saturation) from `V_GS`, `V_DS`, and `V_th`.',
      'Explain short-channel effects, subthreshold leakage, body effect, and CMOS inverter noise margins.',
    ],
    testedCompetencies: [
      'Doping, carrier concentration & Fermi level',
      'PN junction depletion & Shockley behavior',
      'MOSFET I-V regions & CMOS inverter VTC',
    ],
    evaluationFormats: [
      'MOSFET region classification problems',
      'Band diagram & doping shift reasoning',
      'CMOS inverter sizing & leakage trade-offs',
    ],
    commonPitfalls: [
      'Confusing NMOS saturation condition (`V_DS >= V_GS - V_th`) with BJT saturation',
      'Forgetting that PMOS conducts when `V_SG > |V_tp|` (gate pulled LOW)',
      'Assuming raising temperature lowers leakage (subthreshold leakage rises exponentially with temperature!)',
    ],
    samplePromptLabel: 'Device Physics Quick Reference',
    samplePromptTitle: 'NMOS Operating Regions & Short-Channel Essentials',
    samplePromptContent: `NMOS REGIONS (V_th > 0):
- Cutoff     : V_GS <= V_th                    -> I_D ~ 0 (subthreshold leakage only)
- Linear     : V_GS > V_th, V_DS < V_GS - V_th -> Channel continuous (voltage-controlled resistor)
- Saturation : V_GS > V_th, V_DS >= V_GS - V_th-> Channel pinched off; I_D ~ 0.5*k*(V_GS - V_th)^2

SCALING INSIGHT:
- Lower V_th -> Faster switching (higher I_on), BUT exponentially higher static leakage (I_off)!
- FinFET / GAA Nanosheet -> Multi-side gate electrostatic control suppresses DIBL & leakage.`,
    coreConcepts: [
      {
        title: 'Mass-Action Law & Doping Dominance',
        beginnerExplanation:
          'Adding phosphorus (N-type) floods silicon with electrons and pushes hole concentration down so `n × p` always equals `n_i²`.',
        examFocus: 'N-type moves `E_F` toward `E_C`; P-type moves `E_F` toward `E_V`.',
        commonTrap: 'Thinking N-type silicon is negatively charged—it stays electrically neutral because each donor atom leaves a positive ion behind.',
      },
      {
        title: 'MOSFET Pinch-Off & Saturation',
        beginnerExplanation:
          'Once `V_DS` reaches `V_GS − V_th`, the inversion channel pinches off near the drain and current flattens into Saturation.',
        examFocus: 'Digital logic gates sweep through all three regions during a transition; analog amplifiers bias MOSFETs in Saturation.',
        commonTrap: 'Thinking "pinch-off" stops current flow—electrons still sweep rapidly across the depleted pinch-off region!',
      },
      {
        title: 'Multi-Vt Cells (LVT / SVT / HVT)',
        beginnerExplanation:
          'Foundries offer fast/leaky Low-Vt transistors for critical paths and slow/quiet High-Vt transistors for non-critical logic.',
        examFocus: 'Synthesis and STA engines swap HVT ↔ LVT cells to meet timing without blowing the leakage power budget.',
        commonTrap: 'Using LVT everywhere, which causes huge standby battery drain.',
      },
    ],
    visualTitle: 'From Silicon Lattice to CMOS Logic Performance',
    visualSteps: [
      { title: 'Doping & Bands', caption: 'Control carrier density and Fermi level via donor/acceptor implantation.', highlightNode: 0 },
      { title: 'PN Junction', caption: 'Form depletion barrier that conducts in forward bias and blocks in reverse bias.', highlightNode: 1 },
      { title: 'MOSFET Channel', caption: 'Modulate drain current across Cutoff, Linear, and Saturation via gate voltage.', highlightNode: 2 },
      { title: 'CMOS Switching', caption: 'Pair PMOS pull-up and NMOS pull-down for near-zero static current and crisp VTC.', highlightNode: 3 },
    ],
    toolKind: 'concept-challenge',
    toolTitle: 'MOSFET Region & CMOS Physics Quick Diagnostic',
    keyTerms: [
      { term: 'Overdrive (V_ov)', meaning: 'Gate voltage above threshold (`V_GS − V_th`) determining channel strength.' },
      { term: 'DIBL', meaning: 'Drain-Induced Barrier Lowering—short-channel effect where high `V_DS` lowers `V_th` and increases leakage.' },
      { term: 'Multi-Vt Library', meaning: 'Standard cells built with Low, Standard, or High threshold voltages to trade speed vs leakage.' },
      { term: 'Noise Margin (NM)', meaning: 'Maximum noise voltage a CMOS gate input can tolerate without flipping its output logic state.' },
    ],
    examQuestions: [
      {
        question: 'An NMOS transistor has V_th = 0.4 V, V_GS = 1.0 V, and V_DS = 0.8 V. Which operating region is it in?',
        options: ['Cutoff', 'Linear (Triode)', 'Saturation', 'Reverse Breakdown'],
        correctIndex: 2,
        explanation: 'V_GS > V_th (1.0 > 0.4) and V_DS >= V_GS − V_th (0.8 >= 0.6), placing the NMOS squarely in Saturation.',
        difficulty: 'Intermediate',
      },
      {
        question: 'Why do modern CMOS standard-cell libraries provide HVT, SVT, and LVT variants of the exact same logic gate?',
        options: [
          'To change the Boolean truth table of the gate',
          'To let STA/synthesis use fast LVT cells only on timing-critical paths and low-leakage HVT cells everywhere else',
          'Because HVT gates require no clock',
          'To double the number of I/O pins',
        ],
        correctIndex: 1,
        explanation: 'Multi-Vt optimization balances performance and static leakage power across the chip.',
        difficulty: 'Intermediate',
      },
      {
        question: 'In a CMOS inverter, why is the PMOS transistor typically sized wider (~1.5×–2×) than the NMOS transistor for symmetric switching?',
        options: [
          'Because PMOS has higher electron mobility',
          'Because hole mobility in PMOS is lower than electron mobility in NMOS, so wider W balances pull-up and pull-down strength',
          'Because PMOS cannot connect to V_DD',
          'To shift V_M down to 0 V',
        ],
        correctIndex: 1,
        explanation: 'Widening PMOS compensates for lower hole mobility (`µ_p < µ_n`), centering the switching threshold `V_M ≈ V_DD/2`.',
        difficulty: 'Beginner',
      },
      {
        question: 'What happens to a silicon PN junction’s depletion region width when you apply a larger REVERSE bias voltage?',
        options: ['It shrinks to zero', 'It widens, blocking majority-carrier current and decreasing junction capacitance', 'It turns into a metal wire', 'It emits laser light'],
        correctIndex: 1,
        explanation: 'Reverse bias pulls majority carriers away from the junction, widening the insulating depletion zone.',
        difficulty: 'Beginner',
      },
    ],
  },
  {
    id: 'digital-electronics-assessments',
    number: 7,
    code: '07',
    sectionId: 'fundamental-assessments',
    title: 'Digital Electronics and Logic Design Assessments',
    tagline: 'Master Boolean minimization, K-maps, mux-based logic, flip-flops, counters, and FSM state reduction.',
    estimatedMinutes: 17,
    passThresholdPct: 75,
    plainEnglishIntro:
      'Digital logic design is the absolute #1 most frequently tested subject across semiconductor internships and engineering interviews. This assessment puts your skills through Boolean algebra, De Morgan transformations, 4-variable K-maps, building arbitrary functions with 2:1 multiplexers, latch-vs-flip-flop timing, and Moore/Mealy FSM design.',
    analogyTitle: 'Fluent Grammar Before Writing Novels',
    analogyBody:
      'Boolean minimization, mux expansion, and FSM state transitions are the grammar of hardware. Once fluent, you can look at any specification and immediately see the clean gate and flip-flop structure underneath.',
    learningObjectives: [
      'Minimize Boolean functions cleanly using De Morgan’s Laws and Karnaugh maps with don’t-cares.',
      'Implement any Boolean gate (AND, OR, XOR, NOT) using 2:1 multiplexers or universal NAND/NOR cells.',
      'Distinguish level-sensitive latches from edge-triggered flip-flops and design clean Moore/Mealy FSMs.',
    ],
    testedCompetencies: [
      'Boolean algebra, K-maps & universal gates',
      'Shannon expansion & 2:1 MUX logic synthesis',
      'Sequential flip-flops, counters & FSM state count',
    ],
    evaluationFormats: [
      'Boolean simplification & MUX-implementation questions',
      'Counter & frequency-divider timing puzzles',
      'FSM state-diagram & sequence-detector questions',
    ],
    commonPitfalls: [
      'Forgetting that K-map edges wrap around horizontally and vertically',
      'Confusing overlapping vs non-overlapping sequence detector transitions',
      'Assuming a latch and a flip-flop have identical timing behavior',
    ],
    samplePromptLabel: 'Classic Interview Logic Puzzle',
    samplePromptTitle: 'Building Gates from 2:1 MUXes & Sequence Detector Rules',
    samplePromptContent: `2:1 MUX (Y = S ? I1 : I0) UNIVERSAL BUILDING BLOCKS:
- NOT(A)   : S = A,  I0 = 1,  I1 = 0
- AND(A,B) : S = A,  I0 = 0,  I1 = B
- OR(A,B)  : S = A,  I0 = B,  I1 = 1
- XOR(A,B) : S = A,  I0 = B,  I1 = ~B

SEQUENCE DETECTOR "1011" STATE COUNT:
- Mealy FSM : 4 states (IDLE, S1, S10, S101 -> outputs 1 on final '1')
- Moore FSM : 5 states (adds dedicated S1011 output state)`,
    coreConcepts: [
      {
        title: 'Universal 2:1 Multiplexers',
        beginnerExplanation:
          'Just like NAND and NOR, a single 2:1 MUX can build NOT, AND, OR, and XOR by wiring inputs to 0, 1, B, or ~B.',
        examFocus: 'Interviewers love asking "Build an XOR or 3-input majority gate using minimum 2:1 MUXes."',
        commonTrap: 'Using 3 MUXes for XOR when 1 MUX + 1 inverter (`S=A, I0=B, I1=~B`) solves it cleanly.',
      },
      {
        title: 'Latch vs Flip-Flop Transparency',
        beginnerExplanation:
          'A latch is transparent during an entire clock phase (HIGH or LOW); a flip-flop samples strictly at the rising (or falling) edge.',
        examFocus: 'Flip-flops prevent combinational race-through across cycles and make standard STA straightforward.',
        commonTrap: 'Thinking latches are always illegal—intentional latches are used in clock-gating cells (ICGs) and ultra-high-speed CPU pipelines.',
      },
      {
        title: 'Gray Counters vs Binary Counters',
        beginnerExplanation:
          'A Gray counter flips strictly 1 bit per clock tick, eliminating multi-bit transition glitches.',
        examFocus: 'Expect conversions between 4-bit binary and Gray code (`G = B ^ (B >> 1)`).',
        commonTrap: 'Confusing Gray-to-Binary decoding (XOR chain from MSB down) with Binary-to-Gray (`B ^ (B >> 1)`).',
      },
    ],
    visualTitle: 'Digital Logic Assessment Mastery Path',
    visualSteps: [
      { title: 'Boolean & K-Maps', caption: 'Simplify SOP/POS expressions and leverage don’t-care terms cleanly.', highlightNode: 0 },
      { title: 'MUX & Comb. Logic', caption: 'Synthesize functions using universal gates, decoders, adders, and MUX trees.', highlightNode: 1 },
      { title: 'Latches & Flip-Flops', caption: 'Master edge-triggered registers, reset types, and setup/hold windows.', highlightNode: 2 },
      { title: 'Counters & FSMs', caption: 'Design glitch-free Moore/Mealy sequence detectors and modulo counters.', highlightNode: 3 },
    ],
    toolKind: 'concept-challenge',
    toolTitle: 'Boolean Minimization & MUX Synthesis Warm-Up',
    keyTerms: [
      { term: 'Don’t-Care (X)', meaning: 'Input combination that never occurs, usable as 0 or 1 in K-maps to shrink logic.' },
      { term: 'Shannon Expansion', meaning: 'Factoring any Boolean function around variable A into a 2:1 MUX: `A·F(1) + ~A·F(0)`.' },
      { term: 'Overlapping Detector', meaning: 'FSM sequence detector that reuses trailing bits of one match as the start of the next match.' },
      { term: 'ICG (Clock Gate)', meaning: 'Latch + AND cell safely disabling clocks to idle flip-flops without creating clock glitches.' },
    ],
    examQuestions: [
      {
        question: 'Using a single 2:1 Multiplexer (`Y = S ? I1 : I0`), which input wiring implements `Y = A OR B`?',
        options: ['S = A, I0 = 0, I1 = B', 'S = A, I0 = B, I1 = 1', 'S = A, I0 = 1, I1 = B', 'S = A, I0 = ~B, I1 = 0'],
        correctIndex: 1,
        explanation: 'When A=0, Y=B; when A=1, Y=1. Thus `Y = (~A·B) + (A·1) = A + B`.',
        difficulty: 'Beginner',
      },
      {
        question: 'What is the 4-bit Gray code equivalent of the binary number `4\'b1010` (decimal 10)?',
        options: ['4\'b1111', '4\'b1100', '4\'b0101', '4\'b1011'],
        correctIndex: 0,
        explanation: 'Gray = B ^ (B >> 1) = `1010 ^ 0101 = 1111`.',
        difficulty: 'Intermediate',
      },
      {
        question: 'How many states does a minimal MOORE FSM require to detect the 4-bit serial sequence "1011"?',
        options: ['3 states', '4 states', '5 states', '8 states'],
        correctIndex: 2,
        explanation: 'A Moore FSM needs IDLE + 4 progression states (`S1`, `S10`, `S101`, `S1011`) = 5 states, since output depends strictly on state.',
        difficulty: 'Intermediate',
      },
      {
        question: 'What is the minimum number of flip-flops needed to implement a modulo-12 synchronous counter?',
        options: ['3 flip-flops', '4 flip-flops', '6 flip-flops', '12 flip-flops'],
        correctIndex: 1,
        explanation: 'Since `2^3 = 8 < 12 <= 16 = 2^4`, at least `ceil(log2(12)) = 4` flip-flops are required.',
        difficulty: 'Beginner',
      },
    ],
  },
  {
    id: 'computer-architecture-assessments',
    number: 8,
    code: '08',
    sectionId: 'fundamental-assessments',
    title: 'Computer Architecture and Digital System Assessments',
    tagline: 'Test pipelining, hazards, forwarding, cache hierarchy, ISA execution, and throughput vs latency math.',
    estimatedMinutes: 17,
    passThresholdPct: 75,
    plainEnglishIntro:
      'Modern VLSI chips are complex systems of pipelined CPU/GPU cores, multi-level caches, DMA engines, and bus fabrics. This assessment evaluates your command of the classic 5-stage RISC pipeline, data/control/structural hazards, cache tag-index-offset math, Amdahl’s Law, and throughput-versus-latency performance trade-offs.',
    analogyTitle: 'A High-Speed Automotive Assembly Line',
    analogyBody:
      'A 5-stage CPU pipeline builds five cars simultaneously at five stations—Fetch, Decode, Execute, Memory, Writeback. When Station 3 needs a part still being painted at Station 4 (a data hazard), engineers either stall the line or install a direct bypass conveyor (forwarding).',
    learningObjectives: [
      'Calculate CPI, speedup (Amdahl’s Law), pipeline throughput, and hazard stall penalties.',
      'Identify Structural, Data (RAW/WAR/WAW), and Control hazards and resolve them with forwarding or stalls.',
      'Decompose 32-bit memory addresses into Tag, Set Index, and Byte Offset for direct-mapped and set-associative caches.',
    ],
    testedCompetencies: [
      '5-stage RISC pipeline & hazard forwarding',
      'Cache addressing (Tag / Index / Offset) & hit rate',
      'Performance math (CPI, IPC, Amdahl’s Law)',
    ],
    evaluationFormats: [
      'Pipeline timing & stall cycle problems',
      'Cache address-bit breakdown calculations',
      'Memory hierarchy & bus throughput trade-offs',
    ],
    commonPitfalls: [
      'Assuming pipelining reduces single-instruction *latency* (it boosts *throughput*, while slightly increasing per-instruction latency due to register overhead)',
      'Forgetting that a Load-Use hazard still requires 1 stall cycle even with full EX/MEM forwarding',
      'Confusing Cache Block Offset bits (`log2(block_bytes)`) with Set Index bits (`log2(num_sets)`)',
    ],
    samplePromptLabel: 'Architecture Math Reference',
    samplePromptTitle: 'Pipeline Speedup & Cache Address Breakdown Formulas',
    samplePromptContent: `1. CPU Execution Time : Time = IC * CPI * T_clk
2. Amdahl's Law       : Speedup = 1 / ((1 - f_enh) + f_enh / S_enh)
3. Cache Address Bits (32-bit byte-addressed):
   - Offset Bits = log2(Block_Size_Bytes)
   - Index Bits  = log2(Cache_Size / (Block_Size * Associativity))
   - Tag Bits    = 32 - Index_Bits - Offset_Bits
4. AMAT (Avg Mem Time)= Hit_Time + (Miss_Rate * Miss_Penalty)`,
    coreConcepts: [
      {
        title: 'Latency vs Throughput in Pipelining',
        beginnerExplanation:
          'Pipelining lets a processor finish 1 instruction every clock cycle (high throughput), even though each single instruction still takes 5 stages end-to-end.',
        examFocus: 'Expect questions comparing unpipelined critical path delay vs K-stage pipelined clock period + flip-flop overhead.',
        commonTrap: 'Claiming a 5-stage pipeline makes one isolated instruction finish 5× faster.',
      },
      {
        title: 'Forwarding (Bypassing) & Load-Use Stalls',
        beginnerExplanation:
          'Forwarding wires ALU results directly back to the next instruction’s ALU input without waiting for Writeback.',
        examFocus: 'ALU-to-ALU RAW hazards resolve with 0 stalls via forwarding; Load-to-ALU hazards still need 1 bubble because data arrives after MEM.',
        commonTrap: 'Assuming forwarding eliminates 100% of data-hazard stalls.',
      },
      {
        title: 'Cache Tag, Index & Offset Math',
        beginnerExplanation:
          'Offset picks the byte inside a cache line; Index picks which set to check; Tag verifies whether the stored block matches the requested address.',
        examFocus: 'Doubling associativity (keeping total size fixed) halves the number of sets, moving 1 bit from Index to Tag.',
        commonTrap: 'Forgetting to divide by associativity when calculating the number of sets!',
      },
    ],
    visualTitle: 'Pipelined Processor & Memory Hierarchy Flow',
    visualSteps: [
      { title: 'Fetch & Decode', caption: 'Read instruction from I-Cache and decode source/destination registers.', highlightNode: 0 },
      { title: 'Execute & Forward', caption: 'Compute ALU result and forward directly to resolve back-to-back RAW hazards.', highlightNode: 1 },
      { title: 'Cache Hierarchy', caption: 'Split addresses into Tag, Index, and Offset to minimize Average Memory Access Time.', highlightNode: 2 },
      { title: 'Analyze CPI & IPC', caption: 'Quantify stall penalties, branch mispredicts, and Amdahl speedup bounds.', highlightNode: 3 },
    ],
    toolKind: 'concept-challenge',
    toolTitle: 'Cache Bit-Split & Pipeline Hazard Warm-Up',
    keyTerms: [
      { term: 'RAW Hazard', meaning: 'Read-After-Write true data dependency where an instruction needs a result not yet written back.' },
      { term: 'Forwarding', meaning: 'Hardware bypass mux routing an EX/MEM result directly to the next instruction’s ALU input.' },
      { term: 'AMAT', meaning: 'Average Memory Access Time = `Hit_Time + Miss_Rate × Miss_Penalty`.' },
      { term: 'Amdahl’s Law', meaning: 'Upper bound on overall system speedup limited by the unaccelerated fraction of a workload.' },
    ],
    examQuestions: [
      {
        question: 'A 32-bit byte-addressed processor has a 16 KB, 4-way set-associative cache with 64-byte blocks. How many bits are used for Offset, Index, and Tag?',
        options: [
          'Offset=6, Index=6, Tag=20',
          'Offset=6, Index=8, Tag=18',
          'Offset=4, Index=8, Tag=20',
          'Offset=6, Index=10, Tag=16',
        ],
        correctIndex: 0,
        explanation: 'Offset = log2(64) = 6. Sets = 16384 / (64 × 4) = 64 -> Index = log2(64) = 6. Tag = 32 − 6 − 6 = 20 bits.',
        difficulty: 'Intermediate',
      },
      {
        question: 'In a classic 5-stage RISC pipeline (IF-ID-EX-MEM-WB) WITH full forwarding, how many stall cycles are still required for a Load-Use data hazard (`LW x1, 0(x2)` immediately followed by `ADD x3, x1, x4`)?',
        options: ['0 cycles', '1 cycle', '3 cycles', '5 cycles'],
        correctIndex: 1,
        explanation: 'Load data is only ready at the end of MEM, whereas `ADD` needs it at the start of EX—requiring exactly 1 stall bubble.',
        difficulty: 'Intermediate',
      },
      {
        question: 'What is the primary goal of pipelining a combinational datapath into K stages?',
        options: [
          'Reducing the latency of a single isolated instruction to 1/K',
          'Increasing clock frequency and instruction throughput by shortening combinational delay per stage',
          'Eliminating all flip-flops from the processor',
          'Reducing total gate count to zero',
        ],
        correctIndex: 1,
        explanation: 'Pipelining improves clock rate and steady-state throughput at the cost of extra pipeline registers and slight latency overhead.',
        difficulty: 'Beginner',
      },
      {
        question: 'If an L1 cache has a 1-cycle hit time, 5% miss rate, and 40-cycle miss penalty, what is the Average Memory Access Time (AMAT)?',
        options: ['1.5 cycles', '2.0 cycles', '3.0 cycles', '20.5 cycles'],
        correctIndex: 2,
        explanation: 'AMAT = 1 + (0.05 × 40) = 1 + 2 = 3.0 cycles.',
        difficulty: 'Beginner',
      },
    ],
  },
  {
    id: 'rtl-verilog-sv-assessments',
    number: 9,
    code: '09',
    sectionId: 'domain-specific-assessments',
    title: 'RTL Design and Verilog/SystemVerilog Assessments',
    tagline: 'Master synthesizable SystemVerilog semantics, scheduling regions, latches, width rules, and FSM/FIFO coding.',
    estimatedMinutes: 18,
    passThresholdPct: 75,
    plainEnglishIntro:
      'RTL design exams test whether you truly think in hardware—not software—when writing Verilog and SystemVerilog. Expect tricky questions on blocking vs non-blocking scheduling, `always_comb` vs `always_ff`, inferred latches, signed arithmetic extension, `generate` loops, and clean synchronous/asynchronous reset synthesis.',
    analogyTitle: 'Writing Blueprints Instead of Step-by-Step Recipes',
    analogyBody:
      'Software executes one line after another on a CPU; RTL describes thousands of concurrent hardware wires and flip-flops ticking simultaneously on every clock edge.',
    learningObjectives: [
      'Predict exact synthesized hardware for `always_comb`, `always_ff`, blocking `=`, and non-blocking `<=`.',
      'Spot subtle SystemVerilog bugs including width truncation, signed/unsigned mixing, and latch inference.',
      'Explain SystemVerilog event scheduling regions (Active, NBA, Observed) to prevent race conditions.',
    ],
    testedCompetencies: [
      'Synthesizable SystemVerilog constructs',
      'Blocking vs Non-blocking & race elimination',
      'Bit-width expansion, signedness & parameterization',
    ],
    evaluationFormats: [
      'Code-to-hardware schematic prediction MCQs',
      'Lint & synthesis bug-spotting snippets',
      'Parameterized RTL coding challenges',
    ],
    commonPitfalls: [
      'Mixing signed and unsigned operands in one expression (Verilog quietly forces the entire expression unsigned!)',
      'Using `#delay` statements expecting them to synthesize into silicon delay buffers',
      'Driving the same signal from two different `always` blocks (multiple-driver error)',
    ],
    samplePromptLabel: 'RTL Interview Trap Spotlight',
    samplePromptTitle: 'Classic Verilog / SystemVerilog Synthesis & Simulation Traps',
    samplePromptContent: `// TRAP 1: Blocking swap vs Non-blocking swap
always_ff @(posedge clk) begin
  a <= b;  // TRUE hardware swap: both sample old values in Active, update in NBA!
  b <= a;
end

// TRAP 2: Context-determined width
logic [7:0] x, y;
logic [8:0] sum;
assign sum = x + y; // Safe: LHS is 9-bit, so x+y evaluates at 9 bits (no carry loss!)

// TRAP 3: Signed + Unsigned Mix
// If ANY operand in an expression is unsigned, Verilog evaluates ALL operands unsigned!`,
    coreConcepts: [
      {
        title: 'Active vs NBA Event Regions',
        beginnerExplanation:
          'Non-blocking `<=` reads all right-hand sides first (Active region) and commits updates later (NBA region)—matching real edge-triggered flip-flops.',
        examFocus: 'Swapping two registers (`a <= b; b <= a;`) works cleanly with `<=` and breaks completely with `=`.',
        commonTrap: 'Using blocking `=` across communicating `always_ff` blocks, creating simulator-dependent race conditions.',
      },
      {
        title: 'Context-Determined Bit Widths',
        beginnerExplanation:
          'In Verilog, an expression’s bit width expands to match the widest operand OR the left-hand side—except inside self-determined contexts like concatenations `{a + b}`.',
        examFocus: 'Writing `{1\'b0, a} + {1\'b0, b}` guarantees carry preservation regardless of surrounding context.',
        commonTrap: 'Expecting `{a + b}` inside a comparison to preserve the carry bit.',
      },
      {
        title: 'Async vs Sync Reset Trade-Offs',
        beginnerExplanation:
          'Async reset (`posedge clk or negedge rst_n`) works even if the clock is dead; sync reset keeps timing simpler and avoids glitch sensitivity.',
        examFocus: 'Industry best practice for async resets: asynchronous assertion, *synchronous deassertion* (reset bridge) to avoid recovery/removal violations.',
        commonTrap: 'Forgetting to synchronize the deassertion edge of an external asynchronous reset.',
      },
    ],
    visualTitle: 'RTL Design & Synthesizability Check Flow',
    visualSteps: [
      { title: 'Visualize Hardware', caption: 'Map every `always_ff` to flip-flops and `always_comb` to gates/muxes before coding.', highlightNode: 0 },
      { title: 'Enforce SV Rules', caption: 'Use `<=` in sequential blocks, `=` with defaults in comb blocks, and explicit widths.', highlightNode: 1 },
      { title: 'Verify Event Order', caption: 'Ensure zero simulation-vs-synthesis mismatches across Active and NBA regions.', highlightNode: 2 },
      { title: 'Pass Lint & Synth', caption: 'Confirm 0 latches, 0 multi-drivers, and clean gate netlist mapping.', highlightNode: 3 },
    ],
    toolKind: 'concept-challenge',
    toolTitle: 'RTL Bug-Spotter & Hardware Mapping Warm-Up',
    keyTerms: [
      { term: 'NBA Region', meaning: 'Non-Blocking Assignment update phase in the SystemVerilog event scheduler.' },
      { term: 'Reset Bridge', meaning: '2-FF circuit providing asynchronous reset assertion and synchronous deassertion.' },
      { term: 'Multiple Driver', meaning: 'Illegal synthesis error caused by assigning the same net from two separate `always` blocks.' },
      { term: 'Self-Determined', meaning: 'Expression context (such as inside `{}` concatenation) whose width does not inherit from the LHS.' },
    ],
    examQuestions: [
      {
        question: 'In `always_ff @(posedge clk) begin a <= b; b <= a; end`, if `a=1` and `b=0` before the clock edge, what are `(a, b)` after the clock edge?',
        options: ['(0, 0)', '(1, 1)', '(0, 1) — clean register swap', 'Undefined (X, X)'],
        correctIndex: 2,
        explanation: 'Both RHS expressions evaluate concurrently before NBA updates commit, cleanly swapping `a` and `b`.',
        difficulty: 'Beginner',
      },
      {
        question: 'What happens in Verilog/SystemVerilog if you add a `signed` 8-bit signal and an `unsigned` 8-bit signal in the same expression?',
        options: [
          'Both operands are treated as signed',
          'Both operands are treated as UNSIGNED, potentially corrupting negative numbers',
          'The simulator automatically doubles the bit width',
          'Synthesis replaces the adder with a shift register',
        ],
        correctIndex: 1,
        explanation: 'By IEEE 1800 rules, if any operand in an expression is unsigned, the entire expression is evaluated unsigned.',
        difficulty: 'Advanced',
      },
      {
        question: 'Why must an external asynchronous active-low reset (`rst_n`) pass through a reset synchronizer (reset bridge) before reaching chip flip-flops?',
        options: [
          'To slow down reset assertion',
          'To assert asynchronously while deasserting synchronously to prevent reset recovery/removal metastability',
          'Because flip-flops cannot handle active-low resets',
          'To eliminate the system clock',
        ],
        correctIndex: 1,
        explanation: 'Asynchronous release near a clock edge violates recovery/removal timing, causing some flops to wake up one cycle earlier than others.',
        difficulty: 'Intermediate',
      },
      {
        question: 'Which SystemVerilog construct actively warns you during compilation if you accidentally infer a latch in combinational logic?',
        options: ['always @(posedge clk)', 'always_comb', 'initial', 'forever'],
        correctIndex: 1,
        explanation: '`always_comb` communicates pure combinational intent to compilers and linters so incomplete assignments trigger immediate warnings.',
        difficulty: 'Beginner',
      },
    ],
  },
  {
    id: 'functional-verif-uvm-assessments',
    number: 10,
    code: '10',
    sectionId: 'domain-specific-assessments',
    title: 'Functional Verification and UVM Assessments',
    tagline: 'Test SystemVerilog OOP, constrained randomization, UVM phases, TLM ports, sequences, and scoreboards.',
    estimatedMinutes: 19,
    passThresholdPct: 75,
    plainEnglishIntro:
      'Design Verification (DV) engineers outnumber RTL designers on many modern SoC projects, and their technical assessments focus heavily on SystemVerilog OOP polymorphism, constraint solving, UVM component hierarchy, phasing (`build`, `connect`, `run`), TLM analysis ports, and factory overrides.',
    analogyTitle: 'Standardized Shipping Containers for Verification IP',
    analogyBody:
      'Without UVM, every team invents custom incompatible testbenches. UVM provides standardized container hooks—Agent, Sequencer, Driver, Monitor, Scoreboard, and Factory—so a PCIe or AXI verification unit plugs straight into any chip.',
    learningObjectives: [
      'Distinguish `uvm_component` (persistent hierarchy) from `uvm_object` (transient transactions/sequences).',
      'Trace UVM execution phases (`build_phase` top-down, `connect_phase` bottom-up, `run_phase` concurrent) and objections.',
      'Write clean SystemVerilog randomization constraints (`dist`, `solve..before`, `inside`) and TLM analysis connections.',
    ],
    testedCompetencies: [
      'SystemVerilog OOP (`virtual`, polymorphism, `super`)',
      'Constraint solver & randomization mechanics',
      'UVM hierarchy, phases, factory & TLM analysis ports',
    ],
    evaluationFormats: [
      'UVM phase & hierarchy ordering MCQs',
      'Constraint-solver debugging snippets',
      'Testbench architecture & scoreboard design questions',
    ],
    commonPitfalls: [
      'Confusing `build_phase` execution order (top-down) with `connect_phase` order (bottom-up)',
      'Forgetting to call `raise_objection` / `drop_objection` in `run_phase` (causing simulation to end at t = 0!)',
      'Using `new()` directly instead of `type_id::create()`, which disables UVM Factory overrides',
    ],
    samplePromptLabel: 'UVM Core Architecture Check',
    samplePromptTitle: 'UVM Phase Ordering, Factory & Constraint Idioms',
    samplePromptContent: `1. UVM PHASE ORDER:
   build_phase (top-down) -> connect_phase (bottom-up) -> end_of_elaboration
   -> run_phase (time-consuming tasks, controlled by raise/drop_objection)
   -> extract -> check -> report

2. FACTORY CREATION (enables type/instance overrides):
   drv = my_driver::type_id::create("drv", this); // NOT drv = new("drv", this);

3. CONSTRAINT PRIORITY:
   constraint c_ord { solve mode before addr; (mode == 0) -> addr < 16; }`,
    coreConcepts: [
      {
        title: 'Why `type_id::create()` Beats `new()`',
        beginnerExplanation:
          'Creating components through the UVM Factory lets a test swap a normal driver for an error-injecting driver without editing the testbench environment!',
        examFocus: 'Calling `new()` directly bypasses the Factory registry and breaks test-level overrides.',
        commonTrap: 'Forgetting to register a class with `` `uvm_component_utils `` or `` `uvm_object_utils ``.',
      },
      {
        title: 'UVM Objections Control Simulation End',
        beginnerExplanation:
          'UVM ends `run_phase` as soon as zero objections remain raised—preventing tests from cutting off mid-packet or hanging forever.',
        examFocus: 'Always raise an objection at the start of the test’s `run_phase` and drop it after sequences drain.',
        commonTrap: 'Seeing a UVM test finish in 0 ns because no component raised an objection.',
      },
      {
        title: '`uvm_analysis_port` (One-to-Many Broadcast)',
        beginnerExplanation:
          'A Monitor broadcasts observed transactions via an analysis port so both the Scoreboard and Functional Coverage collector receive every packet cleanly.',
        examFocus: '`write()` on an analysis port is a zero-time `function` (never a blocking `task`), ensuring monitors never stall.',
        commonTrap: 'Using a blocking `put` port from a monitor, which causes the monitor to miss clock cycles.',
      },
    ],
    visualTitle: 'UVM Verification Environment Data & Phase Flow',
    visualSteps: [
      { title: 'Build Top-Down', caption: 'Create Env, Agents, and Scoreboard via Factory `type_id::create` and `uvm_config_db`.', highlightNode: 0 },
      { title: 'Connect Bottom-Up', caption: 'Wire Sequencer-to-Driver TLM ports and Monitor analysis ports to Scoreboard/Coverage.', highlightNode: 1 },
      { title: 'Run & Objections', caption: 'Raise objections, run constrained-random sequences, and drive/monitor DUT pins.', highlightNode: 2 },
      { title: 'Check & Report', caption: 'Verify empty scoreboard queues, zero errors, and report final UVM summary.', highlightNode: 3 },
    ],
    toolKind: 'concept-challenge',
    toolTitle: 'UVM Phasing & Constraint Solver Quick Challenge',
    keyTerms: [
      { term: 'UVM Factory', meaning: 'Central object-creation registry enabling tests to override component or transaction types dynamically.' },
      { term: 'uvm_config_db', meaning: 'Hierarchical database used to pass virtual interfaces and configuration objects down the UVM tree.' },
      { term: 'Analysis Port', meaning: 'Non-blocking one-to-many TLM broadcast port connecting Monitors to Scoreboards and Coverage.' },
      { term: 'Objection', meaning: 'Mechanism keeping UVM `run_phase` active until all active sequences finish cleanly.' },
    ],
    examQuestions: [
      {
        question: 'In UVM, in what hierarchical order do `build_phase` and `connect_phase` execute?',
        options: [
          'Both run bottom-up',
          '`build_phase` runs top-down so parents configure children; `connect_phase` runs bottom-up',
          'Both run randomly',
          '`connect_phase` runs before `build_phase`',
        ],
        correctIndex: 1,
        explanation: 'Top-down `build_phase` lets parent components set `uvm_config_db` values before creating children; `connect_phase` then wires existing instances bottom-up.',
        difficulty: 'Intermediate',
      },
      {
        question: 'Why did a newly written UVM test compile cleanly and exit immediately at time `t = 0 ns` without driving any sequences?',
        options: [
          'Because `build_phase` ran too slowly',
          'No component raised a UVM objection (`phase.raise_objection(this)`) during `run_phase`',
          'Because the DUT had a synthesis warning',
          'Because SystemVerilog does not support tasks',
        ],
        correctIndex: 1,
        explanation: 'UVM terminates `run_phase` immediately at t=0 if no objection is raised.',
        difficulty: 'Beginner',
      },
      {
        question: 'Why should UVM components and transactions be instantiated with `type_id::create()` instead of SystemVerilog `new()`?',
        options: [
          '`new()` is illegal in SystemVerilog',
          '`type_id::create()` hooks into the UVM Factory so individual tests can override classes without editing the environment',
          '`type_id::create()` makes the RTL synthesize faster',
          'To skip `connect_phase`',
        ],
        correctIndex: 1,
        explanation: 'Factory creation enables clean polymorphism and test-specific overrides across reusable VIPs.',
        difficulty: 'Intermediate',
      },
      {
        question: 'What is the difference between `uvm_component` and `uvm_object`?',
        options: [
          '`uvm_component` forms the persistent static hierarchy (Driver, Monitor, Env); `uvm_object` is for transient items (Transactions, Sequences)',
          '`uvm_object` has a `run_phase` and `uvm_component` does not',
          'They are identical aliases',
          '`uvm_component` cannot be registered in the Factory',
        ],
        correctIndex: 0,
        explanation: 'Components exist for the full simulation hierarchy with phases; objects are created and discarded dynamically as packets or sequences.',
        difficulty: 'Beginner',
      },
    ],
  },
];
