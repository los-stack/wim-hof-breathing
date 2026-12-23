import {
  BREATH_COUNT_OPTIONS,
  MAX_ROUNDS,
  MIN_ROUNDS,
  PACE_OPTIONS,
  isValidSessionSettings,
  normalizeSessionSettings,
  type SessionSettings,
} from '../settings';
import {
  isValidSessionCheckIn,
  normalizeSessionCheckIn,
} from '../checkIn';
import type {
  CompletedSessionRecord,
  SessionCheckIn,
  SessionConfig,
} from '@/types/session';

const STORAGE_VERSION = 1;
const SETTINGS_KEY = 'wim-hof.session-settings';
const SESSIONS_KEY = 'wim-hof.completed-sessions';

export interface KeyValueStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export interface SessionRepository {
  loadSettings(): Promise<SessionSettings | null>;
  saveSettings(settings: SessionSettings): Promise<void>;
  loadCompletedSessions(): Promise<CompletedSessionRecord[]>;
  saveCompletedSession(session: CompletedSessionRecord): Promise<void>;
  saveSessionCheckIn(
    sessionId: string,
    checkIn: SessionCheckIn,
  ): Promise<CompletedSessionRecord>;
}

export class SessionStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SessionStorageError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isBreathingPace(value: unknown): value is keyof typeof PACE_OPTIONS {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(PACE_OPTIONS, value)
  );
}

function isSessionConfig(value: unknown): value is SessionConfig {
  if (!isRecord(value)) return false;
  return (
    Number.isInteger(value.rounds) &&
    (value.rounds as number) >= MIN_ROUNDS &&
    (value.rounds as number) <= MAX_ROUNDS &&
    BREATH_COUNT_OPTIONS.includes(value.breathsPerRound as 30 | 40) &&
    isBreathingPace(value.pace) &&
    Number.isFinite(value.inhaleMs) &&
    (value.inhaleMs as number) > 0 &&
    Number.isFinite(value.exhaleMs) &&
    (value.exhaleMs as number) > 0 &&
    Number.isFinite(value.recoveryMs) &&
    (value.recoveryMs as number) > 0
  );
}

export function isSessionSettings(value: unknown): value is SessionSettings {
  return isValidSessionSettings(value);
}

export function isCompletedSessionRecord(
  value: unknown,
): value is CompletedSessionRecord {
  if (!isRecord(value) || !isSessionConfig(value.config)) return false;
  if (
    typeof value.id !== 'string' ||
    value.id.length === 0 ||
    !Number.isFinite(value.startedAt) ||
    (value.startedAt as number) <= 0 ||
    !Number.isFinite(value.completedAt) ||
    (value.completedAt as number) < (value.startedAt as number) ||
    !Number.isFinite(value.durationMs) ||
    (value.durationMs as number) <= 0 ||
    !Array.isArray(value.rounds) ||
    value.rounds.length !== value.config.rounds
  ) {
    return false;
  }

  return value.rounds.every(
    (round, index) =>
      isRecord(round) &&
      round.roundNumber === index + 1 &&
      Number.isFinite(round.durationMs) &&
      (round.durationMs as number) > 0 &&
      (round.holdDurationMs === undefined ||
        (Number.isFinite(round.holdDurationMs) &&
          (round.holdDurationMs as number) >= 0)),
  ) && (value.checkIn === undefined || isValidSessionCheckIn(value.checkIn));
}

function parseEnvelope<T>(
  raw: string,
  key: string,
  validate: (value: unknown) => value is T,
): T {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new SessionStorageError(`Збережені дані «${key}» пошкоджені.`);
  }

  if (!isRecord(parsed) || !Number.isInteger(parsed.version)) {
    throw new SessionStorageError(`Формат даних «${key}» не підтримується.`);
  }
  if (parsed.version !== STORAGE_VERSION) {
    throw new SessionStorageError(
      `Версія даних «${key}» (${String(parsed.version)}) не підтримується.`,
    );
  }
  if (!validate(parsed.data)) {
    throw new SessionStorageError(`Збережені дані «${key}» не пройшли перевірку.`);
  }
  return parsed.data;
}

