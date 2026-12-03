import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Screen } from '@/components/ui';
import {
  BreathingRing,
  PhaseIndicator,
  PhaseTransition,
  RoundCounter,
  SessionControls,
} from '@/components/player';
import { colors, spacing } from '@/constants/theme';
import { useSessionHistory } from '@/features/session/SessionHistoryContext';
import { useSessionSettings } from '@/features/session/SessionSettingsContext';
import { PACE_OPTIONS } from '@/features/session/settings';
import { useBreathingSession } from '@/hooks/useBreathingSession';
import {
  PHASE_DESCRIPTIONS,
  PHASE_LABELS,
  type BreathPhase,
  type SessionConfig,
} from '@/types/session';

export default function SessionScreen() {
  const { settings, loadStatus, loadError, retryLoad } = useSessionSettings();
  const {
    saveStatus,
    saveError,
    recordCompletedSession,
    retrySave,
  } = useSessionHistory();
  const [ringSize, setRingSize] = useState(240);

  const pace = PACE_OPTIONS[settings.pace];

  const sessionConfig: SessionConfig = {
    rounds: settings.rounds,
    breathsPerRound: settings.breathsPerRound,
    pace: settings.pace,
    inhaleMs: pace.inhaleMs,
    exhaleMs: pace.exhaleMs,
    recoveryMs: 15000,
  };

  const {
    status,
    currentRound,
    totalRounds,
    currentPhase,
    phaseProgress,
    phaseRemainingMs,
    phaseElapsedMs,
    sessionElapsedMs,
    breathsCompleted,
    roundsCompleted,
    start,
    pause,
    resume,
    completeHold,
    stop,
    reset,
  } = useBreathingSession(sessionConfig, recordCompletedSession);

  const formatElapsed = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <Screen
      eyebrow="Поточна сесія"
      title="Дихання"
      compactHeader
      insetBottom
      footer={
        <SessionControls
          status={status}
          phase={currentPhase}
          onStart={start}
          onPause={pause}
          onResume={resume}
          onCompleteHold={completeHold}
          onStop={stop}
          onReset={reset}
          disabled={
            loadStatus !== 'ready' ||
            saveStatus === 'saving' ||
            saveStatus === 'error'
          }
        />
      }
    >
      <View
        style={styles.ringContainer}
        onLayout={(event) => {
          const measuredSize = Math.floor(event.nativeEvent.layout.width);
          if (measuredSize > 0) setRingSize(Math.min(256, measuredSize));
        }}
      >
        <BreathingRing
          progress={
            currentPhase === 'recovery'
              ? Math.min(phaseElapsedMs / pace.inhaleMs, 1)
              : phaseProgress
          }
          phase={currentPhase}
          color={PHASE_COLORS[currentPhase]}
          size={ringSize}
        >
          <PhaseIndicator
            phase={currentPhase}
            phaseRemainingMs={phaseRemainingMs}
            phaseElapsedMs={phaseElapsedMs}
            label={PHASE_LABELS[currentPhase]}
          />
        </BreathingRing>
      </View>

      <PhaseTransition phase={currentPhase} style={styles.phaseDescription}>
        <AppText
          variant="caption"
          color={colors.textSecondary}
          align="center"
        >
          {PHASE_DESCRIPTIONS[currentPhase]}
        </AppText>
      </PhaseTransition>

      <RoundCounter
        currentRound={Math.min(currentRound, totalRounds)}
        totalRounds={totalRounds}
        completedRounds={roundsCompleted}
        breathsCompleted={breathsCompleted}
        totalBreaths={settings.breathsPerRound}
      />

      <View style={styles.safetyNotice}>
        <View style={styles.safetyMarker} />
        <AppText
          variant="caption"
          color={colors.textSecondary}
          style={styles.safetyText}
        >
          Сиди або лежи. Не у воді, за кермом чи стоячи. За дискомфорту
          зупинись і дихай звично.
        </AppText>
      </View>

      {loadStatus !== 'ready' && (
        <Card style={styles.historyError}>
          <AppText variant="label">
            {loadStatus === 'loading'
              ? 'Завантаження налаштувань'
              : 'Налаштування не завантажено'}
          </AppText>
          <AppText variant="caption" style={styles.historyErrorText}>
            {loadStatus === 'loading'
              ? 'Початок сесії буде доступний після відновлення налаштувань.'
              : `Дані не змінено. ${loadError}`}
          </AppText>
          {loadStatus === 'error' && (
            <Button label="Спробувати ще раз" onPress={retryLoad} />
          )}
        </Card>
      )}

      <View style={styles.elapsedRow}>
        <AppText variant="label" color={colors.textMuted}>
          Час сесії
        </AppText>
        <AppText variant="caption" color={colors.textSecondary} style={styles.elapsedTime}>
          {formatElapsed(sessionElapsedMs)}
        </AppText>
      </View>

      {status === 'complete' && (
        <>
          <View style={styles.summaryCard}>
            <AppText variant="body" color={colors.textSecondary} align="center">
              Повернись до звичного, спокійного дихання.
            </AppText>
          </View>
          {saveStatus === 'saving' && (
            <AppText variant="caption" style={styles.historyStatus}>
              Зберігаємо історію сесії…
            </AppText>
          )}
          {saveStatus === 'saved' && (
            <AppText variant="caption" style={styles.historyStatus}>
              Історію сесії збережено на цьому пристрої.
            </AppText>
          )}
          {saveStatus === 'error' && (
            <Card style={styles.historyError}>
              <AppText variant="label">Історію сесії не збережено</AppText>
              <AppText variant="caption" style={styles.historyErrorText}>
                {saveError}
              </AppText>
              <Button label="Повторити збереження" onPress={retrySave} />
            </Card>
          )}
        </>
      )}
    </Screen>
  );
}

const PHASE_COLORS: Record<BreathPhase, string> = {
  prepare: '#8CC5BD',
  inhale: '#8CC5BD',
  hold: '#E3B27A',
  exhale: '#6B8E8E',
  recovery: '#8CC5BD',
  complete: '#8CC5BD',
};

const styles = StyleSheet.create({
  ringContainer: {
    marginVertical: spacing.md,
    width: '100%',
    alignItems: 'center',
  },
  phaseDescription: {
    marginBottom: spacing.md,
    minHeight: 36,
  },
  safetyNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    padding: spacing.sm,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(227, 178, 122, 0.3)',
    backgroundColor: 'rgba(227, 178, 122, 0.08)',
  },
  safetyMarker: {
    width: 3,
    alignSelf: 'stretch',
    borderRadius: 2,
    backgroundColor: colors.warning,
  },
  safetyText: {
    flex: 1,
  },
  elapsedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  elapsedTime: {
    fontVariant: ['tabular-nums'],
  },
  summaryCard: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  historyStatus: {
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  historyError: {
    marginTop: spacing.sm,
    padding: spacing.sm,
  },
  historyErrorText: {
    marginVertical: spacing.xs,
  },
});