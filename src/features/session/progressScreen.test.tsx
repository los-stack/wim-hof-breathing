import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import ProgressScreen from '../../app/(tabs)/progress';
import type { CompletedSessionRecord } from '@/types/session';
import { sessionRepository } from './storage/asyncStorageRepository';

jest.mock('expo-router', () => ({
  useFocusEffect: (callback: () => void | (() => void)) =>
    jest
      .requireActual<typeof import('react')>('react')
      .useEffect(callback, [callback]),
}));

jest.mock('./storage/asyncStorageRepository', () => ({
  sessionRepository: {
    loadCompletedSessions: jest.fn(),
  },
}));

async function renderScreen() {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, right: 0, bottom: 0, left: 0 },
      }}
    >
      <ProgressScreen />
    </SafeAreaProvider>,
  );
}

describe('ProgressScreen', () => {
  beforeEach(() => {
    jest.mocked(sessionRepository.loadCompletedSessions).mockReset();
  });

  it('shows loading while history is being read', async () => {
    jest
      .mocked(sessionRepository.loadCompletedSessions)
      .mockReturnValue(new Promise(() => undefined));

    const { getByText } = await renderScreen();

    expect(getByText('Завантажуємо історію…')).toBeTruthy();
  });

  it('shows an explicit empty-history state after a successful read', async () => {
    jest
      .mocked(sessionRepository.loadCompletedSessions)
      .mockResolvedValue([]);

    const { getByText, queryByText } = await renderScreen();

    await waitFor(() => {
      expect(getByText('Поки немає практик')).toBeTruthy();
    });
    expect(getByText('Календар практик')).toBeTruthy();
    expect(getByText('0 днів')).toBeTruthy();
    expect(queryByText('Завершені сесії')).toBeNull();
  });

  it('marks a completed practice and lets the user browse months', async () => {
    const now = new Date();
    const completedAt = now.getTime();
    jest.mocked(sessionRepository.loadCompletedSessions).mockResolvedValue([
      {
        id: 'today',
        startedAt: completedAt - 60_000,
        completedAt,
        durationMs: 60_000,
        config: {
          rounds: 1,
          breathsPerRound: 30,
          pace: 'standard',
          inhaleMs: 2_000,
          exhaleMs: 2_000,
          recoveryMs: 15_000,
        },
        rounds: [{ roundNumber: 1, durationMs: 1_000 }],
      },
    ]);

    const { getByLabelText, getByText, queryByText } = await renderScreen();
    const currentMonth = now.toLocaleDateString('uk-UA', {
      month: 'long',
      year: 'numeric',
    });
    const previousMonth = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1,
    ).toLocaleDateString('uk-UA', {
      month: 'long',
      year: 'numeric',
    });

    await waitFor(() => {
      expect(getByText('1 день')).toBeTruthy();
      expect(getByText(currentMonth)).toBeTruthy();
      expect(getByLabelText(/є практика/)).toBeTruthy();
    });
    expect(queryByText('Затримки на видиху')).toBeNull();

    fireEvent.press(getByLabelText('Попередній місяць'));
    await waitFor(() => {
      expect(getByText(previousMonth)).toBeTruthy();
    });
    fireEvent.press(getByLabelText('Наступний місяць'));
    await waitFor(() => {
      expect(getByText(currentMonth)).toBeTruthy();
    });
  });

  it('shows retention stats and per-round trend when holds are stored', async () => {
    const completedAt = Date.now();
    const createSession = (
      id: string,
      holds: number[],
    ): CompletedSessionRecord => ({
      id,
      startedAt: completedAt - 180_000,
      completedAt,
      durationMs: 180_000,
      config: {
        rounds: holds.length,
        breathsPerRound: 30,
        pace: 'standard',
        inhaleMs: 2_000,
        exhaleMs: 2_000,
        recoveryMs: 15_000,
      },
      rounds: holds.map((holdDurationMs, index) => ({
        roundNumber: index + 1,
        durationMs: 30_000,
        holdDurationMs,
      })),
    });
    jest.mocked(sessionRepository.loadCompletedSessions).mockResolvedValue([
      createSession('first', [20_000, 40_000, 80_000]),
      createSession('second', [30_000, 50_000, 70_000]),
    ]);

    const { getByLabelText, getByText } = await renderScreen();

    await waitFor(() => {
      expect(getByText('Затримки на видиху')).toBeTruthy();
    });
    expect(getByText('Замірів: 6')).toBeTruthy();
    expect(getByText('Рекорд')).toBeTruthy();
    expect(getByText('1 хв 20 с')).toBeTruthy();
    expect(getByText('Середня')).toBeTruthy();
    expect(getByText('48 с')).toBeTruthy();
    expect(
      getByLabelText('Раунд 1: середня затримка 25 с, замірів: 2'),
    ).toBeTruthy();
    expect(
      getByLabelText('Раунд 2: середня затримка 45 с, замірів: 2'),
    ).toBeTruthy();
    expect(
      getByLabelText('Раунд 3: середня затримка 1 хв 15 с, замірів: 2'),
    ).toBeTruthy();
    expect(getByText('Ще немає оцінок')).toBeTruthy();
    expect(getByText('Оцінок: 0')).toBeTruthy();
  });

  it('shows wellbeing averages, recent ratings, and notes from stored check-ins', async () => {
    const completedAt = Date.now();
    const createCheckedSession = (
      id: string,
      minutesAgo: number,
      checkIn: NonNullable<CompletedSessionRecord['checkIn']>,
    ): CompletedSessionRecord => {
      const sessionCompletedAt = completedAt - minutesAgo * 60_000;
      return {
        id,
        startedAt: sessionCompletedAt - 60_000,
        completedAt: sessionCompletedAt,
        durationMs: 60_000,
        config: {
          rounds: 3,
          breathsPerRound: 30,
          pace: 'standard',
          inhaleMs: 2_000,
          exhaleMs: 2_000,
          recoveryMs: 15_000,
        },
        rounds: [1, 2, 3].map((roundNumber) => ({
          roundNumber,
          durationMs: 20_000,
          holdDurationMs: 10_000,
        })),
        checkIn,
      };
    };

    jest.mocked(sessionRepository.loadCompletedSessions).mockResolvedValue([
      createCheckedSession('older', 2880, {
        calm: 2,
        energy: 5,
        recordedAt: completedAt - 2880 * 60_000 + 30_000,
      }),
      createCheckedSession('newer', 1440, {
        calm: 4,
        energy: 3,
        note: 'Тепло в долонях',
        recordedAt: completedAt - 1440 * 60_000 + 30_000,
      }),
    ]);

    const { getByLabelText, getByText, queryByText } = await renderScreen();

    await waitFor(() => {
      expect(getByText('Самопочуття')).toBeTruthy();
    });
    expect(getByText('Оцінок: 2')).toBeTruthy();
    expect(getByLabelText('Середній спокій: 3,0 з 5')).toBeTruthy();
    expect(getByLabelText('Середня енергія: 4,0 з 5')).toBeTruthy();
    expect(
      getByLabelText(/^\d{2}\.\d{2}: спокій 2 з 5, енергія 5 з 5/),
    ).toBeTruthy();
    expect(
      getByLabelText(/^\d{2}\.\d{2}: спокій 4 з 5, енергія 3 з 5/),
    ).toBeTruthy();
    expect(getByText('«Тепло в долонях»')).toBeTruthy();
    expect(queryByText('Ще немає оцінок')).toBeNull();
  });

  it('shows storage failures instead of presenting zero totals', async () => {
    jest
      .mocked(sessionRepository.loadCompletedSessions)
      .mockRejectedValue(new Error('Історія пошкоджена.'));

    const { getByText, queryByText } = await renderScreen();

    await waitFor(() => {
      expect(getByText('Історія пошкоджена.')).toBeTruthy();
    });
    expect(queryByText('Поки немає практик')).toBeNull();
    expect(queryByText('Календар практик')).toBeNull();
  });
});
