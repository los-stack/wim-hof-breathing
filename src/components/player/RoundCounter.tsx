import { StyleSheet, View } from 'react-native';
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

type RoundCounterProps = {
  currentRound: number; // 1-based
  totalRounds: number;
  completedRounds: number;
};

export function RoundCounter({ currentRound, totalRounds, completedRounds }: RoundCounterProps) {
  const animatedProgress = useSharedValue(completedRounds / totalRounds);
  const animatedCurrentRound = useSharedValue(currentRound);

  // Animate progress
  animatedProgress.value = withTiming(completedRounds / totalRounds, {
    duration: 500,
    easing: Easing.out(Easing.cubic),
  });

  // Animate round number change
  animatedCurrentRound.value = withSpring(currentRound, {
    damping: 15,
    stiffness: 120,
  });

  const progressBarStyle = useAnimatedStyle(() => ({
    width: `${interpolate(animatedProgress.value, [0, 1], [0, 100])}%`,
  }));

  // Create fixed indicator styles for max 5 rounds
  const indicatorStyle1 = useAnimatedStyle(() => getIndicatorStyle(0, animatedCurrentRound, currentRound, totalRounds, completedRounds));
  const indicatorStyle2 = useAnimatedStyle(() => getIndicatorStyle(1, animatedCurrentRound, currentRound, totalRounds, completedRounds));
  const indicatorStyle3 = useAnimatedStyle(() => getIndicatorStyle(2, animatedCurrentRound, currentRound, totalRounds, completedRounds));
  const indicatorStyle4 = useAnimatedStyle(() => getIndicatorStyle(3, animatedCurrentRound, currentRound, totalRounds, completedRounds));
  const indicatorStyle5 = useAnimatedStyle(() => getIndicatorStyle(4, animatedCurrentRound, currentRound, totalRounds, completedRounds));

  const indicatorStyles = [indicatorStyle1, indicatorStyle2, indicatorStyle3, indicatorStyle4, indicatorStyle5];

  return (
    <View style={styles.container}>
      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, progressBarStyle]} />
      </View>

      {/* Round indicators */}
      <View style={styles.indicators}>
        {Array.from({ length: totalRounds }, (_, i) => (
          <Animated.View
            key={i}
            style={[styles.indicator, indicatorStyles[i]]}
            accessibilityLabel={i < completedRounds ? `Раунд ${i + 1} завершено` : i === currentRound - 1 ? `Раунд ${i + 1} поточний` : `Раунд ${i + 1} очікує`}
            accessibilityState={{ selected: i < completedRounds || i === currentRound - 1 }}
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 1, max: totalRounds, now: i + 1 }}
          />
        ))}
      </View>

      {/* Round label */}
      <View style={styles.labelRow}>
        <AppText variant="caption" color={colors.textMuted}>
          Раунд {Math.min(currentRound, totalRounds)} з {totalRounds}
        </AppText>
        <AppText variant="caption" color={colors.textMuted}>
          Завершено: {completedRounds}
        </AppText>
      </View>
    </View>
  );
}

function getIndicatorStyle(
  index: number,
  animatedCurrentRound: SharedValue<number>,
  currentRound: number,
  totalRounds: number,
  completedRounds: number
) {
  const isCompleted = index < completedRounds;
  const isCurrent = index === currentRound - 1 && currentRound <= totalRounds;
  const scale = isCurrent
    ? interpolate(animatedCurrentRound.value, [currentRound - 0.5, currentRound, currentRound + 0.5], [1, 1.2, 1])
    : 1;

  return {
    transform: [{ scale }],
    backgroundColor: isCompleted || isCurrent ? colors.accent : colors.borderStrong,
    borderColor: isCompleted || isCurrent ? colors.accent : colors.borderStrong,
  };
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: spacing.md,
  },
  progressTrack: {
    height: 4,
    backgroundColor: colors.borderStrong,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
  },
  indicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  indicator: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    borderWidth: 2,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});