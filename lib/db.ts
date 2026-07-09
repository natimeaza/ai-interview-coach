// lib/db.ts
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' 
    ? { rejectUnauthorized: false } 
    : false,
});

// Helper function to run queries
export async function query(text: string, params?: any[]) {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  console.log('Executed query', { text, duration, rows: res.rowCount });
  return res;
}

// ==================== INTERVIEW FUNCTIONS ====================

export async function createInterview(userId: string, jobTitle: string, company?: string, experienceLevel?: string) {
  const result = await query(
    `INSERT INTO interviews (user_id, job_title, company, experience_level)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [userId, jobTitle, company, experienceLevel]
  );
  return result.rows[0];
}

export async function getInterviewById(id: number) {
  const result = await query(
    `SELECT * FROM interviews WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

export async function getUserInterviews(userId: string) {
  const result = await query(
    `SELECT * FROM interviews 
     WHERE user_id = $1 
     ORDER BY created_at DESC`,
    [userId]
  );
  return result.rows;
}

// ==================== QUESTIONS ====================

export async function addQuestions(interviewId: number, questions: any[]) {
  const values = questions.map((q, index) => 
    `(${interviewId}, '${q.text.replace(/'/g, "''")}', '${q.type}', ${index + 1})`
  ).join(',');

  const result = await query(`
    INSERT INTO questions (interview_id, question_text, question_type, order_number)
    VALUES ${values}
    RETURNING *
  `);
  return result.rows;
}

export async function getQuestionsByInterview(interviewId: number) {
  const result = await query(
    `SELECT * FROM questions 
     WHERE interview_id = $1 
     ORDER BY order_number`,
    [interviewId]
  );
  return result.rows;
}

// ==================== ANSWERS & FEEDBACK ====================

export async function saveAnswer(interviewId: number, questionId: number, userAnswer: string) {
  const result = await query(
    `INSERT INTO answers (interview_id, question_id, user_answer)
     VALUES ($1, $2, $3) RETURNING *`,
    [interviewId, questionId, userAnswer]
  );
  return result.rows[0];
}

export async function saveFeedback(
  interviewId: number, 
  score: number, 
  strengths: string[], 
  weaknesses: string[], 
  suggestions: string[],
  keywordAnalysis: any
) {
  const result = await query(
    `INSERT INTO feedback (interview_id, overall_score, strengths, weaknesses, suggestions, keyword_analysis)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [interviewId, score, strengths, weaknesses, suggestions, keywordAnalysis]
  );
  return result.rows[0];
}

export default pool;