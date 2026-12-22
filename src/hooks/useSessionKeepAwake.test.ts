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
  activateKeepAwakeAsync,
  deactivateKeepAwake,
} from 'expo-keep-awake';

import {
  SESSION_KEEP_AWAKE_TAG,
  useSessionKeepAwake,
} from './useSessionKeepAwake';

jest.mock('expo-keep-awake', () => ({
  activateKeepAwakeAsync: jest.fn(async () => undefined),
  deactivateKeepAwake: jest.fn(async () => undefined),
}));

const activateMock = jest.mocked(activateKeepAwakeAsync);
const deactivateMock = jest.mocked(deactivateKeepAwake);

describe('useSessionKeepAwake', () => {
  beforeEach(() => {
    activateMock.mockClear();
    deactivateMock.mockClear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  async function flushAsync() {
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
  }

  it('does nothing while the session is not active', async () => {
    await renderHook(() => useSessionKeepAwake(false));

    expect(activateMock).not.toHaveBeenCalled();
    expect(deactivateMock).not.toHaveBeenCalled();
  });

  it('activates while running and releases on pause, stop or unmount', async () => {
    const { rerender, unmount } = await renderHook(
      ({ active }: { active: boolean }) => useSessionKeepAwake(active),
      { initialProps: { active: true } },
    );

    await flushAsync();
    expect(activateMock).toHaveBeenCalledWith(SESSION_KEEP_AWAKE_TAG);
    expect(deactivateMock).not.toHaveBeenCalled();

    await rerender({ active: false });
    await flushAsync();
    expect(deactivateMock).toHaveBeenCalledWith(SESSION_KEEP_AWAKE_TAG);

    deactivateMock.mockClear();
    await rerender({ active: true });
    await flushAsync();
    expect(activateMock).toHaveBeenCalledTimes(2);

    await unmount();
    await flushAsync();
    expect(deactivateMock).toHaveBeenCalledWith(SESSION_KEEP_AWAKE_TAG);
  });

  it('releases the lock even if activation resolves after unmount', async () => {
    let resolveActivation: () => void = () => undefined;
    activateMock.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          resolveActivation = resolve;
        }),
    );

    const { unmount } = await renderHook(() => useSessionKeepAwake(true));
    await unmount();
    resolveActivation();
    await flushAsync();

    expect(deactivateMock).toHaveBeenCalledWith(SESSION_KEEP_AWAKE_TAG);
  });
});
