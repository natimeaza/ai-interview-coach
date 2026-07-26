'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Header() {
  const pathname = usePathname();

  // Hide header during live interview
  if (pathname?.startsWith('/interview/') && pathname !== '/interview/new') {
    return null;
  }

  return (
    <header className="border-b border-zinc-800 bg-zinc-950 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto flex justify-between items-center px-8 h-16">
        <Link href="/" className="text-xl font-bold tracking-tight">
          AI Interview Coach
        </Link>

        <nav className="flex items-center gap-8 text-sm">
          <Link
            href="/"
            className={`hover:text-white transition ${
              pathname === '/' ? 'text-white' : 'text-zinc-400'
            }`}
          >
            Home
          </Link>
          <Link
            href="/interview/new"
            className={`hover:text-white transition ${
              pathname === '/interview/new' ? 'text-white' : 'text-zinc-400'
            }`}
          >
            New Interview
          </Link>
          <Link
            href="/dashboard"
            className={`hover:text-white transition ${
              pathname === '/dashboard' ? 'text-white' : 'text-zinc-400'
            }`}
          >
            Dashboard
          </Link>
        </nav>
      </div>
    </header>
  );
}