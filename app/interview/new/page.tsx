'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NewInterviewPage() {
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [level, setLevel] = useState('mid');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim() || loading) return;

    setLoading(true);
    setError(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 55000);

    try {
      const res = await fetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'test-user',
          jobTitle: jobTitle.trim(),
          company: company.trim(),
          experienceLevel: level,
        }),
        signal: controller.signal,
      });

      let data: { success?: boolean; interviewId?: number; error?: string } = {};
      try {
        data = await res.json();
      } catch {
        throw new Error(`Server returned an invalid response (${res.status})`);
      }

      console.log('API Response:', data);

      if (res.ok && data.success && data.interviewId) {
        router.push(`/interview/${data.interviewId}`);
        return;
      }

      setError(data.error || `Unable to create interview (status ${res.status})`);
    } catch (err: any) {
      console.error('Fetch failed:', err);
      if (err?.name === 'AbortError') {
        setError('Request timed out while preparing the interview. Please try again.');
      } else {
        setError(err?.message || 'Connection error. Check the browser console and server logs.');
      }
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6">
      <div className="max-w-lg w-full">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold tracking-tight mb-4">Start Mock Interview</h1>
          <p className="text-zinc-400 text-lg">
            Practice for top tech companies with AI feedback
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-zinc-900 border border-zinc-800 rounded-3xl p-10 space-y-8"
        >
          <div>
            <label className="block text-sm text-zinc-400 mb-3">Job Title</label>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 focus:border-blue-500 rounded-2xl px-6 py-5 text-lg outline-none"
              placeholder="Software Engineer, Product Manager..."
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-3">Company (Optional)</label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 focus:border-blue-500 rounded-2xl px-6 py-5 text-lg outline-none"
              placeholder="Google, Microsoft, Amazon..."
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm text-zinc-400 mb-3">Experience Level</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 focus:border-blue-500 rounded-2xl px-6 py-5 text-lg outline-none"
              disabled={loading}
            >
              <option value="junior">Junior Level</option>
              <option value="mid">Mid Level</option>
              <option value="senior">Senior Level</option>
            </select>
          </div>

          {error && (
            <div className="rounded-2xl border border-red-800 bg-red-950/50 px-5 py-4 text-red-300 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !jobTitle.trim()}
            className="w-full bg-white text-black hover:bg-zinc-200 disabled:bg-zinc-700 disabled:text-zinc-400 py-5 rounded-2xl font-semibold text-xl transition"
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
