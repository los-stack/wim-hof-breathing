import { Children, Fragment, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, radius, shadows, spacing } from '../../constants/theme';
import { AppText } from './AppText';
import { Divider } from './Divider';

type GroupedListProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function GroupedList({ children, style }: GroupedListProps) {
  const rows = Children.toArray(children);

  return (
    <View style={[styles.shadow, style]}>
      <View style={styles.container}>
        {rows.map((row, index) => (
          <Fragment key={index}>
            {index > 0 ? <Divider inset={spacing.md} /> : null}
            {row}
          </Fragment>
        ))}
      </View>
    </View>
  );
}

type GroupedRowProps = {
  title: string;
  subtitle?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function GroupedRow({
  title,
  subtitle,
  leading,
  trailing,
  onPress,
  accessibilityLabel,
  style,
  testID,
}: GroupedRowProps) {
  const content = (
    <>
      {leading ? <View style={styles.leading}>{leading}</View> : null}
      <View style={styles.text}>
        <AppText variant="headline" color={colors.text}>
          {title}
        </AppText>
        {subtitle ? (
          typeof subtitle === 'string' ? (
            <AppText variant="caption" style={styles.subtitle}>
              {subtitle}
            </AppText>
          ) : (
            <View style={styles.subtitle}>{subtitle}</View>
          )
        ) : null}
      </View>
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        testID={testID}
        style={({ pressed }) => [
          styles.row,
          pressed && styles.pressed,
          style,
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View
      testID={testID}
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
      style={[styles.row, style]}
    >
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    borderRadius: radius.lg,
    ...shadows.soft,
  },
  container: {
    overflow: 'hidden',
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  row: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + spacing.xs,
    gap: spacing.sm + spacing.xs,
  },
  pressed: {
    backgroundColor: colors.accentSoft,
  },
  leading: {
    flexShrink: 0,
  },
  text: {
    flex: 1,
  },
  subtitle: {
    marginTop: spacing.xs,
  },
  trailing: {
    flexShrink: 0,
    alignItems: 'flex-end',
  },
});
