import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { colors, motion, phaseColors, phaseTints } from '@/constants/theme';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { BreathPhase, SessionState } from '@/types/session';

type BreathingRingProps = {
  phase: BreathPhase;
  status: SessionState['status'];
  phaseRemainingMs: number;
  inhaleMs: number;
  exhaleMs: number;
  recoveryMs: number;
  children?: ReactNode;
  size?: number;
};

const TICK_COUNT = 24;

function breathEasing() {
  const [x1, y1, x2, y2] = motion.easing.breath;
  return Easing.bezier(x1, y1, x2, y2);
}

function getStaticScale(phase: BreathPhase): number {
  switch (phase) {
    case 'inhale':
      return motion.breath.inhaleScale[1];
    case 'exhale':
      return motion.breath.exhaleScale[1];
    case 'recovery':
      return motion.breath.recoveryScale[1];
    case 'complete':
      return motion.breath.completeScale;
    case 'hold':
      return motion.breath.holdScale;
    case 'prepare':
      return motion.breath.prepareScale;
  }
}

export function BreathingRing({
  phase,
  status,
  phaseRemainingMs,
  inhaleMs,
  exhaleMs,
  recoveryMs,
  children,
  size = 280,
}: BreathingRingProps) {
  const reducedMotion = useReducedMotion();
  const phaseScale = useSharedValue<number>(getStaticScale(phase));
  const pulseOffset = useSharedValue<number>(0);
  const ringOpacity = useSharedValue<number>(1);

  const remainingRef = useRef(phaseRemainingMs);
  useEffect(() => {
    remainingRef.current = phaseRemainingMs;
  }, [phaseRemainingMs]);

  useEffect(() => {
    const cancelAll = () => {
      cancelAnimation(phaseScale);
      cancelAnimation(pulseOffset);
      cancelAnimation(ringOpacity);
    };

    if (reducedMotion) {
      cancelAll();
      pulseOffset.value = 0;
      phaseScale.value = getStaticScale(phase);

      if (phase === 'complete') {
        ringOpacity.value = withTiming(0.75, {
          duration: motion.duration.short,
        });
      } else {
        ringOpacity.value = 0;
        ringOpacity.value = withTiming(1, {
          duration: motion.duration.short,
        });
      }

      return cancelAll;
    }

    if (status === 'paused') {
      cancelAll();
      return;
    }

    if (status === 'idle') {
      cancelAll();
      phaseScale.value = motion.breath.prepareScale;
      pulseOffset.value = 0;
      ringOpacity.value = 1;
      return;
    }

    if (phase === 'prepare') {
      cancelAll();
      phaseScale.value = motion.breath.prepareScale;
      pulseOffset.value = 0;
      ringOpacity.value = withTiming(1, {
        duration: motion.duration.short,
      });
      return cancelAll;
    }

    if (phase === 'hold') {
      cancelAnimation(phaseScale);
      phaseScale.value = withTiming(motion.breath.holdScale, {
        duration: motion.duration.short,
        easing: breathEasing(),
      });
      ringOpacity.value = withTiming(1, {
        duration: motion.duration.short,
      });

      const delta = motion.breath.ambientScaleDelta;
      const halfLoop = motion.breath.ambientLoopMs / 2;
      cancelAnimation(pulseOffset);
      pulseOffset.value = withRepeat(
        withSequence(
          withTiming(delta, {
            duration: halfLoop,
            easing: breathEasing(),
          }),
          withTiming(-delta, {
            duration: halfLoop,
            easing: breathEasing(),
          }),
        ),
        -1,
        false,
      );

      return cancelAll;
    }

    pulseOffset.value = 0;

    if (phase === 'complete') {
      cancelAnimation(phaseScale);
      phaseScale.value = withTiming(motion.breath.completeScale, {
        duration: motion.duration.complete,
        easing: breathEasing(),
      });
      ringOpacity.value = withTiming(0.75, {
        duration: motion.duration.complete,
      });
      return cancelAll;
    }

    const fallbackDuration =
      phase === 'inhale'
        ? inhaleMs
        : phase === 'exhale'
          ? exhaleMs
          : recoveryMs;
    const remaining = remainingRef.current;
    const duration = remaining > 0 ? remaining : fallbackDuration;

    cancelAnimation(phaseScale);
    phaseScale.value = withTiming(getStaticScale(phase), {
      duration: Math.max(1, duration),
      easing: breathEasing(),
    });
    ringOpacity.value = withTiming(1, {
      duration: motion.duration.short,
    });

    return cancelAll;
  }, [
    exhaleMs,
    inhaleMs,
    phase,
    phaseScale,
    pulseOffset,
    recoveryMs,
    reducedMotion,
    ringOpacity,
    status,
  ]);

  const ringStyle = useAnimatedStyle(() => ({
    opacity: ringOpacity.value,
    transform: [
      {
        scale:
          phaseScale.value +
          (phase === 'hold' && !reducedMotion ? pulseOffset.value : 0),
      },
    ],
  }));

  const color = phaseColors[phase];
  const tint = phaseTints[phase];

  return (
    <View
      style={[styles.container, { width: size, height: size }]}
      accessible={false}
    >
      {Array.from({ length: TICK_COUNT }, (_, index) => (
        <View
          key={index}
          pointerEvents="none"
          style={[
            styles.tickHolder,
            {
              width: size,
              height: size,
              transform: [{ rotate: `${(360 / TICK_COUNT) * index}deg` }],
            },
          ]}
        >
          <View
            style={[
              styles.tick,
              index % 6 === 0 && styles.tickMajor,
            ]}
          />
        </View>
      ))}

      <Animated.View
        style={[styles.layers, { width: size, height: size }, ringStyle]}
      >
        <View
          style={[
            styles.halo,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: tint,
            },
          ]}
        />
        <View
          style={[
            styles.orbit,
            {
              width: size * 0.94,
              height: size * 0.94,
              borderRadius: size,
              borderColor: color,
            },
          ]}
        />
        <View
          style={[
            styles.mainRing,
            {
              width: size * 0.82,
              height: size * 0.82,
              borderRadius: size,
              borderColor: color,
            },
          ]}
        >
          <View
            style={[
              styles.core,
              {
                width: size * 0.64,
                height: size * 0.64,
                borderRadius: size,
                backgroundColor: tint,
              },
            ]}
          />
        </View>
      </Animated.View>
      <View style={styles.centerContent}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  tickHolder: {
    position: 'absolute',
    top: 0,
    left: 0,
    alignItems: 'center',
  },
  tick: {
    width: 2,
    height: 4,
    marginTop: 2,
    borderRadius: 1,
    backgroundColor: colors.border,
  },
  tickMajor: {
    height: 7,
    backgroundColor: colors.borderStrong,
  },
  layers: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
  },
  orbit: {
    position: 'absolute',
    borderWidth: 1,
    opacity: 0.35,
  },
  mainRing: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    backgroundColor: colors.surface,
  },
  core: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
});
