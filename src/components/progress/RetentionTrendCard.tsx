import { StyleSheet, View } from 'react-native';

import { colors, radius, shadows, spacing } from '../../constants/theme';
import { formatHoldDuration } from '../../features/session/progressSummary';
import type { RetentionStats } from '../../features/session/retentionStats';
import { AppText, IconBadge } from '../ui';

type RetentionTrendCardProps = {
  stats: RetentionStats;
};

export function RetentionTrendCard({ stats }: RetentionTrendCardProps) {
  if (stats.holdCount === 0) return null;

  const bestLabel =
    stats.bestHoldMs === null ? '—' : formatHoldDuration(stats.bestHoldMs);
  const averageLabel =
    stats.averageHoldMs === null
      ? '—'
      : formatHoldDuration(stats.averageHoldMs);
  const maxRoundAverage = stats.byRound.reduce(
    (max, round) => Math.max(max, round.averageHoldMs),
    0,
  );

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <AppText
          variant="heading"
          accessibilityRole="header"
          style={styles.title}
        >
          Затримки на видиху
        </AppText>
        <View style={styles.countPill}>
          <AppText variant="caption" numeric color={colors.textSecondary}>
            {`Замірів: ${stats.holdCount}`}
          </AppText>
        </View>
      </View>

      <View style={styles.statsPanel}>
        <View style={styles.stat}>
          <IconBadge
            name="trophy-outline"
            tone="warning"
            size={30}
            iconSize={16}
          />
          <AppText variant="caption">Рекорд</AppText>
          <AppText
            variant="metric"
            numeric
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
            style={styles.statValue}
          >
            {bestLabel}
          </AppText>
        </View>

        <View style={styles.statSeparator} />

        <View style={styles.stat}>
          <IconBadge
            name="pulse-outline"
            tone="accent"
            size={30}
            iconSize={16}
          />
          <AppText variant="caption">Середня</AppText>
          <AppText
            variant="metric"
            numeric
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
            style={styles.statValue}
          >
            {averageLabel}
          </AppText>
        </View>
      </View>

      <View style={styles.trendPanel}>
        <AppText variant="label">Середня затримка за раундами</AppText>

        <View style={styles.trendRows}>
          {stats.byRound.map((round) => {
            const roundLabel = formatHoldDuration(round.averageHoldMs);
            const barPercent =
              maxRoundAverage > 0
                ? Math.max(
                    6,
                    Math.round(
                      (round.averageHoldMs / maxRoundAverage) * 100,
                    ),
                  )
                : 0;
            const barWidth: `${number}%` = `${barPercent}%`;

            return (
              <View
                key={round.roundNumber}
                accessible
                accessibilityLabel={`Раунд ${round.roundNumber}: середня затримка ${roundLabel}, замірів: ${round.holdCount}`}
                style={styles.trendRow}
              >
                <AppText
                  variant="caption"
                  color={colors.textSecondary}
                  style={styles.roundLabel}
                >
                  {`Раунд ${round.roundNumber}`}
                </AppText>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: barWidth }]} />
                </View>
                <AppText
                  variant="callout"
                  numeric
                  color={colors.text}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                  style={styles.roundValue}
                >
                  {roundLabel}
                </AppText>
              </View>
            );
          })}
        </View>

        <AppText variant="caption" style={styles.note}>
          Середні значення за всі збережені практики. Не змагайся з таймером —
          орієнтуйся на самопочуття.
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.xl,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
  },
  countPill: {
    flexShrink: 0,
    minHeight: 28,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  statsPanel: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginTop: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs + 2,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    ...shadows.soft,
  },
  stat: {
    flex: 1,
    gap: spacing.xs,
    paddingHorizontal: spacing.sm + 2,
  },
  statValue: {
    marginTop: 2,
  },
  statSeparator: {
    width: StyleSheet.hairlineWidth,
    alignSelf: 'stretch',
    marginVertical: spacing.xs,
    backgroundColor: colors.border,
  },
  trendPanel: {
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  trendRows: {
    gap: spacing.sm + spacing.xs,
    marginTop: spacing.md,
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  roundLabel: {
    width: 58,
  },
  barTrack: {
    flex: 1,
    height: 8,
    overflow: 'hidden',
    borderRadius: radius.pill,
    backgroundColor: colors.background,
  },
  barFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.warning,
  },
  roundValue: {
    minWidth: 64,
    textAlign: 'right',
  },
  note: {
    marginTop: spacing.md,
    color: colors.textMuted,
  },
});
