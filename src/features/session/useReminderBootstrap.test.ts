import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';

import { syncDailyPracticeReminder } from './reminders';
import { useReminderBootstrap } from './useReminderBootstrap';

jest.mock('./reminders', () => ({
  syncDailyPracticeReminder: jest.fn(async () => ({ status: 'disabled' })),
}));

const syncMock = jest.mocked(syncDailyPracticeReminder);

describe('useReminderBootstrap', () => {
  beforeEach(() => {
    syncMock.mockClear();
  });

  it('waits for loaded settings and reconciles the reminder once', async () => {
    const { rerender } = await renderHook(
      ({ ready, enabled }: { ready: boolean; enabled: boolean }) =>
        useReminderBootstrap(ready, enabled),
      { initialProps: { ready: false, enabled: true } },
    );

    expect(syncMock).not.toHaveBeenCalled();

    await rerender({ ready: true, enabled: true });
    expect(syncMock).toHaveBeenCalledTimes(1);
    expect(syncMock).toHaveBeenCalledWith(true, {
      requestPermission: false,
    });

    await rerender({ ready: true, enabled: false });
    expect(syncMock).toHaveBeenCalledTimes(1);
  });

  it('cancels stale reminders when startup settings have them disabled', async () => {
    await renderHook(() => useReminderBootstrap(true, false));

    expect(syncMock).toHaveBeenCalledTimes(1);
    expect(syncMock).toHaveBeenCalledWith(false, {
      requestPermission: false,
    });
  });
});
