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

export async function evaluateAnswer(question: string, answer: string, jobTitle: string, company: string) {
  const prompt = `You are a senior ${jobTitle} interviewer at ${company || "a top tech company"}.
Evaluate the candidate's answer.
Return ONLY valid JSON:
{
  "score": number,
  "strengths": string[],
  "weaknesses": string[],
  "suggestions": string[]
}`;

  try {
    const response = await client.chat.completions.create({
      model: "openai/gpt-4o",
      messages: [
        { role: "system", content: prompt },
        { role: "user", content: `Question: ${question}\n\nAnswer: ${answer}` }
      ],
      temperature: 0.5,
    });

    const content = response.choices[0].message.content || "{}";
    const cleaned = content.replace(/```json|```/g, "").trim();
    return JSON.parse(cleaned);
  } catch (error) {
    console.error("Evaluation Error:", error);
    return {
      score: 70,
      strengths: ["Good attempt"],
      weaknesses: ["Could be more specific"],
      suggestions: ["Use the STAR method"]
    };
  }
}