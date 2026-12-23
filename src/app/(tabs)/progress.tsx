import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { CalendarGrid } from '../../components/progress/CalendarGrid';
import { MetricStrip } from '../../components/progress/MetricStrip';
import { RetentionTrendCard } from '../../components/progress/RetentionTrendCard';
import { SessionHistoryList } from '../../components/progress/SessionHistoryList';
import { WellbeingCard } from '../../components/progress/WellbeingCard';
import {
  AppText,
  Backdrop,
  Button,
  IconBadge,
  Screen,
} from '../../components/ui';
import { colors, radius, spacing } from '../../constants/theme';
import {
  createProgressSummary,
  getCurrentPracticeStreak,
  getPracticeDateKeys,
} from '../../features/session/progressSummary';
import { createRetentionStats } from '../../features/session/retentionStats';
import { createWellbeingStats } from '../../features/session/wellbeingStats';
import { sessionRepository } from '../../features/session/storage/asyncStorageRepository';

type LoadStatus = 'loading' | 'ready' | 'error';

function getErrorMessage(error: unknown): string {
  return error instanceof Error && error.message
    ? error.message
    : 'Не вдалося прочитати історію з пристрою.';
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
  const retentionStats = useMemo(
    () => createRetentionStats(sessions),
    [sessions],
  );
  const wellbeingStats = useMemo(
    () => createWellbeingStats(sessions),
    [sessions],
  );
  const practiceDates = useMemo(() => getPracticeDateKeys(sessions), [sessions]);
  const today = new Date();
  const streak = getCurrentPracticeStreak(practiceDates, today);
  const currentMonthIndex = today.getFullYear() * 12 + today.getMonth();
  const visibleMonthIndex =
    visibleMonth.getFullYear() * 12 + visibleMonth.getMonth();
  const canGoNext = visibleMonthIndex < currentMonthIndex;

  const goToPreviousMonth = () => {
    setVisibleMonth(
      (current) =>
        new Date(current.getFullYear(), current.getMonth() - 1, 1),
    );
  };

  const goToNextMonth = () => {
    if (!canGoNext) return;
    setVisibleMonth(
      (current) =>
        new Date(current.getFullYear(), current.getMonth() + 1, 1),
    );
  };

  return (
    <Screen
      title="Прогрес"
      subtitle="Твоя практика на цьому пристрої"
      ambient={<Backdrop variant="progress" />}
    >
      {loadStatus === 'loading' ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.accent} />
          <AppText variant="body" accessibilityLiveRegion="polite">
            Завантажуємо історію…
          </AppText>
        </View>
      ) : null}

      {loadStatus === 'error' ? (
        <View style={styles.errorNotice}>
          <IconBadge
            name="alert-circle-outline"
            tone="warning"
            size={44}
            iconSize={24}
          />
          <AppText
            variant="headline"
            color={colors.warning}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
          >
            Історія недоступна
          </AppText>
          <AppText variant="callout" style={styles.message}>
            {loadError}
          </AppText>
          <Button
            label="Спробувати ще раз"
            variant="primary"
            onPress={loadSessions}
            style={styles.retryButton}
          />
        </View>
      ) : null}

      {loadStatus === 'ready' ? (
        <>
          <MetricStrip
            streakDays={streak}
            sessionCount={summary.sessionCount}
            longestSessionMs={summary.longestSessionMs}
          />

          <RetentionTrendCard stats={retentionStats} />

          <WellbeingCard
            stats={wellbeingStats}
            hasSessions={sessions.length > 0}
          />

          <CalendarGrid
            visibleMonth={visibleMonth}
            today={today}
            practiceDates={practiceDates}
            canGoNext={canGoNext}
            onPreviousMonth={goToPreviousMonth}
            onNextMonth={goToNextMonth}
          />

          {sessions.length === 0 ? (
            <View style={styles.empty}>
              <IconBadge
                name="leaf-outline"
                tone="exhale"
                size={52}
                iconSize={26}
              />
              <AppText variant="headline" accessibilityRole="header">
                Поки немає практик
              </AppText>
              <AppText variant="callout" align="center" style={styles.message}>
                Завершені сесії з’являться тут після першої практики.
              </AppText>
              <AppText
                variant="caption"
                align="center"
                color={colors.textSecondary}
                style={styles.emptyHint}
              >
                Почни з розділу «Практика» — він поруч.
              </AppText>
            </View>
          ) : (
            <SessionHistoryList sessions={summary.sessions} />
          )}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  errorNotice: {
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.warningSoft,
  },
  message: {
    marginTop: spacing.xs,
  },
  retryButton: {
    marginTop: spacing.md,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xl,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  emptyHint: {
    marginTop: spacing.xs,
  },
});
