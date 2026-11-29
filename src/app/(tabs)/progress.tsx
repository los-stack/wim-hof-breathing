import { StyleSheet, View } from 'react-native';

import { AppText, Card, Screen } from '../../components/ui';
import { colors, spacing } from '../../constants/theme';

const STATS = [
  { label: 'Серія днів', value: '0' },
  { label: 'Усього сесій', value: '0' },
  { label: 'Найкраща затримка', value: '0 с' },
];

export default function ProgressScreen() {
  return (
    <Screen eyebrow="Календар і статистика" title="Прогрес">
      <Card style={styles.statsCard}>
        {STATS.map((stat, index) => (
          <View
            key={stat.label}
            style={[styles.row, index > 0 && styles.rowDivider]}
          >
            <AppText variant="label">{stat.label}</AppText>
            <AppText variant="title">{stat.value}</AppText>
          </View>
        ))}
      </Card>

      <Card style={styles.calendarCard}>
        <AppText variant="label">Календар</AppText>
        <AppText variant="body" style={styles.calendarText}>
          Тут буде календар практик
        </AppText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  statsCard: {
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
  calendarCard: {
    marginTop: spacing.md,
  },
  calendarText: {
    marginTop: spacing.sm,
  },
});