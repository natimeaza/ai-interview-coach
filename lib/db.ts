// lib/db.ts
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function query(text: string, params: any[] = []) {
  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result;
  } finally {
    client.release();
  }
}

// Main function used by the API
export async function createInterviewWithQuestions(
  userId: string, 
  jobTitle: string, 
  company: string = '', 
  experienceLevel: string = 'mid'
) {
  const interviewRes = await query(
    `INSERT INTO interviews (user_id, job_title, company, experience_level) 
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [userId, jobTitle, company, experienceLevel]
  );

  const interview = interviewRes.rows[0];

  try {
    const { generateQuestions } = await import('./ai');
    const aiQuestions = await generateQuestions(jobTitle, company, experienceLevel, 6);

    if (aiQuestions && aiQuestions.length > 0) {
      const values = aiQuestions.map((q: any, index: number) => 
        `(${interview.id}, '${q.text.replace(/'/g, "''")}', '${q.type || 'technical'}', ${index + 1})`
      ).join(',');

      await query(`
        INSERT INTO questions (interview_id, question_text, question_type, order_number)
        VALUES ${values}
      `);
    }
  } catch (err) {
    console.error("AI generation failed:", err);
  }

  return interview;
}

export default pool;