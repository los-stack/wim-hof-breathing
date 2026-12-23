import { StyleSheet, View } from 'react-native';

import { colors, radius, shadows, spacing } from '../../constants/theme';
import {
  formatAverageRating,
  formatCheckInShortDate,
  type WellbeingStats,
} from '../../features/session/wellbeingStats';
import { AppText, IconBadge } from '../ui';

const RECENT_CHART_COUNT = 5;

type WellbeingCardProps = {
  stats: WellbeingStats;
  hasSessions: boolean;
};

export function WellbeingCard({ stats, hasSessions }: WellbeingCardProps) {
  if (!hasSessions) return null;

  const countLabel = `Оцінок: ${stats.checkInCount}`;
  const calmAverage = formatAverageRating(stats.averageCalm);
  const energyAverage = formatAverageRating(stats.averageEnergy);
  const recentEntries = stats.entries
    .slice(0, RECENT_CHART_COUNT)
    .reverse();

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <AppText
          variant="heading"
          accessibilityRole="header"
          style={styles.title}
        >
          Самопочуття
        </AppText>
        <View style={styles.countPill}>
          <AppText variant="caption" numeric color={colors.textSecondary}>
            {countLabel}
          </AppText>
        </View>
      </View>

      {stats.checkInCount === 0 ? (
        <View style={styles.emptyPanel}>
          <IconBadge
            name="happy-outline"
            tone="exhale"
            size={40}
            iconSize={22}
          />
          <View style={styles.emptyText}>
            <AppText variant="headline">Ще немає оцінок</AppText>
            <AppText variant="callout" style={styles.emptyDescription}>
              Після наступної сесії обери спокій і енергію — тут з’явиться
              динаміка самопочуття.
            </AppText>
          </View>
        </View>
      ) : (
        <>
          <View style={styles.statsPanel}>
            <View
              accessible
              accessibilityLabel={`Середній спокій: ${calmAverage} з 5`}
              style={styles.stat}
            >
              <IconBadge
                name="leaf-outline"
                tone="exhale"
                size={30}
                iconSize={16}
              />
              <AppText variant="caption">Спокій</AppText>
              <View style={styles.statValueRow}>
                <AppText
                  variant="metric"
                  numeric
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.6}
                  style={styles.statValue}
                >
                  {calmAverage}
                </AppText>
                <AppText variant="caption" color={colors.textMuted}>
                  із 5
                </AppText>
              </View>
            </View>

            <View style={styles.statSeparator} />

            <View
              accessible
              accessibilityLabel={`Середня енергія: ${energyAverage} з 5`}
              style={styles.stat}
            >
              <IconBadge
                name="flash-outline"
                tone="accent"
                size={30}
                iconSize={16}
              />
              <AppText variant="caption">Енергія</AppText>
              <View style={styles.statValueRow}>
                <AppText
                  variant="metric"
                  numeric
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.6}
                  style={styles.statValue}
                >
                  {energyAverage}
                </AppText>
                <AppText variant="caption" color={colors.textMuted}>
                  із 5
                </AppText>
              </View>
            </View>
          </View>

          <View style={styles.trendPanel}>
            <View style={styles.trendHeader}>
              <AppText variant="label">Останні оцінки</AppText>
              <View style={styles.legend}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, styles.calmDot]} />
                  <AppText variant="caption">Спокій</AppText>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, styles.energyDot]} />
                  <AppText variant="caption">Енергія</AppText>
                </View>
              </View>
            </View>

            <View
              style={[
                styles.chart,
                recentEntries.length === 1 && styles.chartCentered,
              ]}
            >
              {recentEntries.map((entry) => {
                const dateLabel = formatCheckInShortDate(entry.completedAt);
                const calmHeight: `${number}%` = `${Math.round((entry.calm / 5) * 100)}%`;
                const energyHeight: `${number}%` = `${Math.round((entry.energy / 5) * 100)}%`;

                return (
                  <View
                    key={entry.sessionId}
                    accessible
                    accessibilityLabel={`${dateLabel}: спокій ${entry.calm} з 5, енергія ${entry.energy} з 5`}
                    style={styles.chartColumn}
                  >
                    <View style={styles.bars}>
                      <View style={styles.barTrack}>
                        <View
                          style={[
                            styles.barFill,
                            styles.calmBar,
                            { height: calmHeight },
                          ]}
                        />
                      </View>
                      <View style={styles.barTrack}>
                        <View
                          style={[
                            styles.barFill,
                            styles.energyBar,
                            { height: energyHeight },
                          ]}
                        />
                      </View>
                    </View>
                    <AppText
                      variant="caption"
                      numeric
                      color={colors.textMuted}
                      style={styles.dateLabel}
                    >
                      {dateLabel}
                    </AppText>
                  </View>
                );
              })}
            </View>

            <AppText variant="caption" style={styles.note}>
              Оцінки суб’єктивні. Спостерігай за власними відчуттями, а не
              прагни ідеальних цифр.
            </AppText>
          </View>
        </>
      )}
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
  emptyPanel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  emptyText: {
    flex: 1,
    gap: spacing.xs,
  },
  emptyDescription: {
    color: colors.textSecondary,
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
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
    marginTop: 2,
  },
  statValue: {
    flexShrink: 1,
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
  trendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 1,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  calmDot: {
    backgroundColor: colors.exhale,
  },
  energyDot: {
    backgroundColor: colors.accent,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  chartCentered: {
    justifyContent: 'center',
  },
  chartColumn: {
    width: 44,
    alignItems: 'center',
  },
  bars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    height: 54,
  },
  barTrack: {
    width: 10,
    height: 54,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderRadius: radius.pill,
    backgroundColor: colors.background,
  },
  barFill: {
    width: '100%',
    borderRadius: radius.pill,
  },
  calmBar: {
    backgroundColor: colors.exhale,
  },
  energyBar: {
    backgroundColor: colors.accent,
  },
  dateLabel: {
    marginTop: spacing.xs,
  },
  note: {
    marginTop: spacing.md,
    color: colors.textMuted,
  },
});
