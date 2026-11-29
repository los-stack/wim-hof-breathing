import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '../../constants/theme';
import { AppText } from './AppText';

type ButtonVariant = 'outline' | 'filled';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  arrow?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  onPress,
  variant = 'outline',
  arrow = false,
  disabled = false,
  style,
}: ButtonProps) {
  const isFilled = variant === 'filled';
  const textColor = isFilled ? colors.onAccent : colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        isFilled ? styles.filled : styles.outline,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <AppText variant="label" color={textColor}>
        {label}
      </AppText>
      {arrow ? (
        <AppText variant="label" color={textColor} style={styles.arrow}>
          →
        </AppText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    gap: spacing.sm,
  },
  outline: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  filled: {
    backgroundColor: colors.accent,
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.4,
  },
  arrow: {
    fontSize: 16,
    letterSpacing: 0,
  },
});