import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';

import type {
  BreathPhase,
  OnSessionCompleted,
  SessionConfig,
  SessionState,
  UseBreathingSessionReturn,
} from '@/types/session';
import { createCompletedSessionRecord } from '@/features/session/sessionCompletion';

const PREPARE_MS = 5000;
const UI_UPDATE_INTERVAL_MS = 250;

function getNow() {
  return globalThis.performance?.now?.() ?? Date.now();
}

function getPhaseDuration(phase: BreathPhase, config: SessionConfig) {
  switch (phase) {
    case 'prepare':
      return PREPARE_MS;
    case 'inhale':
      return config.inhaleMs;
    case 'exhale':
      return config.exhaleMs;
    case 'recovery':
      return config.recoveryMs;
    case 'hold':
    case 'complete':
      return 0;
  }
}

function createInitialState(config: SessionConfig): SessionState {
  return {
    status: 'idle',
    currentRound: 1,
    totalRounds: config.rounds,
    currentBreath: 1,
    breathsCompleted: 0,
    currentPhase: 'prepare',
    phaseProgress: 0,
    phaseRemainingMs: PREPARE_MS,
    phaseElapsedMs: 0,
    sessionElapsedMs: 0,
    roundsCompleted: 0,
    roundDurationsMs: [],
    roundHoldDurationsMs: [],
    startedAt: null,
  };
}

type SessionRun = {
  id: string;
  config: SessionConfig;
  startedAt: number;
};

