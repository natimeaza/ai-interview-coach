'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadInterviews() {
      try {
        const res = await fetch('/api/interviews');
        const data = await res.json();
        setInterviews(data.interviews || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadInterviews();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
        <p className="text-xl">Loading your interviews...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold">Your Interviews</h1>
            <p className="text-zinc-400 mt-1">Practice history for top companies</p>
          </div>
          <Link
            href="/interview/new"
            className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl font-medium transition"
          >
            + New Interview
          </Link>
        </div>

        {interviews.length === 0 ? (
          <div className="text-center py-24 bg-zinc-900 border border-zinc-800 rounded-3xl">
            <h2 className="text-2xl font-semibold mb-3">No interviews yet</h2>
            <p className="text-zinc-400 mb-8">Start practicing for Google, Microsoft, Amazon...</p>
            <Link
              href="/interview/new"
              className="inline-block bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-xl font-medium"
            >
              Start First Interview
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {interviews.map((interview) => (
              <div
                key={interview.id}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex justify-between items-center hover:border-zinc-700 transition"
              >
                <div>
                  <h3 className="text-xl font-semibold capitalize">
                    {interview.job_title}
                  </h3>
                  <p className="text-zinc-400 text-sm mt-1">
                    {interview.company || 'Company'} · {interview.experience_level} ·{' '}
                    {new Date(interview.created_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-sm text-zinc-500">Status</p>
                    <p className="font-medium text-green-400">Ready</p>
                  </div>

                  <button
                    onClick={() => router.push(`/interview/${interview.id}`)}
                    className="bg-zinc-800 hover:bg-zinc-700 px-5 py-2.5 rounded-xl text-sm transition"
                  >
                    Continue
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}