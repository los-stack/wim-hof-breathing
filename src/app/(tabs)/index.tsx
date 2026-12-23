import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { ProtocolGlyph } from '../../components/practice/ProtocolGlyph';
import { ProtocolSettingsSheet } from '../../components/practice/ProtocolSettingsSheet';
import {
  AppText,
  Backdrop,
  Button,
  Divider,
  IconBadge,
  Screen,
} from '../../components/ui';
import {
  colors,
  radius,
  shadows,
  spacing,
} from '../../constants/theme';
import { useSessionHistory } from '../../features/session/SessionHistoryContext';
import { useSessionSettings } from '../../features/session/SessionSettingsContext';
import { estimateProtocolMinutes } from '../../features/session/protocolEstimate';
import { getRoundLabel } from '../../features/session/pluralization';
import {
  PACE_OPTIONS,
  PROTOCOL_PRESETS,
  formatSeconds,
  getProtocolPresetSelection,
  type ProtocolPresetId,
} from '../../features/session/settings';

const PRESET_LABELS: Record<ProtocolPresetId, string> = {
  slow: 'Повільний',
  standard: 'Звичний',
  'four-rounds': '4 раунди',
  'five-rounds': '5 раундів',
};

export default function PracticeScreen() {
  const router = useRouter();
  const { width: windowWidth } = useWindowDimensions();
  const [settingsVisible, setSettingsVisible] = useState(false);
  const {
    settings,
    loadStatus,
    loadError,
    saveError,
    retryLoad,
    setPreset,
  } = useSessionSettings();
  const {
    saveStatus,
    saveError: historySaveError,
    retrySave,
  } = useSessionHistory();

  const presetSelection = getProtocolPresetSelection(settings);
  const selectedPreset = PROTOCOL_PRESETS.find(
    (preset) => preset.id === presetSelection,
  );
  const pace = PACE_OPTIONS[settings.pace];
  const minutes = estimateProtocolMinutes(settings);
  const meta = `${settings.rounds} ${getRoundLabel(settings.rounds)} · ${settings.breathsPerRound} циклів · ~${minutes} хв без затримок`;
  const todayLabel = new Date().toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'short',
  });

  const datePill = (
    <View style={styles.datePill}>
      <Ionicons
        name="calendar-outline"
        size={14}
        color={colors.textSecondary}
        accessible={false}
      />
      <AppText
        variant="caption"
        color={colors.textSecondary}
        numeric
        numberOfLines={1}
      >
        {todayLabel}
      </AppText>
    </View>
  );

  if (loadStatus !== 'ready') {
    return (
      <Screen
        title="Практика"
        subtitle="Щоденний ритуал дихання"
        ambient={<Backdrop variant="practice" />}
      >
        <View
          style={[
            styles.stateBlock,
            loadStatus === 'error' && styles.errorState,
          ]}
        >
          {loadStatus === 'loading' ? (
            <ActivityIndicator color={colors.accent} />
          ) : (
            <IconBadge
              name="alert-circle-outline"
              tone="warning"
              size={44}
              iconSize={24}
            />
          )}
          <AppText
            variant="headline"
            align="center"
            color={loadStatus === 'error' ? colors.warning : colors.text}
          >
            {loadStatus === 'loading'
              ? 'Завантаження налаштувань'
              : 'Не вдалося завантажити налаштування'}
          </AppText>
          <AppText variant="callout" align="center">
            {loadStatus === 'loading'
              ? 'Зачекай, поки відновляться збережені параметри практики.'
              : `Дані не змінено. ${loadError ?? 'Невідома помилка сховища.'}`}
          </AppText>
          {loadStatus === 'error' ? (
            <Button
              label="Спробувати ще раз"
              variant="primary"
              onPress={retryLoad}
              style={styles.noticeButton}
            />
          ) : null}
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      title="Практика"
      subtitle="Щоденний ритуал дихання"
      headerAccessory={datePill}
      ambient={<Backdrop variant="practice" />}
      footer={
        <View style={styles.footer}>
          <Button
            label="Почати"
            icon="play"
            variant="primary"
            onPress={() => router.push('/safety')}
            disabled={saveStatus === 'saving' || saveStatus === 'error'}
            style={styles.startButton}
          />
          <View style={styles.footerHintRow}>
            <Ionicons
              name="shield-checkmark-outline"
              size={14}
              color={colors.textMuted}
              accessible={false}
            />
            <AppText variant="caption">
              Сиди або лежи · не у воді/за кермом
            </AppText>
          </View>
        </View>
      }
    >
      <View style={styles.heroShadow}>
        <View style={styles.heroPanel}>
          <View style={styles.heroDisc} />
          <View style={styles.heroRing} />

          <View style={styles.heroTopRow}>
            <AppText variant="caption" color={colors.textSecondary}>
              Обраний протокол
            </AppText>
            <View style={styles.estimatePill}>
              <Ionicons
                name="time-outline"
                size={14}
                color={colors.accent}
                accessible={false}
              />
              <AppText variant="caption" color={colors.accent} numeric>
                {`~${minutes} хв`}
              </AppText>
            </View>
          </View>

          <View style={styles.glyphWrap}>
            <ProtocolGlyph size={148} />
          </View>

          <AppText
            variant="display"
            align="center"
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            style={styles.heroTitle}
          >
            {selectedPreset?.name ?? 'Власний'}
          </AppText>
          <AppText
            variant="callout"
            align="center"
            numeric
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
            style={[
              styles.heroMeta,
              windowWidth < 380 && styles.heroMetaCompact,
            ]}
          >
            {meta}
          </AppText>

          <Divider style={styles.heroDivider} />

          <View style={styles.timingRow}>
            <View style={styles.timingCell}>
              <AppText variant="caption">Вдих</AppText>
              <AppText variant="headline" numeric>
                {`${formatSeconds(pace.inhaleMs)} с`}
              </AppText>
            </View>
            <View style={styles.timingSeparator} />
            <View style={styles.timingCell}>
              <AppText variant="caption">Видих</AppText>
              <AppText variant="headline" numeric>
                {`${formatSeconds(pace.exhaleMs)} с`}
              </AppText>
            </View>
            <View style={styles.timingSeparator} />
            <View style={styles.timingCell}>
              <AppText variant="caption">Відновлення</AppText>
              <AppText variant="headline" numeric>
                15 с
              </AppText>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.protocolSection}>
        <View style={styles.sectionHeader}>
          <AppText variant="heading" accessibilityRole="header">
            Протокол
          </AppText>
          <Button
            label="Налаштувати"
            icon="options-outline"
            variant="secondary"
            size="compact"
            onPress={() => setSettingsVisible(true)}
          />
        </View>

        {presetSelection === 'custom' ? (
          <View style={styles.customNote}>
            <View style={styles.customDot} />
            <AppText variant="caption" color={colors.textSecondary}>
              Власний ритм · змінити можна в «Налаштувати»
            </AppText>
          </View>
        ) : null}

        <View style={styles.presetGrid} accessibilityRole="radiogroup">
          {PROTOCOL_PRESETS.map((preset) => {
            const selected = preset.id === presetSelection;
            const label = PRESET_LABELS[preset.id];
            const detail = `${preset.settings.rounds} ${getRoundLabel(preset.settings.rounds)} · ${preset.settings.breathsPerRound} циклів`;
            const titleColor = selected ? colors.onAccent : colors.text;
            const detailColor = selected ? colors.onAccent : colors.textMuted;

            return (
              <Pressable
                key={preset.id}
                accessibilityRole="radio"
                accessibilityLabel={label}
                accessibilityHint={detail}
                accessibilityState={{ selected }}
                onPress={() => setPreset(preset.id)}
                style={({ pressed }) => [
                  styles.presetTile,
                  selected && styles.presetTileSelected,
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.tileTopRow}>
                  <AppText
                    variant="headline"
                    color={titleColor}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.85}
                    style={styles.tileTitle}
                  >
                    {label}
                  </AppText>
                  <View
                    style={[
                      styles.tileMark,
                      selected && styles.tileMarkSelected,
                    ]}
                  >
                    {selected ? (
                      <Ionicons
                        name="checkmark"
                        size={14}
                        color={colors.accent}
                        accessible={false}
                      />
                    ) : null}
                  </View>
                </View>
                <AppText
                  variant="caption"
                  color={detailColor}
                  numeric
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                >
                  {detail}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.learningLinks}>
          <Button
            label="Як проходить практика"
            icon="book-outline"
            variant="ghost"
            size="compact"
            onPress={() => router.push('/guide')}
          />
          <Button
            label="Доповідь про методику"
            icon="reader-outline"
            variant="ghost"
            size="compact"
            onPress={() => router.push('/method')}
          />
        </View>
      </View>

      {historySaveError ? (
        <View style={[styles.notice, styles.noticeSpacing]}>
          <View style={styles.noticeHeader}>
            <IconBadge
              name="alert-circle-outline"
              tone="warning"
              size={32}
              iconSize={18}
            />
            <AppText variant="headline" color={colors.warning}>
              Історію сесії не збережено
            </AppText>
          </View>
          <AppText variant="callout" style={styles.noticeMessage}>
            {historySaveError}
          </AppText>
          <Button
            label="Повторити збереження"
            variant="primary"
            size="compact"
            onPress={retrySave}
            style={styles.noticeButton}
          />
        </View>
      ) : null}

      {saveStatus === 'saving' ? (
        <View style={styles.savingNotice}>
          <ActivityIndicator size="small" color={colors.accent} />
          <AppText variant="caption" align="center">
            Зберігаємо історію завершеної сесії…
          </AppText>
        </View>
      ) : null}

      {saveError ? (
        <View style={[styles.notice, styles.noticeSpacing]}>
          <View style={styles.noticeHeader}>
            <IconBadge
              name="alert-circle-outline"
              tone="warning"
              size={32}
              iconSize={18}
            />
            <AppText variant="headline" color={colors.warning}>
              Налаштування не збережено
            </AppText>
          </View>
          <AppText variant="callout" style={styles.noticeMessage}>
            Зміни діють лише до перезапуску застосунку. {saveError}
          </AppText>
        </View>
      ) : null}

      <ProtocolSettingsSheet
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  stateBlock: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  errorState: {
    marginTop: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.warningSoft,
  },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    minHeight: 32,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  heroShadow: {
    borderRadius: radius.xl,
    ...shadows.soft,
  },
  heroPanel: {
    overflow: 'hidden',
    borderRadius: radius.xl,
    padding: spacing.md + spacing.xs,
    backgroundColor: colors.surface,
  },
  heroDisc: {
    position: 'absolute',
    top: -95,
    right: -75,
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: colors.accentSoft,
  },
  heroRing: {
    position: 'absolute',
    bottom: -90,
    left: -75,
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  estimatePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm + 2,
    minHeight: 28,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
  },
  glyphWrap: {
    alignItems: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  heroTitle: {
    marginTop: spacing.xs,
  },
  heroMeta: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  heroMetaCompact: {
    fontSize: 13,
    lineHeight: 18,
  },
  heroDivider: {
    marginTop: spacing.md + spacing.xs,
    marginBottom: spacing.md,
  },
  timingRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'space-between',
  },
  timingCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  timingSeparator: {
    width: StyleSheet.hairlineWidth,
    height: 32,
    alignSelf: 'center',
    backgroundColor: colors.border,
  },
  protocolSection: {
    marginTop: spacing.lg,
  },
  sectionHeader: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  customNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  customDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm + spacing.xs,
    marginTop: spacing.md,
  },
  presetTile: {
    flexGrow: 1,
    flexBasis: '46%',
    minHeight: 86,
    justifyContent: 'space-between',
    gap: spacing.sm,
    padding: spacing.md - spacing.xs,
    borderRadius: radius.lg - spacing.xs,
    backgroundColor: colors.surface,
  },
  presetTileSelected: {
    backgroundColor: colors.accent,
    ...shadows.ember,
  },
  learningLinks: {
    alignItems: 'flex-start',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  tileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  tileTitle: {
    flex: 1,
  },
  tileMark: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: 'transparent',
  },
  tileMarkSelected: {
    borderWidth: 0,
    backgroundColor: colors.onAccent,
  },
  pressed: {
    opacity: 0.78,
  },
  notice: {
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.warningSoft,
  },
  noticeSpacing: {
    marginTop: spacing.lg,
  },
  noticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  noticeMessage: {
    marginTop: spacing.sm,
  },
  noticeButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.md,
  },
  savingNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  footer: {
    gap: spacing.sm + 2,
  },
  startButton: {
    minHeight: 60,
  },
  footerHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
  },
});
