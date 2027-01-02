/**
 * @file Satu butir manik 2D terakselerasi GPU yang meluncur mulus di sepanjang segmen Bezier kuadratik.
 * @layer Components / Untai
 */

import { memo } from "react";
import { StyleSheet } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";

import { UNTAI_ACCENTS } from "@/constants";
import type { BeadSlotSegment } from "@/types";

const BEAD_BOX = 52;
const BEAD_CENTER = BEAD_BOX / 2;
const BEAD_R = 19;

interface ChainBeadProps {
  seg: BeadSlotSegment;
  slide: SharedValue<number>;
  scale: number;
  colors: readonly [string, string, string];
  gradId: string;
}

/**
 * Satu manik kontinu pada untaian Untai; hanya transform dan opasitas yang berubah di UI thread.
 *
 * @param props - Segmen kurva Bezier, SharedValue `slide`, skala layar, palet warna, dan ID gradasi SVG.
 * @returns Elemen JSX manik teranimasi.
 */
const ChainBead = memo(function ChainBead({
  seg,
  slide,
  scale,
  colors,
  gradId,
}: ChainBeadProps) {
  const boxPx = BEAD_BOX * scale;
  const halfPx = boxPx / 2;
  const [p0x, p0y] = seg.p0;
  const [cx, cy] = seg.c;
  const [p1x, p1y] = seg.p1;
  const { scale0, scale1, opacity0, opacity1 } = seg;

  const animStyle = useAnimatedStyle(() => {
    const u = slide.value;
    const inv = 1 - u;
    const x = inv * inv * p0x + 2 * inv * u * cx + u * u * p1x;
    const y = inv * inv * p0y + 2 * inv * u * cy + u * u * p1y;
    const t = u < 0 ? 0 : u > 1 ? 1 : u;
    return {
      opacity: opacity0 + (opacity1 - opacity0) * t,
      transform: [
        { translateX: x * scale - halfPx },
        { translateY: y * scale - halfPx },
        { scale: scale0 + (scale1 - scale0) * t },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      renderToHardwareTextureAndroid
      style={[styles.bead, { width: boxPx, height: boxPx }, animStyle]}
    >
      <Svg width={boxPx} height={boxPx} viewBox={`0 0 ${BEAD_BOX} ${BEAD_BOX}`}>
        <Defs>
          <RadialGradient id={gradId} cx="35%" cy="30%" r="75%">
            <Stop offset="0" stopColor={colors[0]} />
            <Stop offset="0.5" stopColor={colors[1]} />
            <Stop offset="1" stopColor={colors[2]} />
          </RadialGradient>
        </Defs>
        <Circle
          cx={BEAD_CENTER + 3}
          cy={BEAD_CENTER + 3}
          r={BEAD_R}
          fill={UNTAI_ACCENTS.shadowDark}
          opacity={0.16}
        />
        <Circle cx={BEAD_CENTER} cy={BEAD_CENTER} r={BEAD_R} fill={`url(#${gradId})`} />
      </Svg>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  bead: {
    position: "absolute",
    left: 0,
    top: 0,
  },
});

export default ChainBead;
