'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

export default function LiveInterviewPage() {
  const params = useParams();
  const interviewId = Number(params.id);

  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [interview, setInterview] = useState<any>(null);

  // Load questions (simplified for now)
  useEffect(() => {
    // For testing, we'll create sample questions
    setQuestions([
      { id: 1, question_text: "Tell me about yourself." },
      { id: 2, question_text: "What are your strengths and weaknesses?" },
    ]);
  }, []);

  const currentQuestion = questions[currentIndex];

  const submitAnswer = async () => {
    if (!currentQuestion || !answer.trim()) return;

    setLoading(true);

    // TODO: Later connect to real DB + AI
    setTimeout(() => {
      setFeedback({
        score: 75,
        strengths: ["Good structure", "Clear communication"],
        weaknesses: ["Could add more specific examples"],
        suggestions: ["Use STAR method", "Give concrete examples"]
      });
      setLoading(false);
    }, 1500);
  };

  const nextQuestion = () => {
    setAnswer('');
    setFeedback(null);
    setCurrentIndex(prev => prev + 1);
  };

  if (!currentQuestion) {
    return <div className="p-10 text-center">Loading interview...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto p-6 pt-12">
      <div className="mb-10">
        <p className="text-sm text-gray-500">Question {currentIndex + 1} / {questions.length}</p>
        <h2 className="text-2xl font-semibold mt-3 leading-tight">
          {currentQuestion.question_text}
        </h2>
      </div>

      <textarea
        className="w-full h-64 p-6 text-lg border rounded-3xl focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Type your answer here..."
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
      />

      <div className="mt-8 flex gap-4">
        <button
          onClick={submitAnswer}
          disabled={loading || !answer.trim()}
          className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-4 rounded-2xl font-semibold"
        >
          {loading ? "AI is thinking..." : "Submit & Get AI Feedback"}
        </button>

        {feedback && (
          <button
            onClick={nextQuestion}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-semibold"
          >
            Next Question →
          </button>
        )}
      </div>

      {feedback && (
        <div className="mt-10 p-8 bg-gray-100 dark:bg-gray-900 rounded-3xl">
          <h3 className="text-2xl font-bold mb-4">AI Feedback</h3>
          <p className="text-4xl font-bold text-green-600 mb-6">Score: {feedback.score}/100</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-green-600 mb-2">Strengths</h4>
              <ul className="list-disc pl-5 space-y-1">{feedback.strengths.map((s: string, i: number) => <li key={i}>{s}</li>)}</ul>
            </div>
            <div>
              <h4 className="font-semibold text-red-600 mb-2">Areas to Improve</h4>
              <ul className="list-disc pl-5 space-y-1">{feedback.weaknesses.map((w: string, i: number) => <li key={i}>{w}</li>)}</ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}