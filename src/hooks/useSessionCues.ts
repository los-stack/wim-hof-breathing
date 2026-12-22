import { useEffect, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { useAudioPlayer, type AudioPlayer } from 'expo-audio';

import type { BreathPhase, SessionState } from '@/types/session';

type UseSessionCuesInput = {
  phase: BreathPhase;
  status: SessionState['status'];
  hapticsEnabled: boolean;
  audioEnabled: boolean;
};

const CUE_SOURCES = {
  inhale: require('../../assets/sounds/cue-inhale.wav'),
  exhale: require('../../assets/sounds/cue-exhale.wav'),
  hold: require('../../assets/sounds/cue-hold.wav'),
  recovery: require('../../assets/sounds/cue-recovery.wav'),
  complete: require('../../assets/sounds/cue-complete.wav'),
} as const;

type CuePhase = keyof typeof CUE_SOURCES;

export const SESSION_CUE_VOLUME = 0.8;

function isCuePhase(phase: BreathPhase): phase is CuePhase {
  return phase !== 'prepare';
}

function playHaptic(phase: CuePhase): void {
  let feedback: Promise<void>;
  switch (phase) {
    case 'inhale':
      feedback = Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      break;
    case 'exhale':
      feedback = Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
      break;
    case 'hold':
      feedback = Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      break;
    case 'recovery':
      feedback = Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      break;
    case 'complete':
      feedback = Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      break;
  }
  void feedback.catch(() => undefined);
}

function playCue(player: AudioPlayer): void {
  try {
    player.volume = SESSION_CUE_VOLUME;
    void player
      .seekTo(0)
      .then(() => player.play())
      .catch(() => undefined);
  } catch {
    // Audio playback is a non-essential enhancement; never interrupt a session.
  }
}

/**
 * Plays short haptic and audio cues on phase changes while the user is
 * actively practising. Pausing, resuming or resetting never replays a cue.
 */
export function useSessionCues({
  phase,
  status,
  hapticsEnabled,
  audioEnabled,
}: UseSessionCuesInput): void {
  const inhalePlayer = useAudioPlayer(CUE_SOURCES.inhale);
  const exhalePlayer = useAudioPlayer(CUE_SOURCES.exhale);
  const holdPlayer = useAudioPlayer(CUE_SOURCES.hold);
  const recoveryPlayer = useAudioPlayer(CUE_SOURCES.recovery);
  const completePlayer = useAudioPlayer(CUE_SOURCES.complete);
  const lastPhaseRef = useRef<BreathPhase>(phase);

  useEffect(() => {
    if (phase === lastPhaseRef.current) return;
    lastPhaseRef.current = phase;

    if (!isCuePhase(phase)) return;
    const isCompleting = phase === 'complete';
    if (isCompleting ? status !== 'complete' : status !== 'running') return;

    if (hapticsEnabled) playHaptic(phase);
    if (!audioEnabled) return;

    const players: Record<CuePhase, AudioPlayer> = {
      inhale: inhalePlayer,
      exhale: exhalePlayer,
      hold: holdPlayer,
      recovery: recoveryPlayer,
      complete: completePlayer,
    };
    playCue(players[phase]);
  }, [
    audioEnabled,
    completePlayer,
    exhalePlayer,
    hapticsEnabled,
    holdPlayer,
    inhalePlayer,
    phase,
    recoveryPlayer,
    status,
  ]);
}
