import "server-only";
import { aiProvider, isAiConfigured } from "@/lib/env";
import { sampleNotes } from "@/lib/pdf";

export type GeneratedQuestion = {
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  topic: string;
};

export class AiNotConfiguredError extends Error {
  constructor() {
    super("AI quiz generation is not configured.");
    this.name = "AiNotConfiguredError";
  }
}

export class AiGenerationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiGenerationError";
  }
}

const SYSTEM_PROMPT = `You are an exam-prep question writer for university students.

STRICT RULES:
- Write exactly {COUNT} multiple-choice questions using ONLY the study notes provided.
- Never add outside facts. If the notes don't cover it, don't ask it.
- Each question has exactly 4 options, exactly one correct answer.
- Distractors must be plausible and test real understanding, not trivia.
- Give each question a short topic label (2-4 words) copied from the notes' own headings or themes.
- Explanation: 1-2 sentences that say why the answer is right and reference the notes.
- Mix recall, application and "which is NOT" style questions. No "all of the above".
- Return ONLY valid JSON in this exact shape, no markdown fences:
{"questions":[{"question":"...","options":["...","...","...","..."],"correctIndex":0,"explanation":"...","topic":"..."}]}`;

function buildPrompt(notes: string, count: number) {
  return `${SYSTEM_PROMPT.replace("{COUNT}", String(count))}

STUDY NOTES:
<notes>
${notes}
</notes>`;
}

function parseJsonResponse(raw: string): unknown {
  const withoutFences = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const start = withoutFences.indexOf("{");
  const end = withoutFences.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new AiGenerationError("The AI response was not valid JSON.");
  }

  try {
    return JSON.parse(withoutFences.slice(start, end + 1));
  } catch {
    throw new AiGenerationError("The AI response was not valid JSON.");
  }
}

function normalizeQuestions(payload: unknown, count: number): GeneratedQuestion[] {
  if (!payload || typeof payload !== "object" || !("questions" in payload)) {
    throw new AiGenerationError("The AI response did not contain questions.");
  }

  const list = (payload as { questions?: unknown }).questions;
  if (!Array.isArray(list) || list.length < Math.min(5, count)) {
    throw new AiGenerationError("The AI returned too few questions.");
  }

  const seen = new Set<string>();
  const questions: GeneratedQuestion[] = [];

  for (const item of list) {
    if (!item || typeof item !== "object") continue;
    const q = item as Record<string, unknown>;

    const question = typeof q.question === "string" ? q.question.trim() : "";
    const explanation = typeof q.explanation === "string" ? q.explanation.trim() : "";
    const topic = typeof q.topic === "string" && q.topic.trim() ? q.topic.trim().slice(0, 60) : "General";
    const options = Array.isArray(q.options)
      ? q.options.map((o) => (typeof o === "string" ? o.trim() : "")).filter(Boolean)
      : [];

    const correctIndex =
      typeof q.correctIndex === "number"
        ? q.correctIndex
        : typeof q.correct_index === "number"
          ? q.correct_index
          : Number.parseInt(String(q.correctIndex ?? q.answerIndex ?? "-1"), 10);

    if (!question || options.length !== 4 || !Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) {
      continue;
    }
    if (!explanation) continue;

    const key = question.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    questions.push({
      question,
      options: options as [string, string, string, string],
      correctIndex,
      explanation,
      topic,
    });

    if (questions.length >= count) break;
  }

  if (questions.length < Math.min(5, count)) {
    throw new AiGenerationError("The AI response failed validation.");
  }

  return questions;
}

async function callGemini(prompt: string): Promise<string> {
  const model = process.env.AI_MODEL || "gemini-3.5-flash-lite";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(process.env.AI_API_KEY!)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 16384,
          responseMimeType: "application/json",
        },
      }),
      signal: AbortSignal.timeout(90_000),
    },
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("[ai] gemini error", res.status, detail.slice(0, 500));
    throw new AiGenerationError(
      res.status === 401 || res.status === 403
        ? "The AI key was rejected. Check AI_API_KEY in .env.local."
        : "The AI service is unavailable right now. Try again in a minute.",
    );
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new AiGenerationError("The AI returned an empty response.");
  return text;
}

async function callOpenAI(prompt: string, count: number): Promise<string> {
  const model = process.env.AI_MODEL || "gpt-4o-mini";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.AI_API_KEY!}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_tokens: 4096,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT.replace("{COUNT}", String(count)),
        },
        { role: "user", content: prompt.split("STUDY NOTES:")[1] ?? prompt },
      ],
    }),
    signal: AbortSignal.timeout(90_000),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("[ai] openai error", res.status, detail.slice(0, 500));
    throw new AiGenerationError(
      res.status === 401
        ? "The AI key was rejected. Check AI_API_KEY in .env.local."
        : res.status === 429
          ? "The AI rate limit was hit. Try again in a minute."
          : "The AI service is unavailable right now. Try again in a minute.",
    );
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new AiGenerationError("The AI returned an empty response.");
  return text;
}

/**
 * Generates a validated set of MCQs from extracted notes.
 * Retries once when the first response is malformed.
 */
export async function generateQuestionsFromNotes(
  notes: string,
  count = 10,
): Promise<{ questions: GeneratedQuestion[]; model: string }> {
  if (!isAiConfigured()) throw new AiNotConfiguredError();

  const provider = aiProvider();
  const model =
    process.env.AI_MODEL || (provider === "openai" ? "gpt-4o-mini" : "gemini-3.5-flash-lite");
  const prompt = buildPrompt(sampleNotes(notes), count);

  let lastError: unknown;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const raw =
        provider === "openai" ? await callOpenAI(prompt, count) : await callGemini(prompt);
      const questions = normalizeQuestions(parseJsonResponse(raw), count);
      return { questions, model: `${provider}:${model}` };
    } catch (error) {
      lastError = error;
      if (error instanceof AiNotConfiguredError) throw error;
      if (attempt === 2) break;
    }
  }

  if (lastError instanceof AiGenerationError) throw lastError;
  console.error("[ai] generation failed", lastError);
  throw new AiGenerationError("Could not generate a quiz from these notes. Try again.");
}
