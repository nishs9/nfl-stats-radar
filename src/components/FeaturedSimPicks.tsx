'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import SimPickCard from '@/components/SimPickCard';
import type {
  SimConfigsResponse,
  SimResultGame,
  SimResultsResponse,
  SimSeasonsResponse,
  SimWeeksResponse,
  WinnerMethod,
} from '@/types/sim-picks';
import { pickRandomItem, sampleItems } from '@/lib/sim-picks';

const WINNER_METHODS: WinnerMethod[] = ['win_probability', 'spread'];

export default function FeaturedSimPicks() {
  const [games, setGames] = useState<SimResultGame[]>([]);
  const [modelLabel, setModelLabel] = useState<string>('');
  const [winnerMethod, setWinnerMethod] = useState<WinnerMethod>('win_probability');
  const [season, setSeason] = useState<number | null>(null);
  const [week, setWeek] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadFeaturedPicks() {
      setIsLoading(true);
      setError(null);

      try {
        const [seasonsResponse, configsResponse] = await Promise.all([
          fetch('/api/sim-results/seasons'),
          fetch('/api/sim-results/configs'),
        ]);

        if (!seasonsResponse.ok || !configsResponse.ok) {
          throw new Error('Failed to fetch sim pick options');
        }

        const seasonsData: SimSeasonsResponse = await seasonsResponse.json();
        const configsData: SimConfigsResponse = await configsResponse.json();

        if (!seasonsData.seasons.length || !configsData.configs.length) {
          throw new Error('No sim picks are available');
        }

        const latestSeason = seasonsData.seasons[0];
        const weeksResponse = await fetch(`/api/sim-results/weeks?season=${latestSeason}`);
        if (!weeksResponse.ok) {
          throw new Error('Failed to fetch sim pick weeks');
        }

        const weeksData: SimWeeksResponse = await weeksResponse.json();
        if (!weeksData.weeks.length) {
          throw new Error('No sim pick weeks are available');
        }

        const latestWeek = weeksData.weeks[0];
        const selectedConfig = pickRandomItem(configsData.configs);
        const selectedMethod = pickRandomItem(WINNER_METHODS);

        const resultsResponse = await fetch(
          `/api/sim-results?season=${latestSeason}&week=${latestWeek}&config_id=${selectedConfig.config_id}`,
        );
        if (!resultsResponse.ok) {
          throw new Error('Failed to fetch sim picks');
        }

        const resultsData: SimResultsResponse = await resultsResponse.json();
        setGames(sampleItems(resultsData.games, 3));
        setModelLabel(resultsData.game_model_code || selectedConfig.game_model_code);
        setWinnerMethod(selectedMethod);
        setSeason(resultsData.season);
        setWeek(resultsData.week);
      } catch (err) {
        console.error('Error loading homepage sim picks:', err);
        setError('Sim Engine Picks are unavailable right now.');
      } finally {
        setIsLoading(false);
      }
    }

    loadFeaturedPicks();
  }, []);

  return (
    <section className="mt-10 w-full">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Featured Sim Engine Picks</h2>
          {season && week && (
            <p className="text-sm text-gray-600">
              {season} Week {week}
            </p>
          )}
        </div>
        <Link href="/sim-engine-picks" className="text-sm font-semibold text-blue-600 hover:text-blue-800">
          View all picks
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-t-2 border-blue-500"></div>
        </div>
      ) : error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => (
            <SimPickCard
              key={game.game_id}
              game={game}
              modelLabel={modelLabel}
              winnerMethod={winnerMethod}
            />
          ))}
        </div>
      )}
    </section>
  );
}
