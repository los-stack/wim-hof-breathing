import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import {
  CHECK_IN_NOTE_MAX_LENGTH,
  CHECK_IN_RATINGS,
  createSessionCheckIn,
  getCheckInRatingLabel,
  getCheckInScaleHint,
} from '@/features/session/checkIn';
import {
  colors,
  radius,
  shadows,
  spacing,
} from '@/constants/theme';
import type { SessionCheckIn } from '@/types/session';
import { AppText, Button, IconBadge } from '@/components/ui';

type CheckInStatus = 'idle' | 'saving' | 'saved' | 'error';
type HistoryStatus = 'idle' | 'saving' | 'saved' | 'error';

type PostSessionCheckInProps = {
  status: CheckInStatus;
  error: string | null;
  historyStatus: HistoryStatus;
  onSave: (checkIn: SessionCheckIn) => void;
  onRetry: () => void;
};

type RatingScaleProps = {
  kind: 'calm' | 'energy';
  title: string;
  value: number | null;
  disabled: boolean;
  onChange: (value: number) => void;
};

function RatingScale({
  kind,
  title,
  value,
  disabled,
  onChange,
}: RatingScaleProps) {
  const valueDescription =
    value === null
      ? getCheckInScaleHint(kind)
      : `${value} з 5 · ${getCheckInRatingLabel(kind, value)}`;

  return (
    <View style={styles.scaleBlock}>
      <View style={styles.scaleHeader}>
        <AppText variant="label">{title}</AppText>
        <AppText
          variant="caption"
          align="right"
          color={value === null ? colors.textMuted : colors.textSecondary}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          style={styles.scaleValue}
        >
          {valueDescription}
        </AppText>
      </View>

      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={`Оцінка: ${title}`}
        style={styles.ratingRow}
      >
        {CHECK_IN_RATINGS.map((rating) => {
          const selected = value === rating;

          return (
            <Pressable
              key={rating}
              accessibilityRole="radio"
              accessibilityLabel={`${title} ${rating} з 5 — ${getCheckInRatingLabel(kind, rating)}`}
              accessibilityState={{ selected, disabled }}
              disabled={disabled}
              onPress={() => onChange(rating)}
              testID={`checkin-${kind}-${rating}`}
              style={({ pressed }) => [
                styles.ratingButton,
                selected && styles.ratingButtonSelected,
                pressed && styles.pressed,
                disabled && styles.disabledControl,
              ]}
            >
              <AppText
                variant="headline"
                numeric
                color={selected ? colors.onAccent : colors.textSecondary}
              >
                {rating}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function PostSessionCheckIn({
  status,
  error,
  historyStatus,
  onSave,
  onRetry,
}: PostSessionCheckInProps) {
  const [calm, setCalm] = useState<number | null>(null);
  const [energy, setEnergy] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [editing, setEditing] = useState(true);

  const inputsDisabled = status === 'saving';
  const historyReady = historyStatus === 'saved';
  const canSave =
    calm !== null && energy !== null && !inputsDisabled && historyReady;
  const showSummary =
    status === 'saved' && !editing && calm !== null && energy !== null;
  const savedNote = note.trim();

  const handleSave = () => {
    if (calm === null || energy === null) return;
    const checkIn = createSessionCheckIn({
      calm,
      energy,
      note,
      recordedAt: Date.now(),
    });
    setEditing(false);
    onSave(checkIn);
  };

  return (
    <View style={styles.panel}>
      {showSummary ? (
        <>
          <View style={styles.savedHeader}>
            <IconBadge
              name="checkmark"
              tone="accent"
              size={34}
              iconSize={18}
            />
            <View style={styles.savedText}>
              <AppText variant="headline" accessibilityRole="header">
                Самопочуття збережено
              </AppText>
              <AppText variant="callout" numeric color={colors.textSecondary}>
                {`Спокій ${calm} з 5 · Енергія ${energy} з 5`}
              </AppText>
            </View>
          </View>

          {savedNote ? (
            <AppText
              variant="callout"
              color={colors.textSecondary}
              style={styles.savedNote}
            >
              {`«${savedNote}»`}
            </AppText>
          ) : null}

          <Button
            label="Змінити оцінку"
            icon="create-outline"
            variant="ghost"
            size="compact"
            onPress={() => setEditing(true)}
            accessibilityLabel="Змінити оцінку самопочуття"
            testID="checkin-edit"
            style={styles.editButton}
          />
        </>
      ) : (
        <>
          <View style={styles.titleRow}>
            <AppText variant="headline" accessibilityRole="header">
              Самопочуття
            </AppText>
            <View style={styles.optionalPill}>
              <AppText variant="caption" color={colors.textSecondary}>
                Необов’язково
              </AppText>
            </View>
          </View>
          <AppText variant="callout" style={styles.intro}>
            Оціни спокій та енергію зараз — це допоможе бачити динаміку
            практик.
          </AppText>

          <RatingScale
            kind="calm"
            title="Спокій"
            value={calm}
            disabled={inputsDisabled}
            onChange={setCalm}
          />
          <RatingScale
            kind="energy"
            title="Енергія"
            value={energy}
            disabled={inputsDisabled}
            onChange={setEnergy}
          />

          <View style={styles.noteBlock}>
            <View style={styles.noteHeader}>
              <AppText variant="label">Нотатка</AppText>
              <AppText variant="caption" numeric color={colors.textMuted}>
                {`${note.length}/${CHECK_IN_NOTE_MAX_LENGTH}`}
              </AppText>
            </View>
            <TextInput
              testID="checkin-note"
              accessibilityLabel="Нотатка про самопочуття"
              value={note}
              onChangeText={(value) =>
                setNote(value.slice(0, CHECK_IN_NOTE_MAX_LENGTH))
              }
              editable={!inputsDisabled}
              multiline
              maxLength={CHECK_IN_NOTE_MAX_LENGTH}
              placeholder="Що помітив після практики? (необов’язково)"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.noteInput,
                inputsDisabled && styles.disabledControl,
              ]}
              textAlignVertical="top"
            />
          </View>

          {status === 'error' ? (
            <View style={styles.errorBox} accessibilityLiveRegion="polite">
              <View style={styles.errorHeader}>
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color={colors.warning}
                  accessible={false}
                />
                <AppText variant="label" color={colors.warning}>
                  Не вдалося зберегти самопочуття
                </AppText>
              </View>
              <AppText
                variant="caption"
                color={colors.textSecondary}
                style={styles.errorMessage}
              >
                {error ?? 'Невідома помилка сховища.'}
              </AppText>
              <Button
                label="Повторити"
                icon="refresh"
                variant="secondary"
                size="compact"
                onPress={onRetry}
                accessibilityLabel="Повторити збереження самопочуття"
                style={styles.retryButton}
              />
            </View>
          ) : null}

          <Button
            label={
              status === 'saving' ? 'Зберігаємо…' : 'Зберегти самопочуття'
            }
            icon={
              status === 'saving' ? undefined : 'checkmark-circle-outline'
            }
            variant="primary"
            size="compact"
            onPress={handleSave}
            disabled={!canSave}
            accessibilityLabel="Зберегти самопочуття"
            testID="checkin-save"
            style={styles.saveButton}
          />

          {status === 'saving' ? (
            <View style={styles.savingRow}>
              <ActivityIndicator size="small" color={colors.accent} />
              <AppText
                variant="caption"
                color={colors.textSecondary}
                accessibilityLiveRegion="polite"
              >
                Зберігаємо самопочуття…
              </AppText>
            </View>
          ) : null}

          {!historyReady && status !== 'saved' ? (
            <AppText
              variant="caption"
              align="center"
              color={
                historyStatus === 'error' ? colors.warning : colors.textMuted
              }
              style={styles.hint}
            >
              {historyStatus === 'error'
                ? 'Історію сесії не збережено — спочатку повтори збереження вище.'
                : 'Самопочуття можна буде зберегти після запису сесії.'}
            </AppText>
          ) : null}

          {historyReady && status === 'idle' ? (
            <AppText
              variant="caption"
              align="center"
              color={colors.textMuted}
              style={styles.hint}
            >
              Оцінка необов’язкова — сесію вже збережено.
            </AppText>
          ) : null}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    width: '100%',
    maxWidth: 330,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  optionalPill: {
    flexShrink: 0,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
  },
  intro: {
    marginTop: spacing.xs,
  },
  scaleBlock: {
    marginTop: spacing.md,
  },
  scaleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  scaleValue: {
    flex: 1,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ratingButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.background,
  },
  ratingButtonSelected: {
    backgroundColor: colors.accent,
    ...shadows.ember,
  },
  pressed: {
    opacity: 0.78,
  },
  disabledControl: {
    opacity: 0.55,
  },
  noteBlock: {
    marginTop: spacing.md,
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs + 2,
  },
  noteInput: {
    minHeight: 88,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.sm + 2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  errorBox: {
    marginTop: spacing.md,
    padding: spacing.sm + 2,
    borderRadius: radius.md,
    backgroundColor: colors.warningSoft,
  },
  errorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  errorMessage: {
    marginTop: spacing.xs,
  },
  retryButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
  },
  saveButton: {
    marginTop: spacing.md,
  },
  savingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
    marginTop: spacing.sm,
  },
  hint: {
    marginTop: spacing.sm,
  },
  savedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  savedText: {
    flex: 1,
    gap: 2,
  },
  savedNote: {
    marginTop: spacing.sm,
  },
  editButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    paddingHorizontal: 0,
  },
});
