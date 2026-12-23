import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Fragment } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  AppText,
  Backdrop,
  Button,
  Divider,
  IconBadge,
  Screen,
} from '../components/ui';
import { colors, radius, shadows, spacing } from '../constants/theme';
import {
  METHOD_BODY_SECTIONS,
  METHOD_GUIDELINES,
  METHOD_HIGHLIGHTS,
  METHOD_HIGHLIGHTS_CAPTION,
  METHOD_INTRO,
  METHOD_MEDITATION_NOTE,
  METHOD_READING_MINUTES,
  METHOD_SAFETY_NOTE,
  METHOD_STAGES,
} from '../features/guide/methodReport';

export default function MethodScreen() {
  const router = useRouter();

  return (
    <Screen
      insetBottom
      ambient={<Backdrop variant="practice" />}
      footer={
        <View style={styles.footer}>
          <Button
            label="Правила безпеки"
            icon="shield-checkmark-outline"
            variant="secondary"
            size="compact"
            onPress={() => router.push('/safety')}
          />
          <Button
            label="Зрозуміло"
            variant="primary"
            onPress={() => router.back()}
          />
        </View>
      }
    >
      <View style={styles.topRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Назад"
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name="chevron-back"
            size={24}
            color={colors.text}
            accessible={false}
          />
        </Pressable>
        <View style={styles.topPill}>
          <Ionicons
            name="reader-outline"
            size={14}
            color={colors.textSecondary}
            accessible={false}
          />
          <AppText variant="caption" color={colors.textSecondary}>
            Доповідь
          </AppText>
        </View>
      </View>

      <AppText variant="title" accessibilityRole="header">
        Що відбувається в організмі
      </AppText>
      <View style={styles.metaRow}>
        <View style={styles.readingPill}>
          <Ionicons
            name="time-outline"
            size={14}
            color={colors.textSecondary}
            accessible={false}
          />
          <AppText variant="caption" numeric color={colors.textSecondary}>
            {`~${METHOD_READING_MINUTES} хв читання`}
          </AppText>
        </View>
      </View>
      <AppText variant="body" style={styles.intro}>
        {METHOD_INTRO}
      </AppText>

      <View style={styles.highlightsPanel}>
        <AppText variant="caption" color={colors.textSecondary}>
          Коротко про практику
        </AppText>
        <View style={styles.highlightsRow}>
          {METHOD_HIGHLIGHTS.map((item, index) => (
            <Fragment key={item.label}>
              {index > 0 ? <View style={styles.highlightSeparator} /> : null}
              <View style={styles.highlightCell}>
                <AppText
                  variant="metric"
                  numeric
                  align="center"
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.7}
                >
                  {item.value}
                </AppText>
                <AppText variant="caption" align="center">
                  {item.label}
                </AppText>
              </View>
            </Fragment>
          ))}
        </View>
        <AppText
          variant="caption"
          align="center"
          color={colors.textMuted}
          style={styles.highlightsCaption}
        >
          {METHOD_HIGHLIGHTS_CAPTION}
        </AppText>
      </View>

      <View style={styles.section}>
        <AppText variant="heading" accessibilityRole="header">
          Чотири етапи практики
        </AppText>
        <View style={styles.stagesPanel}>
          {METHOD_STAGES.map((stage, index) => (
            <View key={stage.title}>
              {index > 0 ? <Divider inset={60} /> : null}
              <View style={styles.stageRow}>
                <IconBadge
                  name={stage.icon}
                  tone={stage.tone}
                  size={44}
                  iconSize={22}
                />
                <View style={styles.stageContent}>
                  <AppText variant="headline">{stage.title}</AppText>
                  <AppText variant="callout" style={styles.stageDescription}>
                    {stage.description}
                  </AppText>
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="heading" accessibilityRole="header">
          Як це працює поетапно
        </AppText>
        <AppText variant="caption" style={styles.sectionLead}>
          Поширене пояснення методики простими словами.
        </AppText>

        <View style={styles.articles}>
          {METHOD_BODY_SECTIONS.map((article, index) => (
            <View key={article.id}>
              {index > 0 ? <Divider style={styles.articleDivider} /> : null}
              <View style={styles.articleHeader}>
                <IconBadge
                  name={article.icon}
                  tone={article.tone}
                  size={36}
                  iconSize={18}
                />
                <AppText variant="headline" style={styles.articleTitle}>
                  {article.title}
                </AppText>
              </View>
              {article.paragraphs.map((paragraph, paragraphIndex) => (
                <AppText
                  key={paragraphIndex}
                  variant="body"
                  style={styles.paragraph}
                >
                  {paragraph}
                </AppText>
              ))}
            </View>
          ))}
        </View>
      </View>

      <View style={styles.meditationPanel}>
        <IconBadge
          name="moon-outline"
          tone="exhale"
          size={40}
          iconSize={20}
        />
        <View style={styles.meditationContent}>
          <AppText variant="headline">Перед медитацією</AppText>
          <AppText variant="callout" style={styles.meditationText}>
            {METHOD_MEDITATION_NOTE}
          </AppText>
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="heading" accessibilityRole="header">
          Практичні орієнтири
        </AppText>
        <View style={styles.guidelinesPanel}>
          {METHOD_GUIDELINES.map((guideline, index) => (
            <View key={guideline.label}>
              {index > 0 ? <Divider /> : null}
              <View style={styles.guidelineRow}>
                <AppText variant="label" style={styles.guidelineLabel}>
                  {guideline.label}
                </AppText>
                <AppText variant="callout" style={styles.guidelineValue}>
                  {guideline.value}
                </AppText>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.safetyPanel}>
        <IconBadge
          name="shield-checkmark-outline"
          tone="warning"
          size={40}
          iconSize={20}
        />
        <View style={styles.safetyContent}>
          <AppText variant="headline" color={colors.warning}>
            Безпека та межі
          </AppText>
          <AppText variant="caption" style={styles.safetyText}>
            {METHOD_SAFETY_NOTE}
          </AppText>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  backButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    ...shadows.soft,
  },
  topPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.sm + 4,
    minHeight: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.72,
  },
  metaRow: {
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
  readingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 28,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  intro: {
    marginTop: spacing.md,
    maxWidth: 400,
  },
  highlightsPanel: {
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    ...shadows.soft,
  },
  highlightsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginTop: spacing.sm,
  },
  highlightCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: spacing.xs,
  },
  highlightSeparator: {
    width: StyleSheet.hairlineWidth,
    alignSelf: 'stretch',
    marginVertical: spacing.xs,
    backgroundColor: colors.border,
  },
  highlightsCaption: {
    marginTop: spacing.sm,
  },
  section: {
    marginTop: spacing.xl,
  },
  stagesPanel: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    ...shadows.soft,
  },
  stageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md - spacing.xs,
    paddingVertical: spacing.md,
  },
  stageContent: {
    flex: 1,
    gap: spacing.xs,
  },
  stageDescription: {
    color: colors.textSecondary,
  },
  sectionLead: {
    marginTop: spacing.xs,
    color: colors.textMuted,
  },
  articles: {
    marginTop: spacing.md,
  },
  articleDivider: {
    marginVertical: spacing.lg,
  },
  articleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + spacing.xs,
    marginBottom: spacing.sm,
  },
  articleTitle: {
    flex: 1,
  },
  paragraph: {
    marginTop: spacing.sm,
    color: colors.textSecondary,
  },
  meditationPanel: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md - spacing.xs,
    marginTop: spacing.xl,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  meditationContent: {
    flex: 1,
    gap: spacing.xs,
  },
  meditationText: {
    color: colors.textSecondary,
  },
  guidelinesPanel: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  guidelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingVertical: spacing.sm + spacing.xs,
  },
  guidelineLabel: {
    width: 88,
  },
  guidelineValue: {
    flex: 1,
    color: colors.textSecondary,
  },
  safetyPanel: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm + spacing.xs,
    marginTop: spacing.xl,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.warningSoft,
  },
  safetyContent: {
    flex: 1,
    gap: spacing.xs,
  },
  safetyText: {
    color: colors.text,
  },
  footer: {
    gap: spacing.sm,
  },
});
