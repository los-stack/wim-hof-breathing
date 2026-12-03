import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
    type ReactNode,
} from 'react';

import {
    DEFAULT_SETTINGS,
    MAX_ROUNDS,
    MIN_ROUNDS,
    type BreathingPace,
    type SessionSettings,
} from './settings';

type SessionSettingsContextValue = {
  settings: SessionSettings;
  setRounds: (rounds: number) => void;
  setBreathsPerRound: (breaths: number) => void;
  setPace: (pace: BreathingPace) => void;
};

const SessionSettingsContext = createContext<SessionSettingsContextValue | null>(
  null,
);

export function SessionSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SessionSettings>(DEFAULT_SETTINGS);

  const setRounds = useCallback((rounds: number) => {
    const clamped = Math.min(MAX_ROUNDS, Math.max(MIN_ROUNDS, rounds));
    setSettings((current) => ({ ...current, rounds: clamped }));
  }, []);

  const setBreathsPerRound = useCallback((breaths: number) => {
    if (breaths !== 30 && breaths !== 40) return;
    setSettings((current) => ({ ...current, breathsPerRound: breaths }));
  }, []);

  const setPace = useCallback((pace: BreathingPace) => {
    setSettings((current) => ({ ...current, pace }));
  }, []);

  const value = useMemo(
    () => ({ settings, setRounds, setBreathsPerRound, setPace }),
    [settings, setRounds, setBreathsPerRound, setPace],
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