export type BreathingPace = 'slow' | 'standard' | 'fast';

export type PaceOption = {
  id: BreathingPace;
  label: string;
  inhaleMs: number;
  exhaleMs: number;
};

export type SessionSettings = {
  rounds: number;
  pace: BreathingPace;
};

export const MIN_ROUNDS = 3;
export const MAX_ROUNDS = 5;

export const DEFAULT_SETTINGS: SessionSettings = {
  rounds: 3,
  pace: 'standard',
};

export function clampRounds(rounds: number): number {
  return Math.min(MAX_ROUNDS, Math.max(MIN_ROUNDS, rounds));
}

export const PACE_ORDER: BreathingPace[] = ['slow', 'standard', 'fast'];

export const PACE_OPTIONS: Record<BreathingPace, PaceOption> = {
  slow: { id: 'slow', label: 'Повільний', inhaleMs: 3000, exhaleMs: 3000 },
  standard: { id: 'standard', label: 'Середній', inhaleMs: 2000, exhaleMs: 2000 },
  fast: { id: 'fast', label: 'Швидкий', inhaleMs: 1500, exhaleMs: 1500 },
};

export function formatSeconds(ms: number): string {
  return String(ms / 1000).replace('.', ',');
}