import { StyleSheet, View } from 'react-native';

import {
  AppText,
  BreathingRing,
  PhaseIndicator,
  RoundCounter,
  Screen,
  SessionControls,
} from '@/components/ui';
import { colors, spacing } from '@/constants/theme';
import { useSessionSettings } from '@/features/session/SessionSettingsContext';
import { PACE_OPTIONS } from '@/features/session/settings';
import { useBreathingSession } from '@/hooks/useBreathingSession';
import type { SessionConfig } from '@/types/session';

export default function SessionScreen() {
  const { settings } = useSessionSettings();

  const pace = PACE_OPTIONS[settings.pace];

  const sessionConfig: SessionConfig = {
    rounds: settings.rounds,
    pace: settings.pace,
    inhaleMs: pace.inhaleMs,
    exhaleMs: pace.exhaleMs,
    holdBaseMs: 30000,
    recoveryMs: 15000,
  };

  const {
    status,
    currentRound,
    totalRounds,
    currentPhase,
    phaseProgress,
    phaseRemainingMs,
    sessionElapsedMs,
    roundsCompleted,
    start,
    pause,
    resume,
    skipPhase,
    stop,
    reset,
  } = useBreathingSession(sessionConfig);

  const completedRoundsCount = roundsCompleted.length;

  // Format session elapsed time
  const formatElapsed = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <Screen eyebrow="Сесія" title="Дихання" insetBottom>
      {/* Phase indicator with timer */}
      <PhaseIndicator
        phase={currentPhase}
        phaseRemainingMs={phaseRemainingMs}
        description={PHASE_DESCRIPTIONS[currentPhase]}
      />

      {/* Breathing ring visualization */}
      <View style={styles.ringContainer}>
        <BreathingRing
          progress={phaseProgress}
          phase={currentPhase}
          color={PHASE_COLORS[currentPhase]}
          size={300}
          strokeWidth={10}
        />
      </View>

      {/* Round counter */}
      <RoundCounter
        currentRound={Math.min(currentRound + 1, totalRounds)}
        totalRounds={totalRounds}
        completedRounds={completedRoundsCount}
      />

      {/* Session elapsed time */}
      <View style={styles.elapsedContainer}>
        <AppText variant="label" color={colors.textMuted}>
          Час сесії
        </AppText>
        <AppText variant="title" color={colors.text} style={styles.elapsedTime}>
          {formatElapsed(sessionElapsedMs)}
        </AppText>
      </View>

      {/* Controls */}
      <SessionControls
        status={status}
        onStart={start}
        onPause={pause}
        onResume={resume}
        onSkip={skipPhase}
        onStop={stop}
        onReset={reset}
      />

      {/* Session summary when complete */}
      {status === 'complete' && (
        <View style={styles.summaryCard}>
          <AppText variant="label" color={colors.textMuted} style={styles.summaryTitle}>
            Результати сесії
          </AppText>
          <View style={styles.summaryGrid}>
            {roundsCompleted.map((round) => (
              <View key={round.index} style={styles.summaryItem}>
                <AppText variant="caption" color={colors.textMuted}>
                  Раунд {round.index}
                </AppText>
                <AppText variant="body" color={colors.text}>
                  Затримка: {Math.floor(round.holdMs / 1000)}с
                </AppText>
              </View>
            ))}
          </View>
        </View>
      )}
    </Screen>
  );
}

const PHASE_COLORS: Record<string, string> = {
  prepare: '#8CC5BD',
  inhale: '#8CC5BD',
  hold: '#E3B27A',
  exhale: '#6B8E8E',
  recovery: '#8CC5BD',
  complete: '#8CC5BD',
};

const PHASE_DESCRIPTIONS: Record<string, string> = {
  prepare: 'Знайди зручну позицію, розслабся',
  inhale: 'Глибоко вдихни через ніс',
  hold: 'Зупини дихання, не напружуйся',
  exhale: 'Сповільено видихни через рот',
  recovery: 'Зроби повний вдих і затримай на 15с',
  complete: 'Сесія завершена. Чудова робота!',
};

const styles = StyleSheet.create({
  ringContainer: {
    marginVertical: spacing.xl,
  },
  elapsedContainer: {
    alignItems: 'center',
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    width: '100%',
  },
  elapsedTime: {
    marginTop: spacing.xs,
    fontVariant: ['tabular-nums'],
  },
  summaryCard: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryTitle: {
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  summaryGrid: {
    gap: spacing.md,
  },
  summaryItem: {
    padding: spacing.md,
    backgroundColor: colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
});