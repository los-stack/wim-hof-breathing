import { describe, expect, it } from '@jest/globals';

import {
  createProgressSummary,
  formatDuration,
  formatSessionDate,
} from './progressSummary';
import type { CompletedSessionRecord } from '@/types/session';

function createSession(
  id: string,
  completedAt: number,
  durationMs: number,
  roundCount: number,
): CompletedSessionRecord {
  return {
    id,
    startedAt: completedAt - durationMs,
    completedAt,
    durationMs,
    config: {
      rounds: roundCount,
      breathsPerRound: 30,
      pace: 'standard',
      inhaleMs: 2000,
      exhaleMs: 2000,
      recoveryMs: 15000,
    },
    rounds: Array.from({ length: roundCount }, (_, index) => ({
      roundNumber: index + 1,
      durationMs: 1000,
    })),
  };
}

describe('progress summaries', () => {
  it('returns honest zero totals for successfully loaded empty history', () => {
    expect(createProgressSummary([])).toEqual({
      sessions: [],
      sessionCount: 0,
      roundCount: 0,
      longestSessionMs: null,
    });
  });

  it('counts completed sessions and rounds and sorts newest first', () => {
    const older = createSession('older', 100_000, 30_000, 2);
    const newer = createSession('newer', 300_000, 45_000, 3);

    expect(createProgressSummary([newer, older])).toEqual({
      sessions: [newer, older],
      sessionCount: 2,
      roundCount: 5,
      longestSessionMs: 45_000,
    });
  });

  it('handles a single completed session', () => {
    const session = createSession('single', 100_000, 30_000, 1);

    expect(createProgressSummary([session])).toEqual({
      sessions: [session],
      sessionCount: 1,
      roundCount: 1,
      longestSessionMs: 30_000,
    });
  });

  it('does not present an unsafe duration as a reliable longest-session value', () => {
    const corruptedDuration = createSession(
      'corrupted',
      100_000,
      Number.MAX_VALUE,
      1,
    );

    expect(createProgressSummary([corruptedDuration]).longestSessionMs).toBeNull();
    expect(formatDuration(Number.MAX_VALUE)).toBe('Тривалість невідома');
  });

  it('formats duration compactly and falls back for invalid timestamps', () => {
    expect(formatDuration(30_000)).toBe('30 с');
    expect(formatDuration(3_600_000)).toBe('1 год');
    expect(formatSessionDate(Number.NaN)).toBe('Час невідомий');
    expect(formatSessionDate(Number.MAX_VALUE)).toBe('Час невідомий');
  });
});
