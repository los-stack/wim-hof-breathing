import { describe, expect, it } from '@jest/globals';

import type { CompletedSessionRecord, SessionCheckIn } from '@/types/session';
import {
  createWellbeingStats,
  formatAverageRating,
  formatCheckInShortDate,
} from './wellbeingStats';

function createSession(
  id: string,
  completedAt: number,
  checkIn?: SessionCheckIn | unknown,
): CompletedSessionRecord {
  return {
    id,
    startedAt: completedAt - 60_000,
    completedAt,
    durationMs: 60_000,
    config: {
      rounds: 3,
      breathsPerRound: 30,
      pace: 'standard',
      inhaleMs: 2_000,
      exhaleMs: 2_000,
      recoveryMs: 15_000,
    },
    rounds: [
      { roundNumber: 1, durationMs: 20_000, holdDurationMs: 10_000 },
      { roundNumber: 2, durationMs: 20_000, holdDurationMs: 12_000 },
      { roundNumber: 3, durationMs: 20_000, holdDurationMs: 14_000 },
    ],
    ...(checkIn === undefined
      ? {}
      : { checkIn: checkIn as SessionCheckIn }),
  };
}

describe('wellbeing stats', () => {
  it('returns empty stats when no check-ins exist', () => {
    expect(createWellbeingStats([])).toEqual({
      checkInCount: 0,
      averageCalm: null,
      averageEnergy: null,
      entries: [],
    });
    expect(
      createWellbeingStats([createSession('legacy', 1_000)]),
    ).toEqual({
      checkInCount: 0,
      averageCalm: null,
      averageEnergy: null,
      entries: [],
    });
  });

  it('aggregates averages and sorts check-ins newest first', () => {
    const sessions = [
      createSession('older', 1_000, {
        calm: 4,
        energy: 2,
        note: '  Спокійніше  ',
        recordedAt: 2_000,
      }),
      createSession('legacy', 2_000),
      createSession('broken', 3_000, {
        calm: 9,
        energy: 4,
        recordedAt: 4_000,
      }),
      createSession('newer', 4_000, {
        calm: 4,
        energy: 3,
        recordedAt: 5_000,
      }),
      createSession('newest', 5_000, {
        calm: 5,
        energy: 3,
        recordedAt: 6_000,
      }),
    ];

    const stats = createWellbeingStats(sessions);

    expect(stats.checkInCount).toBe(3);
    expect(stats.averageCalm).toBe(4.3);
    expect(stats.averageEnergy).toBe(2.7);
    expect(stats.entries).toEqual([
      {
        sessionId: 'newest',
        completedAt: 5_000,
        calm: 5,
        energy: 3,
        note: null,
      },
      {
        sessionId: 'newer',
        completedAt: 4_000,
        calm: 4,
        energy: 3,
        note: null,
      },
      {
        sessionId: 'older',
        completedAt: 1_000,
        calm: 4,
        energy: 2,
        note: 'Спокійніше',
      },
    ]);
  });

  it('formats averages with a Ukrainian decimal separator and short dates', () => {
    expect(formatAverageRating(null)).toBe('—');
    expect(formatAverageRating(Number.NaN)).toBe('—');
    expect(formatAverageRating(4)).toBe('4,0');
    expect(formatAverageRating(4.25)).toBe('4,3');

    const decemberThird = new Date(2026, 11, 3, 15, 30).getTime();
    expect(formatCheckInShortDate(decemberThird)).toBe('03.12');
    expect(formatCheckInShortDate(Number.NaN)).toBe('—');
    expect(formatCheckInShortDate(Number.MAX_VALUE)).toBe('—');
  });
});
