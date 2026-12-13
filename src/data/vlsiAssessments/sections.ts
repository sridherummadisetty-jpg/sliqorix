import type { VlsiAssessmentSectionMeta } from './types.ts';

export const VLSI_ASSESSMENT_SECTIONS: VlsiAssessmentSectionMeta[] = [
  {
    id: 'assessment-foundations',
    title: 'Assessment Foundations',
    shortTitle: 'Assessment Foundations',
    summary:
      'Understand how VLSI competency is measured—from diagnostic quizzes, practical rubrics, and personalized study roadmaps to Beginner, Intermediate, and Advanced proficiency tiers.',
    keyFocus: 'Evaluation methods, skill roadmaps & proficiency levels',
    accentText: 'text-violet-400',
    accentBg: 'bg-violet-500/10',
    accentBorder: 'border-violet-500/40',
  },
  {
    id: 'fundamental-assessments',
    title: 'Fundamental Knowledge Assessments',
    shortTitle: 'Fundamental Exams',
    summary:
      'Benchmark your engineering bedrock across electrical circuits, semiconductor device physics, Boolean and sequential digital logic, and computer architecture fundamentals.',
    keyFocus: 'Circuits, device physics, digital logic & computer architecture',
    accentText: 'text-sky-400',
    accentBg: 'bg-sky-500/10',
    accentBorder: 'border-sky-500/40',
  },
  {
    id: 'domain-specific-assessments',
    title: 'VLSI Domain-Specific Assessments',
    shortTitle: 'Domain Assessments',
    summary:
      'Test deep specialization mastery across RTL coding, UVM verification, Formal/SVA, CDC/RDC and low power, logic synthesis, Static Timing Analysis, physical design, and analog/FPGA/memory.',
    keyFocus: 'RTL, UVM, Formal, CDC, Synthesis, STA, PD & Specialist tracks',
    accentText: 'text-cyan-400',
    accentBg: 'bg-cyan-500/10',
    accentBorder: 'border-cyan-500/40',
  },
  {
    id: 'practical-evaluations',
    title: 'Practical Engineering Evaluations',
    shortTitle: 'Practical Evaluations',
    summary:
      'Prepare for hands-on EDA tool tests, live waveform debugging challenges, RTL synthesis sign-off tasks, and structured capstone project portfolio reviews.',
    keyFocus: 'Hands-on EDA challenges & engineering project rubrics',
    accentText: 'text-emerald-400',
    accentBg: 'bg-emerald-500/10',
    accentBorder: 'border-emerald-500/40',
  },
  {
    id: 'career-certification-prep',
    title: 'Career and Certification Preparation',
    shortTitle: 'Interviews & Certs',
    summary:
      'Conquer semiconductor recruitment coding tests, whiteboard technical interviews, and comprehensive final certification exams to earn validated VLSI skill credentials.',
    keyFocus: 'Technical interviews, coding tests & final certification',
    accentText: 'text-amber-400',
    accentBg: 'bg-amber-500/10',
    accentBorder: 'border-amber-500/40',
  },
];
