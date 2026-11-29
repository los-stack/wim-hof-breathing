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
import { useSessionSettings } from '../../features/session/SessionSettingsContext';
import {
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
  const { settings, setRounds, setPace } = useSessionSettings();
  const pace = PACE_OPTIONS[settings.pace];

  return (
    <Screen eyebrow="Метод Віма Хофа" title="Практика">
      <Card>
        <AppText variant="label">Сесія</AppText>
        <AppText variant="title" style={styles.cardTitle}>
          Дихальна сесія
        </AppText>
        <AppText variant="body" style={styles.cardText}>
          30 вдихів, затримка на видиху та відновлювальний вдих. Практикуй
          лише сидячи або лежачи.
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
          Темп дихання
        </AppText>
        <SegmentedControl
          options={PACE_SEGMENTS}
          value={settings.pace}
          onChange={setPace}
        />
        <AppText variant="caption" style={styles.hint}>
          Вдих {formatSeconds(pace.inhaleMs)} с · видих{' '}
          {formatSeconds(pace.exhaleMs)} с
        </AppText>
      </Card>

      <Button
        label="Почати"
        variant="filled"
        arrow
        onPress={() => router.push('/safety')}
        style={styles.cta}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  cardTitle: {
    marginTop: spacing.sm,
  },
  cardText: {
    marginTop: spacing.sm,
  },
  settingsCard: {
    marginTop: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  paceLabel: {
    marginBottom: spacing.sm,
  },
  hint: {
    marginTop: spacing.sm,
  },
  cta: {
    marginTop: spacing.lg,
  },
});