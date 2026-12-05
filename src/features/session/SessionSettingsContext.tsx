import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
    type ReactNode,
} from 'react';

import {
    clampRounds,
    DEFAULT_SETTINGS,
    type BreathingPace,
    type SessionSettings,
} from './settings';

type SessionSettingsContextValue = {
  settings: SessionSettings;
  setRounds: (rounds: number) => void;
  setPace: (pace: BreathingPace) => void;
};

const SessionSettingsContext = createContext<SessionSettingsContextValue | null>(
  null,
);

export function SessionSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SessionSettings>(DEFAULT_SETTINGS);

  const setRounds = useCallback((rounds: number) => {
    setSettings((current) => ({ ...current, rounds: clampRounds(rounds) }));
  }, []);

  const setPace = useCallback((pace: BreathingPace) => {
    setSettings((current) => ({ ...current, pace }));
  }, []);

  const value = useMemo(
    () => ({ settings, setRounds, setPace }),
    [settings, setRounds, setPace],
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