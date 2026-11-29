import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { AppText, Button, Card, Screen } from '../../components/ui';
import { spacing } from '../../constants/theme';

export default function PracticeScreen() {
  const router = useRouter();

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
        <Button
          label="Почати"
          arrow
          onPress={() => router.push('/safety')}
          style={styles.cta}
        />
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