import { NextRequest, NextResponse } from 'next/server';
import { evaluateAnswer } from '@/lib/ai';
import { saveAnswer } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { interviewId, questionId, question, answer, jobTitle, company } = body;

    if (!question || !answer) {
      return NextResponse.json(
        { success: false, error: 'Missing question or answer' },
        { status: 400 }
      );
    }

    // Save the user's answer
    if (interviewId && questionId) {
      await saveAnswer(Number(interviewId), Number(questionId), answer);
    }

    // Get AI feedback
    const feedback = await evaluateAnswer(
      question,
      answer,
      jobTitle || 'Software Engineer',
      company || 'Company'
    );

    return NextResponse.json({
      success: true,
      feedback,
    });
  } catch (error: any) {
    console.error('Feedback API Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to generate feedback',
      },
      { status: 500 }
    );
  }
}