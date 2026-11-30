import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

// Import haptics dynamically to avoid issues in Expo Go
let Haptics: typeof import('expo-haptics') | null = null;
if (Platform.OS !== 'web') {
  try {
    Haptics = require('expo-haptics');
  } catch {
    Haptics = null;
  }
}

import {
  type BreathPhase,
  type Round,
  type SessionConfig,
  type SessionState,
  type UseBreathingSessionReturn,
  BREATH_PHASES,
} from '@/types/session';

// Hold time progression per round (Wim Hof method: increases slightly each round)
const HOLD_TIMES_MS = [30000, 40000, 50000, 60000, 75000];
const RECOVERY_MS = 15000;
const PREPARE_MS = 5000;

function getPhaseConfig(
  phase: BreathPhase,
  config: SessionConfig,
  roundIndex: number
): { durationMs: number; color: string; hapticType?: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' } {
  switch (phase) {
    case 'prepare':
      return { durationMs: PREPARE_MS, color: '#8CC5BD', hapticType: 'light' };
    case 'inhale':
      return { durationMs: config.inhaleMs, color: '#8CC5BD', hapticType: 'light' };
    case 'hold':
      return { durationMs: HOLD_TIMES_MS[Math.min(roundIndex, HOLD_TIMES_MS.length - 1)], color: '#E3B27A', hapticType: 'medium' };
    case 'exhale':
      return { durationMs: config.exhaleMs, color: '#6B8E8E', hapticType: 'light' };
    case 'recovery':
      return { durationMs: RECOVERY_MS, color: '#8CC5BD', hapticType: 'heavy' };
    case 'complete':
      return { durationMs: 0, color: '#8CC5BD', hapticType: 'success' };
    default:
      return { durationMs: 0, color: '#8CC5BD' };
  }
}

function triggerHaptic(type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error') {
  if (!Haptics) return;

  try {
    if (type === 'success' || type === 'warning' || type === 'error') {
      const styleMap = {
        success: Haptics.NotificationFeedbackType.Success,
        warning: Haptics.NotificationFeedbackType.Warning,
        error: Haptics.NotificationFeedbackType.Error,
      } as const;
      Haptics.notificationAsync(styleMap[type]);
    } else {
      const styleMap = {
        light: Haptics.ImpactFeedbackStyle.Light,
        medium: Haptics.ImpactFeedbackStyle.Medium,
        heavy: Haptics.ImpactFeedbackStyle.Heavy,
      } as const;
      Haptics.impactAsync(styleMap[type]);
    }
  } catch {
    // Haptics not available, silent fail
  }
}

function createInitialState(config: SessionConfig): SessionState {
  return {
    status: 'idle',
    currentRound: 0,
    totalRounds: config.rounds,
    currentPhase: 'prepare',
    phaseProgress: 0,
    phaseRemainingMs: PREPARE_MS,
    sessionElapsedMs: 0,
    roundsCompleted: [],
    startedAt: null,
  };
}

