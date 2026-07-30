// lib/db.ts
// Postgres when available; automatic JSON file store fallback so local dev works
// without Docker / a running database.
import fs from 'fs';
import path from 'path';

type InterviewRow = {
  id: number;
  user_id: string;
  job_title: string;
  company: string;
  experience_level: string;
  created_at: string;
};

type QuestionRow = {
  id: number;
  interview_id: number;
  question_text: string;
  question_type: string;
  order_number: number;
};

type AnswerRow = {
  id: number;
  interview_id: number;
  question_id: number;
  user_answer: string;
  submitted_at: string;
};

type FileStore = {
  nextInterviewId: number;
  nextQuestionId: number;
  nextAnswerId: number;
  interviews: InterviewRow[];
  questions: QuestionRow[];
  answers: AnswerRow[];
};

type PgPool = {
  connect: () => Promise<{
    query: (text: string, params?: unknown[]) => Promise<{ rows: any[] }>;
    release: () => void;
  }>;
  on: (event: string, listener: (err: Error) => void) => void;
  end: () => Promise<void>;
};

const DATA_DIR = path.join(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const FORCE_FILE_DB = process.env.USE_FILE_DB === 'true';

let pool: PgPool | null = null;
let backend: 'postgres' | 'file' | null = null;
let backendPromise: Promise<'postgres' | 'file'> | null = null;

function emptyStore(): FileStore {
  return {
    nextInterviewId: 1,
    nextQuestionId: 1,
    nextAnswerId: 1,
    interviews: [],
    questions: [],
    answers: [],
  };
}

function readFileStore(): FileStore {
  try {
    if (!fs.existsSync(STORE_PATH)) return emptyStore();
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as FileStore;
    return {
      ...emptyStore(),
      ...parsed,
      interviews: parsed.interviews || [],
      questions: parsed.questions || [],
      answers: parsed.answers || [],
    };
  } catch {
    return emptyStore();
  }
}

function writeFileStore(store: FileStore) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

async function getPool(): Promise<PgPool> {
  if (pool) return pool;

  // Dynamic import keeps `pg` out of the initial module graph / bundler path
  const pg = await import('pg');
  const Pool = pg.default?.Pool || pg.Pool;

  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 2500,
    idleTimeoutMillis: 10000,
    max: 5,
  }) as PgPool;

  pool.on('error', (err: Error) => {
    console.error('[db] unexpected pool error:', err.message);
  });

  return pool;
}

async function pgQuery(text: string, params: unknown[] = []): Promise<{ rows: any[] }> {
  const client = await (await getPool()).connect();
  try {
    return await client.query(text, params);
  } finally {
    client.release();
  }
}

async function ensureSchema() {
  await pgQuery(`
    CREATE TABLE IF NOT EXISTS interviews (
      id SERIAL PRIMARY KEY,
      user_id TEXT NOT NULL,
      job_title TEXT NOT NULL,
      company TEXT,
      experience_level TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS questions (
      id SERIAL PRIMARY KEY,
      interview_id INTEGER REFERENCES interviews(id) ON DELETE CASCADE,
      question_text TEXT NOT NULL,
      question_type TEXT,
      order_number INTEGER
    );

    CREATE TABLE IF NOT EXISTS answers (
      id SERIAL PRIMARY KEY,
      interview_id INTEGER REFERENCES interviews(id) ON DELETE CASCADE,
      question_id INTEGER REFERENCES questions(id),
      user_answer TEXT,
      audio_url TEXT,
      submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

async function resolveBackend(): Promise<'postgres' | 'file'> {
  if (backend) return backend;
  if (backendPromise) return backendPromise;

  backendPromise = (async () => {
    if (FORCE_FILE_DB || !process.env.DATABASE_URL) {
      console.warn('[db] using file store (USE_FILE_DB or missing DATABASE_URL)');
      backend = 'file';
      return backend;
    }

    try {
      await pgQuery('SELECT 1');
      await ensureSchema();
      console.log('[db] connected to Postgres');
      backend = 'postgres';
      return backend;
    } catch (error: any) {
      console.warn(
        '[db] Postgres unavailable (%s) — using local file store at data/store.json',
        error?.code || error?.message || 'unknown'
      );
      backend = 'file';
      return backend;
    }
  })();

  return backendPromise;
}

export async function createInterview(
  userId: string,
  jobTitle: string,
  company: string = '',
  experienceLevel: string = 'mid'
): Promise<InterviewRow> {
  const mode = await resolveBackend();

  if (mode === 'postgres') {
    const res = await pgQuery(
      `INSERT INTO interviews (user_id, job_title, company, experience_level)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [userId, jobTitle, company, experienceLevel]
    );
    return res.rows[0] as InterviewRow;
  }

  const store = readFileStore();
  const interview: InterviewRow = {
    id: store.nextInterviewId++,
    user_id: userId,
    job_title: jobTitle,
    company,
    experience_level: experienceLevel,
    created_at: new Date().toISOString(),
  };
  store.interviews.push(interview);
  writeFileStore(store);
  return interview;
}

