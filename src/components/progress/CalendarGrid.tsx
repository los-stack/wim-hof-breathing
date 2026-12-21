import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../../constants/theme';
import { getPracticeDateKey } from '../../features/session/progressSummary';
import { AppText } from '../ui';

type CalendarGridProps = {
  visibleMonth: Date;
  today: Date;
  practiceDates: ReadonlySet<string>;
  canGoNext: boolean;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
};

const WEEKDAYS = [
  { short: 'Пн', full: 'Понеділок' },
  { short: 'Вт', full: 'Вівторок' },
  { short: 'Ср', full: 'Середа' },
  { short: 'Чт', full: 'Четвер' },
  { short: 'Пт', full: 'П’ятниця' },
  { short: 'Сб', full: 'Субота' },
  { short: 'Нд', full: 'Неділя' },
] as const;

export function CalendarGrid({
  visibleMonth,
  today,
  practiceDates,
  canGoNext,
  onPreviousMonth,
  onNextMonth,
}: CalendarGridProps) {
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const monthStart = new Date(year, month, 1);
  const monthKey = getPracticeDateKey(monthStart.getTime());
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekdayOffset = (monthStart.getDay() + 6) % 7;
  const monthLabel = monthStart.toLocaleDateString('uk-UA', {
    month: 'long',
    year: 'numeric',
  });
  const todayKey = getPracticeDateKey(today.getTime());
  const calendarCells = [
    ...Array.from({ length: firstWeekdayOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  let monthPracticeCount = 0;
  practiceDates.forEach((dateKey) => {
    if (dateKey.startsWith(monthPrefix)) monthPracticeCount += 1;
  });

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <AppText variant="heading" accessibilityRole="header">
          Календар практик
        </AppText>
        <View style={styles.countPill}>
          <AppText variant="caption" numeric color={colors.textSecondary}>
            Практик: {monthPracticeCount}
          </AppText>
        </View>
      </View>

      <View style={styles.monthNavigation}>
        <AppText
          variant="headline"
          accessibilityRole="header"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
          style={styles.monthLabel}
        >
          {monthLabel}
        </AppText>

        <View style={styles.monthButtons}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Попередній місяць"
            onPress={onPreviousMonth}
            style={({ pressed }) => [
              styles.monthButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="chevron-back"
              size={22}
              color={colors.text}
              accessible={false}
            />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Наступний місяць"
            accessibilityState={{ disabled: !canGoNext }}
            disabled={!canGoNext}
            onPress={onNextMonth}
            style={({ pressed }) => [
              styles.monthButton,
              !canGoNext && styles.monthButtonDisabled,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="chevron-forward"
              size={22}
              color={canGoNext ? colors.text : colors.textMuted}
              accessible={false}
            />
          </Pressable>
        </View>
      </View>

      <View style={styles.calendarGrid}>
        {WEEKDAYS.map((weekday) => (
          <View
            key={weekday.full}
            accessible
            accessibilityLabel={weekday.full}
            style={styles.weekdayCell}
          >
            <AppText variant="caption" color={colors.textMuted}>
              {weekday.short}
            </AppText>
          </View>
        ))}

        {calendarCells.map((day, index) => {
          const dateKey =
            day === null
              ? null
              : getPracticeDateKey(new Date(year, month, day).getTime());
          const hasPractice = dateKey !== null && practiceDates.has(dateKey);
          const isToday = dateKey !== null && dateKey === todayKey;
          const dayLabel =
            day === null
              ? ''
              : new Date(year, month, day).toLocaleDateString('uk-UA', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                });

          const dayNumber = (
            <AppText
              variant="caption"
              numeric
              style={[
                styles.dayText,
                hasPractice && styles.dayPracticeText,
                !hasPractice && isToday && styles.dayTodayText,
                !hasPractice && !isToday && styles.dayOtherText,
              ]}
            >
              {day}
            </AppText>
          );

          return (
            <View
              key={`${monthKey}-${index}`}
              accessible={day !== null}
              accessibilityLabel={
                day === null
                  ? undefined
                  : `${dayLabel}, ${hasPractice ? 'є практика' : 'практики не було'}${isToday ? ', сьогодні' : ''}`
              }
              style={styles.calendarDayCell}
            >
              {day !== null ? (
                hasPractice && isToday ? (
                  <View style={styles.todayPracticeRing}>
                    <View
                      style={[
                        styles.dayMarker,
                        styles.dayPractice,
                        styles.dayInner,
                      ]}
                    >
                      {dayNumber}
                    </View>
                  </View>
                ) : (
                  <View
                    style={[
                      styles.dayMarker,
                      hasPractice && styles.dayPractice,
                      isToday && styles.dayToday,
                    ]}
                  >
                    {dayNumber}
                  </View>
                )
              ) : null}
            </View>
          );
        })}
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={styles.legendDot} />
          <AppText variant="caption">Є практика</AppText>
        </View>
        <View style={styles.legendItem}>
          <View style={styles.legendRing} />
          <AppText variant="caption">Сьогодні</AppText>
        </View>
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
  countPill: {
    minHeight: 28,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  monthNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    minHeight: 60,
    marginTop: spacing.md,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs + 2,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  monthLabel: {
    flex: 1,
  },
  monthButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  monthButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.background,
  },
  monthButtonDisabled: {
    opacity: 0.35,
  },
  pressed: {
    opacity: 0.72,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.md,
  },
  weekdayCell: {
    width: '14.2857%',
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarDayCell: {
    width: '14.2857%',
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayPracticeRing: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
  dayMarker: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  dayPractice: {
    backgroundColor: colors.accent,
  },
  dayInner: {
    width: 32,
    height: 32,
    borderWidth: 0,
  },
  dayToday: {
    borderColor: colors.accent,
  },
  dayText: {
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
  },
  dayPracticeText: {
    color: colors.onAccent,
    fontWeight: '600',
  },
  dayTodayText: {
    color: colors.accent,
    fontWeight: '600',
  },
  dayOtherText: {
    color: colors.textSecondary,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  legendRing: {
    width: 11,
    height: 11,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
});
