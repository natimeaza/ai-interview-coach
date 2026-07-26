import { NextRequest, NextResponse } from 'next/server';
import { createInterview, addQuestions, getAllInterviews } from '@/lib/db';
import { generateQuestions } from '@/lib/ai';

export const runtime = 'nodejs';
export const maxDuration = 60;

// GET → used by Dashboard
export async function GET() {
  try {
    const interviews = await getAllInterviews();
    return NextResponse.json({ interviews });
  } catch (error: any) {
    console.error('GET /api/interviews error:', error);
    return NextResponse.json({ interviews: [] });
  }
}

// POST → create new interview
export async function POST(request: NextRequest) {
  console.log('🚀 API CALL RECEIVED: POST /api/interviews');

  try {
    const body = await request.json();

    const {
      userId = 'test-user',
      jobTitle,
      company = '',
      experienceLevel = 'mid',
    } = body ?? {};

    if (!jobTitle || typeof jobTitle !== 'string' || !jobTitle.trim()) {
      return NextResponse.json(
        { success: false, error: 'Job title required' },
        { status: 400 }
      );
    }

    const level = ['junior', 'mid', 'senior'].includes(experienceLevel)
      ? experienceLevel
      : 'mid';

    console.log('Creating interview...');
    const interview = await createInterview(
      String(userId),
      jobTitle.trim(),
      String(company || ''),
      level
    );
    console.log('✅ Interview created, ID:', interview.id);

    console.log('Generating questions...');
    const aiQuestions = await generateQuestions(
      jobTitle.trim(),
      String(company || ''),
      level
    );
    console.log('✅ Generated', aiQuestions.length, 'questions');

    await addQuestions(interview.id, aiQuestions);
    console.log('✅ Questions saved');

    return NextResponse.json({
      success: true,
      interviewId: interview.id,
      questionCount: aiQuestions.length,
    });
  } catch (error: any) {
    console.error('💥 API FAILED:', error?.message || error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'Server error while creating interview',
      },
      { status: 500 }
    );
  }
}