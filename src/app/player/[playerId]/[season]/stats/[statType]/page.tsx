'use client';

import { Suspense, use, useEffect, useState } from 'react';
import Link from 'next/link';
import StatComparisonChart from '@/components/StatComparisonChart';
import LoadingSpinner from '@/components/LoadingSpinner';
import NotFoundRecovery from '@/components/NotFoundRecovery';
import type { Player } from '@/types/player';
import { getStatsForPosition } from '@/types/player';

type PageProps = {
  params: Promise<{
    playerId: string;
    season: string;
    statType: string;
  }>;
}

type ClientProps = {
  playerId: string;
  season: string;
  statType: string;
}

function ClientComponent({ playerId, season, statType }: ClientProps) {
  const [playerInfo, setPlayerInfo] = useState<Player | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [showNames, setShowNames] = useState<boolean>(false);

  useEffect(() => {
    const fetchPlayerInfo = async () => {
      try {
        const response = await fetch(`/api/player/${playerId}`);
        if (response.status === 404) {
          setNotFound(true);
          return;
        }
        if (!response.ok) {
          throw new Error('Failed to fetch player info');
        }
        const data = await response.json();
        setPlayerInfo(data.playerInfo);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      }
    };

    fetchPlayerInfo();
  }, [playerId]);

  if (notFound) {
    return (
      <NotFoundRecovery
        title="Player not found"
        message="No player matches that ID. Search for a player or return home to keep browsing."
      />
    );
  }

  if (error) {
    return <div className="p-4 text-red-500">Error: {error}</div>;
  }

  if (!playerInfo) {
    return <LoadingSpinner />;
  }

  const seasonNumber = parseInt(season, 10);
  const statLabel = getStatsForPosition(playerInfo.position).find((stat) => stat.key === statType)?.label || statType;

  return (
    <div className="container mx-auto p-4">
      <div className="mb-4">
        <Link
          href={`/player/${playerId}?season=${season}`}
          className="inline-flex items-center rounded bg-gray-200 px-4 py-2 font-bold text-gray-800 hover:bg-gray-300"
        >
          ← Back to {playerInfo.player_display_name}
        </Link>
      </div>

      <div className="mb-4 rounded-lg bg-white p-4 shadow">
        <h1 className="text-2xl font-bold text-gray-900">{playerInfo.position} {statLabel} {seasonNumber}</h1>
        <p className="mt-1 text-gray-600">
          {playerInfo.player_display_name} · {playerInfo.position} · {playerInfo.recent_team} · {seasonNumber} season
        </p>
      </div>

      {/* Toggle for showing names */}
      <div className="mb-4 flex items-center gap-2">
        <input
          type="checkbox"
          id="showNames"
          checked={showNames}
          onChange={(e) => setShowNames(e.target.checked)}
          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
        />
        <label htmlFor="showNames" className="text-sm font-medium text-gray-700 cursor-pointer">
          Show player names on plot
        </label>
      </div>
      
      <Suspense fallback={<LoadingSpinner />}>
        <StatComparisonChart
          playerId={playerId}
          position={playerInfo.position}
          season={seasonNumber}
          statType={statType}
          showNames={showNames}
        />
      </Suspense>
    </div>
  );
}

export default function StatComparisonPage({ params }: PageProps) {
  const resolvedParams = use(params);
  return <ClientComponent {...resolvedParams} />;
}
