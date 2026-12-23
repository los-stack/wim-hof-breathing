import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BreathingRing,
  PhaseIndicator,
  PhaseTransition,
  PostSessionCheckIn,
  RoundCounter,
  SessionControls,
} from '@/components/player';
import { AppText, Button, Divider, IconBadge } from '@/components/ui';
import {
  colors,
  phaseColors,
  radius,
  shadows,
  spacing,
} from '@/constants/theme';
import { useSessionHistory } from '@/features/session/SessionHistoryContext';
import { useSessionSettings } from '@/features/session/SessionSettingsContext';
import { estimateProtocolMinutes } from '@/features/session/protocolEstimate';
import { formatHoldDuration } from '@/features/session/progressSummary';
import { PACE_OPTIONS } from '@/features/session/settings';
import { useBreathingSession } from '@/hooks/useBreathingSession';
import { useSessionAmbient } from '@/hooks/useSessionAmbient';
import { useSessionCues } from '@/hooks/useSessionCues';
import { useSessionKeepAwake } from '@/hooks/useSessionKeepAwake';
import {
  PHASE_DESCRIPTIONS,
  PHASE_LABELS,
  type SessionConfig,
} from '@/types/session';

export default function SessionScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const { settings, loadStatus, loadError, retryLoad, setAmbientEnabled } =
    useSessionSettings();
  const {
    saveStatus,
    saveError,
    recordCompletedSession,
    retrySave,
    latestSessionId,
    checkInStatus,
    checkInError,
    saveSessionCheckIn,
    retryCheckIn,
  } = useSessionHistory();
  const [ringSize, setRingSize] = useState(280);

  const pace = PACE_OPTIONS[settings.pace];
  const minutes = estimateProtocolMinutes(settings);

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
    phaseRemainingMs,
    phaseElapsedMs,
    sessionElapsedMs,
    breathsCompleted,
    roundsCompleted,
    roundHoldDurationsMs,
    start,
    pause,
    resume,
    completeHold,
    stop,
    reset,
  } = useBreathingSession(sessionConfig, recordCompletedSession);

  useSessionKeepAwake(status === 'running');
  useSessionCues({
    phase: currentPhase,
    status,
    hapticsEnabled: settings.hapticsEnabled,
    audioEnabled: settings.audioEnabled,
  });
  useSessionAmbient({
    status,
    enabled: settings.ambientEnabled,
  });

  const formatElapsed = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutesValue = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutesValue}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleExit = () => {
    if (status === 'running' || status === 'paused') {
      Alert.alert(
        'Завершити сесію?',
        'Прогрес поточної сесії не буде збережено.',
        [
          { text: 'Продовжити', style: 'cancel' },
          {
            text: 'Завершити',
            style: 'destructive',
            onPress: () => {
              stop();
              router.back();
            },
          },
        ],
      );
      return;
    }

    router.back();
  };

  const handleFinish = () => {
    stop();
    router.back();
  };

  const controlsDisabled =
    loadStatus !== 'ready' ||
    saveStatus === 'saving' ||
    saveStatus === 'error';

  const roundCaption =
    status === 'paused'
      ? 'Пауза'
      : status === 'idle'
        ? 'Готовність'
        : status === 'complete'
          ? 'Завершено'
          : `Раунд ${Math.min(currentRound, totalRounds)} з ${totalRounds}`;

  return (
    <View style={styles.root}>
      <View
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
        accessible={false}
        importantForAccessibility="no-hide-descendants"
      >
        <View
          style={[
            styles.backdropRingOuter,
            { left: (windowWidth - 480) / 2 },
          ]}
        />
        <View
          style={[
            styles.backdropRingInner,
            { left: (windowWidth - 380) / 2 },
          ]}
        />
      </View>

      <View
        style={[
          styles.topBar,
          { paddingTop: insets.top + spacing.sm },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Завершити сесію"
          onPress={handleExit}
          style={({ pressed }) => [
            styles.exitButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name="close"
            size={24}
            color={colors.text}
            accessible={false}
          />
        </Pressable>

        <View style={styles.topBarCenter}>
          <RoundCounter
            currentRound={Math.min(currentRound, totalRounds)}
            totalRounds={totalRounds}
            completedRounds={roundsCompleted}
            breathsCompleted={breathsCompleted}
            totalBreaths={settings.breathsPerRound}
          />
          <AppText
            variant="caption"
            color={
              status === 'paused' ? colors.warning : colors.textSecondary
            }
            style={styles.roundCaption}
          >
            {roundCaption}
          </AppText>
        </View>

        <View style={styles.elapsedPill}>
          <AppText
            variant="caption"
            numeric
            color={colors.textSecondary}
            align="center"
          >
            {formatElapsed(sessionElapsedMs)}
          </AppText>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View
            style={styles.ringContainer}
            onLayout={(event) => {
              const measuredSize = Math.floor(
                event.nativeEvent.layout.width,
              );
              if (measuredSize > 0) {
                setRingSize(Math.min(320, measuredSize));
              }
            }}
          >
            <BreathingRing
              phase={currentPhase}
              status={status}
              phaseRemainingMs={phaseRemainingMs}
              inhaleMs={sessionConfig.inhaleMs}
              exhaleMs={sessionConfig.exhaleMs}
              recoveryMs={sessionConfig.recoveryMs}
              size={ringSize}
            >
              {status === 'idle' ? (
                <PhaseIndicator
                  phase="prepare"
                  phaseRemainingMs={0}
                  label="Готовність"
                  caption={`~${minutes} хв`}
                  icon="leaf-outline"
                  showTimer={false}
                />
              ) : (
                <PhaseIndicator
                  phase={currentPhase}
                  phaseRemainingMs={phaseRemainingMs}
                  phaseElapsedMs={phaseElapsedMs}
                  label={PHASE_LABELS[currentPhase]}
                />
              )}
            </BreathingRing>
          </View>

          {status !== 'complete' ? (
            <PhaseTransition phase={currentPhase} style={styles.phaseDock}>
              <View
                style={[
                  styles.phaseDot,
                  { backgroundColor: phaseColors[currentPhase] },
                ]}
              />
              <AppText
                variant="body"
                align="left"
                style={styles.phaseDescriptionText}
              >
                {status === 'paused'
                  ? 'Сесія на паузі. Продовж, коли будеш готовий.'
                  : PHASE_DESCRIPTIONS[currentPhase]}
              </AppText>
              <Pressable
                accessibilityRole="switch"
                accessibilityLabel="Фоновий супровід"
                accessibilityState={{
                  checked: settings.ambientEnabled,
                  disabled: loadStatus !== 'ready',
                }}
                disabled={loadStatus !== 'ready'}
                onPress={() => setAmbientEnabled(!settings.ambientEnabled)}
                style={({ pressed }) => [
                  styles.ambientToggle,
                  pressed && styles.pressed,
                  loadStatus !== 'ready' && styles.ambientToggleDisabled,
                ]}
              >
                <Ionicons
                  name={
                    settings.ambientEnabled
                      ? 'volume-high-outline'
                      : 'volume-mute-outline'
                  }
                  size={20}
                  color={
                    settings.ambientEnabled ? colors.accent : colors.textMuted
                  }
                  accessible={false}
                />
              </Pressable>
            </PhaseTransition>
          ) : null}

          {status === 'idle' && loadStatus === 'ready' ? (
            <View style={styles.idleSpecs}>
              <View style={styles.specCell}>
                <AppText variant="caption">Раунди</AppText>
                <AppText variant="headline" numeric>
                  {settings.rounds}
                </AppText>
              </View>
              <View style={styles.specSeparator} />
              <View style={styles.specCell}>
                <AppText variant="caption">Цикли</AppText>
                <AppText variant="headline" numeric>
                  {settings.breathsPerRound}
                </AppText>
              </View>
              <View style={styles.specSeparator} />
              <View style={styles.specCell}>
                <AppText variant="caption">Темп</AppText>
                <AppText variant="headline">{pace.label}</AppText>
              </View>
            </View>
          ) : null}

          {loadStatus !== 'ready' ? (
            <View
              style={[
                styles.notice,
                loadStatus === 'error' && styles.errorNotice,
              ]}
            >
              <View style={styles.noticeHeader}>
                {loadStatus === 'loading' ? (
                  <ActivityIndicator size="small" color={colors.accent} />
                ) : (
                  <IconBadge
                    name="alert-circle-outline"
                    tone="warning"
                    size={32}
                    iconSize={18}
                  />
                )}
                <AppText variant="headline">
                  {loadStatus === 'loading'
                    ? 'Завантаження налаштувань'
                    : 'Налаштування не завантажено'}
                </AppText>
              </View>
              <AppText variant="callout" style={styles.noticeMessage}>
                {loadStatus === 'loading'
                  ? 'Початок сесії буде доступний після відновлення налаштувань.'
                  : `Дані не змінено. ${loadError ?? 'Невідома помилка сховища.'}`}
              </AppText>
              {loadStatus === 'error' ? (
                <Button
                  label="Спробувати ще раз"
                  variant="primary"
                  size="compact"
                  onPress={retryLoad}
                  style={styles.noticeButton}
                />
              ) : null}
            </View>
          ) : null}

          {status === 'complete' ? (
            <View style={styles.completePanel}>
              <View style={styles.completeBadge}>
                <Ionicons
                  name="checkmark"
                  size={30}
                  color={colors.onAccent}
                  accessible={false}
                />
              </View>
              <AppText variant="heading" align="center">
                Сесію завершено
              </AppText>
              <AppText
                variant="body"
                align="center"
                style={styles.completeMessage}
              >
                {PHASE_DESCRIPTIONS.complete}
              </AppText>

              <View style={styles.completeStats}>
                <View style={styles.completeStat}>
                  <AppText variant="caption">Раунди</AppText>
                  <AppText variant="headline" numeric>
                    {totalRounds}
                  </AppText>
                </View>
                <View style={styles.completeStatSeparator} />
                <View style={styles.completeStat}>
                  <AppText variant="caption">Цикли</AppText>
                  <AppText variant="headline" numeric>
                    {totalRounds * settings.breathsPerRound}
                  </AppText>
                </View>
                <View style={styles.completeStatSeparator} />
                <View style={styles.completeStat}>
                  <AppText variant="caption">Час</AppText>
                  <AppText variant="headline" numeric>
                    {formatElapsed(sessionElapsedMs)}
                  </AppText>
                </View>
              </View>

              {roundHoldDurationsMs.length > 0 ? (
                <View style={styles.holdsPanel}>
                  <AppText variant="caption" color={colors.textSecondary}>
                    Затримки на видиху
                  </AppText>
                  {roundHoldDurationsMs.map((durationMs, index) => (
                    <View key={index}>
                      {index > 0 ? (
                        <Divider style={styles.holdDivider} />
                      ) : null}
                      <View style={styles.holdRow}>
                        <AppText variant="callout">
                          {`Раунд ${index + 1}`}
                        </AppText>
                        <AppText variant="headline" numeric>
                          {formatHoldDuration(durationMs)}
                        </AppText>
                      </View>
                    </View>
                  ))}
                </View>
              ) : null}

              {saveStatus === 'saving' ? (
                <View style={styles.savePill}>
                  <ActivityIndicator size="small" color={colors.accent} />
                  <AppText variant="caption" color={colors.textSecondary}>
                    Зберігаємо історію сесії…
                  </AppText>
                </View>
              ) : null}

              {saveStatus === 'saved' ? (
                <View style={styles.savePill}>
                  <Ionicons
                    name="checkmark-circle"
                    size={18}
                    color={colors.accent}
                    accessible={false}
                  />
                  <AppText variant="caption" color={colors.textSecondary}>
                    Історію сесії збережено на цьому пристрої.
                  </AppText>
                </View>
              ) : null}

              {saveStatus === 'error' ? (
                <View style={styles.saveError}>
                  <AppText
                    variant="headline"
                    color={colors.warning}
                    align="center"
                  >
                    Історію сесії не збережено
                  </AppText>
                  <AppText
                    variant="caption"
                    align="center"
                    style={styles.noticeMessage}
                  >
                    {saveError ?? 'Невідома помилка сховища.'}
                  </AppText>
                  <Button
                    label="Повторити збереження"
                    variant="secondary"
                    size="compact"
                    onPress={retrySave}
                    style={styles.noticeButton}
                  />
                </View>
              ) : null}

              {latestSessionId ? (
                <PostSessionCheckIn
                  status={checkInStatus}
                  error={checkInError}
                  historyStatus={saveStatus}
                  onSave={(checkIn) =>
                    saveSessionCheckIn(latestSessionId, checkIn)
                  }
                  onRetry={retryCheckIn}
                />
              ) : null}
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: insets.bottom + spacing.md },
        ]}
      >
        <SessionControls
          status={status}
          phase={currentPhase}
          onStart={start}
          onPause={pause}
          onResume={resume}
          onCompleteHold={completeHold}
          onStop={handleFinish}
          onReset={reset}
          onGoToProgress={() => router.replace('/progress')}
          disabled={controlsDisabled}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backdropRingOuter: {
    position: 'absolute',
    top: -170,
    width: 480,
    height: 480,
    borderRadius: 240,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backdropRingInner: {
    position: 'absolute',
    top: -120,
    width: 380,
    height: 380,
    borderRadius: 190,
    borderWidth: 1,
    borderColor: colors.border,
  },
  topBar: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  exitButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    ...shadows.soft,
  },
  pressed: {
    opacity: 0.72,
  },
  topBarCenter: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  roundCaption: {
    letterSpacing: 0.05,
  },
  elapsedPill: {
    minWidth: 58,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  content: {
    width: '100%',
    maxWidth: 432,
  },
  ringContainer: {
    width: '100%',
    alignItems: 'center',
  },
  phaseDock: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm + spacing.xs,
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
    minHeight: 54,
    marginTop: spacing.lg,
    paddingVertical: spacing.sm + spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  phaseDot: {
    width: 8,
    height: 8,
    marginTop: 8,
    borderRadius: 4,
  },
  phaseDescriptionText: {
    flex: 1,
    color: colors.textSecondary,
  },
  ambientToggle: {
    width: 48,
    height: 48,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.background,
  },
  ambientToggleDisabled: {
    opacity: 0.55,
  },
  idleSpecs: {
    flexDirection: 'row',
    alignItems: 'stretch',
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
    marginTop: spacing.md,
    paddingVertical: spacing.sm + spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  specCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  specSeparator: {
    width: StyleSheet.hairlineWidth,
    height: 32,
    alignSelf: 'center',
    backgroundColor: colors.border,
  },
  notice: {
    gap: spacing.xs,
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  errorNotice: {
    backgroundColor: colors.warningSoft,
  },
  noticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  noticeMessage: {
    marginTop: spacing.xs,
  },
  noticeButton: {
    marginTop: spacing.md,
  },
  completePanel: {
    alignItems: 'center',
    width: '100%',
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.sm,
  },
  completeBadge: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    ...shadows.ember,
  },
  completeMessage: {
    marginTop: spacing.xs,
    maxWidth: 330,
  },
  completeStats: {
    flexDirection: 'row',
    alignItems: 'stretch',
    width: '100%',
    maxWidth: 330,
    marginTop: spacing.md,
    paddingVertical: spacing.sm + spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  completeStat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  completeStatSeparator: {
    width: StyleSheet.hairlineWidth,
    height: 32,
    alignSelf: 'center',
    backgroundColor: colors.border,
  },
  holdsPanel: {
    width: '100%',
    maxWidth: 330,
    marginTop: spacing.md,
    paddingVertical: spacing.sm + spacing.xs,
    paddingHorizontal: spacing.md,
    gap: spacing.xs,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  holdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    minHeight: 36,
  },
  holdDivider: {
    marginVertical: spacing.xs,
  },
  savePill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  saveError: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 330,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.warningSoft,
  },
  footer: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
});