export async function getQuestionsByInterview(interviewId: number): Promise<QuestionRow[]> {
  const mode = await resolveBackend();

  if (mode === 'postgres') {
    const res = await pgQuery(
      `SELECT * FROM questions WHERE interview_id = $1 ORDER BY order_number`,
      [interviewId]
    );
    return res.rows as QuestionRow[];
  }

  const store = readFileStore();
  return store.questions
    .filter((q) => q.interview_id === interviewId)
    .sort((a, b) => a.order_number - b.order_number);
}
export async function getInterviewStats(interviewId: number) {
  const mode = await resolveBackend();

  if (mode === 'postgres') {
    // For now we return basic info (we can improve later)
    const questions = await getQuestionsByInterview(interviewId);
    return {
      totalQuestions: questions.length,
      answered: 0, // we can improve this later
      averageScore: null,
    };
  }

  const store = readFileStore();
  const questions = store.questions.filter(q => q.interview_id === interviewId);
  const answers = store.answers.filter(a => a.interview_id === interviewId);

  return {
    totalQuestions: questions.length,
    answered: answers.length,
    averageScore: null, // will be improved when we save scores
  };
}
export async function getAllInterviews() {
  const mode = await resolveBackend();

  if (mode === 'postgres') {
    const res = await pgQuery(
      `SELECT * FROM interviews ORDER BY created_at DESC`
    );
    return res.rows;
  }

  const store = readFileStore();
  return store.interviews.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function saveAnswer(
  interviewId: number,
  questionId: number,
  userAnswer: string
): Promise<AnswerRow> {
  const mode = await resolveBackend();

  if (mode === 'postgres') {
    const res = await pgQuery(
      `INSERT INTO answers (interview_id, question_id, user_answer)
       VALUES ($1, $2, $3) RETURNING *`,
      [interviewId, questionId, userAnswer]
    );
    return res.rows[0] as AnswerRow;
  }

  const store = readFileStore();
  const answer: AnswerRow = {
    id: store.nextAnswerId++,
    interview_id: interviewId,
    question_id: questionId,
    user_answer: userAnswer,
    submitted_at: new Date().toISOString(),
  };
  store.answers.push(answer);
  writeFileStore(store);
  return answer;
}

export async function addQuestions(
  interviewId: number,
  questions: Array<{ text?: string; question_text?: string; type?: string; question_type?: string }>
): Promise<void> {
  if (!questions || questions.length === 0) return;

  const mode = await resolveBackend();
  const normalized = questions
    .map((q, index) => ({
      text: String(q.text ?? q.question_text ?? '').trim(),
      type: String(q.type ?? q.question_type ?? 'technical'),
      order: index + 1,
    }))
    .filter((q) => q.text.length > 0);

  if (normalized.length === 0) return;

  if (mode === 'postgres') {
    const values: unknown[] = [];
    const placeholders = normalized.map((q, i) => {
      const base = i * 4;
      values.push(interviewId, q.text, q.type, q.order);
      return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4})`;
    });

    await pgQuery(
      `INSERT INTO questions (interview_id, question_text, question_type, order_number)
       VALUES ${placeholders.join(', ')}`,
      values
    );
    return;
  }

  const store = readFileStore();
  for (const q of normalized) {
    store.questions.push({
      id: store.nextQuestionId++,
      interview_id: interviewId,
      question_text: q.text,
      question_type: q.type,
      order_number: q.order,
    });
  }
  writeFileStore(store);
}

export async function getInterview(interviewId: number): Promise<InterviewRow | null> {
  const mode = await resolveBackend();

  if (mode === 'postgres') {
    const res = await pgQuery(`SELECT * FROM interviews WHERE id = $1`, [interviewId]);
    return (res.rows[0] as InterviewRow) || null;
  }

  const store = readFileStore();
  return store.interviews.find((i) => i.id === interviewId) || null;
}


export default {
  createInterview,
  getQuestionsByInterview,
  saveAnswer,
  addQuestions,
  getInterview,
};
