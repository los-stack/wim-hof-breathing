import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '../../constants/theme';
import { getRoundLabel } from '../../features/session/pluralization';
import {
  formatDuration,
  formatSessionDate,
} from '../../features/session/progressSummary';
import type { CompletedSessionRecord } from '@/types/session';
import { AppText, GroupedList, GroupedRow, IconBadge } from '../ui';

type SessionHistoryListProps = {
  sessions: CompletedSessionRecord[];
};

export function SessionHistoryList({ sessions }: SessionHistoryListProps) {
  return (
    <View style={styles.container}>
      <View style={styles.headingRow}>
        <AppText variant="heading" accessibilityRole="header">
          Останні сесії
        </AppText>
        <AppText variant="caption" numeric color={colors.textSecondary}>
          {sessions.length}
        </AppText>
      </View>
      <GroupedList>
        {sessions.map((session) => {
          const roundDescription = `${session.rounds.length} ${getRoundLabel(session.rounds.length)}`;

          return (
            <GroupedRow
              key={session.id}
              leading={
                <IconBadge
                  name="leaf-outline"
                  tone="accent"
                  size={38}
                  iconSize={19}
                />
              }
              title={formatSessionDate(session.completedAt)}
              subtitle={roundDescription}
              trailing={
                <View style={styles.duration}>
                  <AppText
                    variant="callout"
                    numeric
                    color={colors.text}
                    align="right"
                  >
                    {formatDuration(session.durationMs)}
                  </AppText>
                  <AppText variant="caption" color={colors.textMuted}>
                    тривалість
                  </AppText>
                </View>
              }
              accessibilityLabel={`${formatSessionDate(session.completedAt)}. ${roundDescription}. ${formatDuration(session.durationMs)}.`}
            />
          );
        })}
      </GroupedList>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.xl,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm + spacing.xs,
  },
  duration: {
    alignItems: 'flex-end',
  },
});
