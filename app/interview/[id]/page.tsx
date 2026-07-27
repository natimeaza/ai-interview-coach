'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function LiveInterviewPage() {
  const params = useParams();
  const router = useRouter();
  const interviewId = Number(params.id);

  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [interviewInfo, setInterviewInfo] = useState<any>(null);

  useEffect(() => {
    async function loadQuestions() {
      try {
        const res = await fetch(`/api/interviews/${interviewId}/questions`);
        const data = await res.json();
        setQuestions(data.questions || []);
        setInterviewInfo(data.interview || null);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadQuestions();
  }, [interviewId]);

  const currentQuestion = questions[currentIndex];

  const submitAnswer = async () => {
    if (!answer.trim() || !currentQuestion) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interviewId,
          questionId: currentQuestion.id,
          question: currentQuestion.question_text,
          answer,
          jobTitle: interviewInfo?.job_title || 'Software Engineer',
          company: interviewInfo?.company || 'Company',
        }),
      });

      const data = await res.json();
      setFeedback(data.feedback);
    } catch (err) {
      console.error(err);
      alert('Failed to get feedback');
    } finally {
      setSubmitting(false);
    }
  };

  const nextQuestion = () => {
    setAnswer('');
    setFeedback(null);
    setCurrentIndex((prev) => prev + 1);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
        <p className="text-xl">Loading interview...</p>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-6">Interview finished or no questions found</h2>
          <button
            onClick={() => router.push('/dashboard')}
            className="bg-blue-600 px-8 py-3 rounded-xl"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const isLast = currentIndex === questions.length - 1;

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Simple focused header */}
      <div className="border-b border-zinc-800 px-8 py-5 flex justify-between items-center">
        <div>
          <h1 className="text-lg font-medium">
            {interviewInfo?.job_title || 'Mock Interview'}
            {interviewInfo?.company && ` · ${interviewInfo.company}`}
          </h1>
          <p className="text-sm text-zinc-500">
            Question {currentIndex + 1} of {questions.length}
          </p>
        </div>
        <button
          onClick={() => router.push('/dashboard')}
          className="text-zinc-500 hover:text-white text-sm"
        >
          Exit Interview
        </button>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* Question */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-10 mb-8">
          <p className="text-sm text-blue-400 mb-4 uppercase tracking-wider">
            {currentQuestion.question_type || 'Question'}
          </p>
          <h2 className="text-2xl leading-relaxed">
            {currentQuestion.question_text}
          </h2>
        </div>

        {/* Answer */}
        <textarea
          className="w-full h-56 bg-zinc-900 border border-zinc-700 rounded-2xl p-6 text-lg focus:outline-none focus:border-blue-500 resize-none"
          placeholder="Type your answer here..."
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
        />

        {/* Actions */}
        <div className="mt-6 flex gap-4">
          <button
            onClick={submitAnswer}
            disabled={submitting || !answer.trim()}
            className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-zinc-700 py-4 rounded-2xl font-semibold text-lg"
          >
            {submitting ? 'Getting Feedback...' : 'Submit Answer'}
          </button>

          {feedback && (
            <button
              onClick={isLast ? () => router.push('/dashboard') : nextQuestion}
              className="flex-1 bg-blue-600 hover:bg-blue-700 py-4 rounded-2xl font-semibold text-lg"
            >
              {isLast ? 'Finish Interview' : 'Next Question'}
            </button>
          )}
        </div>
{/* Feedback Section */}
{feedback && (
  <div className="mt-12 bg-zinc-900 border border-zinc-700 rounded-3xl p-10">
    <div className="flex justify-between items-center mb-8">
      <h3 className="text-2xl font-bold">AI Feedback</h3>
      <div className="text-5xl font-bold text-green-500">
        {feedback.score || 75}
      </div>
    </div>

    <div className="grid md:grid-cols-2 gap-8 mb-8">
      <div>
        <h4 className="text-green-400 font-semibold mb-3">Strengths</h4>
        <ul className="space-y-2 text-zinc-300">
          {(feedback.strengths || []).map((s: string, i: number) => (
            <li key={i}>• {s}</li>
          ))}
        </ul>
      </div>
      <div>
        <h4 className="text-orange-400 font-semibold mb-3">Areas to Improve</h4>
        <ul className="space-y-2 text-zinc-300">
          {(feedback.weaknesses || []).map((w: string, i: number) => (
            <li key={i}>• {w}</li>
          ))}
        </ul>
      </div>
    </div>

    {feedback.suggestions?.length > 0 && (
      <div className="mb-8">
        <h4 className="font-semibold mb-2">Suggestions</h4>
        <p className="text-zinc-400">{feedback.suggestions.join(" • ")}</p>
      </div>
    )}

    {feedback.betterAnswerExample && (
      <div className="pt-6 border-t border-zinc-800">
        <h4 className="font-semibold mb-3 text-blue-400">Strong Example Answer</h4>
        <p className="text-zinc-300 leading-relaxed bg-zinc-950 p-5 rounded-2xl">
          {feedback.betterAnswerExample}
        </p>
      </div>
    )}
  </div>
)}
      </div>
    </div>
  );
}