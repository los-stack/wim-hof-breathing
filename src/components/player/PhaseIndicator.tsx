import type { ReactNode } from 'react';
import { useEffect } from 'react';
import {
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { colors, spacing } from '@/constants/theme';
import { PHASE_LABELS, type BreathPhase } from '@/types/session';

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
  phaseElapsedMs?: number;
  label?: string;
};

type PhaseTransitionProps = {
  phase: BreathPhase;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function PhaseTransition({
  phase,
  children,
  style,
}: PhaseTransitionProps) {
  return (
    <PhaseTransitionContent key={phase} style={style}>
      {children}
    </PhaseTransitionContent>
  );
}

function PhaseTransitionContent({
  children,
  style,
}: Pick<PhaseTransitionProps, 'children' | 'style'>) {
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, {
      duration: 220,
      easing: Easing.out(Easing.quad),
    });
  }, [opacity]);

  const transitionStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[transitionStyle, style]}>
      {children}
    </Animated.View>
  );
}

export function PhaseIndicator({
  phase,
  phaseRemainingMs,
  phaseElapsedMs = 0,
  label,
}: PhaseIndicatorProps) {
  const formatTime = (ms: number) => {
    if (ms <= 0) return '0:00';
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const phaseColor = PHASE_COLORS[phase];
  const phaseTime =
    phase === 'hold' ? formatTime(phaseElapsedMs) : formatTime(phaseRemainingMs);

  return (
    <PhaseTransition phase={phase} style={styles.container}>
      <AppText
        variant="label"
        color={phaseColor}
        align="center"
        style={styles.phaseLabel}
      >
        {label ?? PHASE_LABELS[phase]}
      </AppText>
      <AppText
        variant="display"
        color={phaseColor}
        style={styles.timer}
        accessibilityLiveRegion={phase === 'hold' ? 'polite' : 'none'}
        accessibilityLabel={
          phase === 'hold' ? `Затримка, минуло ${phaseTime}` : phaseTime
        }
      >
        {phaseTime}
      </AppText>
    </PhaseTransition>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.xs,
    maxWidth: '100%',
  },
  phaseLabel: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.1,
  },
  timer: {
    fontVariant: ['tabular-nums'],
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -1.2,
  },
});