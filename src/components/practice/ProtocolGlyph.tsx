import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors, motion } from '../../constants/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';

type ProtocolGlyphProps = {
  size?: number;
};

const TICK_COUNT = 12;

function breathEasing() {
  const [x1, y1, x2, y2] = motion.easing.breath;
  return Easing.bezier(x1, y1, x2, y2);
}

/**
 * Decorative "ember sun inside a cold orbit" sigil for the Practice hub.
 * Warm ember disc for effort, a paper core, quiet radial ticks, and a small
 * fjord-blue satellite for the cooling exhale. Only the halo breathes.
 */
export function ProtocolGlyph({ size = 148 }: ProtocolGlyphProps) {
  const reducedMotion = useReducedMotion();
  const haloScale = useSharedValue(1);

  const orbitSize = size * 0.84;
  const dotSize = size * 0.085;
  const dotInset = orbitSize * 0.125;

  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(haloScale);
      haloScale.value = 1;
      return;
    }

    haloScale.value = withRepeat(
      withTiming(1.06, {
        duration: motion.breath.ambientLoopMs / 2,
        easing: breathEasing(),
      }),
      -1,
      true,
    );

    return () => {
      cancelAnimation(haloScale);
    };
  }, [haloScale, reducedMotion]);

  const haloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: haloScale.value }],
  }));

  return (
    <View
      style={[styles.container, { width: size, height: size }]}
      accessible={false}
      pointerEvents="none"
    >
      <Animated.View
        style={[
          styles.halo,
          {
            width: size * 0.96,
            height: size * 0.96,
            borderRadius: (size * 0.96) / 2,
          },
          haloStyle,
        ]}
      />

      {Array.from({ length: TICK_COUNT }, (_, index) => (
        <View
          key={index}
          style={[
            styles.tickHolder,
            {
              width: size,
              height: size,
              transform: [{ rotate: `${(360 / TICK_COUNT) * index}deg` }],
            },
          ]}
        >
          <View style={styles.tick} />
        </View>
      ))}

      <View
        style={[
          styles.orbit,
          {
            width: orbitSize,
            height: orbitSize,
            borderRadius: orbitSize / 2,
          },
        ]}
      >
        <View
          style={[
            styles.coldDot,
            {
              width: dotSize,
              height: dotSize,
              borderRadius: dotSize / 2,
              top: dotInset,
              right: dotInset,
            },
          ]}
        />
      </View>

      <View
        style={[
          styles.ember,
          {
            width: size * 0.58,
            height: size * 0.58,
            borderRadius: (size * 0.58) / 2,
          },
        ]}
      >
        <View
          style={[
            styles.core,
            {
              width: size * 0.32,
              height: size * 0.32,
              borderRadius: (size * 0.32) / 2,
            },
          ]}
        >
          <View
            style={[
              styles.seed,
              {
                width: size * 0.11,
                height: size * 0.11,
                borderRadius: (size * 0.11) / 2,
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  halo: {
    position: 'absolute',
    backgroundColor: colors.accentSoft,
  },
  tickHolder: {
    position: 'absolute',
    top: 0,
    left: 0,
    alignItems: 'center',
  },
  tick: {
    width: 2,
    height: 6,
    marginTop: 1,
    borderRadius: 1,
    backgroundColor: colors.borderStrong,
  },
  orbit: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
  },
  coldDot: {
    position: 'absolute',
    backgroundColor: colors.exhale,
  },
  ember: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  core: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  seed: {
    backgroundColor: colors.accent,
  },
});
