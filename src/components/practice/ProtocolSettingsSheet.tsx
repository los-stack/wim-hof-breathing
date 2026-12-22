import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, View } from 'react-native';

import { colors, spacing } from '../../constants/theme';
import { useSessionSettings } from '../../features/session/SessionSettingsContext';
import { estimateProtocolMinutes } from '../../features/session/protocolEstimate';
import {
  getReminderErrorMessage,
  syncDailyPracticeReminder,
} from '../../features/session/reminders';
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

type CueRowProps = {
  label: string;
  description: string;
  value: boolean;
  disabled?: boolean;
  onValueChange: (value: boolean) => void;
};

function CueRow({
  label,
  description,
  value,
  disabled = false,
  onValueChange,
}: CueRowProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => onValueChange(!value)}
      style={({ pressed }) => [
        styles.toggleRow,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <View style={styles.toggleText}>
        <AppText variant="headline">{label}</AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          {description}
        </AppText>
      </View>
      <View pointerEvents="none">
        <Switch
          value={value}
          disabled={disabled}
          accessible={false}
          onValueChange={onValueChange}
          trackColor={{ false: colors.border, true: colors.accent }}
          thumbColor={value ? colors.onAccent : colors.background}
          ios_backgroundColor={colors.border}
        />
      </View>
    </Pressable>
  );
}

export function ProtocolSettingsSheet({
  visible,
  onClose,
}: ProtocolSettingsSheetProps) {
  const {
    settings,
    setRounds,
    setBreathsPerRound,
    setPace,
    setHapticsEnabled,
    setAudioEnabled,
    setAmbientEnabled,
    setRemindersEnabled,
  } = useSessionSettings();
  const pace = PACE_OPTIONS[settings.pace];
  const minutes = estimateProtocolMinutes(settings);
  const [reminderPending, setReminderPending] = useState(false);

  const handleRemindersChange = async (enabled: boolean) => {
    if (reminderPending) return;
    if (!enabled) {
      setRemindersEnabled(false);
      void syncDailyPracticeReminder(false);
      return;
    }

    setReminderPending(true);
    const result = await syncDailyPracticeReminder(true, {
      requestPermission: true,
    });
    setReminderPending(false);
    if (result.status === 'scheduled') {
      setRemindersEnabled(true);
      return;
    }
    Alert.alert('Нагадування не увімкнено', getReminderErrorMessage(result));
  };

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
      <Divider style={styles.divider} />

      <View style={styles.field}>
        <AppText variant="label">Підказки</AppText>
        <CueRow
          label="Вібрація"
          description="Легкий відгук на зміну фаз"
          value={settings.hapticsEnabled}
          onValueChange={setHapticsEnabled}
        />
        <Divider />
        <CueRow
          label="Звук"
          description="Короткі підказки на зміну фаз"
          value={settings.audioEnabled}
          onValueChange={setAudioEnabled}
        />
        <Divider />
        <CueRow
          label="Фоновий супровід"
          description="М’який фоновий шум серця під час практики"
          value={settings.ambientEnabled}
          onValueChange={setAmbientEnabled}
        />
        <Divider />
        <CueRow
          label="Нагадування"
          description={
            reminderPending
              ? 'Запитуємо дозвіл на сповіщення…'
              : 'Щоденне нагадування о 9:00'
          }
          value={settings.remindersEnabled}
          disabled={reminderPending}
          onValueChange={(enabled) => {
            void handleRemindersChange(enabled);
          }}
        />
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
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    minHeight: 48,
    paddingVertical: spacing.xs,
  },
  toggleText: {
    flex: 1,
    gap: 2,
  },
  pressed: {
    opacity: 0.72,
  },
  disabled: {
    opacity: 0.55,
  },
  footer: {
    gap: spacing.sm,
  },
  doneButton: {
    minHeight: 56,
  },
});
