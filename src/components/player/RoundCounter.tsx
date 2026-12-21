import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/constants/theme';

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
  const visibleRound = Math.min(currentRound, totalRounds);
  const visibleBreath = Math.min(breathsCompleted, totalBreaths);

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Раунд ${visibleRound} з ${totalRounds}. Цикл ${visibleBreath} з ${totalBreaths}`}
      accessibilityValue={{
        min: 0,
        max: totalCycles,
        now: completedCycles,
      }}
    >
      {Array.from({ length: totalRounds }, (_, index) => {
        const completed = index < completedRounds;
        const current =
          !completed &&
          index === currentRound - 1 &&
          currentRound <= totalRounds;

        return (
          <View
            key={index}
            accessible={false}
            style={[
              styles.segment,
              completed && styles.segmentCompleted,
              current && styles.segmentCurrent,
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  segment: {
    width: 26,
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.borderStrong,
  },
  segmentCompleted: {
    backgroundColor: colors.accent,
  },
  segmentCurrent: {
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
});
