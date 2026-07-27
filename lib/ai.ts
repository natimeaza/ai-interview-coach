// lib/ai.ts
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://models.github.ai/inference",
  apiKey: process.env.GITHUB_TOKEN,
});

export async function generateQuestions(jobTitle: string, company: string, level: string) {
  const prompt = `You are a senior interviewer at ${company || "a top tech company"}.
Generate 6 high-quality interview questions for a ${level} ${jobTitle} position.
Return ONLY a valid JSON array like this:
[
  {"text": "Question text here", "type": "behavioral" | "technical"}
]`;

  try {
    const response = await client.chat.completions.create({
      model: "openai/gpt-4o",          // or "openai/gpt-4o-mini"
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
    });

    const content = response.choices[0].message.content || "[]";
    const cleaned = content.replace(/```json|```/g, "").trim();
    return JSON.parse(cleaned);
  } catch (error) {
    console.error("AI Error:", error);
    // Fallback
    return [
      { text: `Tell me about yourself and why you want to work at ${company || "this company"}.`, type: "behavioral" },
      { text: "Describe a challenging technical problem you solved.", type: "technical" },
      { text: "How do you handle tight deadlines?", type: "behavioral" },
    ];
  }
}

export async function evaluateAnswer(
  question: string,
  answer: string,
  jobTitle: string,
  company: string
) {
  const prompt = `You are a senior ${jobTitle} interviewer at ${company || 'a top tech company'}.

Evaluate the candidate's answer carefully and return ONLY valid JSON in this exact format:

{
  "score": number (0-100),
  "strengths": ["point 1", "point 2"],
  "weaknesses": ["point 1", "point 2"],
  "suggestions": ["suggestion 1", "suggestion 2"],
  "betterAnswerExample": "A strong sample answer using the STAR method if possible"
}

Be strict but constructive. Focus on clarity, structure, relevance, and depth.`;

  try {
    const response = await client.chat.completions.create({
      model: "openai/gpt-4o", // or whatever model you are using
      messages: [
        { role: "system", content: prompt },
        { role: "user", content: `Question: ${question}\n\nCandidate Answer: ${answer}` }
      ],
      temperature: 0.5,
    });

    const content = response.choices[0].message.content || "{}";
    const cleaned = content.replace(/```json|```/g, "").trim();
    return JSON.parse(cleaned);
  } catch (error) {
    console.error("Evaluation Error:", error);
    return {
      score: 72,
      strengths: ["You attempted to answer the question"],
      weaknesses: ["Could be more structured and specific"],
      suggestions: ["Use the STAR method (Situation, Task, Action, Result)", "Add concrete examples"],
      betterAnswerExample: "A strong answer would clearly describe the situation, your specific actions, and the measurable result."
    };
  }
}