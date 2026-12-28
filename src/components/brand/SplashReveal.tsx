/**
 * @file Overlay animasi splash pembuka dengan cincin manik dan wordmark Tasbih Digital.
 * @layer Components / Brand
 */

import { useEffect, useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";

import { duration, fontFamily, fontSize, lineHeight, spring } from "@/constants";
import BrandMark from "@/components/brand/BrandMark";

const SPLASH_BG = "#141843";
const SPLASH_INK = "#ECEEFF";
const SPLASH_SOFT = "#B0B6E4";
const SPLASH_ACCENT = "#FFB38A";
const SPLASH_HAIRLINE = "#3B427A";
const SPLASH_BEAD = "#E8902E";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const RING_SIZE = 188;
const RING_RADIUS = 82;
const CENTER = RING_SIZE / 2;
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const BEAD_COUNT = 33;
const DOT_SMALL = 4;
const DOT_MARKER = 7;
const LOGO_SIZE = 82;
const DRAW_DURATION_MS = 850;
const TEXT_DELAY_MS = 180;
const TEXT_FADE_MS = 480;
const BEADS_DELAY_MS = 120;
const HOLD_MS = 1250;
const REDUCED_HOLD_MS = 600;
const SCALE_FROM = 0.94;
const TRANSLATE_FROM = 12;
const SMOOTH_EASE = Easing.bezier(0.22, 1, 0.36, 1);

interface SplashRevealProps {
  onDone: () => void;
}

/**
 * Animasi transisi pembuka setelah font dan context terhidrasi.
 * Mendukung mode *reduced motion* dan memanggil `onDone` saat animasi selesai.
 */
export default function SplashReveal({ onDone }: SplashRevealProps) {
  const reducedMotion = useReducedMotion();
  const overlayOpacity = useSharedValue(1);
  const ringProgress = useSharedValue(0);
  const contentOpacity = useSharedValue(0);
  const contentY = useSharedValue(TRANSLATE_FROM);
  const beadsOpacity = useSharedValue(0);
  const scale = useSharedValue(SCALE_FROM);

  const doneCalledRef = useRef(false);

  useEffect(() => {
    const finish = () => {
      if (doneCalledRef.current) return;
      doneCalledRef.current = true;
      onDone();
    };

    if (reducedMotion) {
      ringProgress.value = 1;
      contentOpacity.value = 1;
      beadsOpacity.value = 1;
      contentY.value = 0;
      scale.value = 1;
      const timer = setTimeout(finish, REDUCED_HOLD_MS);
      return () => {
        clearTimeout(timer);
      };
    }

    ringProgress.value = withTiming(1, { duration: DRAW_DURATION_MS, easing: SMOOTH_EASE });
    scale.value = withSpring(1, spring.soft);
    contentOpacity.value = withDelay(TEXT_DELAY_MS, withTiming(1, { duration: TEXT_FADE_MS, easing: SMOOTH_EASE }));
    contentY.value = withDelay(TEXT_DELAY_MS, withSpring(0, spring.soft));
    beadsOpacity.value = withDelay(BEADS_DELAY_MS, withTiming(1, { duration: DRAW_DURATION_MS, easing: SMOOTH_EASE }));

    const timer = setTimeout(() => {
      overlayOpacity.value = withTiming(0, { duration: duration.splashFade, easing: Easing.out(Easing.cubic) }, (done) => {
        if (done) runOnJS(finish)();
      });
    }, HOLD_MS);
    // Fallback: pastikan splash disembunyikan maksimal 1.5 detik setelah HOLD_MS
    const fallbackTimer = setTimeout(() => {
      overlayOpacity.value = withTiming(0, { duration: duration.splashFade, easing: Easing.out(Easing.cubic) });
      finish();
    }, HOLD_MS + 1500);

    return () => {
      clearTimeout(timer);
      clearTimeout(fallbackTimer);
    };
  }, [beadsOpacity, contentOpacity, contentY, onDone, overlayOpacity, reducedMotion, ringProgress, scale]);

  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRCUMFERENCE * (1 - ringProgress.value),
  }));

  const overlayStyle = useAnimatedStyle(() => ({ opacity: overlayOpacity.value }));
  const contentStyle = useAnimatedStyle(() => ({ opacity: contentOpacity.value, transform: [{ translateY: contentY.value }] }));
  const beadsStyle = useAnimatedStyle(() => ({ opacity: beadsOpacity.value }));
  const ringStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const beads = Array.from({ length: BEAD_COUNT }, (_, index) => {
    const angle = (index / BEAD_COUNT) * Math.PI * 2 - Math.PI / 2;
    const dot = index === 0 ? DOT_MARKER : DOT_SMALL;
    return {
      index,
      dot,
      left: CENTER + RING_RADIUS * Math.cos(angle) - dot / 2,
      top: CENTER + RING_RADIUS * Math.sin(angle) - dot / 2,
    };
  });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.overlay, { backgroundColor: SPLASH_BG, pointerEvents: "none" }, overlayStyle]}>
      <View style={styles.center}>
        <Animated.View style={[styles.ringWrap, { width: RING_SIZE, height: RING_SIZE }, ringStyle]}>
          <Svg width={RING_SIZE} height={RING_SIZE} style={StyleSheet.absoluteFill}>
            <Circle cx={CENTER} cy={CENTER} r={RING_RADIUS} stroke={SPLASH_HAIRLINE} strokeWidth={1.5} fill="none" />
            <AnimatedCircle
              cx={CENTER}
              cy={CENTER}
              r={RING_RADIUS}
              stroke={SPLASH_ACCENT}
              strokeWidth={2}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
              animatedProps={ringProps}
              transform={`rotate(-90 ${CENTER} ${CENTER})`}
            />
          </Svg>

          <Animated.View style={[StyleSheet.absoluteFill, beadsStyle]}>
            {beads.map((bead) => (
              <View
                key={bead.index}
                style={{ position: "absolute", left: bead.left, top: bead.top, width: bead.dot, height: bead.dot, borderRadius: bead.dot / 2, backgroundColor: bead.index === 0 ? SPLASH_ACCENT : SPLASH_BEAD }}
              />
            ))}
          </Animated.View>

          <BrandMark size={LOGO_SIZE} />
        </Animated.View>

        <Animated.View style={[styles.text, contentStyle]}>
          <Text style={[styles.bismillah, { color: SPLASH_ACCENT }]}>بِسْمِ اللّٰهِ</Text>
          <Text style={[styles.wordmark, { color: SPLASH_INK }]}>Tasbih Digital</Text>
          <Text style={[styles.tagline, { color: SPLASH_SOFT }]}>Dekat dengan Allah, setiap hari</Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { zIndex: 100, alignItems: "center", justifyContent: "center" },
  center: { alignItems: "center" },
  ringWrap: { alignItems: "center", justifyContent: "center" },
  text: { alignItems: "center", marginTop: 28, gap: 4 },
  bismillah: { fontFamily: fontFamily.arabic, fontSize: 22, lineHeight: 44 },
  wordmark: { fontFamily: fontFamily.display, fontSize: 30, lineHeight: 36 },
  tagline: { fontFamily: fontFamily.regular, fontSize: fontSize.bodySm, marginTop: 2, lineHeight: lineHeight.bodySm },
});
