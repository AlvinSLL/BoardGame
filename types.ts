export type TileType = 'start' | 'normal' | 'chest' | 'bomb' | 'advance_2' | 'back_2' | 'treasure';

export interface Tile {
  id: number;
  type: TileType;
  description?: string;
}

export interface Player {
  id: number;
  name: string;
  emoji: string;
  position: number;
  prevPosition: number; // Added to track rollback on wrong answer
  color: string;
  isFinished: boolean;
}

export interface EventConfig {
  bomb: number;
  chest: number;
  advance: number;
  back: number;
}

export type PenaltyMode = 'back_1' | 'revert';

export interface GameSettings {
  gridSize: number;
  teamCount: number;
  teams: Player[];
  eventConfig: EventConfig;
  penaltyMode: PenaltyMode;
}

export const EMOJI_OPTIONS = ['🦁', '🐯', '🐻', '🐼', '🦊', '🐸', '🐙', '🦄', '🐲', '🚀', '⭐', '💎'];

export const TEAM_COLORS = [
  'bg-red-500',
  'bg-blue-500',
  'bg-green-500',
  'bg-purple-500',
  'bg-orange-500',
];