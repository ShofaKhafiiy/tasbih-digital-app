/**
 * @file Cincin manik tasbih presentasional berbasis SVG: 33 manik, penanda jam 12, dan busur progres.
 * @layer Components / Tasbih
 */

import { useEffect, useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, { Circle, G } from "react-native-svg";

import { duration } from "@/constants/motion";
import { BEAD_CONFIG } from "@/constants/config";
import { useTheme } from "@/context/ThemeContext";
import {
  BEAD_COUNT,
  getBeadProgress,
  getBeadRadius,
  getLitBeadCount,
  getRingRadius,
} from "@/utils/beadString";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedG = Animated.createAnimatedComponent(G);

/** Properti komponen presentasional `BeadRing`. */
export interface BeadRingProps {
  size: number;
  count: number;
  target: number;
  /** Offset rotasi untaian dalam derajat (0 saat duduk). */
  rotation?: SharedValue<number>;
  /** Disembunyikan setelah frame pertama 3D siap. */
  hidden?: boolean;
}

/** Menampilkan untaian 33 manik dan busur progres tanpa menangani ketukan. */
export default function BeadRing({
  size,
  count,
  target,
  rotation,
  hidden = false,
}: BeadRingProps) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const center = size / 2;
  const ringRadius = getRingRadius(size);
  const beadRadius = getBeadRadius(size);
  const strokeWidth = Math.max(2, size * 0.012);
  const circumference = 2 * Math.PI * ringRadius;
  const progress = getBeadProgress(count, target);
  const litCount = getLitBeadCount(count);

  const progressValue = useSharedValue(progress);

  useEffect(() => {
    progressValue.value = reducedMotion
      ? progress
      : withTiming(progress, { duration: duration.base });
  }, [progress, progressValue, reducedMotion]);

  const animatedArcProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progressValue.value),
  }));

  const animatedStringProps = useAnimatedProps(() => ({
    rotation: rotation?.value ?? 0,
    originX: center,
    originY: center,
  }));

  const beads = useMemo(
    () =>
      Array.from({ length: BEAD_COUNT }, (_, index) => {
        const angle = (index / BEAD_COUNT) * Math.PI * 2 - Math.PI / 2;
        const isMarker = index === 0;
        const isLit = index < litCount;
        return {
          index,
          cx: center + ringRadius * Math.cos(angle),
          cy: center + ringRadius * Math.sin(angle),
          r: isMarker ? beadRadius * BEAD_CONFIG.MARKER_SCALE : beadRadius,
          fill: isMarker || isLit ? colors.beadLit : colors.beadUnlit,
          opacity: isLit || isMarker ? 1 : 0.9,
        };
      }),
    [beadRadius, center, colors.beadLit, colors.beadUnlit, litCount, ringRadius],
  );

  if (hidden) return null;

  return (
    <View style={[styles.wrap, { width: size, height: size }]} accessibilityRole="none">
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle
          cx={center}
          cy={center}
          r={ringRadius}
          stroke={colors.hairline}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={center}
          cy={center}
          r={ringRadius}
          stroke={colors.accent}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          animatedProps={animatedArcProps}
          transform={`rotate(-90 ${center} ${center})`}
        />
        <AnimatedG animatedProps={animatedStringProps}>
          {beads.map((bead) => (
            <Circle
              key={bead.index}
              cx={bead.cx}
              cy={bead.cy}
              r={bead.r}
              fill={bead.fill}
              opacity={bead.opacity}
            />
          ))}
        </AnimatedG>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
  },
});
