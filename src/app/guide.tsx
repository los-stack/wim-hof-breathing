import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Screen } from '../components/ui';
import { colors, spacing } from '../constants/theme';

const PRACTICE_STEPS = [
  {
    number: '01',
    title: 'Вдих',
    description:
      'Вдихай через ніс у вибраному темпі: повільному, середньому або швидкому.',
  },
  {
    number: '02',
    title: 'Затримка',
    description:
      'Таймер веде затримку після вдиху. Не форсуй її: зупинись і дихай звично, якщо тобі зле.',
  },
  {
    number: '03',
    title: 'Видих',
    description: 'Видихай через рот у вибраному темпі.',
  },
  {
    number: '04',
    title: 'Відновлення',
    description:
      'Зроби повний вдих і затримай його на 15 секунд — так зараз налаштований таймер.',
  },
];

export default function PracticeGuideScreen() {
  const router = useRouter();

  return (
    <Screen eyebrow="Короткий гід" title="Як проходить практика" insetBottom>
      <AppText variant="body" style={styles.intro}>
        Стаття й таймер у застосунку описують різні послідовності — ось коротко
        про кожну.
      </AppText>

      <Card style={styles.sourceCard}>
        <AppText variant="label" color={colors.accent}>
          Moriarty’s Breath
        </AppText>
        <AppText variant="body" style={styles.sourceText}>
          У статті описано серію глибоких вдихів із пасивними видихами,
          затримку після видиху та відновлювальний вдих. Це переказ джерела, а
          не медична порада чи рекомендація відтворювати його інтенсивність або
          тривалість затримки.
        </AppText>
      </Card>

      <AppText variant="label" style={styles.sectionLabel}>
        Послідовність таймера
      </AppText>
      <AppText variant="caption" style={styles.timerIntro}>
        Поточний сценарій застосунку інший: один раунд — це один цикл із чотирьох
        фаз, а не серія 30–40 вдихів зі статті.
      </AppText>
      <Card style={styles.stepsCard}>
        {PRACTICE_STEPS.map((step, index) => (
          <View
            key={step.number}
            style={[styles.step, index > 0 && styles.stepDivider]}
          >
            <AppText variant="label" color={colors.accent}>
              {step.number}
            </AppText>
            <View style={styles.stepCopy}>
              <AppText variant="title" style={styles.stepTitle}>
                {step.title}
              </AppText>
              <AppText variant="body" style={styles.stepDescription}>
                {step.description}
              </AppText>
            </View>
          </View>
        ))}
      </Card>

      <AppText variant="caption" style={styles.roundsNote}>
        Обери 3–5 раундів і комфортний темп. Таймер задає швидкість вдиху й
        видиху.
      </AppText>

      <Card style={styles.safetyCard}>
        <AppText variant="label" color={colors.warning}>
          Практикуй безпечно
        </AppText>
        <AppText variant="body" style={styles.safetyText}>
          Сиди або лежи в безпечному місці — не у воді, не за кермом і не поруч
          із механізмами. Якщо відчуєш запаморочення, біль або інше погане
          самопочуття, зупинись і дихай звично.
        </AppText>
      </Card>

      <Button
        label="Повернутися до практики"
        onPress={() => router.back()}
        style={styles.backButton}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginBottom: spacing.lg,
  },
  sourceCard: {
    marginBottom: spacing.xl,
  },
  sourceText: {
    marginTop: spacing.sm,
    fontSize: 14,
    lineHeight: 21,
  },
  sectionLabel: {
    marginBottom: spacing.sm,
  },
  timerIntro: {
    marginBottom: spacing.md,
  },
  stepsCard: {
    paddingVertical: spacing.sm,
  },
  step: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  stepDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  stepCopy: {
    flex: 1,
  },
  stepTitle: {
    marginBottom: spacing.xs,
  },
  stepDescription: {
    fontSize: 14,
    lineHeight: 21,
  },
  roundsNote: {
    marginTop: spacing.md,
  },
  safetyCard: {
    marginTop: spacing.lg,
    borderColor: colors.borderStrong,
  },
  safetyText: {
    marginTop: spacing.sm,
    fontSize: 14,
    lineHeight: 21,
  },
  backButton: {
    marginTop: spacing.lg,
  },
});
