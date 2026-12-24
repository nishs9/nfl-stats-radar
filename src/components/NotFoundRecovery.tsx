'use client';

import Link from 'next/link';
import PlayerSearch from '@/components/PlayerSearch';

interface NotFoundRecoveryProps {
  title: string;
  message: string;
}

export default function NotFoundRecovery({ title, message }: NotFoundRecoveryProps) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">NFL Stats Radar</p>
      <h1 className="mt-2 text-3xl font-bold text-gray-900">{title}</h1>
      <p className="mt-3 text-gray-600">{message}</p>
      <div className="mt-8 w-full">
        <PlayerSearch />
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-md bg-blue-500 px-4 py-2 font-bold text-white hover:bg-blue-600"
        >
          Back to Home
        </Link>
        <Link
          href="/compare"
          className="rounded-md bg-gray-200 px-4 py-2 font-bold text-gray-800 hover:bg-gray-300"
        >
          Compare Players
        </Link>
      </div>
    </div>
  );
}