export function useBreathingSession(config: SessionConfig): UseBreathingSessionReturn {
  const [state, setState] = useState<SessionState>(() => createInitialState(config));
  const animationFrameRef = useRef<number | null>(null);
  const phaseStartTimeRef = useRef<number>(0);
  const phaseDurationRef = useRef<number>(PREPARE_MS);
  const isMountedRef = useRef(true);
  const completedRoundsRef = useRef<Round[]>([]);
  const configRef = useRef(config);

  // Refs for callbacks to break circular dependency
  const handlePhaseCompleteRef = useRef<(prev: SessionState) => SessionState | null>(null);
  const updateLoopRef = useRef<FrameRequestCallback | null>(null);

  // Update config ref in effect
  useEffect(() => {
    configRef.current = config;
  }, [config]);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Define handlePhaseComplete and store in ref
  useEffect(() => {
    handlePhaseCompleteRef.current = (prev: SessionState): SessionState => {
      const { currentPhase, currentRound, totalRounds } = prev;
      const currentConfig = configRef.current;

      const phaseIndex = BREATH_PHASES.indexOf(currentPhase as BreathPhase);
      let nextPhase: BreathPhase;
      let nextRound = currentRound;
      let nextStatus: SessionState['status'] = 'running';

      if (phaseIndex < BREATH_PHASES.length - 1) {
        nextPhase = BREATH_PHASES[phaseIndex + 1];
      } else {
        const roundData: Round = {
          index: currentRound + 1,
          inhaleMs: currentConfig.inhaleMs,
          exhaleMs: currentConfig.exhaleMs,
          holdMs: HOLD_TIMES_MS[Math.min(currentRound, HOLD_TIMES_MS.length - 1)],
          recoveryMs: RECOVERY_MS,
        };
        completedRoundsRef.current = [...completedRoundsRef.current, roundData];

        if (currentRound + 1 >= totalRounds) {
          nextPhase = 'complete';
          nextStatus = 'complete';
          nextRound = currentRound;
        } else {
          nextPhase = 'inhale';
          nextRound = currentRound + 1;
        }
      }

      const nextConfig = getPhaseConfig(nextPhase, currentConfig, nextRound);
      if (nextConfig.hapticType) {
        triggerHaptic(nextConfig.hapticType);
      }

      phaseStartTimeRef.current = Date.now();
      phaseDurationRef.current = nextConfig.durationMs;

      return {
        ...prev,
        status: nextStatus,
        currentRound: nextRound,
        currentPhase: nextPhase,
        phaseProgress: 0,
        phaseRemainingMs: nextConfig.durationMs,
        roundsCompleted: completedRoundsRef.current,
      };
    };
  }, []);

  // Define updateLoop and store in ref
  useEffect(() => {
    updateLoopRef.current = () => {
      if (!isMountedRef.current) return;

      const now = Date.now();
      const elapsed = now - phaseStartTimeRef.current;
      const duration = phaseDurationRef.current;

      // Guard against division by zero (e.g., when phase is 'complete' with duration 0)
      if (duration <= 0) {
        // Phase has no duration, trigger completion immediately if running
        setState((prev) => {
          if (prev.status !== 'running') return prev;
          if (handlePhaseCompleteRef.current) {
            const result = handlePhaseCompleteRef.current(prev);
            if (result) return result;
          }
          return prev;
        });
        return;
      }

      const progress = Math.min(elapsed / duration, 1);
      const remaining = Math.max(duration - elapsed, 0);

      setState((prev) => {
        if (prev.status !== 'running') return prev;

        const nextState: SessionState = {
          ...prev,
          phaseProgress: progress,
          phaseRemainingMs: remaining,
          sessionElapsedMs: prev.sessionElapsedMs + (prev.phaseRemainingMs - remaining),
        };

        if (progress >= 1 && handlePhaseCompleteRef.current) {
          const result = handlePhaseCompleteRef.current(nextState);
          if (result) return result;
        }

        return nextState;
      });

      if (isMountedRef.current && updateLoopRef.current) {
        animationFrameRef.current = requestAnimationFrame(updateLoopRef.current);
      }
    };
  }, []);

  const start = useCallback(() => {
    setState((prev) => {
      if (prev.status !== 'idle' && prev.status !== 'prepare') return prev;

      phaseStartTimeRef.current = Date.now();
      phaseDurationRef.current = PREPARE_MS;
      completedRoundsRef.current = [];

      const prepareConfig = getPhaseConfig('prepare', configRef.current, 0);
      if (prepareConfig.hapticType) triggerHaptic(prepareConfig.hapticType);

      return {
        ...prev,
        status: 'running',
        currentPhase: 'prepare',
        phaseProgress: 0,
        phaseRemainingMs: PREPARE_MS,
        sessionElapsedMs: 0,
        startedAt: Date.now(),
        roundsCompleted: [],
      };
    });

    if (updateLoopRef.current) {
      animationFrameRef.current = requestAnimationFrame(updateLoopRef.current);
    }
  }, []);

  const pause = useCallback(() => {
    setState((prev) => {
      if (prev.status !== 'running') return prev;
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return { ...prev, status: 'paused' };
    });
  }, []);

  const resume = useCallback(() => {
    setState((prev) => {
      if (prev.status !== 'paused') return prev;
      phaseStartTimeRef.current = Date.now() - (phaseDurationRef.current * prev.phaseProgress);
      if (updateLoopRef.current) {
        animationFrameRef.current = requestAnimationFrame(updateLoopRef.current);
      }
      return { ...prev, status: 'running' };
    });
  }, []);

  const skipPhase = useCallback(() => {
    setState((prev) => {
      if (prev.status !== 'running') return prev;
      if (handlePhaseCompleteRef.current) {
        const result = handlePhaseCompleteRef.current(prev);
        if (result) return result;
      }
      return prev;
    });
  }, []);

  const stop = useCallback(() => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    setState(createInitialState(configRef.current));
  }, []);

  const reset = useCallback(() => {
    stop();
    setState(createInitialState(configRef.current));
  }, [stop]);

  return {
    ...state,
    start,
    pause,
    resume,
    skipPhase,
    stop,
    reset,
  };
}

// Helper to get phase config for UI components
export function usePhaseConfig(state: Pick<SessionState, 'currentPhase' | 'currentRound'>, config: SessionConfig) {
  return getPhaseConfig(state.currentPhase, config, state.currentRound);
}