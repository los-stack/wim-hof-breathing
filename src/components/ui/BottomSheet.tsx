import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, motion, radius, spacing } from '../../constants/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { AppText } from './AppText';

type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  closeAccessibilityLabel?: string;
};

function cubicBezier(points: readonly [number, number, number, number]) {
  return Easing.bezier(points[0], points[1], points[2], points[3]);
}

export function BottomSheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  footer,
  style,
  contentContainerStyle,
  closeAccessibilityLabel = 'Закрити',
}: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(visible);

  if (visible && !mounted) {
    setMounted(true);
  }

  const scrimOpacity = useSharedValue<number>(0);
  const sheetTranslateY = useSharedValue<number>(motion.offset.sheet);

  // Keep the Modal mounted for the 180 ms close animation, then unmount.
  useEffect(() => {
    if (visible || !mounted) return;

    const timeout = setTimeout(() => setMounted(false), motion.duration.close);
    return () => clearTimeout(timeout);
  }, [visible, mounted]);

  useEffect(() => {
    if (!mounted) return;

    if (visible) {
      scrimOpacity.value = withTiming(1, {
        duration: reducedMotion ? motion.duration.short : motion.duration.medium,
        easing: cubicBezier(motion.easing.enter),
      });
      sheetTranslateY.value = reducedMotion
        ? 0
        : withTiming(0, {
            duration: motion.duration.sheet,
            easing: cubicBezier(motion.easing.enter),
          });
    } else {
      scrimOpacity.value = withTiming(0, {
        duration: motion.duration.close,
        easing: cubicBezier(motion.easing.exit),
      });
      if (!reducedMotion) {
        sheetTranslateY.value = withTiming(motion.offset.sheet, {
          duration: motion.duration.close,
          easing: cubicBezier(motion.easing.exit),
        });
      }
    }

    return () => {
      cancelAnimation(scrimOpacity);
      cancelAnimation(sheetTranslateY);
    };
  }, [mounted, reducedMotion, scrimOpacity, sheetTranslateY, visible]);

  const scrimAnimatedStyle = useAnimatedStyle(() => ({
    opacity: scrimOpacity.value,
  }));

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetTranslateY.value }],
  }));

  if (!mounted) return null;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <Animated.View
          style={[StyleSheet.absoluteFill, styles.scrim, scrimAnimatedStyle]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessible={false}
            importantForAccessibility="no"
          />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            { paddingBottom: insets.bottom + spacing.lg },
            sheetAnimatedStyle,
            style,
          ]}
        >
          <View style={styles.grabber} />
          <View style={styles.header}>
            <View style={styles.headerText}>
              {title ? (
                <AppText
                  variant="heading"
                  accessibilityRole="header"
                  style={styles.title}
                >
                  {title}
                </AppText>
              ) : null}
              {subtitle ? (
                <AppText variant="callout" style={styles.subtitle}>
                  {subtitle}
                </AppText>
              ) : null}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={closeAccessibilityLabel}
              hitSlop={4}
              onPress={onClose}
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="close"
                size={22}
                color={colors.text}
                accessible={false}
              />
            </Pressable>
          </View>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={[styles.content, contentContainerStyle]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  scrim: {
    backgroundColor: colors.scrim,
  },
  sheet: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '92%',
    overflow: 'hidden',
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    marginBottom: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.borderStrong,
  },
  header: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  headerText: {
    flex: 1,
  },
  title: {
    flex: 1,
  },
  subtitle: {
    marginTop: spacing.xs,
  },
  closeButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.background,
  },
  pressed: {
    opacity: 0.72,
  },
  scroll: {
    flexShrink: 1,
  },
  content: {
    paddingBottom: spacing.md,
  },
  footer: {
    marginTop: spacing.xs,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
