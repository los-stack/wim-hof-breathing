import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import {
  DEFAULT_SETTINGS,
  MAX_ROUNDS,
  MIN_ROUNDS,
  PACE_OPTIONS,
  normalizeSessionSettings,
  type ProtocolPresetId,
  type BreathingPace,
  type SessionSettings,
  getProtocolPreset,
} from './settings';
import { sessionRepository } from './storage/asyncStorageRepository';

type SessionSettingsContextValue = {
  settings: SessionSettings;
  loadStatus: 'loading' | 'ready' | 'error';
  loadError: string | null;
  saveError: string | null;
  retryLoad: () => void;
  setRounds: (rounds: number) => void;
  setBreathsPerRound: (breaths: number) => void;
  setPace: (pace: BreathingPace) => void;
  setPreset: (presetId: ProtocolPresetId) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setAudioEnabled: (enabled: boolean) => void;
  setAmbientEnabled: (enabled: boolean) => void;
  setRemindersEnabled: (enabled: boolean) => void;
};

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Невідома помилка сховища.';
}

const SessionSettingsContext = createContext<SessionSettingsContextValue | null>(
  null,
);

export function SessionSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SessionSettings>(DEFAULT_SETTINGS);
  const [loadStatus, setLoadStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading',
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const settingsRef = useRef(settings);
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());
  const writeRevisionRef = useRef(0);
  const loadRevisionRef = useRef(0);
  const mountedRef = useRef(true);

  const loadSettings = useCallback(async (showLoading = true) => {
    const revision = ++loadRevisionRef.current;
    if (showLoading) {
      setLoadStatus('loading');
      setLoadError(null);
    }

    try {
      const savedSettings = await sessionRepository.loadSettings();
      if (!mountedRef.current || revision !== loadRevisionRef.current) return;
      const restored = normalizeSessionSettings(
        savedSettings ?? DEFAULT_SETTINGS,
      );
      settingsRef.current = restored;
      setSettings(restored);
      setLoadStatus('ready');
    } catch (error) {
      if (!mountedRef.current || revision !== loadRevisionRef.current) return;
      setLoadError(getErrorMessage(error));
      setLoadStatus('error');
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void Promise.resolve().then(() => loadSettings(false));
    return () => {
      mountedRef.current = false;
      loadRevisionRef.current += 1;
    };
  }, [loadSettings]);

  const updateSettings = useCallback(
    (update: (current: SessionSettings) => SessionSettings) => {
      if (loadStatus !== 'ready') return;
      const next = update(settingsRef.current);
      settingsRef.current = next;
      setSettings(next);
      setSaveError(null);

      const revision = ++writeRevisionRef.current;
      const write = writeQueueRef.current.then(() =>
        sessionRepository.saveSettings(next),
      );
      writeQueueRef.current = write.then(
        () => undefined,
        (error: unknown) => {
          if (mountedRef.current && revision === writeRevisionRef.current) {
            setSaveError(getErrorMessage(error));
          }
        },
      );
    },
    [loadStatus],
  );

  const setRounds = useCallback(
    (rounds: number) => {
      if (!Number.isInteger(rounds)) return;
      updateSettings((current) => ({
        ...current,
        rounds: Math.min(MAX_ROUNDS, Math.max(MIN_ROUNDS, rounds)),
      }));
    },
    [updateSettings],
  );

  const setBreathsPerRound = useCallback(
    (breaths: number) => {
      if (breaths !== 30 && breaths !== 40) return;
      updateSettings((current) => ({ ...current, breathsPerRound: breaths }));
    },
    [updateSettings],
  );

  const setPace = useCallback(
    (pace: BreathingPace) => {
      if (!Object.prototype.hasOwnProperty.call(PACE_OPTIONS, pace)) return;
      updateSettings((current) => ({ ...current, pace }));
    },
    [updateSettings],
  );

  const setPreset = useCallback(
    (presetId: ProtocolPresetId) => {
      const preset = getProtocolPreset(presetId);
      updateSettings((current) => ({
        ...preset.settings,
        hapticsEnabled: current.hapticsEnabled,
        audioEnabled: current.audioEnabled,
        ambientEnabled: current.ambientEnabled,
        remindersEnabled: current.remindersEnabled,
      }));
    },
    [updateSettings],
  );

  const setHapticsEnabled = useCallback(
    (enabled: boolean) => {
      updateSettings((current) => ({ ...current, hapticsEnabled: enabled }));
    },
    [updateSettings],
  );

  const setAudioEnabled = useCallback(
    (enabled: boolean) => {
      updateSettings((current) => ({ ...current, audioEnabled: enabled }));
    },
    [updateSettings],
  );

  const setAmbientEnabled = useCallback(
    (enabled: boolean) => {
      updateSettings((current) => ({ ...current, ambientEnabled: enabled }));
    },
    [updateSettings],
  );

  const setRemindersEnabled = useCallback(
    (enabled: boolean) => {
      updateSettings((current) => ({ ...current, remindersEnabled: enabled }));
    },
    [updateSettings],
  );

  const retryLoad = useCallback(() => {
    void loadSettings();
  }, [loadSettings]);

  const value = useMemo(
    () => ({
      settings,
      loadStatus,
      loadError,
      saveError,
      retryLoad,
      setRounds,
      setBreathsPerRound,
      setPace,
      setPreset,
      setHapticsEnabled,
      setAudioEnabled,
      setAmbientEnabled,
      setRemindersEnabled,
    }),
    [
      settings,
      loadStatus,
      loadError,
      saveError,
      retryLoad,
      setRounds,
      setBreathsPerRound,
      setPace,
      setPreset,
      setHapticsEnabled,
      setAudioEnabled,
      setAmbientEnabled,
      setRemindersEnabled,
    ],
  );

  return (
    <SessionSettingsContext.Provider value={value}>
      {children}
    </SessionSettingsContext.Provider>
  );
}

export function useSessionSettings(): SessionSettingsContextValue {
  const context = useContext(SessionSettingsContext);
  if (!context) {
    throw new Error(
      'useSessionSettings must be used within SessionSettingsProvider',
    );
  }
  return context;
}
