import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import ProgressScreen from '../../app/(tabs)/progress';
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

    const { getByLabelText, getByText } = await renderScreen();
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

    fireEvent.press(getByLabelText('Попередній місяць'));
    await waitFor(() => {
      expect(getByText(previousMonth)).toBeTruthy();
    });
    fireEvent.press(getByLabelText('Наступний місяць'));
    await waitFor(() => {
      expect(getByText(currentMonth)).toBeTruthy();
    });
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
