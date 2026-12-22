import type { CompletedSessionRecord } from '@/types/session';

export type ProgressSummary = {
  sessions: CompletedSessionRecord[];
  sessionCount: number;
  roundCount: number;
  longestSessionMs: number | null;
};

export function getPracticeDateKey(timestamp: number): string | null {
  if (!Number.isFinite(timestamp)) return null;

  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) return null;

  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getPracticeDateKeys(
  sessions: readonly Pick<CompletedSessionRecord, 'completedAt'>[],
): Set<string> {
  const practiceDates = new Set<string>();

  for (const session of sessions) {
    const dateKey = getPracticeDateKey(session.completedAt);
    if (dateKey !== null) practiceDates.add(dateKey);
  }

  return practiceDates;
}

export function getCurrentPracticeStreak(
  practiceDates: ReadonlySet<string>,
  today = new Date(),
): number {
  if (!Number.isFinite(today.getTime())) return 0;

  const lastPracticeDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  let dateKey = getPracticeDateKey(lastPracticeDay.getTime());

  if (dateKey === null || !practiceDates.has(dateKey)) {
    lastPracticeDay.setDate(lastPracticeDay.getDate() - 1);
    dateKey = getPracticeDateKey(lastPracticeDay.getTime());
  }
  if (dateKey === null || !practiceDates.has(dateKey)) return 0;

  let streak = 0;
  while (dateKey !== null && practiceDates.has(dateKey)) {
    streak += 1;
    lastPracticeDay.setDate(lastPracticeDay.getDate() - 1);
    dateKey = getPracticeDateKey(lastPracticeDay.getTime());
  }

  return streak;
}

function isValidDuration(durationMs: number): boolean {
  return Number.isSafeInteger(durationMs) && durationMs > 0;
}

export function createProgressSummary(
  sessions: CompletedSessionRecord[],
): ProgressSummary {
  const orderedSessions = [...sessions].sort(
    (first, second) => second.completedAt - first.completedAt,
  );
  const longestSessionMs = sessions.reduce<number | null>(
    (longest, session) => {
      if (!isValidDuration(session.durationMs)) return longest;
      return longest === null
        ? session.durationMs
        : Math.max(longest, session.durationMs);
    },
    null,
  );

  return {
    sessions: orderedSessions,
    sessionCount: sessions.length,
    roundCount: sessions.reduce(
      (total, session) => total + session.rounds.length,
      0,
    ),
    longestSessionMs,
  };
}

export function formatSessionDate(timestamp: number): string {
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) return 'Час невідомий';

  return date.toLocaleString('uk-UA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDuration(durationMs: number): string {
  if (!isValidDuration(durationMs)) {
    return 'Тривалість невідома';
  }

  const seconds = Math.max(1, Math.round(durationMs / 1000));
  if (seconds < 60) return `${seconds} с`;

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} хв`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes === 0
    ? `${hours} год`
    : `${hours} год ${remainingMinutes} хв`;
}

export function formatHoldDuration(durationMs: number): string {
  if (!Number.isFinite(durationMs) || durationMs < 0) return '—';

  const seconds = Math.round(durationMs / 1000);
  if (seconds < 60) return `${seconds} с`;

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return remainingSeconds === 0
    ? `${minutes} хв`
    : `${minutes} хв ${remainingSeconds} с`;
}
