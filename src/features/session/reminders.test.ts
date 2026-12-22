import {
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import {
  REMINDER_CHANNEL_ID,
  REMINDER_HOUR,
  REMINDER_KIND,
  REMINDER_MINUTE,
  getReminderErrorMessage,
  syncDailyPracticeReminder,
} from './reminders';

jest.mock('expo-notifications', () => ({
  AndroidImportance: { DEFAULT: 5 },
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  setNotificationHandler: jest.fn(),
}));

const notificationsMock = jest.mocked(Notifications);

describe('daily practice reminders', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    notificationsMock.getPermissionsAsync.mockResolvedValue({
      granted: true,
    } as Awaited<ReturnType<typeof Notifications.getPermissionsAsync>>);
    notificationsMock.requestPermissionsAsync.mockResolvedValue({
      granted: true,
    } as Awaited<ReturnType<typeof Notifications.requestPermissionsAsync>>);
    notificationsMock.getAllScheduledNotificationsAsync.mockResolvedValue([
      {
        identifier: 'practice-reminder-old',
        content: { data: { kind: REMINDER_KIND } },
      },
      {
        identifier: 'other-notification',
        content: { data: { kind: 'something-else' } },
      },
    ] as unknown as Awaited<
      ReturnType<typeof Notifications.getAllScheduledNotificationsAsync>
    >);
    notificationsMock.scheduleNotificationAsync.mockResolvedValue(
      'practice-reminder-new',
    );
  });

  it('cancels only practice reminders when disabled', async () => {
    const result = await syncDailyPracticeReminder(false);

    expect(result).toEqual({ status: 'disabled' });
    expect(
      notificationsMock.cancelScheduledNotificationAsync,
    ).toHaveBeenCalledWith('practice-reminder-old');
    expect(notificationsMock.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('does not prompt or schedule when permission is unavailable', async () => {
    notificationsMock.getPermissionsAsync.mockResolvedValue({
      granted: false,
    } as Awaited<ReturnType<typeof Notifications.getPermissionsAsync>>);

    const result = await syncDailyPracticeReminder(true);

    expect(result).toEqual({ status: 'denied' });
    expect(notificationsMock.requestPermissionsAsync).not.toHaveBeenCalled();
    expect(notificationsMock.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('requests permission and schedules the daily 9:00 reminder', async () => {
    notificationsMock.getPermissionsAsync.mockResolvedValue({
      granted: false,
    } as Awaited<ReturnType<typeof Notifications.getPermissionsAsync>>);

    const result = await syncDailyPracticeReminder(true, {
      requestPermission: true,
    });

    expect(notificationsMock.requestPermissionsAsync).toHaveBeenCalledTimes(1);
    expect(
      notificationsMock.cancelScheduledNotificationAsync,
    ).toHaveBeenCalledWith('practice-reminder-old');
    expect(notificationsMock.scheduleNotificationAsync).toHaveBeenCalledWith({
      content: {
        title: 'Час для дихальної практики',
        body: 'Коротка сесія допоможе повернути спокійний ритм дихання.',
        data: { kind: REMINDER_KIND },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: REMINDER_HOUR,
        minute: REMINDER_MINUTE,
      },
    });
    expect(result).toEqual({ status: 'scheduled' });
  });

  it('configures the Android channel and includes it in the trigger', async () => {
    const originalOS = Platform.OS;
    Object.defineProperty(Platform, 'OS', {
      configurable: true,
      value: 'android',
    });

    try {
      const result = await syncDailyPracticeReminder(true);

      expect(notificationsMock.setNotificationChannelAsync).toHaveBeenCalledWith(
        REMINDER_CHANNEL_ID,
        {
          name: 'Нагадування про практику',
          importance: 5,
        },
      );
      expect(notificationsMock.scheduleNotificationAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          trigger: expect.objectContaining({
            channelId: REMINDER_CHANNEL_ID,
          }),
        }),
      );
      expect(result).toEqual({ status: 'scheduled' });
    } finally {
      Object.defineProperty(Platform, 'OS', {
        configurable: true,
        value: originalOS,
      });
    }
  });

  it('surfaces scheduling errors without throwing', async () => {
    notificationsMock.scheduleNotificationAsync.mockRejectedValue(
      new Error('denied by OS'),
    );

    const result = await syncDailyPracticeReminder(true);

    expect(result).toEqual({ status: 'error', error: 'denied by OS' });
    expect(getReminderErrorMessage(result)).toContain('denied by OS');
  });

  it('reports unsupported platforms only when enabling', async () => {
    const originalOS = Platform.OS;
    Object.defineProperty(Platform, 'OS', {
      configurable: true,
      value: 'web',
    });

    try {
      await expect(syncDailyPracticeReminder(true)).resolves.toEqual({
        status: 'unsupported',
      });
      await expect(syncDailyPracticeReminder(false)).resolves.toEqual({
        status: 'disabled',
      });
    } finally {
      Object.defineProperty(Platform, 'OS', {
        configurable: true,
        value: originalOS,
      });
    }
  });
});
