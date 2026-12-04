import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Screen } from '../../components/ui';
import { colors, radius, spacing } from '../../constants/theme';
import { sessionRepository } from '../../features/session/storage/asyncStorageRepository';
import {
  createProgressSummary,
  formatDuration,
  formatSessionDate,
  getCurrentPracticeStreak,
  getPracticeDateKey,
  getPracticeDateKeys,
} from '../../features/session/progressSummary';

type LoadStatus = 'loading' | 'ready' | 'error';

const WEEKDAYS = [
  { short: 'Пн', full: 'Понеділок' },
  { short: 'Вт', full: 'Вівторок' },
  { short: 'Ср', full: 'Середа' },
  { short: 'Чт', full: 'Четвер' },
  { short: 'Пт', full: 'П’ятниця' },
  { short: 'Сб', full: 'Субота' },
  { short: 'Нд', full: 'Неділя' },
] as const;

function getErrorMessage(error: unknown): string {
  return error instanceof Error && error.message
    ? error.message
    : 'Не вдалося прочитати історію з пристрою.';
}

function getRoundLabel(count: number): string {
  const lastTwoDigits = count % 100;
  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return 'раундів';

  const lastDigit = count % 10;
  if (lastDigit === 1) return 'раунд';
  if (lastDigit >= 2 && lastDigit <= 4) return 'раунди';
  return 'раундів';
}

function getDayLabel(count: number): string {
  const lastTwoDigits = count % 100;
  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return 'днів';

  const lastDigit = count % 10;
  if (lastDigit === 1) return 'день';
  if (lastDigit >= 2 && lastDigit <= 4) return 'дні';
  return 'днів';
}

