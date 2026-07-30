'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NewInterviewPage() {
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [level, setLevel] = useState('mid');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim()) return;

    setLoading(true);

    try {
      const res = await fetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'test-user',
          jobTitle,
          company,
          experienceLevel: level,
        }),
      });

      const data = await res.json();

      if (data.success) {
        router.push(`/interview/${data.interviewId}`);
      } else {
        alert('Failed: ' + (data.error || 'Please try again'));
      }
    } catch (error) {
      console.error(error);
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold mb-3">Start Mock Interview</h1>
          <p className="text-zinc-400">
            Practice for top companies with realistic AI-generated questions
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-6"
        >
          <div>
            <label className="block text-sm text-zinc-400 mb-2">Job Title</label>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 focus:border-blue-500 rounded-2xl px-5 py-4 text-lg outline-none transition"
              placeholder="Software Engineer, Product Manager..."
              required
            />
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-2">Company (Optional)</label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 focus:border-blue-500 rounded-2xl px-5 py-4 text-lg outline-none transition"
              placeholder="Google, Microsoft, Amazon..."
            />
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-2">Experience Level</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 focus:border-blue-500 rounded-2xl px-5 py-4 text-lg outline-none transition"
            >
              <option value="junior">Junior Level</option>
              <option value="mid">Mid Level</option>
              <option value="senior">Senior Level</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading || !jobTitle.trim()}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-700 disabled:text-zinc-400 py-4 rounded-2xl font-semibold text-lg transition"
          >
            {loading ? 'Preparing Interview...' : 'Start Interview Session'}
          </button>
        </form>

        <p className="text-center text-zinc-500 text-sm mt-8">
          AI will generate realistic questions used by top companies
        </p>
      </div>
    </div>
  );
}