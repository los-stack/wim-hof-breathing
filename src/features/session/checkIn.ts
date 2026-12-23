import type { SessionCheckIn } from '@/types/session';

export const CHECK_IN_MIN_RATING = 1;
export const CHECK_IN_MAX_RATING = 5;
export const CHECK_IN_NOTE_MAX_LENGTH = 280;

export const CHECK_IN_RATINGS = [1, 2, 3, 4, 5] as const;

export const CHECK_IN_CALM_LABELS: Record<number, string> = {
  1: 'Напруга',
  2: 'Скуто',
  3: 'Звичайно',
  4: 'Спокійно',
  5: 'Дуже спокійно',
};

export const CHECK_IN_ENERGY_LABELS: Record<number, string> = {
  1: 'Виснаження',
  2: 'Мало сил',
  3: 'Звичайно',
  4: 'Бадьоро',
  5: 'Повно сил',
};

export function isValidCheckInRating(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= CHECK_IN_MIN_RATING &&
    value <= CHECK_IN_MAX_RATING
  );
}

export function isValidSessionCheckIn(value: unknown): value is SessionCheckIn {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  const hasValidNote =
    candidate.note === undefined ||
    (typeof candidate.note === 'string' &&
      candidate.note.length <= CHECK_IN_NOTE_MAX_LENGTH);

  return (
    isValidCheckInRating(candidate.calm) &&
    isValidCheckInRating(candidate.energy) &&
    typeof candidate.recordedAt === 'number' &&
    Number.isFinite(candidate.recordedAt) &&
    candidate.recordedAt > 0 &&
    hasValidNote
  );
}

/**
 * Builds a validated check-in from user input, trimming the optional note.
 */
export function createSessionCheckIn(input: {
  calm: number;
  energy: number;
  note?: string;
  recordedAt?: number;
}): SessionCheckIn {
  if (!isValidCheckInRating(input.calm) || !isValidCheckInRating(input.energy)) {
    throw new Error('Check-in ratings must be whole numbers between 1 and 5.');
  }

  const trimmedNote = input.note?.trim();
  if (trimmedNote && trimmedNote.length > CHECK_IN_NOTE_MAX_LENGTH) {
    throw new Error('Check-in note is too long.');
  }

  const recordedAt = input.recordedAt ?? Date.now();
  if (!Number.isFinite(recordedAt) || recordedAt <= 0) {
    throw new Error('Check-in timestamp must be a positive finite number.');
  }

  const checkIn: SessionCheckIn = {
    calm: input.calm,
    energy: input.energy,
    recordedAt,
  };
  if (trimmedNote) checkIn.note = trimmedNote;
  return checkIn;
}

/**
 * Normalizes a stored check-in before persistence.
 */
export function normalizeSessionCheckIn(checkIn: SessionCheckIn): SessionCheckIn {
  if (!isValidSessionCheckIn(checkIn)) {
    throw new Error('Check-in data is invalid.');
  }

  const trimmedNote = checkIn.note?.trim();
  const normalized: SessionCheckIn = {
    calm: checkIn.calm,
    energy: checkIn.energy,
    recordedAt: checkIn.recordedAt,
  };
  if (trimmedNote) normalized.note = trimmedNote;
  return normalized;
}

export function getCheckInScaleHint(kind: 'calm' | 'energy'): string {
  return kind === 'calm'
    ? '1 — напруга · 5 — спокій'
    : '1 — виснаження · 5 — багато сил';
}

export function getCheckInRatingLabel(
  kind: 'calm' | 'energy',
  rating: number,
): string {
  const labels = kind === 'calm' ? CHECK_IN_CALM_LABELS : CHECK_IN_ENERGY_LABELS;
  return labels[rating] ?? '';
}
