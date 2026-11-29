import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Screen } from '../components/ui';
import { colors, spacing } from '../constants/theme';
import { useSessionSettings } from '../features/session/SessionSettingsContext';
import { PACE_OPTIONS } from '../features/session/settings';

export default function SessionScreen() {
  const router = useRouter();
  const { settings } = useSessionSettings();

  const rows = [
    { label: 'Раунди', value: String(settings.rounds) },
    { label: 'Темп', value: PACE_OPTIONS[settings.pace].label },
  ];

  return (
    <Screen eyebrow="Сесія" title="Дихання" insetBottom>
      <Card style={styles.card}>
        {rows.map((row, index) => (
          <View
            key={row.label}
            style={[styles.row, index > 0 && styles.rowDivider]}
          >
            <AppText variant="label">{row.label}</AppText>
            <AppText variant="title">{row.value}</AppText>
          </View>
        ))}
      </Card>
      <AppText variant="body" style={styles.note}>
        Тут буде дихальний плеєр.
      </AppText>
      <Button label="Назад" onPress={() => router.back()} style={styles.back} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  note: {
    marginTop: spacing.lg,
  },
  back: {
    marginTop: spacing.lg,
  },
});