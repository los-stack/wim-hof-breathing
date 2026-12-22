import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import {
  SESSION_AMBIENT_VOLUME,
  useSessionAmbient,
} from './useSessionAmbient';
import type { SessionState } from '@/types/session';

const mockPlayer = {
  loop: false,
  volume: 0,
  play: jest.fn(),
  pause: jest.fn(),
  seekTo: jest.fn(async (_seconds: number) => undefined),
};

jest.mock('expo-audio', () => ({
  useAudioPlayer: jest.fn(() => mockPlayer),
}));

type HookProps = {
  status: SessionState['status'];
  enabled: boolean;
};

function ambientHook(initialProps: HookProps) {
  return renderHook((props: HookProps) => useSessionAmbient(props), {
    initialProps,
  });
}

describe('useSessionAmbient', () => {
  beforeEach(() => {
    mockPlayer.loop = false;
    mockPlayer.volume = 0;
    mockPlayer.play.mockClear();
    mockPlayer.pause.mockClear();
    mockPlayer.seekTo.mockClear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('stays silent and rewinds while idle', async () => {
    await ambientHook({ status: 'idle', enabled: true });

    expect(mockPlayer.loop).toBe(true);
    expect(mockPlayer.volume).toBe(SESSION_AMBIENT_VOLUME);
    expect(mockPlayer.play).not.toHaveBeenCalled();
    expect(mockPlayer.pause).toHaveBeenCalledTimes(1);
    expect(mockPlayer.seekTo).toHaveBeenCalledWith(0);
  });

  it('loops only while running and enabled, without replaying on rerenders', async () => {
    const { rerender } = await ambientHook({
      status: 'running',
      enabled: true,
    });

    expect(mockPlayer.loop).toBe(true);
    expect(mockPlayer.volume).toBe(SESSION_AMBIENT_VOLUME);
    expect(mockPlayer.play).toHaveBeenCalledTimes(1);
    expect(mockPlayer.pause).not.toHaveBeenCalled();

    await rerender({ status: 'running', enabled: true });
    expect(mockPlayer.play).toHaveBeenCalledTimes(1);
  });

  it('pauses without rewinding and resumes from the paused position', async () => {
    const { rerender, unmount } = await ambientHook({
      status: 'running',
      enabled: true,
    });

    await rerender({ status: 'paused', enabled: true });
    expect(mockPlayer.pause).toHaveBeenCalledTimes(1);
    expect(mockPlayer.seekTo).not.toHaveBeenCalled();

    await rerender({ status: 'running', enabled: true });
    expect(mockPlayer.play).toHaveBeenCalledTimes(2);
    expect(mockPlayer.seekTo).not.toHaveBeenCalled();

    await act(async () => {
      unmount();
    });
    expect(mockPlayer.pause).toHaveBeenCalledTimes(2);
  });

  it('silences and rewinds when disabled or completed', async () => {
    const { rerender } = await ambientHook({
      status: 'running',
      enabled: true,
    });

    await rerender({ status: 'running', enabled: false });
    expect(mockPlayer.pause).toHaveBeenCalledTimes(1);
    expect(mockPlayer.seekTo).toHaveBeenCalledWith(0);

    await rerender({ status: 'running', enabled: true });
    expect(mockPlayer.play).toHaveBeenCalledTimes(2);

    await rerender({ status: 'paused', enabled: true });
    await rerender({ status: 'complete', enabled: true });
    expect(mockPlayer.pause).toHaveBeenCalledTimes(3);
    expect(mockPlayer.seekTo).toHaveBeenCalledTimes(2);
    expect(mockPlayer.seekTo).toHaveBeenLastCalledWith(0);
  });

  it('rewinds when disabled while paused and stays silent', async () => {
    const { rerender } = await ambientHook({
      status: 'running',
      enabled: true,
    });

    await rerender({ status: 'paused', enabled: true });
    expect(mockPlayer.seekTo).not.toHaveBeenCalled();

    await rerender({ status: 'paused', enabled: false });
    expect(mockPlayer.pause).toHaveBeenCalledTimes(2);
    expect(mockPlayer.seekTo).toHaveBeenCalledWith(0);

    await rerender({ status: 'running', enabled: false });
    expect(mockPlayer.play).toHaveBeenCalledTimes(1);
  });

  it('never starts playback when disabled from the beginning', async () => {
    await ambientHook({ status: 'running', enabled: false });

    expect(mockPlayer.play).not.toHaveBeenCalled();
    expect(mockPlayer.pause).toHaveBeenCalledTimes(1);
    expect(mockPlayer.seekTo).toHaveBeenCalledWith(0);
  });
});
