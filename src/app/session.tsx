import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { AppText, Button, Card, Screen } from '../components/ui';
import { spacing } from '../constants/theme';

export default function SessionScreen() {
  const router = useRouter();

  return (
    <Screen eyebrow="Сесія" title="Дихання" insetBottom>
      <Card>
        <AppText variant="body">Тут буде дихальний плеєр.</AppText>
      </Card>
      <Button label="Назад" onPress={() => router.back()} style={styles.back} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: {
    marginTop: spacing.lg,
  },
});