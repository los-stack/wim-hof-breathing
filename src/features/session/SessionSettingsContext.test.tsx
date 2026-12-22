import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Pressable, Text } from 'react-native';

import {
  SessionSettingsProvider,
  useSessionSettings,
} from './SessionSettingsContext';
import { sessionRepository } from './storage/asyncStorageRepository';
import { DEFAULT_SETTINGS } from './settings';

jest.mock('./storage/asyncStorageRepository', () => ({
  sessionRepository: {
    loadSettings: jest.fn(),
    saveSettings: jest.fn(),
  },
}));

function SettingsHarness() {
  const { settings, loadStatus, setPace, setPreset, setAmbientEnabled } =
    useSessionSettings();

  return (
    <>
      <Text testID="settings">{JSON.stringify(settings)}</Text>
      <Text testID="load-status">{loadStatus}</Text>
      <Pressable
        accessibilityRole="button"
        testID="select-five-rounds"
        onPress={() => setPreset('five-rounds')}
      />
      <Pressable
        accessibilityRole="button"
        testID="customize-pace"
        onPress={() => setPace('fast')}
      />
      <Pressable
        accessibilityRole="switch"
        testID="toggle-ambient"
        onPress={() => setAmbientEnabled(false)}
      />
    </>
  );
}

describe('SessionSettingsProvider', () => {
  beforeEach(() => {
    jest.mocked(sessionRepository.loadSettings).mockReset();
    jest.mocked(sessionRepository.saveSettings).mockReset();
    jest.mocked(sessionRepository.saveSettings).mockResolvedValue(undefined);
  });

  it('hydrates legacy settings, applies a preset, and persists custom changes', async () => {
    jest.mocked(sessionRepository.loadSettings).mockResolvedValue({
      ...DEFAULT_SETTINGS,
      rounds: 4,
      breathsPerRound: 30,
      pace: 'slow',
    });
    const { getByTestId } = await render(
      <SessionSettingsProvider>
        <SettingsHarness />
      </SessionSettingsProvider>,
    );

    await waitFor(() => {
      expect(getByTestId('load-status').props.children).toBe('ready');
    });
    expect(JSON.parse(getByTestId('settings').props.children)).toEqual({
      ...DEFAULT_SETTINGS,
      rounds: 4,
      breathsPerRound: 30,
      pace: 'slow',
    });

    fireEvent.press(getByTestId('select-five-rounds'));
    await waitFor(() => {
      expect(jest.mocked(sessionRepository.saveSettings)).toHaveBeenLastCalledWith({
        rounds: 5,
        breathsPerRound: 40,
        pace: 'standard',
        hapticsEnabled: true,
        audioEnabled: true,
        ambientEnabled: true,
        remindersEnabled: false,
      });
    });

    fireEvent.press(getByTestId('customize-pace'));
    await waitFor(() => {
      expect(jest.mocked(sessionRepository.saveSettings)).toHaveBeenLastCalledWith({
        rounds: 5,
        breathsPerRound: 40,
        pace: 'fast',
        hapticsEnabled: true,
        audioEnabled: true,
        ambientEnabled: true,
        remindersEnabled: false,
      });
    });

    fireEvent.press(getByTestId('toggle-ambient'));
    await waitFor(() => {
      expect(jest.mocked(sessionRepository.saveSettings)).toHaveBeenLastCalledWith({
        rounds: 5,
        breathsPerRound: 40,
        pace: 'fast',
        hapticsEnabled: true,
        audioEnabled: true,
        ambientEnabled: false,
        remindersEnabled: false,
      });
    });

    fireEvent.press(getByTestId('select-five-rounds'));
    await waitFor(() => {
      expect(jest.mocked(sessionRepository.saveSettings)).toHaveBeenLastCalledWith({
        rounds: 5,
        breathsPerRound: 40,
        pace: 'standard',
        hapticsEnabled: true,
        audioEnabled: true,
        ambientEnabled: false,
        remindersEnabled: false,
      });
    });
  });
});
