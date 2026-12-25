export type WinnerMethod = 'win_probability' | 'spread';

export interface SimResultConfig {
  config_id: number;
  game_model_code: string;
}

export interface SimResultGame {
  game_id: string;
  nflverse_game_id: string | null;
  season: number;
  week: number;
  game_type: string | null;
  gameday: string | null;
  weekday: string | null;
  gametime: string | null;
  away_team: string;
  home_team: string;
  away_team_name: string | null;
  home_team_name: string | null;
  away_team_logo: string | null;
  home_team_logo: string | null;
  expected_spread: number;
  predicted_winner: string | null;
  predicted_margin: number;
  home_win_prob: number;
  away_win_prob: number;
  tie_prob: number;
  away_score: number | null;
  home_score: number | null;
  spread_line: number | null;
  location: string | null;
  pick_correct: boolean | null;
}

export interface SimResultsResponse {
  season: number;
  week: number;
  config_id: number;
  game_model_code: string;
  games: SimResultGame[];
}

export interface SimSeasonsResponse {
  seasons: number[];
}

export interface SimWeeksResponse {
  season: number;
  weeks: number[];
}

export interface SimConfigsResponse {
  configs: SimResultConfig[];
}
