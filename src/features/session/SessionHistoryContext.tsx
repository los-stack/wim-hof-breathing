import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { sessionRepository } from './storage/asyncStorageRepository';
import type { CompletedSessionRecord } from '@/types/session';

type SessionHistoryContextValue = {
  saveStatus: 'idle' | 'saving' | 'saved' | 'error';
  saveError: string | null;
  recordCompletedSession: (session: CompletedSessionRecord) => void;
  retrySave: () => void;
};

const SessionHistoryContext =
  createContext<SessionHistoryContextValue | null>(null);

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Невідома помилка сховища.';
}

export function SessionHistoryProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [saveStatus, setSaveStatus] = useState<
    'idle' | 'saving' | 'saved' | 'error'
  >('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const failedSessionRef = useRef<CompletedSessionRecord | null>(null);
  const requestRef = useRef(0);

  const recordCompletedSession = useCallback(
    (session: CompletedSessionRecord) => {
      const request = ++requestRef.current;
      setSaveStatus('saving');
      setSaveError(null);
      failedSessionRef.current = null;
      void sessionRepository.saveCompletedSession(session).then(
        () => {
          if (request !== requestRef.current) return;
          setSaveStatus('saved');
        },
        (error: unknown) => {
          if (request !== requestRef.current) return;
          failedSessionRef.current = session;
          setSaveError(getErrorMessage(error));
          setSaveStatus('error');
        },
      );
    },
    [],
  );

  const retrySave = useCallback(() => {
    if (failedSessionRef.current) {
      recordCompletedSession(failedSessionRef.current);
    }
  }, [recordCompletedSession]);

  const value = useMemo(
    () => ({ saveStatus, saveError, recordCompletedSession, retrySave }),
    [saveStatus, saveError, recordCompletedSession, retrySave],
  );

  return (
    <SessionHistoryContext.Provider value={value}>
      {children}
    </SessionHistoryContext.Provider>
  );
}

export function useSessionHistory(): SessionHistoryContextValue {
  const context = useContext(SessionHistoryContext);
  if (!context) {
    throw new Error(
      'useSessionHistory must be used within SessionHistoryProvider',
    );
  }
  return context;
}
