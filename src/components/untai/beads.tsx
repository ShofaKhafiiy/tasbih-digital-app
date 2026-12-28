/**
 * @file Manik, rumbai, untaian tali, cincin 33, kalung, dan ikon tasbih.
 * @layer Components / Untai
 */
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { PanResponder, View, useWindowDimensions, type ViewProps } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from "react-native-svg";
import BeadString3D from "./BeadString3D";
import { beadColors, useUntai } from "./theme";

type Point = [number, number];

function useBeadPaint() {
  const colors = beadColors[useUntai().night ? "amber" : "wood"];
  const id = "b" + useId().replace(/\W/g, "");
  const defs = (
    <Defs>
      <RadialGradient id={id} cx="35%" cy="30%" r="75%">
        <Stop offset="0" stopColor={colors[0]} />
        <Stop offset="0.5" stopColor={colors[1]} />
        <Stop offset="1" stopColor={colors[2]} />
      </RadialGradient>
    </Defs>
  );
  return { defs, fill: `url(#${id})`, solid: colors[1] };
}

const Bead = ({ at: [x, y], r, fill }: { at: Point; r: number; fill: string }) => (
  <G>
    <Circle cx={x + 3} cy={y + 3} r={r} fill="#000" opacity={0.16} />
    <Circle cx={x} cy={y} r={r} fill={fill} />
  </G>
);

/** Manik kepala dan rumbai, digantung pada titik (x, y). */
function Tassel({ x, y, fill, solid }: { x: number; y: number; fill: string; solid: string }) {
  return (
    <G x={x} y={y}>
      <Path d="M-10 0H10Q19 27 0 43Q-19 27 -10 0Z" fill={fill} />
      <Circle cy={51} r={9} fill={fill} />
      {Array.from({ length: 13 }, (_, i) => (i - 6) / 6).map((t) => (
        <Path key={t} d={`M${t * 4} 58Q${t * 14} 85 ${t * 23} ${114 - Math.abs(t) * 6}`} stroke={solid} strokeWidth={1.6} strokeLinecap="round" fill="none" />
      ))}
    </G>
  );
}

const BELOW: Point[] = [[-3, 500], [14, 470], [39, 441], [66, 413], [95, 386]];
const ABOVE: Point[] = [[322, 170], [339, 136], [353, 101], [360, 66], [364, 30]];
const HAND: Point = [214, 292];

