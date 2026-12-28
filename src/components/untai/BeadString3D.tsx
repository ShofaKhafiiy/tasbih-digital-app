/**
 * @file Untaian manik 3D diagonal berbasis Three.js / R3F yang selaras dengan kurva tali desain Untai.
 * @layer Components / Untai
 */

"use no memo";
/* eslint-disable react/no-unknown-property */

import { Canvas, useFrame, useThree } from "@react-three/fiber/native";
import { useFocusEffect } from "expo-router";
import type { MutableRefObject, ReactNode } from "react";
import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import * as THREE from "three";

import { easeOutCubic } from "@/utils/beadString";
import { beadColors, useUntai } from "./theme";

const VIEW_W = 360;
const VIEW_H = 540;
const CAMERA_Z = 5;
const CAMERA_FOV = 38;
const ANIM_DURATION_MS = 220;

type Point2D = readonly [number, number];

const BELOW: readonly Point2D[] = [
  [-3, 500],
  [14, 470],
  [39, 441],
  [66, 413],
  [95, 386],
];
const ABOVE: readonly Point2D[] = [
  [322, 170],
  [339, 136],
  [353, 101],
  [360, 66],
  [364, 30],
];
const HAND: Point2D = [214, 292];

/** Mengonversi titik viewBox 360×540 ke koordinat dunia kamera perspektif. */
function toWorld(pt: Point2D, worldW: number, worldH: number): [number, number, number] {
  const x = (pt[0] / VIEW_W - 0.5) * worldW;
  const y = (0.5 - pt[1] / VIEW_H) * worldH;
  return [x, y, 0];
}

