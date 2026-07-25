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
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);

      try {
        const res = await fetch(`/api/interviews/${interviewId}/questions`);
        const data = await res.json();

        if (data.success && data.questions?.length > 0) {
          setQuestions(data.questions);
        } else {
          setQuestions([
            { id: 0, question_text: 'Tell me about yourself and why you want to work at this company.' },
          ]);
        }
      } catch (error) {
        console.error('Failed to load interview questions:', error);
        setQuestions([
          { id: 0, question_text: 'Tell me about yourself and why you want to work at this company.' },
        ]);
      } finally {
        setLoading(false);
      }
    }

    if (interviewId) {
      loadData();
    }
  }, [interviewId]);

  const currentQuestion = questions[currentIndex];

  const submitAnswer = async () => {
    if (!currentQuestion || !answer.trim()) return;

    setSubmitting(true);

    try {
      const res = await fetch(`/api/interviews/${interviewId}/answers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          questionId: currentQuestion.id,
          questionText: currentQuestion.question_text,
          answer,
          jobTitle: 'Software Engineer',
          company: 'Google',
        }),
      });

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Unable to submit answer');
      }

      setFeedback(data.feedback);
    } catch (err) {
      console.error(err);
      alert('Failed to get feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const nextQuestion = () => {
    setAnswer('');
    setFeedback(null);
    setCurrentIndex(prev => prev + 1);
  };

  const finishInterview = () => {
    router.push('/dashboard');
  };

  if (loading || !currentQuestion) {
    return <div className="p-10 text-center text-xl">Loading interview questions...</div>;
  }

  const isLastQuestion = currentIndex === questions.length - 1;

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-3xl font-bold">Mock Interview</h1>
          <div className="text-zinc-400">
            Question {currentIndex + 1} of {questions.length}
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-10 mb-8">
          <h2 className="text-2xl leading-relaxed mb-10">
            {currentQuestion.question_text}
          </h2>

          <textarea
            className="w-full h-64 bg-zinc-950 border border-zinc-700 rounded-2xl p-6 text-lg focus:outline-none focus:border-blue-500 resize-y"
            placeholder="Write your answer here... Be clear and structured."
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
        </div>

        <div className="flex gap-4">
          <button
            onClick={submitAnswer}
            disabled={submitting || !answer.trim()}
            className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-zinc-700 text-white py-5 rounded-2xl font-semibold text-lg transition"
          >
            {submitting ? "AI is evaluating..." : "Submit Answer & Get Feedback"}
          </button>

          {feedback && (
            <button
              onClick={isLastQuestion ? finishInterview : nextQuestion}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-5 rounded-2xl font-semibold text-lg transition"
            >
              {isLastQuestion ? "Finish Interview →" : "Next Question →"}
            </button>
          )}
        </div>

        {/* Feedback Section */}
        {feedback && (
          <div className="mt-12 bg-zinc-900 border border-zinc-700 rounded-3xl p-10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-3xl font-bold">AI Feedback</h3>
              <div className="text-5xl font-bold text-green-500">{feedback.score || 75}</div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h4 className="text-green-400 font-semibold mb-3">✅ Strengths</h4>
                <ul className="space-y-2">
                  {feedback.strengths?.map((item: string, i: number) => (
                    <li key={i} className="text-zinc-300">• {item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-orange-400 font-semibold mb-3">⚠️ Areas to Improve</h4>
                <ul className="space-y-2">
                  {feedback.weaknesses?.map((item: string, i: number) => (
                    <li key={i} className="text-zinc-300">• {item}</li>
                  ))}
                </ul>
              </div>
            </div>

            {feedback.suggestions && (
              <div className="mt-8">
                <h4 className="font-semibold mb-3">💡 Suggestions</h4>
                <p className="text-zinc-400 leading-relaxed">{feedback.suggestions.join(". ")}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}