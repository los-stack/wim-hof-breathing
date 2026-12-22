import { describe, expect, it } from '@jest/globals';

import {
  LocalSessionStorage,
  SessionStorageError,
  type KeyValueStorage,
} from './sessionStorage';
import { createCompletedSessionRecord } from '../sessionCompletion';
import type { SessionConfig, SessionState } from '@/types/session';
import { DEFAULT_CUE_SETTINGS, DEFAULT_SETTINGS } from '../settings';

class MemoryStorage implements KeyValueStorage {
  readonly values = new Map<string, string>();

  async getItem(key: string): Promise<string | null> {
    return this.values.get(key) ?? null;
  }

  async setItem(key: string, value: string): Promise<void> {
    this.values.set(key, value);
  }
}

const config: SessionConfig = {
  rounds: 3,
  breathsPerRound: 30,
  pace: 'standard',
  inhaleMs: 2000,
  exhaleMs: 2000,
  recoveryMs: 15000,
};

function completeState(status: SessionState['status'] = 'complete'): SessionState {
  return {
    status,
    currentRound: 3,
    totalRounds: 3,
    currentBreath: 30,
    breathsCompleted: 30,
    currentPhase: status === 'complete' ? 'complete' : 'prepare',
    phaseProgress: 0,
    phaseRemainingMs: 0,
    phaseElapsedMs: 0,
    sessionElapsedMs: 90000,
    roundsCompleted: status === 'complete' ? 3 : 0,
    roundDurationsMs: status === 'complete' ? [25000, 30000, 35000] : [],
    roundHoldDurationsMs:
      status === 'complete' ? [15000, 18000, 21000] : [],
    startedAt: 1000,
  };
}

