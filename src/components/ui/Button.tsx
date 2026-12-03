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
      <AppText variant="body" color={textColor} style={styles.label}>
        {label}
      </AppText>
      {arrow ? (
        <AppText variant="body" color={textColor} style={styles.arrow}>
          →
        </AppText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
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
    opacity: 0.84,
  },
  disabled: {
    opacity: 0.4,
  },
  arrow: {
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '600',
    letterSpacing: 0,
  },
  label: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    letterSpacing: 0,
    textTransform: 'none',
  },
});