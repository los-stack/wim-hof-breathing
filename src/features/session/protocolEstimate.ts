import { PACE_OPTIONS, type SessionSettings } from './settings';

const PREPARE_MS = 5000;
const RECOVERY_MS = 15000;

/**
 * Estimates the active practice duration without breath holds.
 * Holds are open-ended and intentionally excluded.
 */
export function estimateProtocolMinutes(settings: SessionSettings): number {
  const pace = PACE_OPTIONS[settings.pace];
  const roundDurationMs =
    settings.breathsPerRound * (pace.inhaleMs + pace.exhaleMs) + RECOVERY_MS;
  const totalMs = PREPARE_MS + settings.rounds * roundDurationMs;

  return Math.max(1, Math.round(totalMs / 60000));
}
