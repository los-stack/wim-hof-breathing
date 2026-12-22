import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

export const REMINDER_HOUR = 9;
export const REMINDER_MINUTE = 0;
export const REMINDER_CHANNEL_ID = 'practice-reminders';
export const REMINDER_KIND = 'daily-practice-reminder';

export type ReminderSyncStatus =
  | 'scheduled'
  | 'disabled'
  | 'denied'
  | 'unsupported'
  | 'error';

export type ReminderSyncResult = {
  status: ReminderSyncStatus;
  error?: string;
};

let foregroundHandlerConfigured = false;

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Невідома помилка сповіщень.';
}

function configureForegroundHandler(): void {
  if (foregroundHandlerConfigured) return;
  foregroundHandlerConfigured = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

async function cancelScheduledReminders(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const reminders = scheduled.filter(
    (request) => request.content.data?.kind === REMINDER_KIND,
  );
  await Promise.all(
    reminders.map((request) =>
      Notifications.cancelScheduledNotificationAsync(request.identifier),
    ),
  );
}

async function configureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
    name: 'Нагадування про практику',
    importance: AndroidImportance.DEFAULT,
  });
}

/**
 * Keeps the single daily local practice reminder in sync with the saved
 * preference. Calling this on startup never prompts for permission; enabling
 * the toggle passes `requestPermission: true`.
 */
export async function syncDailyPracticeReminder(
  enabled: boolean,
  options: { requestPermission?: boolean } = {},
): Promise<ReminderSyncResult> {
  if (Platform.OS === 'web') {
    return enabled ? { status: 'unsupported' } : { status: 'disabled' };
  }

  try {
    if (!enabled) {
      await cancelScheduledReminders();
      return { status: 'disabled' };
    }

    let permissions = await Notifications.getPermissionsAsync();
    if (!permissions.granted && options.requestPermission) {
      permissions = await Notifications.requestPermissionsAsync();
    }
    if (!permissions.granted) {
      return { status: 'denied' };
    }

    configureForegroundHandler();
    await configureAndroidChannel();
    await cancelScheduledReminders();

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Час для дихальної практики',
        body: 'Коротка сесія допоможе повернути спокійний ритм дихання.',
        data: { kind: REMINDER_KIND },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: REMINDER_HOUR,
        minute: REMINDER_MINUTE,
        ...(Platform.OS === 'android'
          ? { channelId: REMINDER_CHANNEL_ID }
          : {}),
      },
    });
    return { status: 'scheduled' };
  } catch (error) {
    return { status: 'error', error: getErrorMessage(error) };
  }
}

export function getReminderErrorMessage(result: ReminderSyncResult): string {
  switch (result.status) {
    case 'denied':
      return 'Дозволь сповіщення для застосунку в налаштуваннях пристрою, щоб увімкнути нагадування.';
    case 'unsupported':
      return 'Щоденні нагадування доступні на iOS та Android.';
    case 'error':
      return `Не вдалося налаштувати нагадування. ${result.error ?? ''}`.trim();
    default:
      return '';
  }
}
