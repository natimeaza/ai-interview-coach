// lib/ai.ts — question generation + answer evaluation
// OpenAI/xAI client is loaded lazily so API routes compile quickly under Turbopack.

export type InterviewQuestion = {
  text: string;
  type: 'behavioral' | 'technical';
};

export type AnswerFeedback = {
  score: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
};

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;

  const arrayStart = candidate.indexOf('[');
  const objectStart = candidate.indexOf('{');

  if (arrayStart !== -1 && (objectStart === -1 || arrayStart < objectStart)) {
    const end = candidate.lastIndexOf(']');
    if (end > arrayStart) {
      return JSON.parse(candidate.slice(arrayStart, end + 1));
    }
  }

  if (objectStart !== -1) {
    const end = candidate.lastIndexOf('}');
    if (end > objectStart) {
      return JSON.parse(candidate.slice(objectStart, end + 1));
    }
  }

  return JSON.parse(candidate);
}

function normalizeQuestions(raw: unknown): InterviewQuestion[] {
  if (!Array.isArray(raw)) return [];

  return raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const row = item as Record<string, unknown>;
      const text = String(row.text ?? row.question ?? row.question_text ?? '').trim();
      if (!text) return null;

      const rawType = String(row.type ?? row.question_type ?? 'technical').toLowerCase();
      const type: InterviewQuestion['type'] =
        rawType.includes('behav') ? 'behavioral' : 'technical';

      return { text, type };
    })
    .filter((q): q is InterviewQuestion => Boolean(q))
    .slice(0, 6);
}

/** Role-aware fallback bank so interviews still work without AI credits. */
export function getFallbackQuestions(
  jobTitle: string,
  company: string,
  level: string
): InterviewQuestion[] {
  const role = jobTitle || 'this role';
  const org = company || 'our company';
  const seniority =
    level === 'junior' ? 'junior' : level === 'senior' ? 'senior' : 'mid-level';

  return [
    {
      text: `Tell me about yourself and why you want to work as a ${role} at ${org}.`,
      type: 'behavioral',
    },
    {
      text: `Describe a challenging project you worked on as a ${seniority} professional. What was your role and the outcome?`,
      type: 'behavioral',
    },
    {
      text: `What technical skills are most important for a ${role}, and how have you applied them recently?`,
      type: 'technical',
    },
    {
      text: `Walk me through how you would approach a complex problem in a ${role} position at ${org}.`,
      type: 'technical',
    },
    {
      text: `Tell me about a time you disagreed with a teammate or manager. How did you handle it?`,
      type: 'behavioral',
    },
    {
      text: `Where do you see yourself growing in the next 2-3 years as a ${seniority} ${role}?`,
      type: 'behavioral',
    },
  ];
}

