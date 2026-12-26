'use client';

import PercentileSlider from '@/components/PercentileSlider';
import { PercentileStats, PlayerStats, StatDefinition } from '@/types/player';

interface CompareStatsTableProps {
  stats: StatDefinition[];
  leftName: string;
  rightName: string;
  leftSeason: number;
  rightSeason: number;
  leftPlayerId: string;
  rightPlayerId: string;
  leftStats: PlayerStats | null | undefined;
  rightStats: PlayerStats | null | undefined;
  leftPercentiles: PercentileStats | null | undefined;
  rightPercentiles: PercentileStats | null | undefined;
}

function StatCell({
  stat,
  stats,
  percentiles,
  playerId,
  season,
}: {
  stat: StatDefinition;
  stats: PlayerStats | null | undefined;
  percentiles: PercentileStats | null | undefined;
  playerId: string;
  season: number;
}) {
  if (!stats || !percentiles || percentiles[stat.key] === undefined) {
    return <div className="px-2 py-3 text-sm text-gray-500">No data</div>;
  }

  return (
    <PercentileSlider
      stat={stat}
      percentile={percentiles[stat.key]}
      value={stats[stat.key]}
      playerId={playerId}
      season={season}
      hideLabel
    />
  );
}

export default function CompareStatsTable({
  stats,
  leftName,
  rightName,
  leftSeason,
  rightSeason,
  leftPlayerId,
  rightPlayerId,
  leftStats,
  rightStats,
  leftPercentiles,
  rightPercentiles,
}: CompareStatsTableProps) {
  return (
    <div className="overflow-hidden rounded-lg bg-white shadow-lg">
      <div className="lg:hidden">
        <div className="grid grid-cols-2 gap-3 border-b border-gray-200 bg-gray-50 px-4 py-3">
          <div className="min-w-0 text-sm font-semibold text-gray-900">{leftName} · {leftSeason}</div>
          <div className="min-w-0 text-sm font-semibold text-gray-900">{rightName} · {rightSeason}</div>
        </div>
        {stats.map((statDef) => (
          <div
            key={statDef.key}
            className="border-b border-gray-100 px-4 py-3 last:border-b-0"
          >
            <div className="mb-2 text-sm font-medium text-gray-700">{statDef.label}</div>
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <StatCell
                  stat={statDef}
                  stats={leftStats}
                  percentiles={leftPercentiles}
                  playerId={leftPlayerId}
                  season={leftSeason}
                />
              </div>
              <div className="min-w-0">
                <StatCell
                  stat={statDef}
                  stats={rightStats}
                  percentiles={rightPercentiles}
                  playerId={rightPlayerId}
                  season={rightSeason}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="hidden lg:block">
        <div className="grid grid-cols-[minmax(160px,0.8fr)_1fr_1fr] gap-4 border-b border-gray-200 bg-gray-50 px-6 py-4">
          <div className="text-sm font-semibold uppercase tracking-wide text-gray-500">Stat</div>
          <div className="text-sm font-semibold text-gray-900">{leftName} · {leftSeason}</div>
          <div className="text-sm font-semibold text-gray-900">{rightName} · {rightSeason}</div>
        </div>
        {stats.map((statDef) => (
          <div
            key={statDef.key}
            className="grid grid-cols-[minmax(160px,0.8fr)_1fr_1fr] items-center gap-4 border-b border-gray-100 px-6 last:border-b-0"
          >
            <div className="py-3 text-sm font-medium text-gray-700">{statDef.label}</div>
            <StatCell
              stat={statDef}
              stats={leftStats}
              percentiles={leftPercentiles}
              playerId={leftPlayerId}
              season={leftSeason}
            />
            <StatCell
              stat={statDef}
              stats={rightStats}
              percentiles={rightPercentiles}
              playerId={rightPlayerId}
              season={rightSeason}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
