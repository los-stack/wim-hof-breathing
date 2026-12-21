import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors } from '../../constants/theme';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

type TabIconProps = {
  name: IoniconName;
  activeName: IoniconName;
  focused: boolean;
};

export function TabIcon({ name, activeName, focused }: TabIconProps) {
  return (
    <View
      style={[styles.container, focused && styles.containerFocused]}
      accessible={false}
    >
      <Ionicons
        name={focused ? activeName : name}
        size={22}
        color={focused ? colors.accent : colors.textMuted}
        accessible={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 44,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
  },
  containerFocused: {
    backgroundColor: colors.accentSoft,
  },
});
