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
  children: ReactNode;
};

export function Screen({
  eyebrow,
  title,
  scroll = true,
  insetBottom = false,
  children,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const paddingTop = insets.top + spacing.lg;
  const paddingBottom = spacing.xl + (insetBottom ? insets.bottom : 0);

  const content = (
    <>
      {eyebrow || title ? (
        <View style={styles.header}>
          {eyebrow ? <AppText variant="label">{eyebrow}</AppText> : null}
          {title ? (
            <AppText variant="display" style={styles.title}>
              {title}
            </AppText>
          ) : null}
        </View>
      ) : null}
      {children}
    </>
  );

  if (scroll) {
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
  content: {
    paddingHorizontal: spacing.lg,
  },
  header: {
    marginBottom: spacing.xl,
  },
  title: {
    marginTop: spacing.sm,
  },
});