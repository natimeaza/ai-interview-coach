import { NextRequest, NextResponse } from 'next/server';
import { createInterviewWithQuestions } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { userId, jobTitle, company, experienceLevel } = await request.json();

    const interview = await createInterviewWithQuestions(
      userId || 'test-user',
      jobTitle,
      company,
      experienceLevel
    );

    return NextResponse.json({ 
      success: true, 
      interviewId: interview.id 
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to start interview' 
    }, { status: 500 });
  }
}