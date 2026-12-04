import { describe, expect, it } from '@jest/globals';

import {
  createProgressSummary,
  formatDuration,
  formatSessionDate,
  getCurrentPracticeStreak,
  getPracticeDateKey,
  getPracticeDateKeys,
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

  describe('practice dates and current streak', () => {
    it('groups completed sessions by the user local date and skips invalid timestamps', () => {
      const morning = new Date(2026, 6, 8, 8).getTime();
      const evening = new Date(2026, 6, 8, 20).getTime();
      const nextDay = new Date(2026, 6, 9, 0, 5).getTime();

      expect(
        getPracticeDateKeys([
          { completedAt: morning },
          { completedAt: evening },
          { completedAt: nextDay },
          { completedAt: Number.NaN },
          { completedAt: Number.MAX_VALUE },
        ]),
      ).toEqual(new Set(['2026-07-08', '2026-07-09']));
      expect(getPracticeDateKey(Number.NaN)).toBeNull();
    });

    it('counts consecutive calendar days ending today or yesterday', () => {
      const today = new Date(2026, 6, 10, 12);

      expect(
        getCurrentPracticeStreak(
          new Set(['2026-07-08', '2026-07-09', '2026-07-10']),
          today,
        ),
      ).toBe(3);
      expect(
        getCurrentPracticeStreak(new Set(['2026-07-08', '2026-07-09']), today),
      ).toBe(2);
    });

    it('returns zero for no recent practice or a gap in the sequence', () => {
      const today = new Date(2026, 6, 10, 12);

      expect(getCurrentPracticeStreak(new Set(), today)).toBe(0);
      expect(
        getCurrentPracticeStreak(new Set(['2026-07-08', '2026-07-10']), today),
      ).toBe(1);
      expect(
        getCurrentPracticeStreak(new Set(['2026-07-07', '2026-07-08']), today),
      ).toBe(0);
      expect(getCurrentPracticeStreak(new Set(), new Date(Number.NaN))).toBe(0);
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
