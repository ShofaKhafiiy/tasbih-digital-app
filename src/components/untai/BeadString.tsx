/**
 * @file Untaian manik diagonal interaktif dengan animasi geser kontinu 60 FPS tanpa teleportasi.
 * @layer Components / Untai
 */

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { PanResponder, StyleSheet, View, useWindowDimensions, type ViewProps } from "react-native";
import { cancelAnimation, Easing, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";

import { UNTAI_BEAD_COLORS } from "@/constants";
import { useUntai } from "@/styles";
import type { BeadSlideTrigger } from "@/types";
import { BEAD_CHAIN_SLOTS, getBeadSlotSegments } from "@/utils/beadString";
import BeadString3D from "./BeadString3D";
import ChainBead from "./ChainBead";

const SEGMENTS = getBeadSlotSegments();
const HAND_X = BEAD_CHAIN_SLOTS[6][0];
const HAND_Y = BEAD_CHAIN_SLOTS[6][1];
const CORD_PATH =
  "M-16 530C20 462 60 418 95 386C132 354 176 323 214 292C268 248 304 208 322 170C345 124 362 82 368 6";

/** Properti komponen untaian manik utama Untai. */
export interface BeadStringProps extends ViewProps {
  count: number;
  onCount: () => void;
  disabled?: boolean;
  ambient3D?: boolean;
}

/**
 * Untaian manik utama; seluruh manik meluncur kontinu dari atas ke tengah ke bawah saat diketuk atau diseret.
 *
 * @param props - Hitungan aktif, callback tambah hitungan, status nonaktif, mode 3D, dan elemen anak overlay.
 * @returns Elemen JSX panggung interaktif untaian tasbih.
 */
export function BeadString({
  count,
  onCount,
  disabled,
  ambient3D = false,
  children,
  style,
  ...rest
}: BeadStringProps) {
  const p = useUntai();
  const colors = UNTAI_BEAD_COLORS[p.night ? "amber" : "wood"];
  const gradPrefix = "cb" + useId().replace(/\W/g, "");
  const scale = useWindowDimensions().width / 360;
  const reduced = useReducedMotion();
  const slide = useSharedValue(0);
  const slideRef = useRef(0);
  const dragBaseRef = useRef(0);
  const isDraggingRef = useRef(false);
  const animSeqRef = useRef(0);
  const animTriggerRef = useRef<BeadSlideTrigger | null>(null);
  const onFrameNeededRef = useRef<(() => void) | null>(null);
  const internalCountRef = useRef(0);
  const lastCountRef = useRef(count);
  const [show3D, setShow3D] = useState(false);

  const handleFirst3DFrame = useCallback(() => setShow3D(true), []);
  const hide2DBeads = ambient3D && show3D;

  const animateSlide = useCallback(
    (from: number, to: number, duration: number, resetOnEnd: boolean) => {
      isDraggingRef.current = false;
      slideRef.current = 0;
      animSeqRef.current += 1;
      animTriggerRef.current = { seq: animSeqRef.current, from, to, duration, resetOnEnd };
      onFrameNeededRef.current?.();
      if (resetOnEnd) {
        // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue memang mutabel
        slide.value = withTiming(to, { duration, easing: Easing.out(Easing.cubic) }, (finished) => {
          if (finished) slide.value = 0;
        });
        return;
      }
      slide.value = withTiming(to, { duration, easing: Easing.out(Easing.cubic) });
    },
    [slide],
  );

  useEffect(() => {
    const prev = lastCountRef.current;
    lastCountRef.current = count;
    if (count <= prev) return;
    if (internalCountRef.current > 0) {
      internalCountRef.current -= 1;
      return;
    }
    if (reduced) return;
    // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue memang mutabel
    slide.value = 0;
    animateSlide(0, 1, 220, true);
  }, [animateSlide, count, reduced, slide]);

  const pan = useMemo(
    () =>
      // eslint-disable-next-line react-hooks/refs -- ref sinkronisasi gesture & 3D hanya diakses di handler
      PanResponder.create({
        onStartShouldSetPanResponder: () => !disabled,
        onMoveShouldSetPanResponder: (_, g) => !disabled && (Math.abs(g.dx) > 4 || Math.abs(g.dy) > 4),
        onPanResponderGrant: () => {
          cancelAnimation(slide);
          dragBaseRef.current = slide.value;
          isDraggingRef.current = true;
        },
        onPanResponderMove: (_, g) => {
          const clamped = Math.max(-0.22, Math.min(1, dragBaseRef.current + (g.dy - g.dx) / (110 * Math.max(scale, 0.75))));
          // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue memang mutabel
          slide.value = clamped;
          slideRef.current = clamped;
          animTriggerRef.current = null;
          onFrameNeededRef.current?.();
        },
        onPanResponderRelease: (_, g) => {
          const cur = Math.max(-0.22, Math.min(1, dragBaseRef.current + (g.dy - g.dx) / (110 * Math.max(scale, 0.75))));
          if (Math.abs(g.dx) + Math.abs(g.dy) < 12 || cur > 0.24) {
            internalCountRef.current += 1;
            onCount();
            if (reduced) {
              isDraggingRef.current = false;
              // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue memang mutabel
              slide.value = 0;
              slideRef.current = 0;
              animTriggerRef.current = null;
              onFrameNeededRef.current?.();
              return;
            }
            animateSlide(cur, 1, Math.max(85, Math.round((1 - Math.max(0, cur)) * 220)), true);
            return;
          }
          animateSlide(cur, 0, 160, false);
        },
        onPanResponderTerminate: () => animateSlide(slideRef.current, 0, 160, false),
      }),
    [animateSlide, disabled, onCount, reduced, scale, slide],
  );

  const size = { width: 360 * scale, height: 540 * scale };
  return (
    <View {...rest} {...pan.panHandlers} accessible={false} style={[styles.container, style]}>
      <View pointerEvents="none" style={[styles.stage, { bottom: 50 * scale }, size]}>
        <Svg {...size} viewBox="0 0 360 540">
          <Path d={CORD_PATH} stroke={p.ink} strokeWidth={2} fill="none" />
          <Circle cx={HAND_X} cy={HAND_Y} r={30} stroke={p.ink} strokeDasharray="3 5" fill="none" />
          <Circle cx={237} cy={272} r={14} fill={colors[1]} opacity={0.22} />
          <Circle cx={248} cy={262} r={10} fill={colors[1]} opacity={0.12} />
        </Svg>
        {!hide2DBeads && SEGMENTS.map((seg, idx) => (
          <ChainBead key={idx} seg={seg} slide={slide} scale={scale} colors={colors} gradId={`${gradPrefix}-${idx}`} />
        ))}
        {ambient3D ? (
          <BeadString3D
            width={size.width}
            height={size.height}
            enabled={ambient3D}
            slideRef={slideRef}
            isDraggingRef={isDraggingRef}
            animTriggerRef={animTriggerRef}
            onFrameNeededRef={onFrameNeededRef}
            onFirstFrame={handleFirst3DFrame}
          />
        ) : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "flex-end" },
  stage: { position: "absolute" },
});
