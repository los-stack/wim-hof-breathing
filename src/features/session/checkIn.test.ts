import { describe, expect, it } from '@jest/globals';

import {
  CHECK_IN_NOTE_MAX_LENGTH,
  createSessionCheckIn,
  isValidSessionCheckIn,
  normalizeSessionCheckIn,
} from './checkIn';

describe('session check-in', () => {
  it('creates a check-in with trimmed note and omits a blank note', () => {
    expect(
      createSessionCheckIn({
        calm: 4,
        energy: 3,
        note: '  Тепло в долонях  ',
        recordedAt: 1_700_000_000_000,
      }),
    ).toEqual({
      calm: 4,
      energy: 3,
      note: 'Тепло в долонях',
      recordedAt: 1_700_000_000_000,
    });

    expect(
      createSessionCheckIn({
        calm: 1,
        energy: 5,
        note: '   ',
        recordedAt: 1_700_000_000_000,
      }),
    ).toEqual({
      calm: 1,
      energy: 5,
      recordedAt: 1_700_000_000_000,
    });
  });

  it.each([0, 6, 2.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects an invalid rating value: %s',
    (rating) => {
      expect(() =>
        createSessionCheckIn({
          calm: rating,
          energy: 3,
          recordedAt: 1_000,
        }),
      ).toThrow('between 1 and 5');
      expect(() =>
        createSessionCheckIn({
          calm: 3,
          energy: rating,
          recordedAt: 1_000,
        }),
      ).toThrow('between 1 and 5');
    },
  );

  it('rejects a note over the limit and invalid timestamps', () => {
    expect(() =>
      createSessionCheckIn({
        calm: 3,
        energy: 3,
        note: 'а'.repeat(CHECK_IN_NOTE_MAX_LENGTH + 1),
        recordedAt: 1_000,
      }),
    ).toThrow('too long');

    expect(() =>
      createSessionCheckIn({
        calm: 3,
        energy: 3,
        recordedAt: 0,
      }),
    ).toThrow('timestamp');
  });

  it.each([
    null,
    [],
    { calm: 3, energy: 3 },
    { calm: 3, energy: 3, recordedAt: 0 },
    { calm: 3, energy: 3, recordedAt: Number.NaN },
    { calm: 0, energy: 3, recordedAt: 1_000 },
    { calm: 3, energy: 6, recordedAt: 1_000 },
    { calm: '3', energy: 3, recordedAt: 1_000 },
    { calm: 3, energy: 3, recordedAt: 1_000, note: 42 },
    {
      calm: 3,
      energy: 3,
      recordedAt: 1_000,
      note: 'а'.repeat(CHECK_IN_NOTE_MAX_LENGTH + 1),
    },
  ])('rejects malformed stored check-ins: %p', (value) => {
    expect(isValidSessionCheckIn(value)).toBe(false);
  });

  it('accepts stored check-ins and normalizes notes before persistence', () => {
    expect(
      isValidSessionCheckIn({
        calm: 5,
        energy: 1,
        recordedAt: 1_000,
        note: 'а'.repeat(CHECK_IN_NOTE_MAX_LENGTH),
      }),
    ).toBe(true);

    expect(
      normalizeSessionCheckIn({
        calm: 2,
        energy: 4,
        recordedAt: 1_000,
        note: '  Спокійніше  ',
      }),
    ).toEqual({
      calm: 2,
      energy: 4,
      recordedAt: 1_000,
      note: 'Спокійніше',
    });
  });
});
