import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../../constants/theme';
import { isValidSessionCheckIn } from '../../features/session/checkIn';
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
          const checkIn =
            session.checkIn && isValidSessionCheckIn(session.checkIn)
              ? session.checkIn
              : null;
          const note = checkIn?.note?.trim();
          const checkInDescription = checkIn
            ? `Самопочуття: спокій ${checkIn.calm} з 5, енергія ${checkIn.energy} з 5.${note ? ` Нотатка: ${note}.` : ''}`
            : '';

          const subtitle = checkIn ? (
            <View>
              <AppText variant="caption">{roundDescription}</AppText>
              <View style={styles.checkInRow}>
                <View style={[styles.checkInPill, styles.calmPill]}>
                  <AppText variant="caption" numeric color={colors.exhale}>
                    {`Спокій ${checkIn.calm}/5`}
                  </AppText>
                </View>
                <View style={[styles.checkInPill, styles.energyPill]}>
                  <AppText variant="caption" numeric color={colors.accent}>
                    {`Енергія ${checkIn.energy}/5`}
                  </AppText>
                </View>
              </View>
              {note ? (
                <AppText
                  variant="caption"
                  color={colors.textSecondary}
                  style={styles.note}
                >
                  {`«${note}»`}
                </AppText>
              ) : null}
            </View>
          ) : (
            roundDescription
          );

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
              subtitle={subtitle}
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
              accessibilityLabel={`${formatSessionDate(session.completedAt)}. ${roundDescription}. ${formatDuration(session.durationMs)}.${checkInDescription ? ` ${checkInDescription}` : ''}`}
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
  checkInRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  checkInPill: {
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  calmPill: {
    backgroundColor: colors.exhaleSoft,
  },
  energyPill: {
    backgroundColor: colors.accentSoft,
  },
  note: {
    marginTop: spacing.xs,
  },
});
