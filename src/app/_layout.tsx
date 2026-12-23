import { Stack } from 'expo-router';
import { DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors } from '../constants/theme';
import { SessionHistoryProvider } from '../features/session/SessionHistoryContext';
import {
  SessionSettingsProvider,
  useSessionSettings,
} from '../features/session/SessionSettingsContext';
import { useReminderBootstrap } from '../features/session/useReminderBootstrap';

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.background,
    text: colors.text,
    border: colors.border,
    notification: colors.accent,
  },
};

function ReminderBootstrap() {
  const { settings, loadStatus } = useSessionSettings();
  useReminderBootstrap(loadStatus === 'ready', settings.remindersEnabled);
  return null;
}

export default function RootLayout() {
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background).catch(() => undefined);
  }, []);

  return (
    <ThemeProvider value={navigationTheme}>
      <SessionSettingsProvider>
        <ReminderBootstrap />
        <SessionHistoryProvider>
          <View style={styles.root}>
            <StatusBar style="dark" />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
              }}
            >
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="safety" options={{ animation: 'fade' }} />
              <Stack.Screen name="session" options={{ animation: 'fade' }} />
              <Stack.Screen name="guide" options={{ animation: 'fade' }} />
              <Stack.Screen name="method" options={{ animation: 'fade' }} />
            </Stack>
          </View>
        </SessionHistoryProvider>
      </SessionSettingsProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