function serializeEnvelope(data: unknown): string {
  return JSON.stringify({ version: STORAGE_VERSION, data });
}

export class LocalSessionStorage implements SessionRepository {
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(private readonly storage: KeyValueStorage) {}

  async loadSettings(): Promise<SessionSettings | null> {
    const raw = await this.storage.getItem(SETTINGS_KEY);
    if (raw === null) return null;
    return normalizeSessionSettings(
      parseEnvelope(raw, SETTINGS_KEY, isSessionSettings),
    );
  }

  saveSettings(settings: SessionSettings): Promise<void> {
    if (!isSessionSettings(settings)) {
      return Promise.reject(
        new SessionStorageError('Налаштування не пройшли перевірку перед збереженням.'),
      );
    }

    const normalized = normalizeSessionSettings(settings);
    return this.enqueueWrite(() =>
      this.storage.setItem(SETTINGS_KEY, serializeEnvelope(normalized)),
    );
  }

  async loadCompletedSessions(): Promise<CompletedSessionRecord[]> {
    await this.writeQueue;
    return this.readCompletedSessions();
  }

  saveCompletedSession(session: CompletedSessionRecord): Promise<void> {
    if (!isCompletedSessionRecord(session)) {
      return Promise.reject(
        new SessionStorageError('Завершена сесія не пройшла перевірку перед збереженням.'),
      );
    }

    return this.enqueueWrite(async () => {
      const sessions = await this.readCompletedSessions();
      if (sessions.some((saved) => saved.id === session.id)) return;
      await this.storage.setItem(
        SESSIONS_KEY,
        serializeEnvelope([...sessions, session]),
      );
    });
  }

  saveSessionCheckIn(
    sessionId: string,
    checkIn: SessionCheckIn,
  ): Promise<CompletedSessionRecord> {
    if (typeof sessionId !== 'string' || sessionId.length === 0) {
      return Promise.reject(
        new SessionStorageError('Сесію для оцінки самопочуття не знайдено.'),
      );
    }
    if (!isValidSessionCheckIn(checkIn)) {
      return Promise.reject(
        new SessionStorageError(
          'Оцінка самопочуття не пройшла перевірку перед збереженням.',
        ),
      );
    }

    const normalized = normalizeSessionCheckIn(checkIn);
    return this.enqueueWrite(async () => {
      const sessions = await this.readCompletedSessions();
      const index = sessions.findIndex((session) => session.id === sessionId);
      if (index === -1) {
        throw new SessionStorageError(
          'Сесію для оцінки самопочуття не знайдено.',
        );
      }

      const updatedSession: CompletedSessionRecord = {
        ...sessions[index],
        checkIn: normalized,
      };
      if (!isCompletedSessionRecord(updatedSession)) {
        throw new SessionStorageError(
          'Оцінка самопочуття не пройшла перевірку перед збереженням.',
        );
      }

      const nextSessions = [...sessions];
      nextSessions[index] = updatedSession;
      await this.storage.setItem(
        SESSIONS_KEY,
        serializeEnvelope(nextSessions),
      );
      return updatedSession;
    });
  }

  private async readCompletedSessions(): Promise<CompletedSessionRecord[]> {
    const raw = await this.storage.getItem(SESSIONS_KEY);
    if (raw === null) return [];
    const sessions = parseEnvelope(
      raw,
      SESSIONS_KEY,
      (value): value is CompletedSessionRecord[] =>
        Array.isArray(value) && value.every(isCompletedSessionRecord),
    );
    const ids = new Set(sessions.map((session) => session.id));
    if (ids.size !== sessions.length) {
      throw new SessionStorageError('Історія сесій містить повторні ідентифікатори.');
    }
    return sessions;
  }

  private enqueueWrite<T>(operation: () => Promise<T>): Promise<T> {
    const result = this.writeQueue.then(operation);
    this.writeQueue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }
}
