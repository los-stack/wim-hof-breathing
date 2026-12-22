import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';

import { SESSION_CUE_VOLUME, useSessionCues } from './useSessionCues';
import type { BreathPhase, SessionState } from '@/types/session';

type MockPlayer = {
  volume?: number;
  seekTo: jest.Mock<(seconds: number) => Promise<void>>;
  play: jest.Mock<() => void>;
};

const mockPlayers: MockPlayer[] = [];
let mockPlayerCallIndex = 0;

jest.mock('expo-audio', () => ({
  useAudioPlayer: jest.fn(() => {
    const slot = mockPlayerCallIndex % 5;
    mockPlayerCallIndex += 1;
    const existing = mockPlayers[slot];
    if (existing) return existing;
    const player = {
      seekTo: jest.fn(async () => undefined),
      play: jest.fn(),
    };
    mockPlayers[slot] = player;
    return player;
  }),
}));

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(async () => undefined),
  notificationAsync: jest.fn(async () => undefined),
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Soft: 'soft',
  },
  NotificationFeedbackType: {
    Success: 'success',
    Warning: 'warning',
  },
}));

type HookProps = {
  phase: BreathPhase;
  status: SessionState['status'];
  hapticsEnabled: boolean;
  audioEnabled: boolean;
};

function cueHook(initialProps: HookProps) {
  return renderHook((props: HookProps) => useSessionCues(props), {
    initialProps,
  });
}

describe('useSessionCues', () => {
  beforeEach(() => {
    mockPlayers.length = 0;
    mockPlayerCallIndex = 0;
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  async function flushAudio() {
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
  }

  it('plays the matching haptic and audio cue when a phase starts', async () => {
    const { rerender } = await cueHook({
      phase: 'prepare',
      status: 'running',
      hapticsEnabled: true,
      audioEnabled: true,
    });
    const [inhalePlayer, , holdPlayer] = mockPlayers;

    await rerender({
      phase: 'inhale',
      status: 'running',
      hapticsEnabled: true,
      audioEnabled: true,
    });
    await flushAudio();
    expect(Haptics.impactAsync).toHaveBeenLastCalledWith(
      Haptics.ImpactFeedbackStyle.Light,
    );
    expect(inhalePlayer.volume).toBe(SESSION_CUE_VOLUME);
    expect(inhalePlayer.seekTo).toHaveBeenCalledWith(0);
    expect(inhalePlayer.play).toHaveBeenCalledTimes(1);

    await rerender({
      phase: 'hold',
      status: 'running',
      hapticsEnabled: true,
      audioEnabled: true,
    });
    await flushAudio();
    expect(Haptics.notificationAsync).toHaveBeenLastCalledWith(
      Haptics.NotificationFeedbackType.Warning,
    );
    expect(holdPlayer.play).toHaveBeenCalledTimes(1);
  });

  it('does not replay cues on pause, resume or rerenders', async () => {
    const { rerender } = await cueHook({
      phase: 'inhale',
      status: 'running',
      hapticsEnabled: true,
      audioEnabled: true,
    });

    await rerender({
      phase: 'inhale',
      status: 'paused',
      hapticsEnabled: true,
      audioEnabled: true,
    });
    await rerender({
      phase: 'inhale',
      status: 'running',
      hapticsEnabled: true,
      audioEnabled: true,
    });
    await rerender({
      phase: 'inhale',
      status: 'running',
      hapticsEnabled: false,
      audioEnabled: false,
    });

    expect(Haptics.impactAsync).not.toHaveBeenCalled();
    expect(mockPlayers.every((player) => player.play.mock.calls.length === 0)).toBe(
      true,
    );
  });

  it('honours the haptics and audio toggles independently', async () => {
    const { rerender } = await cueHook({
      phase: 'inhale',
      status: 'running',
      hapticsEnabled: true,
      audioEnabled: false,
    });

    await rerender({
      phase: 'exhale',
      status: 'running',
      hapticsEnabled: true,
      audioEnabled: false,
    });
    expect(Haptics.impactAsync).toHaveBeenCalledWith(
      Haptics.ImpactFeedbackStyle.Soft,
    );
    expect(mockPlayers.every((player) => player.play.mock.calls.length === 0)).toBe(
      true,
    );

    await rerender({
      phase: 'hold',
      status: 'running',
      hapticsEnabled: false,
      audioEnabled: true,
    });
    await flushAudio();
    expect(Haptics.notificationAsync).not.toHaveBeenCalled();
    expect(mockPlayers[2].play).toHaveBeenCalledTimes(1);
  });

  it('plays the completion cue only when the session completes', async () => {
    const { rerender } = await cueHook({
      phase: 'recovery',
      status: 'running',
      hapticsEnabled: true,
      audioEnabled: true,
    });

    await rerender({
      phase: 'prepare',
      status: 'idle',
      hapticsEnabled: true,
      audioEnabled: true,
    });
    expect(mockPlayers[4].play).not.toHaveBeenCalled();

    await rerender({
      phase: 'recovery',
      status: 'running',
      hapticsEnabled: true,
      audioEnabled: true,
    });
    await rerender({
      phase: 'complete',
      status: 'complete',
      hapticsEnabled: true,
      audioEnabled: true,
    });
    await flushAudio();

    expect(Haptics.notificationAsync).toHaveBeenLastCalledWith(
      Haptics.NotificationFeedbackType.Success,
    );
    expect(mockPlayers[4].play).toHaveBeenCalledTimes(1);
  });
});
