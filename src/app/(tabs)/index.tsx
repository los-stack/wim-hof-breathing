import { StyleSheet } from 'react-native';

import { AppText, Button, Card, Screen } from '../../components/ui';
import { spacing } from '../../constants/theme';

export default function PracticeScreen() {
  return (
    <Screen eyebrow="Метод Віма Хофа" title="Практика">
      <Card>
        <AppText variant="label">Сесія</AppText>
        <AppText variant="title" style={styles.cardTitle}>
          Три раунди дихання
        </AppText>
        <AppText variant="body" style={styles.cardText}>
          30 вдихів, затримка на видиху та відновлювальний вдих. Практикуй
          лише сидячи або лежачи.
        </AppText>
        {/* Поки що кнопка нічого не робить, підключимо її на наступних кроках */}
        <Button label="Почати" arrow onPress={() => {}} style={styles.cta} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cardTitle: {
    marginTop: spacing.sm,
  },
  cardText: {
    marginTop: spacing.sm,
  },
  cta: {
    marginTop: spacing.lg,
  },
});