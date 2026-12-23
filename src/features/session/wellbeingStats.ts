import { isValidSessionCheckIn } from './checkIn';
import type { CompletedSessionRecord } from '@/types/session';

export type WellbeingEntry = {
  sessionId: string;
  completedAt: number;
  calm: number;
  energy: number;
  note: string | null;
};

export type WellbeingStats = {
  checkInCount: number;
  averageCalm: number | null;
  averageEnergy: number | null;
  /** Check-ins ordered newest first. */
  entries: WellbeingEntry[];
};

function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

function getSortableTimestamp(timestamp: number): number {
  return Number.isFinite(timestamp) ? timestamp : 0;
}

/**
 * Aggregates optional post-session check-ins across stored sessions.
 * Legacy sessions without `checkIn` (or with invalid values) are ignored.
 */
export function createWellbeingStats(
  sessions: readonly CompletedSessionRecord[],
): WellbeingStats {
  const entries: WellbeingEntry[] = [];
  let calmTotal = 0;
  let energyTotal = 0;

  for (const session of sessions) {
    const checkIn = session.checkIn;
    if (!isValidSessionCheckIn(checkIn)) continue;

    const note = checkIn.note?.trim() || null;
    entries.push({
      sessionId: session.id,
      completedAt: session.completedAt,
      calm: checkIn.calm,
      energy: checkIn.energy,
      note,
    });
    calmTotal += checkIn.calm;
    energyTotal += checkIn.energy;
  }

  entries.sort(
    (first, second) =>
      getSortableTimestamp(second.completedAt) -
      getSortableTimestamp(first.completedAt),
  );

  const checkInCount = entries.length;
  return {
    checkInCount,
    averageCalm:
      checkInCount > 0 ? roundOneDecimal(calmTotal / checkInCount) : null,
    averageEnergy:
      checkInCount > 0 ? roundOneDecimal(energyTotal / checkInCount) : null,
    entries,
  };
}

export function formatAverageRating(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return (Math.round(value * 10) / 10).toFixed(1).replace('.', ',');
}

export function formatCheckInShortDate(timestamp: number): string {
  if (!Number.isFinite(timestamp)) return '—';

  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) return '—';

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}.${month}`;
}
