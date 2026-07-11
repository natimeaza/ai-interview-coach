'use client';

import Link from 'next/link';

export default function Dashboard() {
  const interviews = [
    { id: 1, jobTitle: "Software Engineer", company: "Google", date: "2026-07-10", score: 85 },
    { id: 2, jobTitle: "Frontend Developer", company: "Microsoft", date: "2026-07-09", score: 78 },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-5xl font-bold tracking-tight">Your Interview History</h1>
            <p className="text-zinc-400 mt-2">Track your progress practicing for top companies</p>
          </div>
          <Link
            href="/interview/new"
            className="bg-white text-black hover:bg-zinc-200 px-8 py-4 rounded-2xl font-semibold flex items-center gap-2"
          >
            + New Mock Interview
          </Link>
        </div>

        <div className="grid gap-6">
          {interviews.map((int) => (
            <div key={int.id} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 flex items-center justify-between hover:border-blue-500/30 transition">
              <div>
                <h3 className="text-2xl font-semibold">{int.jobTitle}</h3>
                <p className="text-zinc-400">{int.company} • {int.date}</p>
              </div>
              <div className="text-right">
                <div className="text-5xl font-bold text-emerald-400">{int.score}</div>
                <p className="text-sm text-zinc-500">Score</p>
              </div>
              <Link
                href={`/interview/${int.id}`}
                className="bg-zinc-800 hover:bg-zinc-700 px-8 py-4 rounded-2xl font-medium"
              >
                Review Session →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}