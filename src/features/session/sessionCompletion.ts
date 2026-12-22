import type {
  CompletedSessionRecord,
  SessionConfig,
  SessionState,
} from '@/types/session';

export function createCompletedSessionRecord(
  state: SessionState,
  id: string,
  config: SessionConfig,
  startedAt: number,
  completedAt: number,
): CompletedSessionRecord | null {
  if (state.status !== 'complete') return null;

  if (
    state.roundsCompleted !== config.rounds ||
    state.roundDurationsMs.length !== config.rounds ||
    state.roundDurationsMs.some((duration) => !Number.isFinite(duration) || duration <= 0) ||
    state.roundHoldDurationsMs.length !== config.rounds ||
    state.roundHoldDurationsMs.some(
      (duration) => !Number.isFinite(duration) || duration < 0,
    )
  ) {
    throw new Error('Completed session is missing its full round history.');
  }

  return {
    id,
    startedAt,
    completedAt,
    durationMs: Math.round(state.sessionElapsedMs),
    config,
    rounds: state.roundDurationsMs.map((durationMs, index) => ({
      roundNumber: index + 1,
      durationMs: Math.round(durationMs),
      holdDurationMs: Math.round(state.roundHoldDurationsMs[index]),
    })),
  };
}
