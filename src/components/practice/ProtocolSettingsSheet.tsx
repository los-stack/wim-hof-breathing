import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '../../constants/theme';
import { useSessionSettings } from '../../features/session/SessionSettingsContext';
import { estimateProtocolMinutes } from '../../features/session/protocolEstimate';
import {
  BREATH_COUNT_OPTIONS,
  MAX_ROUNDS,
  MIN_ROUNDS,
  PACE_OPTIONS,
  PACE_ORDER,
  formatSeconds,
} from '../../features/session/settings';
import { AppText, BottomSheet, Button, Divider, SegmentedControl, Stepper } from '../ui';

type ProtocolSettingsSheetProps = {
  visible: boolean;
  onClose: () => void;
};

const PACE_SEGMENTS = PACE_ORDER.map((id) => ({
  value: id,
  label: PACE_OPTIONS[id].label,
}));

const BREATH_COUNT_SEGMENTS = BREATH_COUNT_OPTIONS.map((count) => ({
  value: String(count),
  label: String(count),
}));

export function ProtocolSettingsSheet({
  visible,
  onClose,
}: ProtocolSettingsSheetProps) {
  const { settings, setRounds, setBreathsPerRound, setPace } =
    useSessionSettings();
  const pace = PACE_OPTIONS[settings.pace];
  const minutes = estimateProtocolMinutes(settings);

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Налаштування практики"
      subtitle="Підлаштуй тривалість і темп під себе"
      footer={
        <View style={styles.footer}>
          <Button
            label="Готово"
            variant="primary"
            onPress={onClose}
            style={styles.doneButton}
          />
          <AppText variant="caption" align="center" numeric>
            Орієнтовно ~{minutes} хв без затримок
          </AppText>
        </View>
      }
    >
      <View style={styles.field}>
        <Stepper
          label="Раунди"
          value={settings.rounds}
          min={MIN_ROUNDS}
          max={MAX_ROUNDS}
          onChange={setRounds}
        />
        <AppText variant="caption" color={colors.textSecondary}>
          Кількість кіл дихальної практики
        </AppText>
      </View>
      <Divider style={styles.divider} />

      <View style={styles.field}>
        <AppText variant="label">Циклів за раунд</AppText>
        <SegmentedControl
          options={BREATH_COUNT_SEGMENTS}
          value={String(settings.breathsPerRound)}
          onChange={(value) => setBreathsPerRound(Number(value))}
        />
        <AppText variant="caption" color={colors.textSecondary}>
          Скільки циклів «вдих-видих» у кожному раунді
        </AppText>
      </View>
      <Divider style={styles.divider} />

      <View style={styles.field}>
        <AppText variant="label">Темп</AppText>
        <SegmentedControl
          options={PACE_SEGMENTS}
          value={settings.pace}
          onChange={setPace}
        />
        <AppText variant="caption" numeric color={colors.textSecondary}>
          {formatSeconds(pace.inhaleMs)} с вдих · {formatSeconds(pace.exhaleMs)} с
          {' '}видих
        </AppText>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.sm,
  },
  divider: {
    marginVertical: spacing.md,
  },
  footer: {
    gap: spacing.sm,
  },
  doneButton: {
    minHeight: 56,
  },
});
