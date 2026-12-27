/**
 * @file Untaian manik 3D sebagai pengganti penuh cincin 2D saat ambient3D aktif, tanpa tilt atau spin.
 * @layer Components / Tasbih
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

import { BEAD_CONFIG } from "@/constants/config";
import { duration } from "@/constants/motion";
import { useTheme } from "@/context/ThemeContext";
import {
  BEAD_COUNT,
  BEAD_STEP_RAD,
  easeOutCubic,
  getLitBeadCount,
  getThreeBeadRadius,
  getThreeRingRadius,
} from "@/utils/beadString";

interface BeadRing3DProps {
  size: number;
  count: number;
  target: number;
  enabled?: boolean;
  onFirstFrame?: () => void;
}

function BeadString({
  size,
  count,
  firstFrameRef,
  onFirstFrame,
}: {
  size: number;
  count: number;
  firstFrameRef: MutableRefObject<boolean>;
  onFirstFrame?: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const reducedMotion = useReducedMotion();
  const { colors } = useTheme();

  const startMsRef = useRef<number | null>(null);
  const fromRadRef = useRef(0);
  const lastCountRef = useRef(count);

  const ringRadius = getThreeRingRadius(camera.position.z, camera.fov);
  const beadRadius = getThreeBeadRadius(camera.position.z, camera.fov, size);
  const litCount = getLitBeadCount(count);

  const slots = useMemo(
    () =>
      Array.from({ length: BEAD_COUNT }, (_, index) => {
        const angle = index * BEAD_STEP_RAD - Math.PI / 2;
        return {
          index,
          x: Math.cos(angle) * ringRadius,
          y: Math.sin(angle) * ringRadius,
          marker: index === 0,
          lit: index < litCount,
        };
      }),
    [litCount, ringRadius],
  );

  useEffect(() => {
    invalidate();
  }, [invalidate, litCount, ringRadius, beadRadius, colors.beadLit, colors.beadUnlit]);

  useEffect(() => {
    const delta = count - lastCountRef.current;
    lastCountRef.current = count;
    if (delta === 0 || reducedMotion) return;
    fromRadRef.current = delta > 0 ? -BEAD_STEP_RAD : BEAD_STEP_RAD;
    startMsRef.current = performance.now();
    invalidate();
  }, [count, invalidate, reducedMotion]);

  useFrame(() => {
    if (!firstFrameRef.current) {
      firstFrameRef.current = true;
      onFirstFrame?.();
    }
    if (!groupRef.current) return;
    let angle = 0;
    if (startMsRef.current !== null) {
      const t = Math.min(1, (performance.now() - startMsRef.current) / duration.base);
      angle = fromRadRef.current * (1 - easeOutCubic(t));
      if (t < 1) invalidate();
      else startMsRef.current = null;
    }
    groupRef.current.rotation.z = angle;
  });

  return (
    <group ref={groupRef}>
      {slots.map((slot) => (
        <mesh key={slot.index} position={[slot.x, slot.y, 0]}>
          <sphereGeometry
            args={[
              slot.marker ? beadRadius * BEAD_CONFIG.MARKER_SCALE : beadRadius,
              14,
              14,
            ]}
          />
          <meshStandardMaterial
            color={slot.marker || slot.lit ? colors.beadLit : colors.beadUnlit}
            roughness={0.55}
            metalness={0.08}
          />
        </mesh>
      ))}
    </group>
  );
}

function Scene({
  size,
  count,
  firstFrameRef,
  onFirstFrame,
}: {
  size: number;
  count: number;
  firstFrameRef: MutableRefObject<boolean>;
  onFirstFrame?: () => void;
}) {
  return (
    <>
      <ambientLight intensity={1.2} />
      <directionalLight position={[1, 2, 4]} intensity={0.8} />
      <BeadString
        size={size}
        count={count}
        firstFrameRef={firstFrameRef}
        onFirstFrame={onFirstFrame}
      />
    </>
  );
}

class SceneBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

/** Merender 33 manik 3D dengan slot, warna, dan ukuran yang identik dengan cincin 2D. */
export default function BeadRing3D({
  size,
  count,
  target,
  enabled = true,
  onFirstFrame,
}: BeadRing3DProps) {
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

  if (!enabled || !mounted || Platform.OS === "web" || target <= 0) return null;

  return (
    <View
      pointerEvents="none"
      style={[styles.layer, { width: size, height: size }]}
    >
      <SceneBoundary>
        <Suspense fallback={null}>
          <Canvas
            flat
            camera={{ position: [0, 0, BEAD_CONFIG.CAMERA_Z], fov: BEAD_CONFIG.CAMERA_FOV }}
            frameloop={focused ? "demand" : "never"}
            gl={{ alpha: true, antialias: true }}
            style={styles.canvas}
          >
            <Scene
              size={size}
              count={count}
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
  },
  canvas: {
    flex: 1,
    backgroundColor: "transparent",
  },
});