function createSessionId(): string {
  return `session-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function useBreathingSession(
  config: SessionConfig,
  onCompleted?: OnSessionCompleted,
): UseBreathingSessionReturn {
  const [state, setState] = useState<SessionState>(() => createInitialState(config));
  const stateRef = useRef(state);
  const configRef = useRef(config);
  const sessionRunRef = useRef<SessionRun | null>(null);
  const reportedSessionIdRef = useRef<string | null>(null);
  const onCompletedRef = useRef(onCompleted);
  const frameRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const phaseStartedAtRef = useRef(0);
  const phaseElapsedBaseRef = useRef(0);
  const sessionStartedAtRef = useRef(0);
  const sessionElapsedBaseRef = useRef(0);
  const roundStartedAtRef = useRef(0);
  const roundElapsedBaseRef = useRef(0);
  const lastUiUpdateAtRef = useRef(0);

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  useEffect(() => {
    onCompletedRef.current = onCompleted;
  }, [onCompleted]);

  const commit = useCallback((next: SessionState) => {
    stateRef.current = next;
    if (mountedRef.current) setState(next);
  }, []);

  const cancelFrame = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  const moveToNextPhase = useCallback(
    (current: SessionState, now: number, completeHold = false) => {
      const currentConfig = configRef.current;
      let nextPhase: BreathPhase = current.currentPhase;
      let nextRound = current.currentRound;
      let nextBreath = current.currentBreath;
      let breathsCompleted = current.breathsCompleted;
      let roundsCompleted = current.roundsCompleted;
      let roundDurationsMs = current.roundDurationsMs;
      let status = current.status;

      switch (current.currentPhase) {
        case 'prepare':
          nextPhase = 'inhale';
          break;
        case 'inhale':
          nextPhase = 'exhale';
          break;
        case 'exhale':
          if (current.currentBreath < currentConfig.breathsPerRound) {
            breathsCompleted = current.currentBreath;
            nextBreath = current.currentBreath + 1;
            nextPhase = 'inhale';
          } else {
            breathsCompleted = currentConfig.breathsPerRound;
            nextPhase = 'hold';
          }
          break;
        case 'recovery':
          roundsCompleted = current.currentRound;
          roundDurationsMs = [
            ...current.roundDurationsMs,
            Math.round(
              roundElapsedBaseRef.current + now - roundStartedAtRef.current,
            ),
          ];
          if (current.currentRound < current.totalRounds) {
            nextRound = current.currentRound + 1;
            nextBreath = 1;
            breathsCompleted = 0;
            nextPhase = 'inhale';
            roundStartedAtRef.current = now;
            roundElapsedBaseRef.current = 0;
          } else {
            nextPhase = 'complete';
            status = 'complete';
          }
          break;
        case 'hold':
          if (!completeHold) return current;
          nextPhase = 'recovery';
          break;
        case 'complete':
          return current;
      }

      const next: SessionState = {
        ...current,
        status,
        currentRound: nextRound,
        currentBreath: nextBreath,
        breathsCompleted,
        currentPhase: nextPhase,
        phaseProgress: 0,
        phaseRemainingMs: getPhaseDuration(nextPhase, currentConfig),
        phaseElapsedMs: 0,
        roundsCompleted,
        roundDurationsMs,
      };

      phaseElapsedBaseRef.current = 0;
      phaseStartedAtRef.current = now;
      return next;
    },
    [],
  );

  const updateLoop = useCallback(
    function tick() {
      frameRef.current = null;
      if (!mountedRef.current) return;

      const current = stateRef.current;
      if (current.status !== 'running') return;

      const now = getNow();
      const phaseElapsed = phaseElapsedBaseRef.current + now - phaseStartedAtRef.current;
      const duration = getPhaseDuration(current.currentPhase, configRef.current);
      const sessionElapsed =
        sessionElapsedBaseRef.current + now - sessionStartedAtRef.current;

      if (duration > 0 && phaseElapsed >= duration) {
        const next = moveToNextPhase(current, now);
        const nextState = { ...next, sessionElapsedMs: sessionElapsed };
        commit(nextState);
        const run = sessionRunRef.current;
        if (
          next.status === 'complete' &&
          run &&
          reportedSessionIdRef.current !== run.id
        ) {
          const completedSession = createCompletedSessionRecord(
            nextState,
            run.id,
            run.config,
            run.startedAt,
            Math.max(Date.now(), run.startedAt),
          );
          if (completedSession) {
            reportedSessionIdRef.current = run.id;
            onCompletedRef.current?.(completedSession);
          }
        }
        lastUiUpdateAtRef.current = now;
      } else if (now - lastUiUpdateAtRef.current >= UI_UPDATE_INTERVAL_MS) {
        commit({
          ...current,
          phaseElapsedMs: phaseElapsed,
          phaseProgress: duration > 0 ? Math.min(phaseElapsed / duration, 1) : 0,
          phaseRemainingMs: duration > 0 ? Math.max(duration - phaseElapsed, 0) : 0,
          sessionElapsedMs: sessionElapsed,
        });
        lastUiUpdateAtRef.current = now;
      }

      if (stateRef.current.status === 'running') {
        frameRef.current = requestAnimationFrame(tick);
      }
    },
    [commit, moveToNextPhase],
  );

  const scheduleFrame = useCallback(() => {
    cancelFrame();
    frameRef.current = requestAnimationFrame(updateLoop);
  }, [cancelFrame, updateLoop]);

  const start = useCallback(() => {
    if (stateRef.current.status !== 'idle') return;

    const now = getNow();
    const startedAt = Date.now();
    const initial = createInitialState(configRef.current);
    const runConfig = { ...configRef.current };
    phaseElapsedBaseRef.current = 0;
    phaseStartedAtRef.current = now;
    sessionElapsedBaseRef.current = 0;
    sessionStartedAtRef.current = now;
    roundStartedAtRef.current = now;
    roundElapsedBaseRef.current = 0;
    sessionRunRef.current = {
      id: createSessionId(),
      config: runConfig,
      startedAt,
    };
    reportedSessionIdRef.current = null;
    lastUiUpdateAtRef.current = now;
    commit({ ...initial, status: 'running', startedAt });
    scheduleFrame();
  }, [commit, scheduleFrame]);

  const pause = useCallback(() => {
    const current = stateRef.current;
    if (current.status !== 'running') return;

    const now = getNow();
    const phaseElapsed = phaseElapsedBaseRef.current + now - phaseStartedAtRef.current;
    const duration = getPhaseDuration(current.currentPhase, configRef.current);
    const sessionElapsed =
      sessionElapsedBaseRef.current + now - sessionStartedAtRef.current;

    phaseElapsedBaseRef.current = phaseElapsed;
    sessionElapsedBaseRef.current = sessionElapsed;
    roundElapsedBaseRef.current += now - roundStartedAtRef.current;
    roundStartedAtRef.current = now;
    cancelFrame();
    commit({
      ...current,
      status: 'paused',
      phaseElapsedMs: phaseElapsed,
      phaseProgress: duration > 0 ? Math.min(phaseElapsed / duration, 1) : 0,
      phaseRemainingMs: duration > 0 ? Math.max(duration - phaseElapsed, 0) : 0,
      sessionElapsedMs: sessionElapsed,
    });
  }, [cancelFrame, commit]);

  const resume = useCallback(() => {
    if (stateRef.current.status !== 'paused') return;

    const now = getNow();
    phaseStartedAtRef.current = now;
    sessionStartedAtRef.current = now;
    roundStartedAtRef.current = now;
    lastUiUpdateAtRef.current = now;
    commit({ ...stateRef.current, status: 'running' });
    scheduleFrame();
  }, [commit, scheduleFrame]);

  const completeHold = useCallback(() => {
    const current = stateRef.current;
    if (current.status !== 'running' || current.currentPhase !== 'hold') return;

    const now = getNow();
    const sessionElapsed =
      sessionElapsedBaseRef.current + now - sessionStartedAtRef.current;
    const holdDurationMs = Math.round(
      phaseElapsedBaseRef.current + now - phaseStartedAtRef.current,
    );
    const next = moveToNextPhase(
      {
        ...current,
        roundHoldDurationsMs: [
          ...current.roundHoldDurationsMs,
          holdDurationMs,
        ],
      },
      now,
      true,
    );
    commit({ ...next, sessionElapsedMs: sessionElapsed });
    lastUiUpdateAtRef.current = now;
  }, [commit, moveToNextPhase]);

  const stop = useCallback(() => {
    cancelFrame();
    phaseElapsedBaseRef.current = 0;
    sessionElapsedBaseRef.current = 0;
    roundElapsedBaseRef.current = 0;
    sessionRunRef.current = null;
    reportedSessionIdRef.current = null;
    commit(createInitialState(configRef.current));
  }, [cancelFrame, commit]);

  const reset = stop;

  useEffect(() => {
    mountedRef.current = true;
    const appStateSubscription = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active') pause();
    });
    const blurSubscription =
      Platform.OS === 'android' ? AppState.addEventListener('blur', pause) : null;

    return () => {
      mountedRef.current = false;
      appStateSubscription.remove();
      blurSubscription?.remove();
      cancelFrame();
    };
  }, [cancelFrame, pause]);

  return {
    ...state,
    start,
    pause,
    resume,
    completeHold,
    stop,
    reset,
  };
}
