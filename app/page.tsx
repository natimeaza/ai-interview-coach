'use client';

import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Hero */}
      <div className="max-w-5xl mx-auto text-center pt-28 pb-24 px-6">
        <h1 className="text-6xl md:text-7xl font-bold mb-6 leading-tight tracking-tight">
          Master Your Interviews<br />
          with <span className="text-blue-500">AI Feedback</span>
        </h1>

        <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-12">
          Practice real interview questions used by top companies.
          Get instant, detailed AI feedback and improve faster.
        </p>

        <Link
          href="/interview/new"
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white text-lg font-semibold px-10 py-4 rounded-2xl transition transform hover:scale-105"
        >
          Start Your First Mock Interview →
        </Link>

        <p className="mt-8 text-zinc-500 text-sm">No signup needed for demo</p>
      </div>

      {/* Features */}
      <div className="max-w-5xl mx-auto px-6 pb-24">
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              title: "Real Company Questions",
              desc: "AI generates questions tailored to Google, Microsoft, Amazon and more.",
            },
            {
              title: "Instant AI Feedback",
              desc: "Get scores, strengths, weaknesses and better answer examples after every question.",
            },
            {
              title: "Track Your Progress",
              desc: "Review past interviews and see how you improve over time.",
            },
          ].map((feature, i) => (
            <div
              key={i}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 hover:border-blue-500/40 transition"
            >
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-zinc-400 leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}