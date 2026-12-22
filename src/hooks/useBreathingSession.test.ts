import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';
import { AppState } from 'react-native';

import { useBreathingSession } from './useBreathingSession';
import type { CompletedSessionRecord, SessionConfig } from '@/types/session';

const config: SessionConfig = {
  rounds: 1,
  breathsPerRound: 2,
  pace: 'standard',
  inhaleMs: 1000,
  exhaleMs: 1000,
  recoveryMs: 1000,
};

type Frame = { id: number; callback: FrameRequestCallback };

describe('useBreathingSession', () => {
  let now = 0;
  let nextFrameId = 1;
  let frames: Frame[] = [];

  beforeEach(() => {
    now = 0;
    nextFrameId = 1;
    frames = [];
    jest.spyOn(performance, 'now').mockImplementation(() => now);
    jest
      .spyOn(globalThis, 'requestAnimationFrame')
      .mockImplementation((callback) => {
        const id = nextFrameId++;
        frames.push({ id, callback });
        return id;
      });
    jest
      .spyOn(globalThis, 'cancelAnimationFrame')
      .mockImplementation((id) => {
        frames = frames.filter((frame) => frame.id !== id);
      });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  function advance(ms: number) {
    now += ms;
  }

  async function flushFrame() {
    const frame = frames.shift();
    if (!frame) throw new Error('Expected a scheduled animation frame.');
    await act(async () => frame.callback(now));
  }

  async function startSession() {
    const hook = await renderHook(() => useBreathingSession(config));
    await act(async () => hook.result.current.start());
    return hook;
  }

  it('ignores duplicate starts and duplicate hold completions', async () => {
    const { result } = await startSession();

    await act(async () => result.current.start());
    expect(result.current.status).toBe('running');

    advance(5000);
    await flushFrame();
    advance(1000);
    await flushFrame();
    advance(1000);
    await flushFrame();
    advance(1000);
    await flushFrame();
    advance(1000);
    await flushFrame();
    expect(result.current.currentPhase).toBe('hold');

    await act(async () => result.current.completeHold());
    await act(async () => result.current.completeHold());
    expect(result.current.currentPhase).toBe('recovery');
    expect(result.current.roundHoldDurationsMs).toEqual([0]);
  });

  it('captures the manual hold duration and reports the session once', async () => {
    const onCompleted = jest.fn<(session: CompletedSessionRecord) => void>();
    const { result } = await renderHook(() =>
      useBreathingSession(config, onCompleted),
    );

    await act(async () => result.current.start());
    advance(5000);
    await flushFrame();
    advance(1000);
    await flushFrame();
    advance(1000);
    await flushFrame();
    advance(1000);
    await flushFrame();
    advance(1000);
    await flushFrame();
    expect(result.current.currentPhase).toBe('hold');

    advance(4000);
    await act(async () => result.current.completeHold());
    expect(result.current.roundHoldDurationsMs).toEqual([4000]);

    advance(1000);
    await flushFrame();

    expect(result.current.status).toBe('complete');
    expect(onCompleted).toHaveBeenCalledTimes(1);
    expect(onCompleted.mock.calls[0][0].rounds).toEqual([
      { roundNumber: 1, durationMs: 14000, holdDurationMs: 4000 },
    ]);
  });

  it('excludes paused time from the phase and session clocks', async () => {
    const { result } = await startSession();

    advance(2000);
    await act(async () => result.current.pause());
    expect(result.current.status).toBe('paused');
    expect(result.current.phaseElapsedMs).toBe(2000);
    expect(result.current.sessionElapsedMs).toBe(2000);

    advance(30_000);
    await act(async () => result.current.resume());
    advance(3000);
    await flushFrame();

    expect(result.current.status).toBe('running');
    expect(result.current.currentPhase).toBe('inhale');
    expect(result.current.sessionElapsedMs).toBe(5000);
  });

  it('resumes from the current phase position instead of restarting it', async () => {
    const { result } = await startSession();

    advance(4000);
    await act(async () => result.current.pause());
    advance(10_000);
    await act(async () => result.current.resume());
    advance(1000);
    await flushFrame();

    expect(result.current.currentPhase).toBe('inhale');
    expect(result.current.sessionElapsedMs).toBe(5000);
  });

  it('pauses automatically when the app leaves the foreground', async () => {
    let changeHandler: ((state: string) => void) | null = null;
    jest.spyOn(AppState, 'addEventListener').mockImplementation(((
      event: string,
      handler: (state: string) => void,
    ) => {
      if (event === 'change') changeHandler = handler;
      return { remove: jest.fn() };
    }) as unknown as typeof AppState.addEventListener);

    const { result } = await startSession();
    advance(1500);
    await act(async () => changeHandler?.('background'));

    expect(result.current.status).toBe('paused');
    expect(result.current.phaseElapsedMs).toBe(1500);
    expect(frames).toHaveLength(0);
  });

  it('uses the latest completion callback after a rerender', async () => {
    const firstCallback = jest.fn();
    const secondCallback = jest.fn();
    const { result, rerender } = await renderHook(
      ({ onCompleted }: { onCompleted: typeof firstCallback }) =>
        useBreathingSession(config, onCompleted),
      { initialProps: { onCompleted: firstCallback } },
    );

    await act(async () => result.current.start());
    await rerender({ onCompleted: secondCallback });

    advance(5000);
    await flushFrame();
    advance(1000);
    await flushFrame();
    advance(1000);
    await flushFrame();
    advance(1000);
    await flushFrame();
    advance(1000);
    await flushFrame();
    advance(5000);
    await act(async () => result.current.completeHold());
    advance(1000);
    await flushFrame();

    expect(firstCallback).not.toHaveBeenCalled();
    expect(secondCallback).toHaveBeenCalledTimes(1);
  });
});
