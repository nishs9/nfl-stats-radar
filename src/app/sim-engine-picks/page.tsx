'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import SimPickCard from '@/components/SimPickCard';
import type {
  SimConfigsResponse,
  SimResultConfig,
  SimResultGame,
  SimResultsResponse,
  SimSeasonsResponse,
  SimWeeksResponse,
  WinnerMethod,
} from '@/types/sim-picks';
import { WINNER_METHOD_LABELS, isWinnerMethod, sortConfigsByModelLabel } from '@/lib/sim-picks';

export default function SimEnginePicksPage() {
  const router = useRouter();
  const [seasons, setSeasons] = useState<number[]>([]);
  const [weeks, setWeeks] = useState<number[]>([]);
  const [configs, setConfigs] = useState<SimResultConfig[]>([]);
  const [selectedSeason, setSelectedSeason] = useState<number | null>(null);
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);
  const [selectedConfigId, setSelectedConfigId] = useState<number | null>(null);
  const [winnerMethod, setWinnerMethod] = useState<WinnerMethod>('win_probability');
  const [games, setGames] = useState<SimResultGame[]>([]);
  const [modelLabel, setModelLabel] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadOptions() {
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
        const sortedConfigs = sortConfigsByModelLabel(configsData.configs);
        // TODO: Revisit restricting the season dropdown to 2020 onwards.
        const availableSeasons = seasonsData.seasons.filter((season) => season >= 2020);

        if (!availableSeasons.length || !sortedConfigs.length) {
          throw new Error('No sim picks are available');
        }

        setSeasons(availableSeasons);
        setConfigs(sortedConfigs);
        setSelectedSeason(availableSeasons[0]);
        setSelectedConfigId(sortedConfigs[0].config_id);
      } catch (err) {
        console.error('Error loading sim pick options:', err);
        setError('Error loading Sim Engine Picks. Please try again.');
        setIsLoading(false);
      }
    }

    loadOptions();
  }, []);

  useEffect(() => {
    async function loadWeeks() {
      if (selectedSeason == null) {
        return;
      }

      try {
        const response = await fetch(`/api/sim-results/weeks?season=${selectedSeason}`);
        if (!response.ok) {
          throw new Error('Failed to fetch sim pick weeks');
        }

        const data: SimWeeksResponse = await response.json();
        setWeeks(data.weeks);
        setSelectedWeek((currentWeek) => (
          currentWeek != null && data.weeks.includes(currentWeek) ? currentWeek : data.weeks[0] ?? null
        ));
      } catch (err) {
        console.error('Error loading sim pick weeks:', err);
        setError('Error loading Sim Engine Picks. Please try again.');
        setIsLoading(false);
      }
    }

    loadWeeks();
  }, [selectedSeason]);

  useEffect(() => {
    async function loadGames() {
      if (selectedSeason == null || selectedWeek == null || selectedConfigId == null) {
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/sim-results?season=${selectedSeason}&week=${selectedWeek}&config_id=${selectedConfigId}`,
        );
        if (!response.ok) {
          throw new Error('Failed to fetch sim picks');
        }

        const data: SimResultsResponse = await response.json();
        setGames(data.games);
        setModelLabel(data.game_model_code);
      } catch (err) {
        console.error('Error loading sim picks:', err);
        setError('Error loading Sim Engine Picks. Please try again.');
        setGames([]);
      } finally {
        setIsLoading(false);
      }
    }

    loadGames();
  }, [selectedSeason, selectedWeek, selectedConfigId]);

  if (error && seasons.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <div className="relative mb-4 rounded border border-red-400 bg-red-100 px-4 py-3 text-red-700">
          {error}
        </div>
        <button
          className="rounded bg-blue-500 px-4 py-2 font-bold text-white hover:bg-blue-700"
          onClick={() => router.push('/')}
        >
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <button
          className="mb-4 inline-flex items-center rounded bg-gray-200 px-4 py-2 font-bold text-gray-800 hover:bg-gray-300"
          onClick={() => router.push('/')}
        >
          ← Back to Home
        </button>

        <h1 className="mb-2 text-3xl font-bold">Sim Engine Picks</h1>
        <p className="text-gray-600">
          NFL picks based on my own simulation engine for each game of the selected week + season. 
          There are 6 different variants of the model and winners can be predicted via 
          the predicted margin-of-victory or by win probability. I am working on a write-up
          that will be added to the site with more information on how my models work under the hood.
        </p>
      </div>

      <div className="mb-6 rounded-lg bg-white p-6 shadow-lg">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="season-select" className="mb-2 block text-sm font-medium text-gray-700">
              Season
            </label>
            <select
              id="season-select"
              value={selectedSeason ?? ''}
              onChange={(e) => {
                setSelectedSeason(Number(e.target.value));
                setSelectedWeek(null);
              }}
              className="w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
            >
              {seasons.map((season) => (
                <option key={season} value={season}>{season}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="week-select" className="mb-2 block text-sm font-medium text-gray-700">
              Week
            </label>
            <select
              id="week-select"
              value={selectedWeek ?? ''}
              onChange={(e) => setSelectedWeek(Number(e.target.value))}
              className="w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
            >
              {weeks.map((week) => (
                <option key={week} value={week}>Week {week}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="model-select" className="mb-2 block text-sm font-medium text-gray-700">
              Model
            </label>
            <select
              id="model-select"
              value={selectedConfigId ?? ''}
              onChange={(e) => setSelectedConfigId(Number(e.target.value))}
              className="w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
            >
              {configs.map((config) => (
                <option key={config.config_id} value={config.config_id}>
                  {config.game_model_code}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="winner-method-select" className="mb-2 block text-sm font-medium text-gray-700">
              Winner method
            </label>
            <select
              id="winner-method-select"
              value={winnerMethod}
              onChange={(e) => {
                if (isWinnerMethod(e.target.value)) {
                  setWinnerMethod(e.target.value);
                }
              }}
              className="w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
            >
              <option value="win_probability">{WINNER_METHOD_LABELS.win_probability}</option>
              <option value="spread">{WINNER_METHOD_LABELS.spread}</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded border border-red-400 bg-red-100 px-4 py-3 text-red-700">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center rounded-lg bg-white py-12 shadow-lg">
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-blue-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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
    </div>
  );
}
