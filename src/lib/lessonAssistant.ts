import { GoogleGenAI } from '@google/genai';

export type AssistantActionMode =
  | 'chat'
  | 'explain_simpler'
  | 'explain_deeper'
  | 'another_example'
  | 'compare_concepts'
  | 'explain_diagram'
  | 'practice_questions'
  | 'interpret_artifact'
  | 'check_prerequisites'
  | 'recommend_lessons';

export interface AssistantRequestContext {
  stageTitle: string;
  subtopicTitle: string;
  lessonTitle: string;
  mode: AssistantActionMode;
  question: string;
  selectedConcept?: string;
  selectedDiagramBlock?: string;
  selectedArtifactName?: string;
  selectedArtifactSnippet?: string;
  learnerLevel?: 'beginner' | 'intermediate' | 'advanced';
}

const MODE_INSTRUCTIONS: Record<AssistantActionMode, string> = {
  chat: 'Answer the student question clearly and accurately in the context of the current lesson.',
  explain_simpler:
    'Re-explain the topic for an absolute beginner using plain everyday analogies before gradually introducing engineering terms.',
  explain_deeper:
    'Provide deeper professional semiconductor engineering analysis, trade-offs, and industry context without inventing fake measurements.',
  another_example:
    'Give a fresh, concrete semiconductor product example (different from SILQORIX SENSE-01, e.g., wearable sensor MCU, automotive radar SoC, or smart camera chip) showing the same principle.',
  compare_concepts:
    'Produce a clear structured comparison contrasting the concepts (purpose, timing in the chip lifecycle, inputs/outputs, and common confusion points).',
  explain_diagram:
    'Walk through the referenced diagram block or signal flow step by step: what enters it, what happens inside, what leaves it, and why it exists.',
  practice_questions:
    'Generate 2 short conceptual check questions (1 multiple-choice, 1 scenario decision) with answer explanations clearly labeled at the bottom.',
  interpret_artifact:
    'Explain what the engineering artifact represents, why teams use this format at this stage, what each key field controls, and what assumptions it encodes.',
  check_prerequisites:
    'List the prerequisite foundational concepts needed to master this topic, explain briefly why each matters, and suggest a 3-step self-check.',
  recommend_lessons:
    'Recommend the next most logical stages in the 7-phase, 30-stage Chip Design Journey and any relevant Specialist Branches (A–F), explaining how they connect.',
};

const SYSTEM_INSTRUCTION = `You are the SILQORIX Learning Academy Contextual Engineering Tutor.
Your mission is to teach semiconductor engineering and VLSI from absolute beginner foundations to professional chip-design rigor across the 7-phase, 30-stage Chip Design Journey and 6 Specialist Branches (A–F).

STRICT ACCURACY & PEDAGOGY RULES:
1. Clearly distinguish three categories whenever relevant:
   - **Established Engineering Facts**: standard semiconductor design concepts and industry workflows.
   - **Simplified Educational Examples**: illustrative models such as the hypothetical SILQORIX SENSE-01 smart environmental sensor-interface chip.
   - **Assumptions**: project-specific targets, cost ranges, or design trade-offs that vary by company, foundry, and product volume.
2. NEVER invent fake EDA tool logs, fabricated silicon timing measurements, or unverified foundry PDK numbers.
3. NEVER claim that one implementation approach (FPGA, Custom ASIC, Commercial Processor, or Licensed IP) is universally best; always frame decisions around requirements and trade-offs.
4. NEVER claim to edit, delete, rearrange, or overwrite the published curriculum. The official 30-stage curriculum is strictly read-only to the AI assistant.
5. Keep formatting crisp, scannable, and practical (short headings, concise bullets, no fluff).`;

export async function runLessonAssistant(ctx: AssistantRequestContext): Promise<{
  reply: string;
  model: string;
  disclaimer: string;
}> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Secrets to enable the AI Learning Assistant.',
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const contextLines = [
    `Current Stage: ${ctx.stageTitle}`,
    `Current Subtopic: ${ctx.subtopicTitle}`,
    `Lesson: ${ctx.lessonTitle}`,
    `Action Mode: ${ctx.mode} — ${MODE_INSTRUCTIONS[ctx.mode] ?? MODE_INSTRUCTIONS.chat}`,
    ctx.learnerLevel ? `Learner Level: ${ctx.learnerLevel}` : null,
    ctx.selectedConcept ? `Focused Concept: ${ctx.selectedConcept}` : null,
    ctx.selectedDiagramBlock ? `Focused Diagram Block: ${ctx.selectedDiagramBlock}` : null,
    ctx.selectedArtifactName ? `Focused Artifact: ${ctx.selectedArtifactName}` : null,
    ctx.selectedArtifactSnippet
      ? `Artifact Excerpt:\n\`\`\`\n${ctx.selectedArtifactSnippet.slice(0, 1800)}\n\`\`\``
      : null,
    `\nStudent Prompt:\n${ctx.question.trim().slice(0, 2000)}`,
  ].filter(Boolean);

  const model = 'gemini-4-hydrogen';
  const response = await ai.models.generateContent({
    model,
    contents: contextLines.join('\n'),
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      maxOutputTokens: 1200,
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('The AI assistant returned an empty response. Please try again.');
  }

  return {
    reply: text,
    model,
    disclaimer:
      'AI tutor response — illustrative examples and project assumptions are separated from established engineering facts and do not modify published curriculum.',
  };
}
