import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  AppText,
  Backdrop,
  Button,
  Divider,
  IconBadge,
  Screen,
  type IconBadgeTone,
} from '../components/ui';
import { colors, radius, shadows, spacing } from '../constants/theme';
import {
  PACE_OPTIONS,
  PACE_ORDER,
  formatSeconds,
} from '../features/session/settings';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

type GuideStep = {
  title: string;
  description: string;
  icon: IoniconName;
  tone: IconBadgeTone;
};

const GUIDE_STEPS: GuideStep[] = [
  {
    title: 'Підготовка — 5 секунд',
    description:
      'Сядь або ляж у безпечному місці й розслаб плечі. Ці 5 секунд потрібні, щоб налаштуватися.',
    icon: 'hourglass-outline',
    tone: 'accent',
  },
  {
    title: 'Цикли дихання — 30 або 40',
    description:
      'Глибокий вдих і спокійний видих у вибраному темпі. Повтори стільки циклів, скільки задано в протоколі.',
    icon: 'repeat-outline',
    tone: 'accent',
  },
  {
    title: 'Затримка на видиху',
    description:
      'Після останнього циклу затримай дихання. Таймер рахує час у гору без обмеження. Коли захочеться вдихнути, натисни «Глибокий вдих».',
    icon: 'pause-outline',
    tone: 'warning',
  },
  {
    title: 'Відновлення — 15 секунд',
    description:
      'Зроби глибокий вдих, затримай повітря на 15 секунд і м’яко стисни м’язи тазового дна та преса. Далі одразу почнеться наступний раунд.',
    icon: 'leaf-outline',
    tone: 'exhale',
  },
  {
    title: 'Завершення',
    description:
      'Після 3–5 раундів сесія завершиться. Час кожної затримки та історія практик збережуться на цьому пристрої.',
    icon: 'checkmark-circle-outline',
    tone: 'accent',
  },
];

export default function GuideScreen() {
  const router = useRouter();

  return (
    <Screen
      insetBottom
      ambient={<Backdrop variant="practice" />}
      footer={
        <View style={styles.footer}>
          <Button
            label="Правила безпеки"
            icon="shield-checkmark-outline"
            variant="secondary"
            size="compact"
            onPress={() => router.push('/safety')}
          />
          <Button
            label="Зрозуміло"
            variant="primary"
            onPress={() => router.back()}
          />
        </View>
      }
    >
      <View style={styles.topRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Назад"
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name="chevron-back"
            size={24}
            color={colors.text}
            accessible={false}
          />
        </Pressable>
        <View style={styles.topPill}>
          <Ionicons
            name="book-outline"
            size={14}
            color={colors.textSecondary}
            accessible={false}
          />
          <AppText variant="caption" color={colors.textSecondary}>
            Як це працює
          </AppText>
        </View>
      </View>

      <AppText variant="title" accessibilityRole="header">
        Як проходить практика
      </AppText>
      <AppText variant="body" style={styles.intro}>
        Коротка сесія складається з підготовки, циклів дихання, затримки на
        видиху та відновлення. Ось що відбувається на кожному етапі.
      </AppText>

      <View style={styles.stepsPanel}>
        {GUIDE_STEPS.map((step, index) => (
          <View key={step.title}>
            {index > 0 ? <Divider inset={60} /> : null}
            <View style={styles.step}>
              <IconBadge
                name={step.icon}
                tone={step.tone}
                size={44}
                iconSize={22}
              />
              <View style={styles.stepContent}>
                <AppText variant="headline">{step.title}</AppText>
                <AppText variant="callout" style={styles.stepDescription}>
                  {step.description}
                </AppText>
              </View>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.paceSection}>
        <AppText variant="heading" accessibilityRole="header">
          Темп і тривалість
        </AppText>
        <View style={styles.pacePanel}>
          {PACE_ORDER.map((id, index) => {
            const pace = PACE_OPTIONS[id];
            return (
              <View key={id}>
                {index > 0 ? <Divider /> : null}
                <View style={styles.paceRow}>
                  <AppText variant="headline">{pace.label}</AppText>
                  <AppText
                    variant="callout"
                    numeric
                    color={colors.textSecondary}
                  >
                    {`${formatSeconds(pace.inhaleMs)} с вдих · ${formatSeconds(pace.exhaleMs)} с видих`}
                  </AppText>
                </View>
              </View>
            );
          })}
        </View>
        <AppText variant="caption" style={styles.note}>
          Орієнтовний час на екрані практики не враховує затримки на видиху.
          Якщо згорнути застосунок під час сесії, вона автоматично стане на
          паузу.
        </AppText>
      </View>

      <View style={styles.reportSection}>
        <AppText variant="heading" accessibilityRole="header">
          Доповідь про методику
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Що відбувається в організмі — читати доповідь"
          onPress={() => router.push('/method')}
          style={({ pressed }) => [
            styles.reportCard,
            pressed && styles.pressed,
          ]}
        >
          <IconBadge
            name="reader-outline"
            tone="exhale"
            size={44}
            iconSize={22}
          />
          <View style={styles.reportContent}>
            <AppText variant="headline">Що відбувається в організмі</AppText>
            <AppText variant="callout" style={styles.reportDescription}>
              Велика доповідь про етапи методики, дихання, затримку та
              відновлення.
            </AppText>
          </View>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={colors.textMuted}
            accessible={false}
          />
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  backButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    ...shadows.soft,
  },
  topPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.sm + 4,
    minHeight: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.72,
  },
  intro: {
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    maxWidth: 380,
  },
  stepsPanel: {
    paddingHorizontal: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    ...shadows.soft,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md - spacing.xs,
    paddingVertical: spacing.md,
  },
  stepContent: {
    flex: 1,
    gap: spacing.xs,
  },
  stepDescription: {
    color: colors.textSecondary,
  },
  paceSection: {
    marginTop: spacing.lg,
  },
  pacePanel: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  paceRow: {
    gap: 2,
    paddingVertical: spacing.sm + spacing.xs,
  },
  note: {
    marginTop: spacing.sm,
    color: colors.textMuted,
  },
  reportSection: {
    marginTop: spacing.lg,
  },
  reportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + spacing.xs,
    minHeight: 76,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    ...shadows.soft,
  },
  reportContent: {
    flex: 1,
    gap: spacing.xs,
  },
  reportDescription: {
    color: colors.textSecondary,
  },
  footer: {
    gap: spacing.sm,
  },
});
