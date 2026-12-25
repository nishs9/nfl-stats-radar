import type { SimResultGame, WinnerMethod } from '@/types/sim-picks';

export const WINNER_METHOD_LABELS: Record<WinnerMethod, string> = {
  win_probability: 'Win Probability',
  spread: 'Predicted MOV',
};

export const MODEL_LABEL_ORDER = ['v1', 'v1a', 'v1b', 'v2', 'v2a', 'v2b'];

export function isWinnerMethod(value: string): value is WinnerMethod {
  return value === 'win_probability' || value === 'spread';
}

export function pickRandomItem<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function sampleItems<T>(items: T[], count: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

export function predictedWinnerForMethod(game: SimResultGame, method: WinnerMethod): string | null {
  if (method === 'spread') {
    if (game.expected_spread > 0) {
      return game.home_team;
    }
    if (game.expected_spread < 0) {
      return game.away_team;
    }
    return null;
  }

  if (game.home_win_prob > game.away_win_prob) {
    return game.home_team;
  }
  if (game.away_win_prob > game.home_win_prob) {
    return game.away_team;
  }
  return null;
}

export function isGameFinished(game: SimResultGame): boolean {
  return game.away_score != null && game.home_score != null;
}

export function actualWinner(game: SimResultGame): string | null {
  if (!isGameFinished(game)) {
    return null;
  }
  if ((game.home_score as number) > (game.away_score as number)) {
    return game.home_team;
  }
  if ((game.away_score as number) > (game.home_score as number)) {
    return game.away_team;
  }
  return null;
}

export function isPickCorrect(game: SimResultGame, method: WinnerMethod): boolean | null {
  if (!isGameFinished(game)) {
    return null;
  }
  const predictedWinner = predictedWinnerForMethod(game, method);
  const winner = actualWinner(game);
  return predictedWinner != null && winner != null && predictedWinner === winner;
}

export function teamDisplayName(game: SimResultGame, team: string | null): string {
  if (!team) {
    return 'Even';
  }
  if (team === game.away_team) {
    return game.away_team_name || game.away_team;
  }
  if (team === game.home_team) {
    return game.home_team_name || game.home_team;
  }
  return team;
}

export function formatWinProbability(probability: number): string {
  return `${(probability * 100).toFixed(1)}%`;
}

export function formatPredictedMov(game: SimResultGame, team: string, predictedWinner: string | null): string {
  if (predictedWinner !== team) {
    return '';
  }
  return game.predicted_margin.toFixed(1);
}

export function formatVegasSpread(game: SimResultGame, team: string): string {
  if (game.spread_line == null) {
    return '—';
  }
  // In this sim dataset, positive spread_line means the home team is favored.
  // Vegas lists the favorite as a negative number.
  const teamLine = team === game.home_team ? -game.spread_line : game.spread_line;
  if (teamLine === 0) {
    return 'PK';
  }
  const formatted = Math.abs(teamLine).toFixed(1);
  return teamLine > 0 ? `+${formatted}` : `-${formatted}`;
}

export function formatGameDate(game: SimResultGame): string {
  if (game.gameday) {
    const date = new Date(`${game.gameday}T12:00:00`);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    }
  }
  return '';
}

export function formatKickoffTime(gametime: string | null): string | null {
  if (!gametime) {
    return null;
  }

  const match = gametime.match(/^(\d{1,2}):(\d{2})/);
  if (!match) {
    return gametime;
  }

  const hours = Number(match[1]);
  const minutes = match[2];
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${minutes} ${period} EST`;
}

export function teamWinProbability(game: SimResultGame, team: string): number {
  return team === game.home_team ? game.home_win_prob : game.away_win_prob;
}

export function sortConfigsByModelLabel<T extends { game_model_code: string }>(configs: T[]): T[] {
  return [...configs].sort((a, b) => {
    const aIndex = MODEL_LABEL_ORDER.indexOf(a.game_model_code);
    const bIndex = MODEL_LABEL_ORDER.indexOf(b.game_model_code);
    const aRank = aIndex === -1 ? MODEL_LABEL_ORDER.length : aIndex;
    const bRank = bIndex === -1 ? MODEL_LABEL_ORDER.length : bIndex;
    if (aRank !== bRank) {
      return aRank - bRank;
    }
    return a.game_model_code.localeCompare(b.game_model_code);
  });
}
