'use client';

import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white">
      {/* Navbar */}
      <nav className="flex justify-between items-center px-8 py-6 border-b border-gray-800">
        <div className="text-2xl font-bold">AI Interview Coach</div>
        <div className="flex gap-8">
          <Link href="/" className="hover:text-blue-400 transition">Home</Link>
          <Link href="/interview/new" className="hover:text-blue-400 transition">New Interview</Link>
          <Link href="/dashboard" className="hover:text-blue-400 transition">Dashboard</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-5xl mx-auto text-center pt-32 pb-20 px-6">
        <h1 className="text-6xl font-bold mb-6 leading-tight">
          Master Your Interviews<br />
          with <span className="text-blue-500">AI Feedback</span>
        </h1>
        <p className="text-2xl text-gray-400 mb-12 max-w-2xl mx-auto">
          Practice real interview questions. Get instant, detailed AI feedback. 
          Improve faster than ever.
        </p>

        <Link
          href="/interview/new"
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white text-xl font-semibold px-12 py-5 rounded-2xl transition transform hover:scale-105"
        >
          Start Your First Mock Interview →
        </Link>

        <p className="mt-8 text-gray-500">No signup needed for demo</p>
      </div>

      {/* Features */}
      <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-8 px-6 pb-24">
        <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-8">
          <h3 className="text-xl font-semibold mb-3">Real Questions</h3>
          <p className="text-gray-400">AI generates role-specific questions based on job title and company.</p>
        </div>
        <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-8">
          <h3 className="text-xl font-semibold mb-3">Instant Feedback</h3>
          <p className="text-gray-400">Get scores, strengths, weaknesses, and better answer examples.</p>
        </div>
        <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-8">
          <h3 className="text-xl font-semibold mb-3">Track Progress</h3>
          <p className="text-gray-400">See your improvement over multiple practice sessions.</p>
        </div>
      </div>
    </div>
  );
}