function DiagonalBeadScene({
  count,
  night,
  dragRef,
  firstFrameRef,
  onFirstFrame,
}: {
  count: number;
  night: boolean;
  dragRef?: MutableRefObject<number>;
  firstFrameRef: MutableRefObject<boolean>;
  onFirstFrame?: () => void;
}) {
  const invalidate = useThree((s) => s.invalidate);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const reducedMotion = useReducedMotion();

  const worldH = 2 * CAMERA_Z * Math.tan(((camera.fov * Math.PI) / 180) / 2);
  const worldW = worldH * (VIEW_W / VIEW_H);
  const beadR = (19.5 / VIEW_W) * worldW;
  const handR = (22 / VIEW_W) * worldW;

  const movingRef = useRef<THREE.Mesh>(null);
  const startMsRef = useRef<number | null>(null);
  const lastCountRef = useRef(count);
  const lastDragRef = useRef(0);

  const restPos = useMemo(() => toWorld(HAND, worldW, worldH), [worldW, worldH]);
  const fromPos = useMemo(
    () => toWorld([HAND[0] + 58, HAND[1] - 50], worldW, worldH),
    [worldW, worldH],
  );
  const dragEndPos = useMemo(
    () => toWorld([HAND[0] - 58, HAND[1] + 50], worldW, worldH),
    [worldW, worldH],
  );

  const staticBeads = useMemo(
    () => [...BELOW, ...ABOVE].map((pt, i) => ({ key: i, pos: toWorld(pt, worldW, worldH) })),
    [worldW, worldH],
  );

  const colors = beadColors[night ? "amber" : "wood"];
  const mainColor = colors[1];
  const emissiveColor = night ? colors[2] : "#1A0804";

  useEffect(() => {
    invalidate();
  }, [invalidate, night, worldW, worldH]);

  useEffect(() => {
    const delta = count - lastCountRef.current;
    lastCountRef.current = count;
    if (delta === 0 || reducedMotion) return;
    startMsRef.current = performance.now();
    invalidate();
  }, [count, invalidate, reducedMotion]);

  useFrame(() => {
    if (!firstFrameRef.current) {
      firstFrameRef.current = true;
      onFirstFrame?.();
    }
    const mesh = movingRef.current;
    if (!mesh) return;

    const drag = dragRef?.current ?? 0;
    if (Math.abs(drag) > 0.005) {
      lastDragRef.current = drag;
      mesh.position.set(
        restPos[0] + (dragEndPos[0] - restPos[0]) * drag,
        restPos[1] + (dragEndPos[1] - restPos[1]) * drag,
        Math.sin(Math.min(1, Math.abs(drag)) * Math.PI) * beadR * 0.45,
      );
      mesh.rotation.y = drag * Math.PI * 0.75;
      invalidate();
      return;
    }
    lastDragRef.current = 0;

    if (startMsRef.current !== null) {
      const t = Math.min(1, (performance.now() - startMsRef.current) / ANIM_DURATION_MS);
      const k = easeOutCubic(t);
      mesh.position.set(
        fromPos[0] + (restPos[0] - fromPos[0]) * k,
        fromPos[1] + (restPos[1] - fromPos[1]) * k,
        Math.sin(k * Math.PI) * beadR * 0.7,
      );
      mesh.rotation.y = k * Math.PI * 0.65;
      if (t < 1) invalidate();
      else startMsRef.current = null;
    } else {
      mesh.position.set(restPos[0], restPos[1], 0);
    }
  });

  return (
    <>
      <ambientLight intensity={night ? 0.95 : 1.05} />
      <directionalLight position={[-2.2, 3.2, 4.5]} intensity={night ? 1.9 : 1.65} color={night ? "#FFE4B8" : "#FFF3E8"} />
      <pointLight position={[2.0, -1.5, 2.5]} intensity={night ? 0.9 : 0.45} color={night ? "#FFB366" : "#D89A78"} />

      {staticBeads.map((bead) => (
        <mesh key={bead.key} position={bead.pos}>
          <sphereGeometry args={[beadR, 22, 22]} />
          <meshStandardMaterial
            color={mainColor}
            emissive={emissiveColor}
            emissiveIntensity={night ? 0.28 : 0.08}
            roughness={night ? 0.28 : 0.44}
            metalness={night ? 0.14 : 0.06}
          />
        </mesh>
      ))}

      <mesh ref={movingRef} position={restPos}>
        <sphereGeometry args={[handR, 26, 26]} />
        <meshStandardMaterial
          color={night ? colors[0] : mainColor}
          emissive={emissiveColor}
          emissiveIntensity={night ? 0.36 : 0.12}
          roughness={night ? 0.22 : 0.36}
          metalness={night ? 0.18 : 0.08}
        />
      </mesh>
    </>
  );
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

/** Merender lapisan manik 3D di atas tali SVG Untai; aman gagal ke SVG jika WebGL tidak tersedia. */
export default function BeadString3D({
  width,
  height,
  count,
  enabled,
  dragRef,
  onFirstFrame,
}: {
  width: number;
  height: number;
  count: number;
  enabled: boolean;
  dragRef?: MutableRefObject<number>;
  onFirstFrame?: () => void;
}) {
  const { night } = useUntai();
  const [mounted, setMounted] = useState(false);
  const [focused, setFocused] = useState(true);
  const firstFrameRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      if (!cancelled) setMounted(true);
    }, 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [enabled]);

  if (!enabled || !mounted || Platform.OS === "web") return null;

  return (
    <View pointerEvents="none" style={[styles.layer, { width, height }]}>
      <SceneBoundary>
        <Suspense fallback={null}>
          <Canvas
            flat
            camera={{ position: [0, 0, CAMERA_Z], fov: CAMERA_FOV }}
            frameloop={focused ? "demand" : "never"}
            gl={{ alpha: true, antialias: true }}
            style={styles.canvas}
          >
            <DiagonalBeadScene
              count={count}
              night={night}
              dragRef={dragRef}
              firstFrameRef={firstFrameRef}
              onFirstFrame={onFirstFrame}
            />
          </Canvas>
        </Suspense>
      </SceneBoundary>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: "absolute",
    left: 0,
    top: 0,
  },
  canvas: {
    flex: 1,
    backgroundColor: "transparent",
  },
});
