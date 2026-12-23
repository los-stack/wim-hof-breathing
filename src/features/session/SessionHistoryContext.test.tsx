import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Pressable, Text } from 'react-native';

import {
  SessionHistoryProvider,
  useSessionHistory,
} from './SessionHistoryContext';
import { sessionRepository } from './storage/asyncStorageRepository';
import type { CompletedSessionRecord, SessionCheckIn } from '@/types/session';

jest.mock('./storage/asyncStorageRepository', () => ({
  sessionRepository: {
    saveCompletedSession: jest.fn(),
    saveSessionCheckIn: jest.fn(),
  },
}));

const session: CompletedSessionRecord = {
  id: 'session-one',
  startedAt: 1_000,
  completedAt: 61_000,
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
};

const nextSession: CompletedSessionRecord = {
  ...session,
  id: 'session-two',
};

const checkIn: SessionCheckIn = {
  calm: 4,
  energy: 3,
  note: 'Спокійніше',
  recordedAt: 62_000,
};

function HistoryHarness() {
  const {
    saveStatus,
    saveError,
    recordCompletedSession,
    retrySave,
    latestSessionId,
    checkInStatus,
    checkInError,
    saveSessionCheckIn,
    retryCheckIn,
  } = useSessionHistory();

  return (
    <>
      <Text testID="save-status">{saveStatus}</Text>
      <Text testID="save-error">{saveError ?? ''}</Text>
      <Text testID="latest-session-id">{latestSessionId ?? ''}</Text>
      <Text testID="checkin-status">{checkInStatus}</Text>
      <Text testID="checkin-error">{checkInError ?? ''}</Text>
      <Pressable
        testID="record-first"
        onPress={() => recordCompletedSession(session)}
      />
      <Pressable
        testID="record-second"
        onPress={() => recordCompletedSession(nextSession)}
      />
      <Pressable testID="retry-save" onPress={retrySave} />
      <Pressable
        testID="save-checkin"
        onPress={() => saveSessionCheckIn(session.id, checkIn)}
      />
      <Pressable testID="retry-checkin" onPress={retryCheckIn} />
    </>
  );
}

async function renderHarness() {
  return render(
    <SessionHistoryProvider>
      <HistoryHarness />
    </SessionHistoryProvider>,
  );
}

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

describe('SessionHistoryProvider', () => {
  beforeEach(() => {
    jest.mocked(sessionRepository.saveCompletedSession).mockReset();
    jest.mocked(sessionRepository.saveSessionCheckIn).mockReset();
    jest
      .mocked(sessionRepository.saveCompletedSession)
      .mockResolvedValue(undefined);
  });

  it('tracks the completed session id and saves its check-in', async () => {
    const pendingCheckIn = createDeferred<CompletedSessionRecord>();
    jest
      .mocked(sessionRepository.saveSessionCheckIn)
      .mockReturnValue(pendingCheckIn.promise);
    const screen = await renderHarness();

    await fireEvent.press(screen.getByTestId('record-first'));
    await waitFor(() => {
      expect(screen.getByTestId('save-status').props.children).toBe('saved');
    });
    expect(screen.getByTestId('latest-session-id').props.children).toBe(
      session.id,
    );
    expect(screen.getByTestId('checkin-status').props.children).toBe('idle');

    await fireEvent.press(screen.getByTestId('save-checkin'));
    expect(screen.getByTestId('checkin-status').props.children).toBe('saving');
    expect(sessionRepository.saveSessionCheckIn).toHaveBeenCalledWith(
      session.id,
      checkIn,
    );

    pendingCheckIn.resolve({ ...session, checkIn });
    await waitFor(() => {
      expect(screen.getByTestId('checkin-status').props.children).toBe('saved');
    });
  });

  it('keeps a failed check-in for retry and clears it after a successful retry', async () => {
    jest
      .mocked(sessionRepository.saveSessionCheckIn)
      .mockRejectedValueOnce(new Error('Сховище недоступне.'))
      .mockResolvedValueOnce({ ...session, checkIn });
    const screen = await renderHarness();

    await fireEvent.press(screen.getByTestId('save-checkin'));
    await waitFor(() => {
      expect(screen.getByTestId('checkin-status').props.children).toBe('error');
    });
    expect(screen.getByTestId('checkin-error').props.children).toBe(
      'Сховище недоступне.',
    );

    await fireEvent.press(screen.getByTestId('retry-checkin'));
    await waitFor(() => {
      expect(screen.getByTestId('checkin-status').props.children).toBe('saved');
    });
    expect(screen.getByTestId('checkin-error').props.children).toBe('');
    expect(sessionRepository.saveSessionCheckIn).toHaveBeenCalledTimes(2);
  });

  it('resets check-in state when a new completed session is recorded', async () => {
    jest
      .mocked(sessionRepository.saveSessionCheckIn)
      .mockResolvedValue({ ...session, checkIn });
    const screen = await renderHarness();

    await fireEvent.press(screen.getByTestId('record-first'));
    await fireEvent.press(screen.getByTestId('save-checkin'));
    await waitFor(() => {
      expect(screen.getByTestId('checkin-status').props.children).toBe('saved');
    });

    await fireEvent.press(screen.getByTestId('record-second'));
    expect(screen.getByTestId('checkin-status').props.children).toBe('idle');
    expect(screen.getByTestId('checkin-error').props.children).toBe('');
    expect(screen.getByTestId('latest-session-id').props.children).toBe(
      nextSession.id,
    );

    await waitFor(() => {
      expect(screen.getByTestId('save-status').props.children).toBe('saved');
    });
    expect(sessionRepository.saveCompletedSession).toHaveBeenLastCalledWith(
      nextSession,
    );
  });
});
