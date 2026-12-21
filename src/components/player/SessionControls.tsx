import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { spacing } from '@/constants/theme';
import type { BreathPhase, SessionState } from '@/types/session';

type SessionControlsProps = {
  status: SessionState['status'];
  phase: BreathPhase;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onCompleteHold: () => void;
  onStop: () => void;
  onReset: () => void;
  onGoToProgress: () => void;
  disabled?: boolean;
};

export function SessionControls({
  status,
  phase,
  onStart,
  onPause,
  onResume,
  onCompleteHold,
  onStop,
  onReset,
  onGoToProgress,
  disabled = false,
}: SessionControlsProps) {
  if (status === 'idle') {
    return (
      <View style={styles.container}>
        <Button
          label="Почати"
          icon="play"
          variant="primary"
          onPress={onStart}
          disabled={disabled}
          accessibilityLabel="Почати сесію"
          style={styles.mainButton}
        />
      </View>
    );
  }

  if (status === 'running') {
    if (phase === 'hold') {
      return (
        <View style={styles.container}>
          <Button
            label="Глибокий вдих"
            icon="arrow-up"
            variant="primary"
            onPress={onCompleteHold}
            disabled={disabled}
            accessibilityLabel="Глибокий вдих, завершити затримку"
            style={styles.mainButton}
          />
          <Button
            label="Пауза"
            icon="pause"
            variant="ghost"
            size="compact"
            onPress={onPause}
            disabled={disabled}
            accessibilityLabel="Поставити сесію на паузу"
          />
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <Button
          label="Пауза"
          icon="pause"
          variant="secondary"
          onPress={onPause}
          disabled={disabled}
          accessibilityLabel="Пауза"
          style={styles.mainButton}
        />
      </View>
    );
  }

  if (status === 'paused') {
    return (
      <View style={styles.container}>
        <Button
          label="Продовжити"
          icon="play"
          variant="primary"
          onPress={onResume}
          disabled={disabled}
          accessibilityLabel="Продовжити"
          style={styles.mainButton}
        />
        <Button
          label="Завершити"
          icon="close-circle-outline"
          variant="ghost"
          size="compact"
          onPress={onStop}
          disabled={disabled}
          accessibilityLabel="Завершити сесію"
        />
      </View>
    );
  }

  if (status === 'complete') {
    return (
      <View style={styles.container}>
        <Button
          label="Нова сесія"
          icon="refresh"
          variant="primary"
          onPress={onReset}
          disabled={disabled}
          style={styles.completePrimary}
        />
        <Button
          label="До прогресу"
          icon="stats-chart-outline"
          variant="secondary"
          size="compact"
          onPress={onGoToProgress}
          disabled={disabled}
        />
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'stretch',
    gap: spacing.sm,
  },
  mainButton: {
    minHeight: 64,
  },
  completePrimary: {
    minHeight: 56,
  },
});
