import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import { colors } from '@/constants/theme';

type BreathingRingProps = {
  progress: number; // 0-1
  phase: 'inhale' | 'hold' | 'exhale' | 'recovery' | 'prepare' | 'complete';
  color: string;
  size?: number;
  strokeWidth?: number;
};

const PHASE_SCALE: Record<BreathingRingProps['phase'], number> = {
  prepare: 0.6,
  inhale: 1.0,
  hold: 1.0,
  exhale: 0.6,
  recovery: 0.8,
  complete: 1.0,
};

const PHASE_OPACITY: Record<BreathingRingProps['phase'], number> = {
  prepare: 0.4,
  inhale: 1,
  hold: 1,
  exhale: 0.8,
  recovery: 0.9,
  complete: 1,
};

export function BreathingRing({
  progress,
  phase,
  color,
  size = 280,
  strokeWidth = 8,
}: BreathingRingProps) {
  const animatedProgress = useSharedValue(0);
  const animatedScale = useSharedValue(PHASE_SCALE[phase]);
  const animatedOpacity = useSharedValue(PHASE_OPACITY[phase]);

  // Animate progress
  animatedProgress.value = withTiming(progress, {
    duration: phase === 'hold' ? 100 : 16,
    easing: Easing.linear,
  });

  // Animate scale/opacity on phase change
  animatedScale.value = withTiming(PHASE_SCALE[phase], {
    duration: 600,
    easing: Easing.out(Easing.cubic),
  });

  animatedOpacity.value = withTiming(PHASE_OPACITY[phase], {
    duration: 400,
    easing: Easing.out(Easing.quad),
  });

  const ringStyle = useAnimatedStyle(() => {
    const strokeDasharray = 2 * Math.PI * (size / 2 - strokeWidth / 2);
    const strokeDashoffset = strokeDasharray * (1 - animatedProgress.value);

    return {
      transform: [{ scale: animatedScale.value }],
      opacity: animatedOpacity.value,
      strokeDashoffset,
    };
  });

  const innerGlowStyle = useAnimatedStyle(() => {
    if (phase !== 'inhale' && phase !== 'hold') return { opacity: 0 };
    return {
      transform: [{ scale: interpolate(animatedProgress.value, [0, 1], [0.3, 1.1]) }],
      opacity: interpolate(animatedProgress.value, [0, 1], [0.3, 0]),
    };
  });

  // Hold dot style - defined outside conditional to satisfy hooks rules
  const holdDotStyle = useAnimatedStyle(() => ({
    opacity: animatedOpacity.value,
    transform: [{ scale: animatedScale.value }],
  }));

  const trackColor = colors.borderStrong;

  return (
    <View style={styles.container}>
      {/* Background track */}
      <View style={[styles.ring, { width: size, height: size, borderColor: trackColor }]} />

      {/* Inner glow for inhale/hold */}
      <Animated.View style={[styles.innerGlow, { width: size, height: size, borderColor: color }, innerGlowStyle]} />

      {/* Progress ring */}
      <Animated.View
        style={[
          styles.progressRing,
          {
            width: size,
            height: size,
            borderColor: color,
            borderWidth: strokeWidth,
          },
          ringStyle,
        ]}
      />

      {/* Center dot for hold phase */}
      {phase === 'hold' && (
        <Animated.View
          style={[
            styles.holdDot,
            {
              backgroundColor: color,
              width: strokeWidth * 3,
              height: strokeWidth * 3,
            },
            holdDotStyle,
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    borderRadius: 999,
    borderWidth: 2,
    borderStyle: 'solid',
  },
  progressRing: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderRadius: 999,
    borderStyle: 'solid',
    transform: [{ rotate: '-90deg' }],
  },
  innerGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderRadius: 999,
    borderWidth: 4,
    borderStyle: 'solid',
  },
  holdDot: {
    position: 'absolute',
    borderRadius: 999,
  },
});