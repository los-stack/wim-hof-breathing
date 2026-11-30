import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { colors, spacing } from '@/constants/theme';
import type { BreathPhase } from '@/types/session';

const PHASE_ICONS: Record<BreathPhase, string> = {
  prepare: '🧘',
  inhale: '⬇️',
  hold: '⏸️',
  exhale: '⬆️',
  recovery: '💫',
  complete: '✅',
};

const PHASE_COLORS: Record<BreathPhase, string> = {
  prepare: colors.accent,
  inhale: colors.accent,
  hold: colors.warning,
  exhale: '#6B8E8E',
  recovery: colors.accent,
  complete: colors.accent,
};

type PhaseIndicatorProps = {
  phase: BreathPhase;
  phaseRemainingMs: number;
  label?: string;
  description?: string;
  compact?: boolean;
};

export function PhaseIndicator({
  phase,
  phaseRemainingMs,
  label,
  description,
  compact = false,
}: PhaseIndicatorProps) {
  const animatedOpacity = useSharedValue(0);
  const animatedTranslateY = useSharedValue(20);

  // Animate in on mount/phase change
  animatedOpacity.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.quad) });
  animatedTranslateY.value = withTiming(0, { duration: 400, easing: Easing.out(Easing.cubic) });

  const containerStyle = useAnimatedStyle(() => ({
    opacity: animatedOpacity.value,
    transform: [{ translateY: animatedTranslateY.value }],
  }));

  const formatTime = (ms: number) => {
    if (ms <= 0) return '0:00';
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const phaseColor = PHASE_COLORS[phase];
  const phaseIcon = PHASE_ICONS[phase];

  if (compact) {
    return (
      <Animated.View style={[styles.compactContainer, containerStyle]}>
        <AppText variant="label" color={phaseColor} style={styles.compactIcon}>
          {phaseIcon}
        </AppText>
        <View style={styles.compactContent}>
          <AppText variant="label" color={phaseColor}>
            {label ?? phase.toUpperCase()}
          </AppText>
          <AppText variant="title" color={phaseColor} style={styles.compactTime}>
            {formatTime(phaseRemainingMs)}
          </AppText>
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <AppText variant="label" color={phaseColor} style={styles.icon}>
        {phaseIcon}
      </AppText>
      <AppText variant="title" color={phaseColor} style={styles.phaseLabel}>
        {label ?? PHASE_LABELS[phase] ?? phase}
      </AppText>
      <AppText variant="display" color={phaseColor} style={styles.timer}>
        {formatTime(phaseRemainingMs)}
      </AppText>
      {description && (
        <AppText variant="body" color={colors.textSecondary} style={styles.description}>
          {description}
        </AppText>
      )}
    </Animated.View>
  );
}

// Re-export for convenience
export const PHASE_LABELS: Record<BreathPhase, string> = {
  prepare: 'Підготовка',
  inhale: 'Вдих',
  hold: 'Затримка',
  exhale: 'Видих',
  recovery: 'Відновлення',
  complete: 'Завершено',
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  icon: {
    fontSize: 28,
    lineHeight: 36,
  },
  phaseLabel: {
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  timer: {
    fontVariant: ['tabular-nums'],
    letterSpacing: -1,
  },
  description: {
    textAlign: 'center',
    maxWidth: 280,
    marginTop: spacing.xs,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  compactIcon: {
    fontSize: 20,
  },
  compactContent: {
    alignItems: 'flex-end',
  },
  compactTime: {
    fontVariant: ['tabular-nums'],
    lineHeight: 28,
  },
});