export default function ProgressScreen() {
  const [sessions, setSessions] = useState<
    Awaited<ReturnType<typeof sessionRepository.loadCompletedSessions>>
  >([]);
  const [loadStatus, setLoadStatus] = useState<LoadStatus>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [visibleMonth, setVisibleMonth] = useState(() => new Date());
  const requestRef = useRef(0);

  const loadSessions = useCallback(() => {
    const request = ++requestRef.current;
    setVisibleMonth(new Date());
    setLoadStatus('loading');
    setLoadError(null);

    void sessionRepository.loadCompletedSessions().then(
      (loadedSessions) => {
        if (request !== requestRef.current) return;
        setSessions(loadedSessions);
        setLoadStatus('ready');
      },
      (error: unknown) => {
        if (request !== requestRef.current) return;
        setLoadError(getErrorMessage(error));
        setLoadStatus('error');
      },
    );

    return () => {
      if (request === requestRef.current) requestRef.current += 1;
    };
  }, []);

  useFocusEffect(loadSessions);

  const summary = useMemo(() => createProgressSummary(sessions), [sessions]);
  const practiceDates = useMemo(() => getPracticeDateKeys(sessions), [sessions]);
  const today = new Date();
  const streak = getCurrentPracticeStreak(practiceDates, today);
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const monthStart = new Date(year, month, 1);
  const monthKey = getPracticeDateKey(monthStart.getTime());
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekdayOffset = (monthStart.getDay() + 6) % 7;
  const currentMonthIndex = today.getFullYear() * 12 + today.getMonth();
  const visibleMonthIndex = year * 12 + month;
  const monthLabel = monthStart.toLocaleDateString('uk-UA', {
    month: 'long',
    year: 'numeric',
  });
  const calendarCells = [
    ...Array.from({ length: firstWeekdayOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  return (
    <Screen eyebrow="Твоя практика" title="Прогрес" compactHeader>
      {loadStatus === 'loading' ? (
        <Card style={styles.notice}>
          <AppText variant="body" accessibilityLiveRegion="polite">
            Завантажуємо історію…
          </AppText>
        </Card>
      ) : null}

      {loadStatus === 'error' ? (
        <Card style={styles.notice}>
          <AppText
            variant="label"
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
          >
            Історія недоступна
          </AppText>
          <AppText variant="caption" style={styles.message}>
            {loadError}
          </AppText>
          <Button
            label="Спробувати ще раз"
            onPress={loadSessions}
            style={styles.retryButton}
          />
        </Card>
      ) : null}

      {loadStatus === 'ready' && sessions.length === 0 ? (
        <Card style={styles.notice}>
          <AppText variant="label" accessibilityRole="header">
            Поки немає практик
          </AppText>
          <AppText variant="caption" style={styles.message}>
            Завершені сесії з’являться тут після першої практики.
          </AppText>
        </Card>
      ) : null}

      {loadStatus === 'ready' ? (
        <Card style={styles.calendarCard}>
          <AppText variant="label" accessibilityRole="header">
            Календар практик
          </AppText>

          <View style={styles.monthNavigation}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Попередній місяць"
              onPress={() =>
                setVisibleMonth((current) =>
                  new Date(current.getFullYear(), current.getMonth() - 1, 1),
                )
              }
              style={({ pressed }) => [
                styles.monthButton,
                pressed && styles.monthButtonPressed,
              ]}
            >
              <AppText variant="title" style={styles.monthButtonText}>
                ‹
              </AppText>
            </Pressable>
            <AppText
              variant="body"
              accessibilityRole="header"
              style={styles.monthLabel}
            >
              {monthLabel}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Наступний місяць"
              accessibilityState={{ disabled: visibleMonthIndex >= currentMonthIndex }}
              disabled={visibleMonthIndex >= currentMonthIndex}
              onPress={() =>
                setVisibleMonth((current) =>
                  new Date(current.getFullYear(), current.getMonth() + 1, 1),
                )
              }
              style={({ pressed }) => [
                styles.monthButton,
                visibleMonthIndex >= currentMonthIndex &&
                  styles.monthButtonDisabled,
                pressed && styles.monthButtonPressed,
              ]}
            >
              <AppText variant="title" style={styles.monthButtonText}>
                ›
              </AppText>
            </Pressable>
          </View>

          <View style={styles.calendarGrid}>
            {WEEKDAYS.map((weekday) => (
              <View
                key={weekday.full}
                accessible
                accessibilityLabel={weekday.full}
                style={styles.weekdayCell}
              >
                <AppText variant="caption" style={styles.weekdayText}>
                  {weekday.short}
                </AppText>
              </View>
            ))}

            {calendarCells.map((day, index) => {
              const dateKey =
                day === null
                  ? null
                  : getPracticeDateKey(new Date(year, month, day).getTime());
              const hasPractice =
                dateKey !== null && practiceDates.has(dateKey);
              const isToday = dateKey === getPracticeDateKey(today.getTime());
              const dayLabel =
                day === null
                  ? ''
                  : new Date(year, month, day).toLocaleDateString('uk-UA', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    });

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
                    <View
                      style={[
                        styles.calendarDay,
                        hasPractice && styles.calendarDayActive,
                        isToday && styles.calendarDayToday,
                      ]}
                    >
                      <AppText
                        variant="caption"
                        style={[
                          styles.calendarDayText,
                          hasPractice && styles.calendarDayActiveText,
                          !hasPractice && styles.calendarDayInactiveText,
                        ]}
                      >
                        {day}
                      </AppText>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>

          <View style={styles.streakRow}>
            <View style={styles.streakDetails}>
              <AppText variant="body">Поточна серія</AppText>
              <AppText variant="caption" style={styles.streakRule}>
                Практика сьогодні або вчора зберігає серію.
              </AppText>
            </View>
            <AppText variant="title" style={styles.streakValue}>
              {streak} {getDayLabel(streak)}
            </AppText>
          </View>
        </Card>
      ) : null}

      {loadStatus === 'ready' && sessions.length > 0 ? (
        <>
          <Card style={styles.summaryCard}>
            <AppText variant="label" accessibilityRole="header">
              Підсумок
            </AppText>
            <View style={styles.metricRow}>
              <AppText variant="body" style={styles.metricLabel}>
                Завершені сесії
              </AppText>
              <AppText variant="title" style={styles.metricValue}>
                {summary.sessionCount}
              </AppText>
            </View>
            <View style={styles.divider} />
            <View style={styles.metricRow}>
              <AppText variant="body" style={styles.metricLabel}>
                Завершені раунди
              </AppText>
              <AppText variant="title" style={styles.metricValue}>
                {summary.roundCount}
              </AppText>
            </View>
            <View style={styles.divider} />
            <View style={styles.metricRow}>
              <AppText variant="body" style={styles.metricLabel}>
                Найдовша сесія
              </AppText>
              <AppText variant="title" style={styles.metricValue}>
                {summary.longestSessionMs === null
                  ? '—'
                  : formatDuration(summary.longestSessionMs)}
              </AppText>
            </View>
          </Card>

          <AppText variant="label" style={styles.historyHeading}>
            Останні сесії
          </AppText>
          <Card style={styles.historyCard}>
            {summary.sessions.map((session, index) => {
              const roundDescription = `${session.rounds.length} ${getRoundLabel(session.rounds.length)}`;
              return (
                <View
                  key={session.id}
                  accessible
                  accessibilityLabel={`${formatSessionDate(session.completedAt)}. ${roundDescription}. ${formatDuration(session.durationMs)}.`}
                  style={[
                    styles.historyRow,
                    index > 0 && styles.historyDivider,
                  ]}
                >
                  <View style={styles.historyDetails}>
                    <AppText variant="body" style={styles.historyDate}>
                      {formatSessionDate(session.completedAt)}
                    </AppText>
                    <AppText variant="caption">{roundDescription}</AppText>
                  </View>
                  <AppText variant="caption" align="right" style={styles.duration}>
                    {formatDuration(session.durationMs)}
                  </AppText>
                </View>
              );
            })}
          </Card>
        </>
      ) : null}

    </Screen>
  );
}

const styles = StyleSheet.create({
  notice: {
    padding: spacing.md,
  },
  message: {
    marginTop: spacing.xs,
  },
  retryButton: {
    marginTop: spacing.md,
  },
  calendarCard: {
    marginBottom: spacing.lg,
    padding: spacing.md,
  },
  monthNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  monthButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  monthButtonPressed: {
    opacity: 0.7,
  },
  monthButtonDisabled: {
    opacity: 0.35,
  },
  monthButtonText: {
    marginTop: -3,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: 0,
  },
  monthLabel: {
    flex: 1,
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.xs,
  },
  weekdayCell: {
    width: '14.2857%',
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdayText: {
    color: colors.textMuted,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 0,
  },
  calendarDayCell: {
    width: '14.2857%',
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarDay: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  calendarDayActive: {
    backgroundColor: colors.accent,
  },
  calendarDayToday: {
    borderColor: colors.accent,
  },
  calendarDayText: {
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
  },
  calendarDayActiveText: {
    color: colors.onAccent,
    fontWeight: '600',
  },
  calendarDayInactiveText: {
    color: colors.textSecondary,
  },
  streakRow: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  streakDetails: {
    flex: 1,
  },
  streakRule: {
    marginTop: spacing.xs,
    color: colors.textMuted,
  },
  streakValue: {
    flexShrink: 0,
    textAlign: 'right',
  },
  summaryCard: {
    padding: spacing.md,
  },
  metricRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  metricLabel: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  metricValue: {
    flexShrink: 1,
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  historyHeading: {
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  historyCard: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  historyRow: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  historyDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  historyDetails: {
    flex: 1,
  },
  historyDate: {
    fontSize: 14,
    lineHeight: 20,
  },
  duration: {
    flexShrink: 0,
  },
});
