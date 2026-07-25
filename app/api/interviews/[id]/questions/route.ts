import { NextRequest, NextResponse } from 'next/server';
import { getQuestionsByInterview } from '@/lib/db';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const interviewId = Number(id);

    if (!Number.isFinite(interviewId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid interview id' },
        { status: 400 }
      );
    }

    const questions = await getQuestionsByInterview(interviewId);

    return NextResponse.json({
      success: true,
      questions,
    });
  } catch (error: any) {
    console.error('Failed to fetch interview questions:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Unable to load questions' },
      { status: 500 }
    );
  }
}
