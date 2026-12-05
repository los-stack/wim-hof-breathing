import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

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
    <Screen eyebrow="Дихальний метод" title="Практика">
      <AppText variant="body" style={styles.intro}>
        Один раунд: вдих, затримка, видих і відновлення.
      </AppText>

      <Card>
        <Stepper
          label="Раунди"
          value={settings.rounds}
          min={MIN_ROUNDS}
          max={MAX_ROUNDS}
          onChange={setRounds}
        />
        <AppText variant="caption" style={styles.rangeHint}>
          Обери від 3 до 5 раундів
        </AppText>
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
        label="Почати практику"
        variant="filled"
        arrow
        onPress={() => router.push('/safety')}
        style={styles.cta}
      />

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/guide')}
        style={({ pressed }) => [styles.guideLink, pressed && styles.pressed]}
      >
        <AppText variant="caption" color={colors.text}>
          Як проходить практика
        </AppText>
        <AppText variant="caption" color={colors.accent}>
          →
        </AppText>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginBottom: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  rangeHint: {
    marginTop: spacing.xs,
    marginLeft: spacing.xs,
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
  guideLink: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  pressed: {
    opacity: 0.7,
  },
});