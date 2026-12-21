import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '../../constants/theme';
import { AppText } from './AppText';

type ScreenProps = {
  title?: string;
  subtitle?: string;
  headerAccessory?: ReactNode;
  ambient?: ReactNode;
  scroll?: boolean;
  insetBottom?: boolean;
  compactHeader?: boolean;
  footer?: ReactNode;
  children: ReactNode;
};

export function Screen({
  title,
  subtitle,
  headerAccessory,
  ambient,
  scroll = true,
  insetBottom = false,
  compactHeader = false,
  footer,
  children,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const paddingTop = insets.top + spacing.lg;
  const paddingBottom = spacing.xl + (insetBottom ? insets.bottom : 0);
  const hasHeader = Boolean(title || subtitle || headerAccessory);

  const content = (
    <>
      {hasHeader ? (
        <View style={[styles.header, compactHeader && styles.compactHeader]}>
          <View style={styles.headerText}>
            {title ? (
              <AppText
                variant="title"
                accessibilityRole="header"
                style={styles.title}
              >
                {title}
              </AppText>
            ) : null}
            {subtitle ? (
              <AppText variant="callout" style={styles.subtitle}>
                {subtitle}
              </AppText>
            ) : null}
          </View>
          {headerAccessory ? (
            <View style={styles.headerAccessory}>{headerAccessory}</View>
          ) : null}
        </View>
      ) : null}
      {children}
    </>
  );

  const footerContent = footer ? (
    <View
      style={[
        styles.footer,
        {
          paddingBottom: (insetBottom ? insets.bottom : 0) + spacing.md,
        },
      ]}
    >
      {footer}
    </View>
  ) : null;

  return (
    <View style={styles.root}>
      {ambient ? (
        <View
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
          accessible={false}
          importantForAccessibility="no-hide-descendants"
        >
          {ambient}
        </View>
      ) : null}
      {scroll ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.content,
            {
              paddingTop,
              paddingBottom: footer ? spacing.lg : paddingBottom,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {content}
        </ScrollView>
      ) : (
        <View
          style={[
            styles.content,
            styles.nonScrollContent,
            {
              paddingTop,
              paddingBottom: footer ? spacing.lg : paddingBottom,
            },
          ]}
        >
          {content}
        </View>
      )}
      {footerContent}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 480,
    paddingHorizontal: spacing.lg,
  },
  nonScrollContent: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  compactHeader: {
    marginBottom: spacing.md,
  },
  headerText: {
    flex: 1,
  },
  headerAccessory: {
    paddingTop: spacing.xs,
  },
  title: {
    marginTop: 0,
  },
  subtitle: {
    marginTop: spacing.xs,
  },
  footer: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 480,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
});
