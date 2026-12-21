import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, shadows, spacing } from '../../constants/theme';
import { getDayLabel } from '../../features/session/pluralization';
import { formatDuration } from '../../features/session/progressSummary';
import { AppText } from '../ui';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

type MetricStripProps = {
  streakDays: number;
  sessionCount: number;
  longestSessionMs: number | null;
};

type MetricVisual = {
  icon: IoniconName;
  iconColor: string;
  iconBackground: string;
};

const STREAK_VISUAL: MetricVisual = {
  icon: 'flame-outline',
  iconColor: colors.accent,
  iconBackground: colors.accentSoft,
};

const SESSIONS_VISUAL: MetricVisual = {
  icon: 'leaf-outline',
  iconColor: colors.exhale,
  iconBackground: colors.exhaleSoft,
};

const LONGEST_VISUAL: MetricVisual = {
  icon: 'hourglass-outline',
  iconColor: colors.warning,
  iconBackground: colors.warningSoft,
};

function MetricIcon({ visual }: { visual: MetricVisual }) {
  return (
    <View
      style={[
        styles.iconWrap,
        { backgroundColor: visual.iconBackground },
      ]}
    >
      <Ionicons
        name={visual.icon}
        size={16}
        color={visual.iconColor}
        accessible={false}
      />
    </View>
  );
}

export function MetricStrip({
  streakDays,
  sessionCount,
  longestSessionMs,
}: MetricStripProps) {
  const longestLabel =
    longestSessionMs === null ? '—' : formatDuration(longestSessionMs);

  return (
    <View style={styles.container}>
      <View style={styles.metric}>
        <MetricIcon visual={STREAK_VISUAL} />
        <AppText variant="caption">Серія</AppText>
        <AppText
          variant="metric"
          numeric
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.65}
          style={styles.value}
        >
          {`${streakDays} ${getDayLabel(streakDays)}`}
        </AppText>
      </View>

      <View style={styles.separator} />

      <View style={styles.metric}>
        <MetricIcon visual={SESSIONS_VISUAL} />
        <AppText variant="caption">Практики</AppText>
        <AppText
          variant="metric"
          numeric
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.65}
          style={styles.value}
        >
          {sessionCount}
        </AppText>
      </View>

      <View style={styles.separator} />

      <View style={styles.metric}>
        <MetricIcon visual={LONGEST_VISUAL} />
        <AppText variant="caption">Найдовша</AppText>
        <AppText
          variant="metric"
          numeric
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.65}
          style={styles.value}
        >
          {longestLabel}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs + 2,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    ...shadows.soft,
  },
  metric: {
    flex: 1,
    paddingHorizontal: spacing.xs + 2,
    gap: spacing.xs,
  },
  iconWrap: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    marginBottom: spacing.xs,
  },
  value: {
    marginTop: 2,
  },
  separator: {
    width: StyleSheet.hairlineWidth,
    alignSelf: 'stretch',
    marginVertical: spacing.xs,
    backgroundColor: colors.border,
  },
});
