import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Screen } from '../../components/ui';
import { colors, spacing } from '../../constants/theme';
import { sessionRepository } from '../../features/session/storage/asyncStorageRepository';
import {
  createProgressSummary,
  formatDuration,
  formatSessionDate,
} from '../../features/session/progressSummary';

type LoadStatus = 'loading' | 'ready' | 'error';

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

export default function ProgressScreen() {
  const [sessions, setSessions] = useState<
    Awaited<ReturnType<typeof sessionRepository.loadCompletedSessions>>
  >([]);
  const [loadStatus, setLoadStatus] = useState<LoadStatus>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);
  const requestRef = useRef(0);

  const loadSessions = useCallback(() => {
    const request = ++requestRef.current;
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
