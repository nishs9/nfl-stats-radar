'use client';

import Image from 'next/image';
import type { SimResultGame, WinnerMethod } from '@/types/sim-picks';
import {
  WINNER_METHOD_LABELS,
  actualWinner,
  formatGameDate,
  formatKickoffTime,
  formatPredictedMov,
  formatVegasSpread,
  formatWinProbability,
  isGameFinished,
  isPickCorrect,
  predictedWinnerForMethod,
  teamDisplayName,
  teamWinProbability,
} from '@/lib/sim-picks';

interface SimPickCardProps {
  game: SimResultGame;
  modelLabel: string;
  winnerMethod: WinnerMethod;
}

function TeamLogo({ src, name }: { src: string | null; name: string }) {
  if (!src) {
    return (
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-white">
        {name}
      </div>
    );
  }

  return (
    <div className="relative h-10 w-10 shrink-0">
      <Image
        src={src}
        alt={`${name} logo`}
        width={40}
        height={40}
        className="object-contain"
      />
    </div>
  );
}

function TeamRow({
  game,
  team,
  logo,
  sideLabel,
  winnerMethod,
  predictedWinner,
  finished,
  gameWinner,
}: {
  game: SimResultGame;
  team: string;
  logo: string | null;
  sideLabel: string;
  winnerMethod: WinnerMethod;
  predictedWinner: string | null;
  finished: boolean;
  gameWinner: string | null;
}) {
  const name = teamDisplayName(game, team);
  const isPredictedWinner = predictedWinner === team;
  const isActualWinner = finished && gameWinner === team;
  const score = team === game.home_team ? game.home_score : game.away_score;
  return (
    <div className="flex items-center gap-3 py-2">
      <TeamLogo src={logo} name={team} />
      <div className="min-w-0 flex-1">
        <p className={`truncate text-lg font-semibold ${isPredictedWinner ? 'text-white' : 'text-gray-200'}`}>
          {name}
        </p>
        <p className="text-sm text-gray-300">
          {sideLabel}
        </p>
      </div>
      <div className="flex items-center gap-3 text-right">
        {winnerMethod === 'win_probability' ? (
          <div>
            <p className="text-sm font-medium text-white">
              {formatWinProbability(teamWinProbability(game, team))}
            </p>
            <p className="text-[11px] uppercase tracking-wide text-gray-300">Win prob</p>
          </div>
        ) : (
          <>
            <div className="min-w-12">
              <p className="text-sm font-medium text-white">{formatPredictedMov(game, team, predictedWinner) || '\u00a0'}</p>
              <p className="text-[11px] uppercase tracking-wide text-gray-300">
                {predictedWinner === team ? 'Pred. MOV' : '\u00a0'}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-white">{formatVegasSpread(game, team)}</p>
              <p className="text-[11px] uppercase tracking-wide text-gray-300">Vegas</p>
            </div>
          </>
        )}
        {finished && (
          <div className="flex min-w-10 items-center justify-end gap-1">
            <span className={`text-2xl font-bold ${isActualWinner ? 'text-white' : 'text-gray-400'}`}>
              {score}
            </span>
            <span className={`text-sm ${isActualWinner ? 'text-white' : 'text-transparent'}`} aria-hidden={!isActualWinner}>
              ◀
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SimPickCard({ game, modelLabel, winnerMethod }: SimPickCardProps) {
  const predictedWinner = predictedWinnerForMethod(game, winnerMethod);
  const finished = isGameFinished(game);
  const pickCorrect = isPickCorrect(game, winnerMethod);
  const gameWinner = actualWinner(game);
  const kickoff = formatKickoffTime(game.gametime);
  const dateLabel = formatGameDate(game);

  return (
    <article className="rounded-xl px-5 py-4 text-white shadow-lg" style={{ backgroundColor: 'var(--brand-primary)' }}>
      {dateLabel && (
        <h3 className="text-xl font-semibold text-white">{dateLabel}</h3>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-3 text-sm text-gray-200">
        <p className="font-semibold uppercase tracking-wide">
          {finished ? 'Final' : kickoff || 'Scheduled'}
        </p>
        <p>
          Model {modelLabel} · {WINNER_METHOD_LABELS[winnerMethod]}
        </p>
      </div>

      <div className="mt-1 divide-y divide-white/10">
        <TeamRow
          game={game}
          team={game.away_team}
          logo={game.away_team_logo}
          sideLabel="Away"
          winnerMethod={winnerMethod}
          predictedWinner={predictedWinner}
          finished={finished}
          gameWinner={gameWinner}
        />
        <TeamRow
          game={game}
          team={game.home_team}
          logo={game.home_team_logo}
          sideLabel="Home"
          winnerMethod={winnerMethod}
          predictedWinner={predictedWinner}
          finished={finished}
          gameWinner={gameWinner}
        />
      </div>

      <div className="mt-2 border-t border-white/15 pt-3 text-sm text-gray-200">
        <p>
          Predicted winner:{' '}
          <span className="font-semibold text-white">{teamDisplayName(game, predictedWinner)}</span>
        </p>
        {finished && (
          <p className={`mt-2 font-semibold ${pickCorrect ? 'text-green-400' : 'text-red-400'}`}>
            {pickCorrect ? 'Pick correct' : 'Pick missed'}
          </p>
        )}
      </div>
    </article>
  );
}
