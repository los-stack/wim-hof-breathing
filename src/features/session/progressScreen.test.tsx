import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render, waitFor } from '@testing-library/react-native';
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
    expect(queryByText('Завершені сесії')).toBeNull();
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
  });
});
