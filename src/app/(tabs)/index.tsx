import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import {
  AppText,
  Button,
  Card,
  Screen,
  SegmentedControl,
  Stepper,
} from '../../components/ui';
import { colors, spacing } from '../../constants/theme';
import { useSessionHistory } from '../../features/session/SessionHistoryContext';
import { useSessionSettings } from '../../features/session/SessionSettingsContext';
import {
  BREATH_COUNT_OPTIONS,
  MAX_ROUNDS,
  MIN_ROUNDS,
  PACE_OPTIONS,
  PACE_ORDER,
  formatSeconds,
} from '../../features/session/settings';

const PACE_SEGMENTS = PACE_ORDER.map((id) => ({
  value: id,
  label: PACE_OPTIONS[id].label,
}));

export default function PracticeScreen() {
  const router = useRouter();
  const {
    settings,
    loadStatus,
    loadError,
    saveError,
    retryLoad,
    setRounds,
    setBreathsPerRound,
    setPace,
  } = useSessionSettings();
  const {
    saveStatus,
    saveError: historySaveError,
    retrySave,
  } = useSessionHistory();
  const pace = PACE_OPTIONS[settings.pace];
  const breathCountSegments = BREATH_COUNT_OPTIONS.map((count) => ({
    value: String(count),
    label: String(count),
  }));

  if (loadStatus !== 'ready') {
    return (
      <Screen eyebrow="Дихальна практика" title="Практика" compactHeader>
        <Card style={styles.storageNotice}>
          <AppText variant="label">
            {loadStatus === 'loading'
              ? 'Завантаження налаштувань'
              : 'Не вдалося завантажити налаштування'}
          </AppText>
          <AppText variant="caption" style={styles.storageMessage}>
            {loadStatus === 'loading'
              ? 'Зачекай, поки відновляться збережені параметри практики.'
              : `Дані не змінено. ${loadError}`}
          </AppText>
          {loadStatus === 'error' && (
            <Button label="Спробувати ще раз" onPress={retryLoad} />
          )}
        </Card>
      </Screen>
    );
  }

  return (
    <Screen
      eyebrow="Дихальна практика"
      title="Практика"
      compactHeader
      footer={
        <Button
          label="Почати практику"
          variant="filled"
          onPress={() => router.push('/safety')}
          disabled={saveStatus === 'saving' || saveStatus === 'error'}
        />
      }
    >
      <Card style={styles.protocolCard}>
        <AppText variant="label">Протокол</AppText>
        <AppText variant="body" style={styles.cardText}>
          30 або 40 циклів активного вдиху й пасивного неповного видиху
          (приблизно 75% об’єму вдиху). Після останнього видиху — затримка;
          коли захочеш вдихнути, зроби глибокий вдих і затримай його на 15
          секунд.
        </AppText>
        <AppText variant="caption" color={colors.warning} style={styles.safetyHint}>
          Практикуй сидячи або лежачи — не у воді, за кермом чи стоячи.
        </AppText>
      </Card>

      <Card style={styles.settingsCard}>
        <Stepper
          label="Раунди"
          value={settings.rounds}
          min={MIN_ROUNDS}
          max={MAX_ROUNDS}
          onChange={setRounds}
        />
        <View style={styles.divider} />
        <AppText variant="label" style={styles.paceLabel}>
          Циклів за раунд
        </AppText>
        <SegmentedControl
          options={breathCountSegments}
          value={String(settings.breathsPerRound)}
          onChange={(value) => setBreathsPerRound(Number(value))}
        />
        <View style={styles.divider} />
        <View style={styles.paceHeader}>
          <AppText variant="label">Темп</AppText>
          <AppText variant="caption">
            {formatSeconds(pace.inhaleMs)} с / {formatSeconds(pace.exhaleMs)} с
          </AppText>
        </View>
        <SegmentedControl
          options={PACE_SEGMENTS}
          value={settings.pace}
          onChange={setPace}
        />
      </Card>
      {historySaveError && (
        <Card style={styles.storageNotice}>
          <AppText variant="label">Історію сесії не збережено</AppText>
          <AppText variant="caption" style={styles.storageMessage}>
            {historySaveError}
          </AppText>
          <Button label="Повторити збереження" onPress={retrySave} />
        </Card>
      )}
      {saveStatus === 'saving' && (
        <Card style={styles.storageNotice}>
          <AppText variant="caption">Зберігаємо історію завершеної сесії…</AppText>
        </Card>
      )}
      {saveError && (
        <Card style={styles.storageNotice}>
          <AppText variant="label">Налаштування не збережено</AppText>
          <AppText variant="caption" style={styles.storageMessage}>
            Зміни діють лише до перезапуску застосунку. {saveError}
          </AppText>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  protocolCard: {
    padding: spacing.sm,
  },
  cardText: {
    marginTop: spacing.sm,
    fontSize: 14,
    lineHeight: 20,
  },
  safetyHint: {
    marginTop: spacing.sm,
  },
  settingsCard: {
    marginTop: spacing.sm,
    padding: spacing.sm,
  },
  storageNotice: {
    marginTop: spacing.sm,
    padding: spacing.sm,
  },
  storageMessage: {
    marginTop: spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  paceLabel: {
    marginBottom: spacing.sm,
  },
  paceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
});