describe('LocalSessionStorage', () => {
  it.each([
    { rounds: 4, breathsPerRound: 30 },
    { rounds: 5, breathsPerRound: 40 },
  ])(
    'saves and hydrates settings with $rounds rounds and $breathsPerRound cycles',
    async ({ rounds, breathsPerRound }) => {
      const storage = new MemoryStorage();
      const repository = new LocalSessionStorage(storage);
      const settings = {
        ...DEFAULT_SETTINGS,
        rounds,
        breathsPerRound,
        pace: 'fast' as const,
      };
      await repository.saveSettings(settings);

      await expect(repository.loadSettings()).resolves.toEqual(settings);
    },
  );

  it.each([4, 5])(
    'hydrates the original version-one settings shape with %i rounds',
    async (rounds) => {
      const storage = new MemoryStorage();
      const legacySettings = {
        rounds,
        breathsPerRound: 40,
        pace: 'fast',
      };
      storage.values.set(
        'wim-hof.session-settings',
        JSON.stringify({ version: 1, data: legacySettings }),
      );
      const repository = new LocalSessionStorage(storage);

      await expect(repository.loadSettings()).resolves.toEqual({
        ...legacySettings,
        ...DEFAULT_CUE_SETTINGS,
      });
    },
  );

  it.each([2, 6, 3.5])('rejects settings outside the round bounds: %s', async (rounds) => {
    const storage = new MemoryStorage();
    storage.values.set(
      'wim-hof.session-settings',
      JSON.stringify({
        version: 1,
        data: { ...DEFAULT_SETTINGS, rounds },
      }),
    );
    const repository = new LocalSessionStorage(storage);

    await expect(repository.loadSettings()).rejects.toThrow('не пройшли перевірку');
  });

  it('rejects corrupted and unsupported-version data instead of replacing it', async () => {
    const storage = new MemoryStorage();
    storage.values.set('wim-hof.session-settings', '{broken');
    const repository = new LocalSessionStorage(storage);

    await expect(repository.loadSettings()).rejects.toBeInstanceOf(
      SessionStorageError,
    );
    expect(storage.values.get('wim-hof.session-settings')).toBe('{broken');

    storage.values.set(
      'wim-hof.session-settings',
      JSON.stringify({ version: 0, data: DEFAULT_SETTINGS }),
    );
    await expect(repository.loadSettings()).rejects.toThrow('не підтримується');

    storage.values.set(
      'wim-hof.session-settings',
      JSON.stringify({
        version: 1,
        data: { ...DEFAULT_SETTINGS, pace: 'constructor' },
      }),
    );
    await expect(repository.loadSettings()).rejects.toThrow('не пройшли перевірку');
  });

  it('surfaces storage read and write failures', async () => {
    const failure = new Error('device storage unavailable');
    const storage: KeyValueStorage = {
      getItem: async () => {
        throw failure;
      },
      setItem: async () => {
        throw failure;
      },
    };
    const repository = new LocalSessionStorage(storage);

    await expect(repository.loadSettings()).rejects.toBe(failure);
    await expect(repository.saveSettings(DEFAULT_SETTINGS)).rejects.toBe(failure);
  });

  it('stores round hold durations and accepts legacy rounds without them', async () => {
    const storage = new MemoryStorage();
    const repository = new LocalSessionStorage(storage);
    const session = createCompletedSessionRecord(
      completeState(),
      'session-with-holds',
      config,
      1000,
      91000,
    );
    if (!session) throw new Error('Expected a completed session record.');

    expect(session.rounds.map((round) => round.holdDurationMs)).toEqual([
      15000, 18000, 21000,
    ]);
    await repository.saveCompletedSession(session);
    await expect(repository.loadCompletedSessions()).resolves.toEqual([session]);

    const legacy = {
      ...session,
      id: 'session-legacy',
      rounds: session.rounds.map(({ roundNumber, durationMs }) => ({
        roundNumber,
        durationMs,
      })),
    };
    storage.values.set(
      'wim-hof.completed-sessions',
      JSON.stringify({ version: 1, data: [legacy] }),
    );
    await expect(repository.loadCompletedSessions()).resolves.toEqual([legacy]);

    storage.values.set(
      'wim-hof.completed-sessions',
      JSON.stringify({
        version: 1,
        data: [
          {
            ...session,
            rounds: session.rounds.map((round, index) =>
              index === 0 ? { ...round, holdDurationMs: -1 } : round,
            ),
          },
        ],
      }),
    );
    await expect(repository.loadCompletedSessions()).rejects.toThrow(
      'не пройшли перевірку',
    );
  });

  it('rejects history with duplicate identifiers or malformed rounds', async () => {
    const storage = new MemoryStorage();
    const repository = new LocalSessionStorage(storage);
    const session = createCompletedSessionRecord(
      completeState(),
      'session-duplicate',
      config,
      1000,
      91000,
    );
    if (!session) throw new Error('Expected a completed session record.');

    storage.values.set(
      'wim-hof.completed-sessions',
      JSON.stringify({ version: 1, data: [session, session] }),
    );
    await expect(repository.loadCompletedSessions()).rejects.toThrow(
      'повторні ідентифікатори',
    );

    storage.values.set(
      'wim-hof.completed-sessions',
      JSON.stringify({
        version: 1,
        data: [{ ...session, rounds: session.rounds.slice(0, 2) }],
      }),
    );
    await expect(repository.loadCompletedSessions()).rejects.toThrow(
      'не пройшли перевірку',
    );
  });

  it('stores a completed session once, even when the same completion is retried', async () => {
    const storage = new MemoryStorage();
    const repository = new LocalSessionStorage(storage);
    const session = createCompletedSessionRecord(
      completeState(),
      'session-one',
      config,
      1000,
      91000,
    );
    if (!session) throw new Error('Expected a completed session record.');

    await Promise.all([
      repository.saveCompletedSession(session),
      repository.saveCompletedSession(session),
    ]);

    await expect(repository.loadCompletedSessions()).resolves.toEqual([session]);
  });

  it.each(['idle', 'running', 'paused'] as const)(
    'does not create or save a history record for a %s session',
    async (status) => {
      const storage = new MemoryStorage();
      const repository = new LocalSessionStorage(storage);
      const session = createCompletedSessionRecord(
        completeState(status),
        `session-${status}`,
        config,
        1000,
        91000,
      );

      expect(session).toBeNull();
      await expect(repository.loadCompletedSessions()).resolves.toEqual([]);
    },
  );
});
