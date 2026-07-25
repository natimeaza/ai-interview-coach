import { NextRequest, NextResponse } from 'next/server';
import { createInterview, addQuestions } from '@/lib/db';
import { generateQuestions } from '@/lib/ai';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  console.log('🚀 API CALL RECEIVED: POST /api/interviews');

  try {
    const body = await request.json();
    console.log('Body received:', {
      jobTitle: body?.jobTitle,
      company: body?.company,
      experienceLevel: body?.experienceLevel,
    });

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
      String(userId || 'test-user'),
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

    if (!aiQuestions.length) {
      return NextResponse.json(
        { success: false, error: 'Failed to generate interview questions' },
        { status: 500 }
      );
    }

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
