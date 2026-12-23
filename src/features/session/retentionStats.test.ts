import { describe, expect, it } from '@jest/globals';

import { createRetentionStats } from './retentionStats';
import type { CompletedSessionRecord } from '@/types/session';

function createSession(
  id: string,
  holds: (number | undefined)[],
): CompletedSessionRecord {
  const rounds = holds.map((holdDurationMs, index) => ({
    roundNumber: index + 1,
    durationMs: 1_000,
    ...(holdDurationMs === undefined ? {} : { holdDurationMs }),
  }));

  return {
    id,
    startedAt: 1_000,
    completedAt: 2_000,
    durationMs: 1_000,
    config: {
      rounds: rounds.length,
      breathsPerRound: 30,
      pace: 'standard',
      inhaleMs: 2_000,
      exhaleMs: 2_000,
      recoveryMs: 15_000,
    },
    rounds,
  };
}

describe('retention stats', () => {
  it('returns empty stats when there are no stored holds', () => {
    expect(createRetentionStats([])).toEqual({
      holdCount: 0,
      bestHoldMs: null,
      averageHoldMs: null,
      byRound: [],
    });
  });

  it('aggregates best, average and per-round averages across sessions', () => {
    const sessions = [
      createSession('first', [30_000, 45_000, 60_000]),
      createSession('second', [20_000, 55_000, undefined]),
    ];

    expect(createRetentionStats(sessions)).toEqual({
      holdCount: 5,
      bestHoldMs: 60_000,
      averageHoldMs: 42_000,
      byRound: [
        { roundNumber: 1, holdCount: 2, averageHoldMs: 25_000 },
        { roundNumber: 2, holdCount: 2, averageHoldMs: 50_000 },
        { roundNumber: 3, holdCount: 1, averageHoldMs: 60_000 },
      ],
    });
  });

  it('ignores invalid holds and keeps legacy sessions readable', () => {
    const sessions = [
      createSession('legacy', [undefined, undefined, undefined]),
      createSession('valid', [0, 30_000, Number.NaN]),
      createSession('invalid', [-1_000, Number.POSITIVE_INFINITY, undefined]),
    ];

    const stats = createRetentionStats(sessions);

    expect(stats.holdCount).toBe(2);
    expect(stats.bestHoldMs).toBe(30_000);
    expect(stats.averageHoldMs).toBe(15_000);
    expect(stats.byRound).toEqual([
      { roundNumber: 1, holdCount: 1, averageHoldMs: 0 },
      { roundNumber: 2, holdCount: 1, averageHoldMs: 30_000 },
    ]);
  });
});
