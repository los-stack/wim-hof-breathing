import { useEffect } from 'react';
import { useAudioPlayer, type AudioPlayer } from 'expo-audio';

import type { SessionState } from '@/types/session';

type UseSessionAmbientInput = {
  status: SessionState['status'];
  enabled: boolean;
};

const AMBIENT_SOUND = require('../../assets/sounds/mild-heart-murmur.mp3');

export const SESSION_AMBIENT_VOLUME = 0.4;

function startAmbient(player: AudioPlayer): void {
  player.loop = true;
  player.volume = SESSION_AMBIENT_VOLUME;
  player.play();
}

function stopAmbient(player: AudioPlayer, rewind: boolean): void {
  player.loop = true;
  player.volume = SESSION_AMBIENT_VOLUME;
  player.pause();
  if (rewind) {
    void player.seekTo(0).catch(() => undefined);
  }
}

function pauseAmbientOnUnmount(player: AudioPlayer): void {
  player.pause();
}

/**
 * Loops the supplied heart-murmur ambient track only while the session is
 * actively running. Pausing keeps the playback position so resuming continues
 * the soundscape; stopping, completing, or disabling the toggle rewinds and
 * silences it.
 */
export function useSessionAmbient({
  status,
  enabled,
}: UseSessionAmbientInput): void {
  const player = useAudioPlayer(AMBIENT_SOUND);
  const shouldPlay = enabled && status === 'running';

  useEffect(() => {
    try {
      if (shouldPlay) {
        startAmbient(player);
        return;
      }
      stopAmbient(player, !enabled || status !== 'paused');
    } catch {
      // Ambient audio is optional; playback errors never interrupt a session.
    }
  }, [enabled, player, shouldPlay, status]);

  useEffect(
    () => () => {
      try {
        pauseAmbientOnUnmount(player);
      } catch {
        // expo-audio also releases the player on unmount.
      }
    },
    [player],
  );
}
