import { useEffect, useRef } from 'react';

import { syncDailyPracticeReminder } from './reminders';

/**
 * Reconciles the scheduled local reminder with saved settings once on startup.
 * It never asks for permission; only the explicit settings toggle does that.
 */
export function useReminderBootstrap(
  ready: boolean,
  remindersEnabled: boolean,
): void {
  const syncedRef = useRef(false);

  useEffect(() => {
    if (!ready || syncedRef.current) return;
    syncedRef.current = true;
    void syncDailyPracticeReminder(remindersEnabled, {
      requestPermission: false,
    });
  }, [ready, remindersEnabled]);
}
