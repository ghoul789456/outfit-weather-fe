import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { softStyles, todayColors as c } from '@/theme/today';

type Props = PropsWithChildren<Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  selected?: boolean;
  flat?: boolean;
}>;

/** Fade only the light and shade layers; content and layout stay still. */
export function SoftButton({ children, style, selected = false, flat = false, ...props }: Props) {
  const reducedMotion = useReducedMotion();
  const borderRadius = StyleSheet.flatten(style)?.borderRadius ?? 16;
  const layer = { borderRadius, transitionProperty: 'opacity' as const, transitionDuration: reducedMotion ? 0 : 120 };
  return (
    <Pressable accessibilityRole="button" {...props}
      style={[{ backgroundColor: c.surface }, style, props.disabled && { opacity: 0.5 }]}>
      {({ pressed }) => (
        <>
          <Animated.View pointerEvents="none" accessible={false} style={[StyleSheet.absoluteFill, softStyles.raised, layer, { opacity: pressed || selected || flat ? 0 : 1 }]} />
          <Animated.View pointerEvents="none" accessible={false} style={[StyleSheet.absoluteFill, softStyles.inset, layer, { opacity: pressed || selected ? 1 : 0 }]} />
          {children}
        </>
      )}
    </Pressable>
  );
}
