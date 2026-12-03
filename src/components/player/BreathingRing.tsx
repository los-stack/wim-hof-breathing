import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { colors } from '@/constants/theme';

type BreathingRingProps = {
  progress: number; // 0-1
  phase: 'inhale' | 'hold' | 'exhale' | 'recovery' | 'prepare' | 'complete';
  color: string;
  children?: ReactNode;
  size?: number;
};

export function BreathingRing({
  progress,
  phase,
  color,
  children,
  size = 280,
}: BreathingRingProps) {
  const boundedProgress = Math.max(0, Math.min(1, progress));
  const targetScale =
    phase === 'inhale' || phase === 'recovery'
      ? 0.92 + boundedProgress * 0.08
      : phase === 'exhale'
        ? 1 - boundedProgress * 0.08
        : 0.92;
  const animatedScale = useSharedValue(targetScale);

  useEffect(() => {
    animatedScale.value = withTiming(targetScale, {
      duration: 240,
      easing: Easing.linear,
    });
  }, [animatedScale, targetScale]);

  const ringStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: animatedScale.value }],
      opacity: phase === 'prepare' ? 0.78 : 1,
    };
  });

  return (
    <View
      style={[styles.container, { width: size, height: size }]}
      accessible={false}
    >
      <Animated.View
        style={[
          styles.orb,
          {
            width: size,
            height: size,
            borderColor: color,
          },
          ringStyle,
        ]}
      >
        <View
          style={[
            styles.innerDisc,
            {
              width: size * 0.72,
              height: size * 0.72,
              backgroundColor:
                phase === 'hold'
                  ? 'rgba(227, 178, 122, 0.10)'
                  : colors.accentSoft,
            },
          ]}
        />
      </Animated.View>
      <View style={styles.centerContent}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  orb: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1.5,
    backgroundColor: colors.surface,
  },
  innerDisc: {
    borderRadius: 999,
  },
  centerContent: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});