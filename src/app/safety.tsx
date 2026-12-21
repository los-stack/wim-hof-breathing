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
import { SAFETY_RULES } from '../features/safety/rules';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

const RULE_ICONS: Record<string, IoniconName> = {
  posture: 'body-outline',
  driving: 'car-outline',
  water: 'water-outline',
  body: 'heart-outline',
};

const RULE_TONES: Record<string, IconBadgeTone> = {
  posture: 'accent',
  driving: 'warning',
  water: 'exhale',
  body: 'warning',
};

export default function SafetyScreen() {
  const router = useRouter();

  return (
    <Screen
      insetBottom
      ambient={<Backdrop variant="safety" />}
      footer={
        <Button
          label="Я розумію, почати"
          icon="shield-checkmark-outline"
          variant="primary"
          onPress={() => router.replace('/session')}
        />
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
            name="shield-checkmark-outline"
            size={14}
            color={colors.textSecondary}
            accessible={false}
          />
          <AppText variant="caption" color={colors.textSecondary}>
            Перед стартом
          </AppText>
        </View>
      </View>

      <AppText variant="title" accessibilityRole="header">
        Безпека
      </AppText>
      <AppText variant="body" style={styles.intro}>
        Перед стартом обери безпечне місце і ознайомся з правилами.
      </AppText>

      <View style={styles.rulesPanel}>
        {SAFETY_RULES.map((rule, index) => (
          <View key={rule.id}>
            {index > 0 ? <Divider inset={60} /> : null}
            <View style={styles.rule}>
              <IconBadge
                name={RULE_ICONS[rule.id] ?? 'shield-checkmark-outline'}
                tone={RULE_TONES[rule.id] ?? 'neutral'}
                size={44}
                iconSize={22}
              />
              <View style={styles.ruleContent}>
                <AppText variant="headline">{rule.title}</AppText>
                <AppText variant="callout" style={styles.ruleDescription}>
                  {rule.description}
                </AppText>
              </View>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.disclaimerPanel}>
        <IconBadge
          name="information-circle-outline"
          tone="warning"
          size={36}
          iconSize={20}
        />
        <AppText variant="caption" style={styles.disclaimer}>
          Практика не є лікуванням чи медичною порадою. За хвороби серця,
          епілепсії або під час вагітності порадься з лікарем.
        </AppText>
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
    maxWidth: 360,
  },
  rulesPanel: {
    paddingHorizontal: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    ...shadows.soft,
  },
  rule: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md - spacing.xs,
    paddingVertical: spacing.md,
  },
  ruleContent: {
    flex: 1,
    gap: spacing.xs,
  },
  ruleDescription: {
    color: colors.textSecondary,
  },
  disclaimerPanel: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm + spacing.xs,
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.warningSoft,
  },
  disclaimer: {
    flex: 1,
    marginTop: 2,
    color: colors.text,
  },
});
