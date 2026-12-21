import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../../constants/theme';
import { AppText } from './AppText';

type StepperProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

type StepButtonProps = {
  icon: 'remove' | 'add';
  accessibilityLabel: string;
  disabled: boolean;
  onPress: () => void;
};

function StepButton({
  icon,
  accessibilityLabel,
  disabled,
  onPress,
}: StepButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [
        styles.stepButton,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Ionicons
        name={icon}
        size={22}
        color={colors.accent}
        accessible={false}
      />
    </Pressable>
  );
}

export function Stepper({ label, value, min, max, onChange }: StepperProps) {
  return (
    <View style={styles.row}>
      <AppText variant="label" style={styles.label}>
        {label}
      </AppText>
      <View style={styles.controls}>
        <StepButton
          icon="remove"
          accessibilityLabel={`Зменшити ${label.toLowerCase()}`}
          disabled={value <= min}
          onPress={() => onChange(value - 1)}
        />
        <AppText
          variant="metric"
          align="center"
          numeric
          style={styles.value}
        >
          {value}
        </AppText>
        <StepButton
          icon="add"
          accessibilityLabel={`Збільшити ${label.toLowerCase()}`}
          disabled={value >= max}
          onPress={() => onChange(value + 1)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    flexShrink: 1,
    marginRight: spacing.md,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  value: {
    minWidth: 36,
  },
  stepButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.background,
  },
  pressed: {
    opacity: 0.72,
  },
  disabled: {
    opacity: 0.35,
  },
});
