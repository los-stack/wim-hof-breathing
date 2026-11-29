import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Screen } from '../components/ui';
import { colors, spacing } from '../constants/theme';
import { SAFETY_RULES } from '../features/safety/rules';

export default function SafetyScreen() {
  const router = useRouter();

  return (
    <Screen eyebrow="Перед стартом" title="Безпека" insetBottom>
      <AppText variant="body" style={styles.intro}>
        Дихання за методом Віма Хофа сильно впливає на організм. Прочитай ці
        правила, перш ніж почати.
      </AppText>

      <Card style={styles.rulesCard}>
        {SAFETY_RULES.map((rule, index) => (
          <View
            key={rule.id}
            style={[styles.rule, index > 0 && styles.ruleDivider]}
          >
            <AppText variant="label" color={colors.warning}>
              {String(index + 1).padStart(2, '0')}
            </AppText>
            <AppText variant="title" style={styles.ruleTitle}>
              {rule.title}
            </AppText>
            <AppText variant="body" style={styles.ruleText}>
              {rule.description}
            </AppText>
          </View>
        ))}
      </Card>

      <AppText variant="caption" style={styles.disclaimer}>
        Додаток не є медичним засобом. Якщо маєш захворювання серця чи
        епілепсію, а також під час вагітності, спершу порадься з лікарем.
      </AppText>

      <Button
        label="Я розумію, почати"
        variant="filled"
        arrow
        onPress={() => router.replace('/session')}
      />
      <Button
        label="Назад"
        onPress={() => router.back()}
        style={styles.secondary}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginBottom: spacing.lg,
  },
  rulesCard: {
    paddingVertical: spacing.sm,
  },
  rule: {
    paddingVertical: spacing.md,
  },
  ruleDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  ruleTitle: {
    marginTop: spacing.xs,
  },
  ruleText: {
    marginTop: spacing.xs,
  },
  disclaimer: {
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  secondary: {
    marginTop: spacing.sm,
  },
});