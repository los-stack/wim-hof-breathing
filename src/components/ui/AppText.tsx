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
  body: colors.textSecondary,
  label: colors.textMuted,
  caption: colors.textMuted,
};

type AppTextProps = TextProps & {
  variant?: TextVariant;
  color?: string;
  align?: TextStyle['textAlign'];
  style?: StyleProp<TextStyle>;
};

export function AppText({
  variant = 'body',
  color,
  align,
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
        style,
      ]}
    />
  );
}