import {
  Text,
  type StyleProp,
  type TextProps,
  type TextStyle,
} from 'react-native';

import { colors, typography, type TextVariant } from '../../constants/theme';

const defaultColor: Record<TextVariant, string> = {
  display: colors.text,
  title: colors.text,
  heading: colors.text,
  headline: colors.text,
  body: colors.textSecondary,
  callout: colors.textSecondary,
  label: colors.text,
  caption: colors.textMuted,
  metric: colors.text,
  timer: colors.text,
};

type AppTextProps = TextProps & {
  variant?: TextVariant;
  color?: string;
  align?: TextStyle['textAlign'];
  numeric?: boolean;
  style?: StyleProp<TextStyle>;
};

export function AppText({
  variant = 'body',
  color,
  align,
  numeric = false,
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      {...rest}
      style={[
        typography[variant],
        { color: color ?? defaultColor[variant] },
        align ? { textAlign: align } : null,
        numeric ? { fontVariant: ['tabular-nums'] } : null,
        style,
      ]}
    />
  );
}
