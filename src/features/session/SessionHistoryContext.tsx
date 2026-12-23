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
import type { CompletedSessionRecord, SessionCheckIn } from '@/types/session';

type SessionSaveStatus = 'idle' | 'saving' | 'saved' | 'error';
type CheckInSaveStatus = 'idle' | 'saving' | 'saved' | 'error';

type SessionHistoryContextValue = {
  saveStatus: SessionSaveStatus;
  saveError: string | null;
  recordCompletedSession: (session: CompletedSessionRecord) => void;
  retrySave: () => void;
  latestSessionId: string | null;
  checkInStatus: CheckInSaveStatus;
  checkInError: string | null;
  saveSessionCheckIn: (sessionId: string, checkIn: SessionCheckIn) => void;
  retryCheckIn: () => void;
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
  const [saveStatus, setSaveStatus] = useState<SessionSaveStatus>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const failedSessionRef = useRef<CompletedSessionRecord | null>(null);
  const requestRef = useRef(0);

  const [latestSessionId, setLatestSessionId] = useState<string | null>(null);
  const [checkInStatus, setCheckInStatus] =
    useState<CheckInSaveStatus>('idle');
  const [checkInError, setCheckInError] = useState<string | null>(null);
  const latestSessionIdRef = useRef<string | null>(null);
  const checkInRequestRef = useRef(0);
  const failedCheckInRef = useRef<{
    sessionId: string;
    checkIn: SessionCheckIn;
  } | null>(null);

  const recordCompletedSession = useCallback(
    (session: CompletedSessionRecord) => {
      if (latestSessionIdRef.current !== session.id) {
        latestSessionIdRef.current = session.id;
        setLatestSessionId(session.id);
        checkInRequestRef.current += 1;
        setCheckInStatus('idle');
        setCheckInError(null);
        failedCheckInRef.current = null;
      }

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

  const saveSessionCheckIn = useCallback(
    (sessionId: string, checkIn: SessionCheckIn) => {
      const request = ++checkInRequestRef.current;
      setCheckInStatus('saving');
      setCheckInError(null);
      failedCheckInRef.current = null;
      void sessionRepository.saveSessionCheckIn(sessionId, checkIn).then(
        () => {
          if (request !== checkInRequestRef.current) return;
          setCheckInStatus('saved');
        },
        (error: unknown) => {
          if (request !== checkInRequestRef.current) return;
          failedCheckInRef.current = { sessionId, checkIn };
          setCheckInError(getErrorMessage(error));
          setCheckInStatus('error');
        },
      );
    },
    [],
  );

  const retryCheckIn = useCallback(() => {
    const failed = failedCheckInRef.current;
    if (failed) {
      saveSessionCheckIn(failed.sessionId, failed.checkIn);
    }
  }, [saveSessionCheckIn]);

  const value = useMemo(
    () => ({
      saveStatus,
      saveError,
      recordCompletedSession,
      retrySave,
      latestSessionId,
      checkInStatus,
      checkInError,
      saveSessionCheckIn,
      retryCheckIn,
    }),
    [
      saveStatus,
      saveError,
      recordCompletedSession,
      retrySave,
      latestSessionId,
      checkInStatus,
      checkInError,
      saveSessionCheckIn,
      retryCheckIn,
    ],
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
