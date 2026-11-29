import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '../../constants/theme';
import { AppText } from './AppText';

type ScreenProps = {
  eyebrow?: string;
  title?: string;
  scroll?: boolean;
  children: ReactNode;
};

export function Screen({ eyebrow, title, scroll = true, children }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const paddingTop = insets.top + spacing.lg;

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
        contentContainerStyle={[styles.content, { paddingTop }]}
        showsVerticalScrollIndicator={false}
      >
        {content}
      </ScrollView>
    );
  }

  return <View style={[styles.root, styles.content, { paddingTop }]}>{content}</View>;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  header: {
    marginBottom: spacing.xl,
  },
  title: {
    marginTop: spacing.sm,
  },
});