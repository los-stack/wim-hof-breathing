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
  symbol: string;
  accessibilityLabel: string;
  disabled: boolean;
  onPress: () => void;
};

function StepButton({
  symbol,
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
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [
        styles.stepButton,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <AppText variant="title" style={styles.symbol}>
        {symbol}
      </AppText>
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
          symbol="−"
          accessibilityLabel={`Зменшити ${label.toLowerCase()}`}
          disabled={value <= min}
          onPress={() => onChange(value - 1)}
        />
        <AppText variant="title" align="center" style={styles.value}>
          {value}
        </AppText>
        <StepButton
          symbol="+"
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
    marginRight: spacing.sm,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  value: {
    minWidth: 28,
  },
  stepButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  symbol: {
    lineHeight: 26,
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.35,
  },
});