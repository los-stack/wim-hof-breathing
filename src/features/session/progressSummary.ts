import type { CompletedSessionRecord } from '@/types/session';

export type ProgressSummary = {
  sessions: CompletedSessionRecord[];
  sessionCount: number;
  roundCount: number;
  longestSessionMs: number | null;
};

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