async function chatCompletion(prompt: string, temperature = 0.7): Promise<string> {
  if (!process.env.GROK_API_KEY) {
    throw new Error('GROK_API_KEY is not configured');
  }

  const OpenAI = (await import('openai')).default;
  const client = new OpenAI({
    apiKey: process.env.GROK_API_KEY,
    baseURL: 'https://api.x.ai/v1',
    timeout: 10_000,
    maxRetries: 0,
  });

  const models = [
    process.env.GROK_MODEL,
    'grok-3-mini',
    'grok-3',
  ].filter(Boolean) as string[];

  let lastError: unknown;

  for (const model of models) {
    try {
      const response = await client.chat.completions.create({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature,
      });

      const content = response.choices[0]?.message?.content;
      if (content) {
        console.log(`[ai] success with model: ${model}`);
        return content;
      }
    } catch (error: any) {
      lastError = error;
      const status = error?.status ?? error?.response?.status;
      const message = error?.message || String(error);
      console.warn(`[ai] model ${model} failed (${status}): ${message}`);

      if (status === 401 || status === 403) {
        break;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('All AI model attempts failed');
}

export async function generateQuestions(
  jobTitle: string,
  company: string,
  level: string
): Promise<InterviewQuestion[]> {
  const fallback = getFallbackQuestions(jobTitle, company, level);

  if (!process.env.GROK_API_KEY) {
    console.warn('[ai] GROK_API_KEY missing — using fallback questions');
    return fallback;
  }

  // Skip live AI when explicitly disabled (fast local/demo mode)
  if (process.env.USE_AI_QUESTIONS === 'false') {
    console.log('[ai] USE_AI_QUESTIONS=false — using curated question bank');
    return fallback;
  }

  const prompt = `You are a senior interviewer at ${company || 'a top tech company'}.
Generate exactly 6 relevant interview questions for a ${level} ${jobTitle} role.

Return ONLY a valid JSON array with this shape (no markdown, no commentary):
[
  {"text": "Question text here?", "type": "behavioral"},
  {"text": "Question text here?", "type": "technical"}
]

Mix behavioral and technical questions. Keep each question under 40 words.`;

  try {
    const text = await Promise.race([
      chatCompletion(prompt, 0.7),
      new Promise<string>((_, reject) =>
        setTimeout(() => reject(new Error('AI question generation timed out')), 12_000)
      ),
    ]);

    const parsed = extractJson(text);
    const questions = normalizeQuestions(parsed);

    if (questions.length >= 3) {
      if (questions.length < 6) {
        return [...questions, ...fallback].slice(0, 6);
      }
      return questions;
    }

    console.warn('[ai] parsed fewer than 3 questions; using fallback bank');
    return fallback;
  } catch (error: any) {
    console.error('[ai] generateQuestions failed, using fallback:', error?.message || error);
    return fallback;
  }
}

export async function evaluateAnswer(
  question: string,
  answer: string,
  jobTitle: string,
  company: string
): Promise<AnswerFeedback> {
  const heuristic = (): AnswerFeedback => {
    const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;
    const score =
      wordCount < 20 ? 55 : wordCount < 60 ? 70 : wordCount < 150 ? 80 : 85;

    return {
      score,
      strengths: [
        wordCount >= 40 ? 'Provided a reasonably detailed response' : 'Answered the question',
        'Showed willingness to engage with the interview',
      ],
      weaknesses: [
        wordCount < 40
          ? 'Answer is quite brief — expand with concrete examples'
          : 'Could structure the answer more clearly',
        'Missing quantified impact or metrics',
      ],
      suggestions: [
        'Use the STAR method (Situation, Task, Action, Result)',
        'Tie your experience directly to the role requirements',
        'End with a clear outcome or lesson learned',
      ],
    };
  };

  if (!process.env.GROK_API_KEY || process.env.USE_AI_QUESTIONS === 'false') {
    return heuristic();
  }

  const prompt = `Evaluate this interview answer as a senior interviewer at ${company || 'a top tech company'} hiring for ${jobTitle || 'this role'}.

Question: ${question}
Answer: ${answer}

Return ONLY valid JSON (no markdown):
{
  "score": 0-100,
  "strengths": ["..."],
  "weaknesses": ["..."],
  "suggestions": ["..."]
}`;

  try {
    const text = await Promise.race([
      chatCompletion(prompt, 0.6),
      new Promise<string>((_, reject) =>
        setTimeout(() => reject(new Error('AI evaluation timed out')), 12_000)
      ),
    ]);

    const parsed = extractJson(text) as Partial<AnswerFeedback>;

    return {
      score:
        typeof parsed.score === 'number'
          ? Math.max(0, Math.min(100, parsed.score))
          : 75,
      strengths: Array.isArray(parsed.strengths)
        ? parsed.strengths.map(String)
        : ['Clear communication'],
      weaknesses: Array.isArray(parsed.weaknesses)
        ? parsed.weaknesses.map(String)
        : ['Could add more specifics'],
      suggestions: Array.isArray(parsed.suggestions)
        ? parsed.suggestions.map(String)
        : ['Use the STAR method and quantify impact'],
    };
  } catch (error: any) {
    console.error('[ai] evaluateAnswer failed, using heuristic feedback:', error?.message || error);
    return heuristic();
  }
}
