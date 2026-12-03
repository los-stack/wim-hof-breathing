import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { colors, radius, spacing } from '@/constants/theme';

type RoundCounterProps = {
  currentRound: number; // 1-based
  totalRounds: number;
  completedRounds: number;
  breathsCompleted: number;
  totalBreaths: number;
};

export function RoundCounter({
  currentRound,
  totalRounds,
  completedRounds,
  breathsCompleted,
  totalBreaths,
}: RoundCounterProps) {
  const totalCycles = totalRounds * totalBreaths;
  const completedCycles = Math.min(
    totalCycles,
    completedRounds * totalBreaths + breathsCompleted,
  );
  const progress = totalCycles > 0 ? completedCycles / totalCycles : 0;
  const animatedProgress = useSharedValue(progress);

  useEffect(() => {
    animatedProgress.value = withTiming(progress, {
      duration: 220,
      easing: Easing.out(Easing.quad),
    });
  }, [animatedProgress, progress]);

  const progressBarStyle = useAnimatedStyle(() => ({
    width: `${animatedProgress.value * 100}%`,
  }));

  return (
    <View style={styles.container}>
      <View
        style={styles.progressTrack}
        accessibilityRole="progressbar"
        accessibilityLabel="Прогрес дихальної сесії"
        accessibilityValue={{ min: 0, max: totalCycles, now: completedCycles }}
      >
        <Animated.View style={[styles.progressFill, progressBarStyle]} />
      </View>

      <View style={styles.indicators}>
        {Array.from({ length: totalRounds }, (_, i) => (
          <View
            key={i}
            accessible={false}
            style={[
              styles.indicator,
              i < completedRounds && styles.indicatorCompleted,
              i === currentRound - 1 &&
                currentRound <= totalRounds &&
                styles.indicatorCurrent,
            ]}
          />
        ))}
      </View>

      <View style={styles.labelRow}>
        <AppText variant="caption" color={colors.textMuted}>
          Раунд {Math.min(currentRound, totalRounds)} з {totalRounds}
        </AppText>
        <AppText variant="caption" color={colors.textMuted}>
          Цикл {Math.min(breathsCompleted, totalBreaths)} з {totalBreaths}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: spacing.sm,
  },
  progressTrack: {
    height: 3,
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
    justifyContent: 'flex-start',
    gap: spacing.sm,
  },
  indicator: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    backgroundColor: 'transparent',
  },
  indicatorCompleted: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  indicatorCurrent: {
    borderColor: colors.accent,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});