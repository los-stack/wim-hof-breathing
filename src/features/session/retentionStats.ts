import type { CompletedSessionRecord } from '@/types/session';

export type RoundRetentionStat = {
  roundNumber: number;
  holdCount: number;
  averageHoldMs: number;
};

export type RetentionStats = {
  holdCount: number;
  bestHoldMs: number | null;
  averageHoldMs: number | null;
  byRound: RoundRetentionStat[];
};

type RoundAccumulator = {
  totalMs: number;
  count: number;
};

function isValidHoldDuration(value: unknown): value is number {
  return (
    typeof value === 'number' && Number.isFinite(value) && value >= 0
  );
}

/**
 * Aggregates stored exhale-hold durations across completed sessions.
 * Legacy rounds without `holdDurationMs` are ignored.
 */
export function createRetentionStats(
  sessions: readonly CompletedSessionRecord[],
): RetentionStats {
  const roundAccumulators = new Map<number, RoundAccumulator>();
  let holdCount = 0;
  let totalHoldMs = 0;
  let bestHoldMs: number | null = null;

  for (const session of sessions) {
    session.rounds.forEach((round, index) => {
      const holdDurationMs = round.holdDurationMs;
      if (!isValidHoldDuration(holdDurationMs)) return;

      const roundNumber =
        Number.isInteger(round.roundNumber) && round.roundNumber > 0
          ? round.roundNumber
          : index + 1;
      const accumulator = roundAccumulators.get(roundNumber) ?? {
        totalMs: 0,
        count: 0,
      };

      accumulator.totalMs += holdDurationMs;
      accumulator.count += 1;
      roundAccumulators.set(roundNumber, accumulator);

      holdCount += 1;
      totalHoldMs += holdDurationMs;
      bestHoldMs =
        bestHoldMs === null
          ? holdDurationMs
          : Math.max(bestHoldMs, holdDurationMs);
    });
  }

  const byRound = Array.from(roundAccumulators.entries())
    .sort(([firstRound], [secondRound]) => firstRound - secondRound)
    .map(([roundNumber, accumulator]) => ({
      roundNumber,
      holdCount: accumulator.count,
      averageHoldMs: Math.round(accumulator.totalMs / accumulator.count),
    }));

  return {
    holdCount,
    bestHoldMs,
    averageHoldMs:
      holdCount > 0 ? Math.round(totalHoldMs / holdCount) : null,
    byRound,
  };
}
