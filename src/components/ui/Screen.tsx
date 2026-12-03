import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '../../constants/theme';
import { AppText } from './AppText';

type ScreenProps = {
  eyebrow?: string;
  title?: string;
  scroll?: boolean;
  insetBottom?: boolean;
  compactHeader?: boolean;
  footer?: ReactNode;
  children: ReactNode;
};

export function Screen({
  eyebrow,
  title,
  scroll = true,
  insetBottom = false,
  compactHeader = false,
  footer,
  children,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const paddingTop = insets.top + spacing.lg;
  const paddingBottom = spacing.xl + (insetBottom ? insets.bottom : 0);

  const content = (
    <>
      {eyebrow || title ? (
        <View style={[styles.header, compactHeader && styles.compactHeader]}>
          {eyebrow ? <AppText variant="label">{eyebrow}</AppText> : null}
          {title ? (
            <AppText
              variant={compactHeader ? 'title' : 'display'}
              style={styles.title}
              accessibilityRole="header"
            >
              {title}
            </AppText>
          ) : null}
        </View>
      ) : null}
      {children}
    </>
  );

  if (scroll) {
    if (footer) {
      return (
        <View style={styles.root}>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={[
              styles.content,
              { paddingTop, paddingBottom: spacing.md },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {content}
          </ScrollView>
          <View
            style={[
              styles.footer,
              { paddingBottom: insetBottom ? insets.bottom + spacing.sm : spacing.sm },
            ]}
          >
            {footer}
          </View>
        </View>
      );
    }

    return (
      <ScrollView
        style={styles.root}
        contentContainerStyle={[styles.content, { paddingTop, paddingBottom }]}
        showsVerticalScrollIndicator={false}
      >
        {content}
      </ScrollView>
    );
  }

  return (
    <View style={[styles.root, styles.content, { paddingTop, paddingBottom }]}>
      {content}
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
    paddingHorizontal: spacing.lg,
    width: '100%',
    maxWidth: 480,
  },
  header: {
    marginBottom: spacing.xl,
  },
  compactHeader: {
    marginBottom: spacing.sm,
  },
  title: {
    marginTop: spacing.sm,
  },
  footer: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 480,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
});