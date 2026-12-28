/**
 * @file Latar langit animasi mengikuti waktu salat: matahari/bulan bernapas, bintang berkelip, ornamen berputar lembut, dan siluet masjid.
 * @layer Components / Untai
 */
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, G, Path } from "react-native-svg";

import { palettes, type Period, useUntai } from "./theme";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedG = Animated.createAnimatedComponent(G);

const FAR =
  "M0 640V566H30V548Q45 528 60 548V566H96V520L100 506L104 520V566H250V550Q272 522 294 550V566H360V640Z";
const NEAR =
  "M0 640V596H40V540H44V528L48 514L52 528V540H56V596H110V576H130Q126 532 180 508Q234 532 230 576H250V596H304V540H308V528L312 514L316 528V540H320V596H360V640ZM178.5 512V492H181.5V512Z";
const STAR_ORNAMENT = "M-90-90H90V90H-90ZM0-127L127 0L0 127L-127 0Z";
const MOON = "M8-24A25 25 0 1 0 24 10A20 20 0 0 1 8-24Z";
const STARS = [
  [40, 40],
  [130, 25],
  [205, 75],
  [330, 95],
  [195, 215],
  [95, 305],
  [300, 55],
  [160, 130],
] as const;

const SKY = {
  subuh: { x: 255, y: 190, c: "#FFF1E8", moon: false, stars: true },
  zuhur: { x: 262, y: 118, c: "#FFFFFF", moon: false, stars: false },
  asar: { x: 278, y: 160, c: "#FFF6DA", moon: false, stars: false },
  magrib: { x: 262, y: 130, c: "#FFD3A8", moon: true, stars: true },
  isya: { x: 262, y: 120, c: "#ECEEFF", moon: true, stars: true },
} as const;

const HALOS = [
  [100, 0.08],
  [68, 0.12],
  [42, 0.18],
] as const;

function TwinkleStar({
  x,
  y,
  color,
  delayMs,
  active,
}: {
  x: number;
  y: number;
  color: string;
  delayMs: number;
  active: boolean;
}) {
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    if (!active) {
      opacity.value = 0.45;
      return;
    }
    opacity.value = withDelay(
      delayMs,
      withRepeat(
        withSequence(
          withTiming(0.85, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
          withTiming(0.18, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
        true,
      ),
    );
  }, [active, delayMs, opacity]);

  const animatedProps = useAnimatedProps(() => ({
    opacity: opacity.value,
  }));

  return <AnimatedCircle cx={x} cy={y} r={1.8} fill={color} animatedProps={animatedProps} />;
}

/** Merender latar langit Untai dengan animasi napas halo, kelip bintang, dan rotasi ornamen lembut. */
export function Backdrop() {
  const p = useUntai();
  const reduced = useReducedMotion();
  const period = (Object.keys(palettes) as Period[]).find((k) => palettes[k] === p) ?? "zuhur";
  const s = SKY[period];
  const animate = !reduced;

  const breath = useSharedValue(0);
  const ornamentAngle = useSharedValue(0);

  useEffect(() => {
    if (!animate) {
      breath.value = 0;
      ornamentAngle.value = 0;
      return;
    }
    breath.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 3600, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 3600, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      true,
    );
    ornamentAngle.value = withRepeat(
      withTiming(360, { duration: 90_000, easing: Easing.linear }),
      -1,
      false,
    );
  }, [animate, breath, ornamentAngle]);

  const outerHaloProps = useAnimatedProps(() => ({
    r: HALOS[0][0] + breath.value * 9,
    opacity: HALOS[0][1] + breath.value * 0.04,
  }));
  const midHaloProps = useAnimatedProps(() => ({
    r: HALOS[1][0] + breath.value * 5,
    opacity: HALOS[1][1] + breath.value * 0.05,
  }));
  const innerHaloProps = useAnimatedProps(() => ({
    r: HALOS[2][0] + breath.value * 2.5,
    opacity: HALOS[2][1] + breath.value * 0.06,
  }));

  const ornamentProps = useAnimatedProps(() => ({
    rotation: ornamentAngle.value,
    originX: 0,
    originY: 0,
  }));

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      <Svg width="100%" height="100%" viewBox="0 0 360 640" preserveAspectRatio="xMidYMax slice">
        <AnimatedCircle cx={s.x} cy={s.y} fill={s.c} animatedProps={outerHaloProps} />
        <AnimatedCircle cx={s.x} cy={s.y} fill={s.c} animatedProps={midHaloProps} />
        <AnimatedCircle cx={s.x} cy={s.y} fill={s.c} animatedProps={innerHaloProps} />

        {s.moon ? (
          <Path d={MOON} fill={s.c} transform={`translate(${s.x} ${s.y})`} />
        ) : (
          <Circle cx={s.x} cy={s.y} r={24} fill={s.c} />
        )}

        {s.stars &&
          STARS.map(([x, y], index) => (
            <TwinkleStar
              key={`${x}-${y}`}
              x={x}
              y={y}
              color={p.ink}
              delayMs={index * 420}
              active={animate}
            />
          ))}

        <G transform="translate(0 340)" fill="none" stroke={p.ink} strokeWidth={1.5} opacity={0.09}>
          <AnimatedG animatedProps={ornamentProps}>
            <Path d={STAR_ORNAMENT} />
          </AnimatedG>
          <Circle r={62} />
          <Circle r={140} />
        </G>

        <Path d={FAR} fill={p.ink} opacity={0.05} />
        <Path d={NEAR} fill={p.ink} opacity={0.08} />
      </Svg>
    </View>
  );
}
