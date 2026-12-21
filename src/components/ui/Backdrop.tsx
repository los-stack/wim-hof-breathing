import { StyleSheet, View } from 'react-native';

import { colors } from '../../constants/theme';

export type BackdropVariant = 'practice' | 'progress' | 'safety';

type BackdropProps = {
  variant?: BackdropVariant;
};

/**
 * Calm ambient paper shapes placed behind screen content.
 * Every shape is either opaque or a single translucent wash over the page
 * canvas, so no translucent layers stack on top of each other.
 */
export function Backdrop({ variant = 'practice' }: BackdropProps) {
  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      {variant === 'practice' ? (
        <>
          <View style={styles.practiceDisc} />
          <View style={styles.practiceRing} />
        </>
      ) : null}
      {variant === 'progress' ? (
        <>
          <View style={styles.progressDisc} />
          <View style={styles.progressRing} />
        </>
      ) : null}
      {variant === 'safety' ? (
        <>
          <View style={styles.safetyDisc} />
          <View style={styles.safetyRing} />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  practiceDisc: {
    position: 'absolute',
    top: -110,
    right: -90,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: colors.accentSoft,
  },
  practiceRing: {
    position: 'absolute',
    bottom: -80,
    left: -110,
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  progressDisc: {
    position: 'absolute',
    top: -120,
    left: -110,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: colors.surface,
  },
  progressRing: {
    position: 'absolute',
    top: 190,
    right: -80,
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 1,
    borderColor: colors.border,
  },
  safetyDisc: {
    position: 'absolute',
    top: -105,
    right: -95,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: colors.warningSoft,
  },
  safetyRing: {
    position: 'absolute',
    bottom: -90,
    left: -110,
    width: 210,
    height: 210,
    borderRadius: 105,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
