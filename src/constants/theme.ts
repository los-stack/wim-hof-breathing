import type { TextStyle, ViewStyle } from 'react-native';

/**
 * "Ember on Limestone" visual system.
 *
 * Warm, paper-like daylight surfaces with deep pine ink, a burnt-ember accent
 * for effort and action, and a cold fjord blue for release. All text pairings
 * meet WCAG AA (>= 4.5:1) on both `background` and `surface`.
 */
export const colors = {
  background: '#F6F1E7',
  surface: '#EDE4D5',
  border: '#D7CBB8',
  borderStrong: '#B4A48B',
  text: '#17211C',
  textSecondary: '#404D45',
  textMuted: '#566259',
  accent: '#A5321B',
  accentSoft: 'rgba(165, 50, 27, 0.12)',
  onAccent: '#FFF9F1',
  warning: '#784D00',
  warningSoft: 'rgba(120, 77, 0, 0.14)',
  warningBorder: 'rgba(120, 77, 0, 0.32)',
  exhale: '#285E70',
  exhaleSoft: 'rgba(40, 94, 112, 0.12)',
  scrim: 'rgba(23, 33, 28, 0.52)',
} as const;

export const phaseColors = {
  prepare: colors.accent,
  inhale: colors.accent,
  hold: colors.warning,
  exhale: colors.exhale,
  recovery: colors.accent,
  complete: colors.accent,
} as const;

export const phaseTints = {
  prepare: colors.accentSoft,
  inhale: colors.accentSoft,
  hold: colors.warningSoft,
  exhale: colors.exhaleSoft,
  recovery: colors.accentSoft,
  complete: colors.accentSoft,
} as const;

export const surfaces = {
  base: colors.background,
  elevated: colors.surface,
  subtleAccent: colors.accentSoft,
  subtleWarning: colors.warningSoft,
  subtleExhale: colors.exhaleSoft,
  scrim: colors.scrim,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
} as const;

export const radius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 28,
  sheet: 30,
  pill: 999,
} as const;

export const typography = {
  display: {
    fontSize: 40,
    lineHeight: 46,
    fontWeight: '700',
    letterSpacing: -1.2,
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '700',
    letterSpacing: -0.7,
  },
  heading: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  headline: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
    letterSpacing: 0,
  },
  body: {
    fontSize: 16,
    lineHeight: 25,
    fontWeight: '400',
    letterSpacing: 0,
  },
  callout: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
    letterSpacing: 0.05,
  },
  label: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    letterSpacing: 0,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    letterSpacing: 0.1,
  },
  metric: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    letterSpacing: -0.6,
    fontVariant: ['tabular-nums'],
  },
  timer: {
    fontSize: 68,
    lineHeight: 74,
    fontWeight: '700',
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
  },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof typography;

export const shadows = {
  soft: {
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    elevation: 2,
  },
  raised: {
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 5,
  },
  ember: {
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 4,
  },
} satisfies Record<string, ViewStyle>;

export const motion = {
  duration: {
    press: 120,
    short: 180,
    medium: 240,
    screen: 320,
    sheet: 380,
    close: 180,
    complete: 700,
  },
  // Cubic-bezier control points: [x1, y1, x2, y2]
  easing: {
    standard: [0.2, 0, 0, 1] as const,
    enter: [0.215, 0.61, 0.355, 1] as const,
    exit: [0.55, 0.055, 0.675, 0.19] as const,
    breath: [0.37, 0, 0.63, 1] as const,
    linear: [0, 0, 1, 1] as const,
  },
  spring: {
    press: { damping: 18, stiffness: 260, mass: 0.7 },
    sheet: { damping: 26, stiffness: 240, mass: 0.9 },
  },
  offset: {
    sheet: 28,
  },
  breath: {
    inhaleScale: [0.72, 1] as const,
    exhaleScale: [1, 0.72] as const,
    recoveryScale: [0.74, 0.95] as const,
    prepareScale: 0.72,
    holdScale: 0.72,
    completeScale: 0.88,
    ambientLoopMs: 5200,
    ambientScaleDelta: 0.018,
  },
} as const;