/** Untaian utama; ketuk di mana saja atau gulir/tarik manik ke bawah-kiri untuk menghitung. */
export function BeadString({ count, onCount, disabled, ambient3D = false, children, ...rest }: ViewProps & { count: number; onCount: () => void; disabled?: boolean; ambient3D?: boolean }) {
  const p = useUntai();
  const { defs, fill, solid } = useBeadPaint();
  const scale = useWindowDimensions().width / 360;
  const reduced = useReducedMotion();
  const offset = useSharedValue(0);
  const drag = useSharedValue(0);
  const dragRef = useRef(0);
  const [show3D, setShow3D] = useState(false);
  const handleFirst3DFrame = useCallback(() => setShow3D(true), []);
  const hide2DBeads = ambient3D && show3D;

  useEffect(() => {
    if (reduced || count === 0) return;
    offset.value = 1;
    offset.value = withSpring(0, { damping: 16, stiffness: 200, mass: 0.7 });
  }, [count, offset, reduced]);

  const moving = useAnimatedStyle(() => ({
    transform: [
      { translateX: (offset.value * 58 - drag.value * 58) * scale },
      { translateY: (-offset.value * 50 + drag.value * 50) * scale },
    ],
  }));

  const pan = useMemo(
    () =>
      // eslint-disable-next-line react-hooks/refs -- dragRef hanya ditulis di event handler gesture
      PanResponder.create({
        onStartShouldSetPanResponder: () => !disabled,
        onMoveShouldSetPanResponder: (_, g) => !disabled && (Math.abs(g.dx) > 4 || Math.abs(g.dy) > 4),
        onPanResponderMove: (_, g) => {
          const raw = (g.dy - g.dx) / (110 * Math.max(scale, 0.75));
          const clamped = Math.max(-0.28, Math.min(1.05, raw));
          // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue memang mutabel
          drag.value = clamped;
          dragRef.current = clamped;
        },
        onPanResponderRelease: (_, g) => {
          dragRef.current = 0;
          const tap = Math.abs(g.dx) + Math.abs(g.dy) < 12;
          const scrolled = g.dy - g.dx > 28;
          if (tap || scrolled) {
            // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue memang mutabel
            drag.value = 0;
            onCount();
          } else {
            drag.value = withTiming(0, { duration: 180 });
          }
        },
        onPanResponderTerminate: () => {
          dragRef.current = 0;
          // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue memang mutabel
          drag.value = withTiming(0, { duration: 180 });
        },
      }),
    [disabled, drag, onCount, scale],
  );
  const size = { width: 360 * scale, height: 540 * scale };
  return (
    <View {...rest} {...pan.panHandlers} accessible={false} style={[{ flex: 1, justifyContent: "flex-end" }, rest.style]}>
      <View pointerEvents="none" style={{ position: "absolute", bottom: 50 * scale, ...size }}>
        <Svg {...size} viewBox="0 0 360 540">
          {defs}
          <Path d="M-16 530C20 462 60 418 95 386C132 354 176 323 214 292C268 248 304 208 322 170C345 124 362 82 368 6" stroke={p.ink} strokeWidth={2} fill="none" />
          {!hide2DBeads && [...BELOW, ...ABOVE].map((at) => <Bead key={at[0]} at={at} r={19} fill={fill} />)}
          <Circle cx={HAND[0]} cy={HAND[1]} r={30} stroke={p.ink} strokeDasharray="3 5" fill="none" />
          <Circle cx={237} cy={272} r={14} fill={solid} opacity={0.22} />
          <Circle cx={248} cy={262} r={10} fill={solid} opacity={0.12} />
        </Svg>
        {!hide2DBeads && (
          <Animated.View style={[{ position: "absolute", left: (HAND[0] - 25) * scale, top: (HAND[1] - 25) * scale }, moving]}>
            <Svg width={50 * scale} height={50 * scale} viewBox="0 0 50 50">{defs}<Bead at={[25, 25]} r={21} fill={fill} /></Svg>
          </Animated.View>
        )}
        {ambient3D ? (
          <BeadString3D
            width={size.width}
            height={size.height}
            count={count}
            enabled={ambient3D}
            dragRef={dragRef}
            onFirstFrame={handleFirst3DFrame}
          />
        ) : null}
      </View>
      {children}
    </View>
  );
}

/** Cincin 33 manik berumbai untuk layar putaran selesai. */
export function TasbihRing({ size = 300, lit = 33 }: { size?: number; lit?: number }) {
  const p = useUntai();
  const { defs, fill, solid } = useBeadPaint();
  return (
    <Svg width={size} height={size * 1.36} viewBox="0 0 300 408">
      {defs}
      <Circle cx={150} cy={142} r={130} stroke={p.ink} strokeWidth={1.5} fill="none" opacity={0.6} />
      {Array.from({ length: 34 }, (_, i) => {
        const a = (i / 34) * Math.PI * 2 + Math.PI / 2;
        const at: Point = [150 + 130 * Math.cos(a), 142 + 130 * Math.sin(a)];
        return i === 0 ? null : <Bead key={i} at={at} r={11.5} fill={i <= lit ? fill : p.line} />;
      })}
      <Tassel x={150} y={270} fill={fill} solid={solid} />
    </Svg>
  );
}

const HANG: Point[] = [[74, 68], [79, 98], [86, 126], [98, 153], [115, 177], [138, 195], [207, 198], [232, 183], [251, 161], [264, 134], [272, 106], [278, 77]];

/** Kalung tasbih di bagian atas layar masuk. */
export function Necklace() {
  const p = useUntai();
  const { defs, fill, solid } = useBeadPaint();
  return (
    <Svg width="100%" height={325} viewBox="0 0 360 325">
      {defs}
      <Path d="M72 0C70 130 110 204 180 204S286 130 282 0" stroke={p.ink} strokeWidth={2} fill="none" />
      {HANG.map((at) => <Bead key={at[0]} at={at} r={14} fill={fill} />)}
      <Tassel x={180} y={206} fill={fill} solid={solid} />
    </Svg>
  );
}

/** Ikon tab Tasbih. */
export function TasbihIcon({ color, size = 24 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
        return <Circle key={i} cx={12 + 7.5 * Math.cos(a)} cy={9.5 + 7.5 * Math.sin(a)} r={i ? 1.7 : 2.6} fill={color} />;
      })}
      <Path d="M12 19L9.5 23M12 19V23M12 19L14.500 23" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
    </Svg>
  );
}
