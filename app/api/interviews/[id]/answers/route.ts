import { NextRequest, NextResponse } from 'next/server';
import { saveAnswer } from '@/lib/db';
import { evaluateAnswer } from '@/lib/ai';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json();
    const { id } = await context.params;
    const interviewId = Number(id);
    const { questionId, questionText, answer, jobTitle = 'Software Engineer', company = 'Google' } = body;

    if (!Number.isFinite(interviewId) || questionId == null || !answer?.trim()) {
      return NextResponse.json(
        { success: false, error: 'Invalid interview submission' },
        { status: 400 }
      );
    }

    // questionId 0 is the client-side fallback question (not persisted)
    if (Number(questionId) > 0) {
      await saveAnswer(interviewId, Number(questionId), String(answer));
    }

    const feedback = await evaluateAnswer(
      String(questionText || ''),
      String(answer),
      String(jobTitle),
      String(company)
    );

    return NextResponse.json({ success: true, feedback });
  } catch (error: any) {
    console.error('Failed to save answer:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Unable to save answer' },
      { status: 500 }
    );
  }
}
