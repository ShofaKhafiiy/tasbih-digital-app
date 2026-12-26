/**
 * @file Hook bersama untuk efek tekan ringan (skala 0.97 selama 100 ms) yang hormati reduced motion.
 * @layer Hooks
 */

import { useCallback } from "react";
import { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";

import { duration } from "@/constants/motion";

/** Menghasilkan style animasi tekan dan handler onPressIn/onPressOut untuk Pressable. */
export function usePressScale() {
  const scale = useSharedValue(1);
  const reducedMotion = useReducedMotion();

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const onPressIn = useCallback(() => {
    // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue memang mutabel
    scale.value = withTiming(reducedMotion ? 1 : 0.97, { duration: duration.fast });
  }, [reducedMotion, scale]);

  const onPressOut = useCallback(() => {
    // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue memang mutabel
    scale.value = withTiming(1, { duration: duration.fast });
  }, [scale]);

  return { animatedStyle, onPressIn, onPressOut };
}
