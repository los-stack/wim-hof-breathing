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
    transform: [{ translateY: interpolate(secondaryOpacity.value, [0, 1], [4, 0]) }],
  }));

  // Animate secondary buttons when status changes
  useEffect(() => {
    if (status === 'running' || status === 'paused' || status === 'complete') {
      secondaryOpacityRef.current.value = withTiming(1, { duration: 200, easing: Easing.out(Easing.quad) });
    } else {
      secondaryOpacityRef.current.value = withTiming(0, { duration: 200, easing: Easing.in(Easing.quad) });
    }
  }, [status]);

  const handlePressIn = () => {
    mainButtonScaleRef.current.value = withSpring(0.98, { damping: 20, stiffness: 180 });
  };

  const handlePressOut = () => {
    mainButtonScaleRef.current.value = withSpring(1, { damping: 20, stiffness: 180 });
  };

  const getMainButtonConfig = () => {
    switch (status) {
      case 'idle':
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
        if (phase === 'hold') {
          return {
            label: 'Глибокий вдих',
            color: colors.onAccent,
            backgroundColor: colors.accent,
            borderWidth: 0,
            borderColor: 'transparent',
            onPress: onCompleteHold,
            accessibilityLabel: 'Глибокий вдих і затримка на 15 секунд',
          };
        }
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
          {status === 'running' && phase === 'hold' && (
            <Pressable
              style={styles.secondaryButton}
              onPress={onPause}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityLabel="Поставити сесію на паузу"
              hitSlop={12}
            >
              <AppText variant="caption" color={colors.textSecondary}>
                Пауза
              </AppText>
            </Pressable>
          )}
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

    return null;
  };

  if (!mainConfig) return null;

  return (
    <View style={styles.container}>
      <View style={styles.mainButtonWrapper}>
        <Animated.View
          style={[
            styles.mainButton,
            mainButtonStyle,
            {
              backgroundColor: mainConfig.backgroundColor,
              borderWidth: mainConfig.borderWidth,
              borderColor: mainConfig.borderColor,
            },
          ]}
        >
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
            <AppText
              variant="body"
              color={mainConfig.color}
              style={styles.mainButtonLabel}
            >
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
    gap: spacing.md,
  },
  mainButtonWrapper: {
    width: '100%',
    maxWidth: 320,
  },
  mainButton: {
    width: '100%',
    minHeight: 64,
    borderRadius: radius.md,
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
  mainButtonLabel: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    letterSpacing: 0,
    textTransform: 'none',
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: spacing.md,
    width: '100%',
    maxWidth: 320,
    justifyContent: 'center',
    minHeight: 44,
    alignItems: 'center',
  },
  secondaryButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  secondaryButtonDestructive: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: 'rgba(227, 178, 122, 0.15)',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.warning,
  },
});