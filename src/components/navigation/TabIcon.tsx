import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius } from '../../constants/theme';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

type TabIconProps = {
  name: IoniconName;
  activeName: IoniconName;
  focused: boolean;
};

export function TabIcon({ name, activeName, focused }: TabIconProps) {
  return (
    <View style={styles.container}>
      <View style={[styles.indicator, focused && styles.indicatorActive]} />
      <Ionicons
        name={focused ? activeName : name}
        size={24}
        color={focused ? colors.accent : colors.textMuted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  indicator: {
    width: 18,
    height: 2,
    marginBottom: 6,
    borderRadius: radius.pill,
    backgroundColor: 'transparent',
  },
  indicatorActive: {
    backgroundColor: colors.accent,
  },
});