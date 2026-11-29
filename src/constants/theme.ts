import type { TextStyle } from 'react-native';

export const colors = {
  background: '#0A0D12',
  surface: '#10151C',
  border: '#1C232D',
  borderStrong: '#2A3340',
  text: '#E8ECF1',
  textSecondary: '#A3ADBA',
  textMuted: '#6F7A89',
  accent: '#8CC5BD',
  accentSoft: 'rgba(140, 197, 189, 0.12)',
  onAccent: '#0A0D12',
  warning: '#E3B27A',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 12,
  md: 16,
  lg: 24,
  pill: 999,
} as const;

export const typography = {
  display: {
    fontSize: 44,
    lineHeight: 50,
    fontWeight: '300',
    letterSpacing: -1.2,
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '400',
    letterSpacing: -0.3,
  },
  body: {
    fontSize: 16,
    lineHeight: 25,
    fontWeight: '400',
    letterSpacing: 0.1,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    letterSpacing: 2.2,
    textTransform: 'uppercase',
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
    letterSpacing: 0.3,
  },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof typography;