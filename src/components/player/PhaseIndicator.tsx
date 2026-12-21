import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { useEffect } from 'react';
import {
  StyleSheet,
  View,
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
import {
  colors,
  motion,
  phaseColors,
  spacing,
} from '@/constants/theme';
import { PHASE_LABELS, type BreathPhase } from '@/types/session';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

type PhaseIndicatorProps = {
  phase: BreathPhase;
  phaseRemainingMs: number;
  phaseElapsedMs?: number;
  label?: string;
  caption?: string;
  icon?: IoniconName;
  showTimer?: boolean;
};

type PhaseTransitionProps = {
  phase: BreathPhase;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const PHASE_ICONS: Record<BreathPhase, IoniconName> = {
  prepare: 'hourglass-outline',
  inhale: 'arrow-up',
  hold: 'pause',
  exhale: 'arrow-down',
  recovery: 'refresh',
  complete: 'checkmark',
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
      duration: motion.duration.short,
      easing: Easing.out(Easing.cubic),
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
  caption,
  icon,
  showTimer = true,
}: PhaseIndicatorProps) {
  const formatTime = (ms: number) => {
    if (ms <= 0) return '0:00';
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const phaseColor = phaseColors[phase];
  const phaseTime =
    phase === 'hold' ? formatTime(phaseElapsedMs) : formatTime(phaseRemainingMs);
  const phaseIcon = icon ?? PHASE_ICONS[phase];

  return (
    <PhaseTransition phase={phase} style={styles.container}>
      <View style={[styles.iconWrap, { backgroundColor: phaseColor }]}>
        <Ionicons
          name={phaseIcon}
          size={18}
          color={colors.onAccent}
          accessible={false}
        />
      </View>
      <AppText
        variant="label"
        color={phaseColor}
        align="center"
        numberOfLines={2}
        maxFontSizeMultiplier={1.2}
      >
        {label ?? PHASE_LABELS[phase]}
      </AppText>
      {showTimer && phase !== 'complete' ? (
        <AppText
          variant="timer"
          color={phaseColor}
          align="center"
          numeric
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          maxFontSizeMultiplier={1.3}
          accessibilityLiveRegion={phase === 'hold' ? 'polite' : 'none'}
          accessibilityLabel={
            phase === 'hold' ? `Затримка, минуло ${phaseTime}` : phaseTime
          }
        >
          {phaseTime}
        </AppText>
      ) : null}
      {caption ? (
        <AppText
          variant="callout"
          color={colors.textSecondary}
          align="center"
          numeric
          numberOfLines={1}
          style={styles.caption}
        >
          {caption}
        </AppText>
      ) : null}
    </PhaseTransition>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.xs,
    maxWidth: '100%',
  },
  iconWrap: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    marginBottom: 2,
  },
  caption: {
    marginTop: 2,
  },
});
