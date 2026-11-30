import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { colors, radius, spacing } from '@/constants/theme';

type SessionControlsProps = {
  status: 'idle' | 'prepare' | 'running' | 'paused' | 'complete';
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onSkip: () => void;
  onStop: () => void;
  onReset: () => void;
  disabled?: boolean;
};

export function SessionControls({
  status,
  onStart,
  onPause,
  onResume,
  onSkip,
  onStop,
  onReset,
  disabled = false,
}: SessionControlsProps) {
  const mainButtonScale = useSharedValue(1);
  const secondaryOpacity = useSharedValue(0);

  // Refs to store shared values for mutation in callbacks
  // Initialize with the shared values directly
  const mainButtonScaleRef = useRef<SharedValue<number>>(mainButtonScale);
  const secondaryOpacityRef = useRef<SharedValue<number>>(secondaryOpacity);

  const mainButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: mainButtonScale.value }],
  }));

  const secondaryStyle = useAnimatedStyle(() => ({
    opacity: secondaryOpacity.value,
    transform: [{ translateY: interpolate(secondaryOpacity.value, [0, 1], [20, 0]) }],
  }));

  // Animate secondary buttons when status changes
  useEffect(() => {
    if (status === 'complete') {
      secondaryOpacityRef.current.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.quad) });
    } else {
      secondaryOpacityRef.current.value = withTiming(0, { duration: 200, easing: Easing.in(Easing.quad) });
    }
  }, [status]);

  const handlePressIn = () => {
    mainButtonScaleRef.current.value = withSpring(0.95, { damping: 15, stiffness: 120 });
  };

  const handlePressOut = () => {
    mainButtonScaleRef.current.value = withSpring(1, { damping: 15, stiffness: 120 });
  };

  const getMainButtonConfig = () => {
    switch (status) {
      case 'idle':
      case 'prepare':
        return {
          label: 'Почати',
          color: colors.onAccent,
          backgroundColor: colors.accent,
          borderWidth: 0,
          borderColor: 'transparent',
          onPress: onStart,
          accessibilityLabel: 'Почати сесію',
        };
      case 'running':
        return {
          label: 'Пауза',
          color: colors.text,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.borderStrong,
          onPress: onPause,
          accessibilityLabel: 'Пауза',
        };
      case 'paused':
        return {
          label: 'Продовжити',
          color: colors.onAccent,
          backgroundColor: colors.accent,
          borderWidth: 0,
          borderColor: 'transparent',
          onPress: onResume,
          accessibilityLabel: 'Продовжити',
        };
      case 'complete':
        return {
          label: 'Нова сесія',
          color: colors.accent,
          backgroundColor: 'transparent',
          borderWidth: 2,
          borderColor: colors.accent,
          onPress: onReset,
          accessibilityLabel: 'Нова сесія',
        };
      default:
        return null;
    }
  };

  const mainConfig = getMainButtonConfig();

  const renderSecondaryButtons = () => {
    if (status === 'running' || status === 'paused') {
      return (
        <Animated.View style={[styles.secondaryRow, secondaryStyle]}>
          <Pressable
            style={styles.secondaryButton}
            onPress={onSkip}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel="Пропустити фазу"
            hitSlop={12}
          >
            <AppText variant="caption" color={colors.textSecondary}>
              Пропустити
            </AppText>
          </Pressable>
          <Pressable
            style={styles.secondaryButtonDestructive}
            onPress={onStop}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel="Зупинити сесію"
            hitSlop={12}
          >
            <AppText variant="caption" color={colors.warning}>
              Зупинити
            </AppText>
          </Pressable>
        </Animated.View>
      );
    }

    if (status === 'complete') {
      return (
        <Animated.View style={[styles.secondaryRow, secondaryStyle]}>
          <Pressable
            style={styles.secondaryButton}
            onPress={onReset}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel="Почати знову"
            hitSlop={12}
          >
            <AppText variant="caption" color={colors.accent}>
              Заново
            </AppText>
          </Pressable>
        </Animated.View>
      );
    }

    return null;
  };

  if (!mainConfig) return null;

  return (
    <View style={styles.container}>
      <View style={styles.mainButtonWrapper}>
        <Animated.View style={[styles.mainButton, mainButtonStyle]}>
          <Pressable
            style={styles.mainButtonPressable}
            onPress={mainConfig.onPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={mainConfig.accessibilityLabel}
            hitSlop={12}
          >
            <AppText variant="label" color={mainConfig.color}>
              {mainConfig.label}
            </AppText>
          </Pressable>
        </Animated.View>
      </View>
      {renderSecondaryButtons()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.lg,
  },
  mainButtonWrapper: {
    width: '100%',
    maxWidth: 320,
  },
  mainButton: {
    width: '100%',
    minHeight: 64,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  mainButtonPressable: {
    width: '100%',
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: spacing.md,
    width: '100%',
    maxWidth: 320,
    justifyContent: 'center',
  },
  secondaryButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  secondaryButtonDestructive: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: 'rgba(227, 178, 122, 0.15)',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.warning,
  },
});