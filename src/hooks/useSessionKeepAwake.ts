import { useEffect } from 'react';
import {
  activateKeepAwakeAsync,
  deactivateKeepAwake,
} from 'expo-keep-awake';

export const SESSION_KEEP_AWAKE_TAG = 'wim-hof-active-session';

/**
 * Keeps the screen awake only while an active breathing session is running.
 * Activation and release are chained so a fast mount/unmount never leaves
 * the device awake.
 */
export function useSessionKeepAwake(active: boolean): void {
  useEffect(() => {
    if (!active) return;

    let released = false;
    const activation = activateKeepAwakeAsync(SESSION_KEEP_AWAKE_TAG).catch(
      () => undefined,
    );

    return () => {
      released = true;
      void activation.then(() => {
        if (!released) return;
        return deactivateKeepAwake(SESSION_KEEP_AWAKE_TAG).catch(
          () => undefined,
        );
      });
    };
  }, [active]);
}
