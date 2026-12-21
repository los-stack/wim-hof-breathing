import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import {
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, radius, shadows, spacing } from '../../constants/theme';
import { AppText } from './AppText';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';

type ButtonSize = 'default' | 'compact';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IoniconName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
};

const VARIANT_STYLES: Record<ButtonVariant, ViewStyle> = {
  primary: { backgroundColor: colors.accent, ...shadows.ember },
  secondary: { backgroundColor: colors.accentSoft },
  ghost: {},
  destructive: { backgroundColor: colors.warningSoft },
};

const TEXT_COLORS: Record<ButtonVariant, string> = {
  primary: colors.onAccent,
  secondary: colors.accent,
  ghost: colors.accent,
  destructive: colors.warning,
};

export function Button({
  label,
  onPress,
  variant = 'secondary',
  size = 'default',
  icon,
  disabled = false,
  style,
  accessibilityLabel,
  testID,
}: ButtonProps) {
  const textColor = TEXT_COLORS[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        size === 'compact' ? styles.compactSize : styles.defaultSize,
        VARIANT_STYLES[variant],
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {icon ? (
        <Ionicons
          name={icon}
          size={20}
          color={textColor}
          accessible={false}
        />
      ) : null}
      <AppText variant="headline" color={textColor} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    gap: spacing.sm,
  },
  defaultSize: {
    minHeight: 58,
  },
  compactSize: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    opacity: 0.4,
    shadowOpacity: 0,
    elevation: 0,
  },
  label: {
    textAlign: 'center',
  },
});
