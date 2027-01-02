/**
 * @file Elemen ornamen manik Untai: cincin 33 berumbai, kalung pembuka, dan ikon tab Tasbih.
 * @layer Components / Untai
 */

import { useId } from "react";
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from "react-native-svg";

import { UNTAI_ACCENTS, UNTAI_BEAD_COLORS } from "@/constants";
import { useUntai } from "@/styles";
import type { BeadPoint2D } from "@/types";

const HANG_POINTS: readonly BeadPoint2D[] = [
  [74, 68], [79, 98], [86, 126], [98, 153], [115, 177], [138, 195],
  [207, 198], [232, 183], [251, 161], [264, 134], [272, 106], [278, 77],
];

function useBeadGradient() {
  const colors = UNTAI_BEAD_COLORS[useUntai().night ? "amber" : "wood"];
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

function BeadCircle({ at: [x, y], r, fill }: { at: BeadPoint2D; r: number; fill: string }) {
  return (
    <G>
      <Circle cx={x + 3} cy={y + 3} r={r} fill={UNTAI_ACCENTS.shadowDark} opacity={0.16} />
      <Circle cx={x} cy={y} r={r} fill={fill} />
    </G>
  );
}

function Tassel({ x, y, fill, solid }: { x: number; y: number; fill: string; solid: string }) {
  return (
    <G x={x} y={y}>
      <Path d="M-10 0H10Q19 27 0 43Q-19 27 -10 0Z" fill={fill} />
      <Circle cy={51} r={9} fill={fill} />
      {Array.from({ length: 13 }, (_, i) => (i - 6) / 6).map((t) => (
        <Path
          key={t}
          d={`M${t * 4} 58Q${t * 14} 85 ${t * 23} ${114 - Math.abs(t) * 6}`}
          stroke={solid}
          strokeWidth={1.6}
          strokeLinecap="round"
          fill="none"
        />
      ))}
    </G>
  );
}

/**
 * Cincin 33 manik berumbai untuk layar putaran selesai dan pratinjau dzikir.
 *
 * @param props - Lebar diameter cincin dan jumlah manik yang menyala.
 * @returns Elemen JSX ilustrasi SVG cincin tasbih.
 */
export function TasbihRing({ size = 300, lit = 33 }: { size?: number; lit?: number }) {
  const p = useUntai();
  const { defs, fill, solid } = useBeadGradient();
  return (
    <Svg width={size} height={size * 1.36} viewBox="0 0 300 408">
      {defs}
      <Circle cx={150} cy={142} r={130} stroke={p.ink} strokeWidth={1.5} fill="none" opacity={0.6} />
      {Array.from({ length: 34 }, (_, i) => {
        const a = (i / 34) * Math.PI * 2 + Math.PI / 2;
        return i === 0 ? null : (
          <BeadCircle
            key={i}
            at={[150 + 130 * Math.cos(a), 142 + 130 * Math.sin(a)]}
            r={11.5}
            fill={i <= lit ? fill : p.line}
          />
        );
      })}
      <Tassel x={150} y={270} fill={fill} solid={solid} />
    </Svg>
  );
}

/**
 * Kalung tasbih dekoratif di bagian atas layar masuk.
 *
 * @returns Elemen JSX ilustrasi SVG kalung tasbih.
 */
export function Necklace() {
  const p = useUntai();
  const { defs, fill, solid } = useBeadGradient();
  return (
    <Svg width="100%" height={325} viewBox="0 0 360 325">
      {defs}
      <Path d="M72 0C70 130 110 204 180 204S286 130 282 0" stroke={p.ink} strokeWidth={2} fill="none" />
      {HANG_POINTS.map((at) => (
        <BeadCircle key={at[0]} at={at} r={14} fill={fill} />
      ))}
      <Tassel x={180} y={206} fill={fill} solid={solid} />
    </Svg>
  );
}

/**
 * Ikon tasbih kecil untuk tab bar navigasi Untai.
 *
 * @param props - Warna goresan/isi ikon dan ukuran piksel.
 * @returns Elemen JSX ikon SVG tasbih.
 */
export function TasbihIcon({ color, size = 24 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
        return <Circle key={i} cx={12 + 7.5 * Math.cos(a)} cy={9.5 + 7.5 * Math.sin(a)} r={i ? 1.7 : 2.6} fill={color} />;
      })}
      <Path d="M12 19L9.5 23M12 19V23M12 19L14.5 23" stroke={color} strokeWidth={1.4} strokeLinecap="round" />
    </Svg>
  );
}
