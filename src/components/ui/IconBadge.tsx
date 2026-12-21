import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius } from '../../constants/theme';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export type IconBadgeTone = 'accent' | 'warning' | 'exhale' | 'neutral';

type IconBadgeProps = {
  name: IoniconName;
  tone?: IconBadgeTone;
  size?: number;
  iconSize?: number;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

const TONE_COLORS: Record<IconBadgeTone, { background: string; icon: string }> = {
  accent: { background: colors.accentSoft, icon: colors.accent },
  warning: { background: colors.warningSoft, icon: colors.warning },
  exhale: { background: colors.exhaleSoft, icon: colors.exhale },
  neutral: { background: colors.surface, icon: colors.textSecondary },
};

export function IconBadge({
  name,
  tone = 'accent',
  size = 44,
  iconSize = 22,
  style,
  accessibilityLabel,
}: IconBadgeProps) {
  const toneColors = TONE_COLORS[tone];
  const isAccessible = Boolean(accessibilityLabel);

  return (
    <View
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          backgroundColor: toneColors.background,
        },
        style,
      ]}
      accessible={isAccessible}
      accessibilityRole={isAccessible ? 'image' : undefined}
      accessibilityLabel={accessibilityLabel}
      accessibilityElementsHidden={!isAccessible}
      importantForAccessibility={isAccessible ? 'auto' : 'no-hide-descendants'}
    >
      <Ionicons
        name={name}
        size={iconSize}
        color={toneColors.icon}
        accessible={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
});
