import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Screen } from '../components/ui';
import { colors, spacing } from '../constants/theme';
import { SAFETY_RULES } from '../features/safety/rules';

export default function SafetyScreen() {
  const router = useRouter();

  return (
    <Screen
      eyebrow="Перед стартом"
      title="Безпека"
      compactHeader
      insetBottom
      footer={
        <View style={styles.footerButtons}>
          <Button
            label="Я розумію, почати"
            variant="filled"
            arrow
            onPress={() => router.replace('/session')}
          />
          <Button
            label="Назад"
            onPress={() => router.back()}
          />
        </View>
      }
    >
      <AppText variant="body" style={styles.intro}>
        Перш ніж почати, обери безпечне місце й ознайомся з правилами.
      </AppText>

      <Card style={styles.rulesCard}>
        {SAFETY_RULES.map((rule, index) => (
          <View
            key={rule.id}
            style={[styles.rule, index > 0 && styles.ruleDivider]}
          >
            <View style={styles.ruleHeading}>
              <AppText
                variant="label"
                color={colors.warning}
                style={styles.ruleNumber}
              >
                {String(index + 1).padStart(2, '0')}
              </AppText>
              <AppText variant="title" style={styles.ruleTitle}>
                {rule.title}
              </AppText>
            </View>
            <AppText variant="caption" style={styles.ruleText}>
              {rule.description}
            </AppText>
          </View>
        ))}
      </Card>

      <AppText variant="caption" style={styles.disclaimer}>
        Практика не є лікуванням чи медичною порадою. За хвороби серця,
        епілепсії або під час вагітності порадься з лікарем.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginBottom: spacing.sm,
  },
  rulesCard: {
    padding: spacing.sm,
  },
  rule: {
    paddingVertical: spacing.sm,
  },
  ruleDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  ruleHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  ruleNumber: {
    width: 24,
  },
  ruleTitle: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
  },
  ruleText: {
    marginTop: spacing.xs,
  },
  disclaimer: {
    marginTop: spacing.sm,
  },
  footerButtons: {
    gap: spacing.sm,
  },
});