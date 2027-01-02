/**
 * @file Untaian manik 3D ringan berbasis satu THREE.InstancedMesh yang tersinkron dengan animasi geser Untai.
 * @layer Components / Untai
 */

"use no memo";
/* eslint-disable react/no-unknown-property */

import { Canvas, useFrame, useThree } from "@react-three/fiber/native";
import { useFocusEffect } from "expo-router";
import type { MutableRefObject, ReactNode } from "react";
import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PixelRatio, Platform, StyleSheet, View } from "react-native";
import * as THREE from "three";

import { UNTAI_ACCENTS, UNTAI_BEAD_COLORS } from "@/constants";
import { useUntai } from "@/styles";
import type { BeadSlideTrigger } from "@/types";
import { easeOutCubic, getBeadSlotSegments, sampleQuadraticPoint } from "@/utils/beadString";

const VIEW_W = 360;
const VIEW_H = 540;
const CAMERA_Z = 5;
const CAMERA_FOV = 38;
const SEGMENTS = getBeadSlotSegments();

interface SceneProps {
  night: boolean;
  slideRef: MutableRefObject<number>;
  isDraggingRef: MutableRefObject<boolean>;
  animTriggerRef: MutableRefObject<BeadSlideTrigger | null>;
  onFrameNeededRef: MutableRefObject<(() => void) | null>;
  firstFrameRef: MutableRefObject<boolean>;
  onFirstFrame?: () => void;
}

function InstancedBeadChain({
  night, slideRef, isDraggingRef, animTriggerRef, onFrameNeededRef, firstFrameRef, onFirstFrame,
}: SceneProps) {
  const invalidate = useThree((s) => s.invalidate);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const lastSeqRef = useRef(0);
  const activeAnimRef = useRef<(BeadSlideTrigger & { startMs: number }) | null>(null);

  const worldH = 2 * CAMERA_Z * Math.tan(((camera.fov * Math.PI) / 180) / 2);
  const worldW = worldH * (VIEW_W / VIEW_H);
  const beadR = (19.2 / VIEW_W) * worldW;

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);
  const colors = UNTAI_BEAD_COLORS[night ? "amber" : "wood"];
  const baseColor = useMemo(() => new THREE.Color(colors[1]), [colors]);
  const centerColor = useMemo(() => new THREE.Color(night ? colors[0] : colors[1]), [colors, night]);
  const emissiveColor = night ? colors[2] : UNTAI_ACCENTS.woodEmissive;

  useEffect(() => {
    onFrameNeededRef.current = invalidate;
    invalidate();
    return () => {
      if (onFrameNeededRef.current === invalidate) onFrameNeededRef.current = null;
    };
  }, [invalidate, onFrameNeededRef]);

  useEffect(() => {
    invalidate();
  }, [invalidate, night, worldW, worldH]);

  useFrame(() => {
    if (!firstFrameRef.current) {
      firstFrameRef.current = true;
      onFirstFrame?.();
    }
    const mesh = meshRef.current;
    if (!mesh) return;

    let currentSlide = 0;
    let keepAnimating = false;
    const trigger = animTriggerRef.current;
    if (trigger && trigger.seq !== lastSeqRef.current) {
      lastSeqRef.current = trigger.seq;
      activeAnimRef.current = { ...trigger, startMs: performance.now() };
    }

    if (isDraggingRef.current) {
      activeAnimRef.current = null;
      currentSlide = slideRef.current;
    } else if (activeAnimRef.current) {
      const anim = activeAnimRef.current;
      const t = Math.min(1, (performance.now() - anim.startMs) / anim.duration);
      currentSlide = anim.from + (anim.to - anim.from) * easeOutCubic(t);
      if (t < 1) {
        keepAnimating = true;
      } else {
        currentSlide = anim.resetOnEnd ? 0 : anim.to;
        activeAnimRef.current = null;
      }
    }

    for (let i = 0; i < SEGMENTS.length; i += 1) {
      const sample = sampleQuadraticPoint(SEGMENTS[i], currentSlide);
      const centerWeight = Math.max(0, Math.min(1, (sample.scale - 1) / 0.15));
      dummy.position.set(
        (sample.x / VIEW_W - 0.5) * worldW,
        (0.5 - sample.y / VIEW_H) * worldH,
        centerWeight * beadR * 0.45,
      );
      dummy.rotation.set(0, currentSlide * Math.PI * 0.25, 0);
      dummy.scale.setScalar(Math.max(0.001, sample.scale * sample.opacity));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      tmpColor.lerpColors(baseColor, centerColor, centerWeight);
      mesh.setColorAt(i, tmpColor);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    if (keepAnimating) invalidate();
  });

  return (
    <>
      <ambientLight intensity={night ? 0.95 : 1.1} />
      <directionalLight
        position={[-2.2, 3.2, 4.5]}
        intensity={night ? 1.85 : 1.6}
        color={night ? UNTAI_ACCENTS.lightWarmNight : UNTAI_ACCENTS.lightWarmDay}
      />
      <instancedMesh ref={meshRef} args={[undefined, undefined, SEGMENTS.length]}>
        <sphereGeometry args={[beadR, 14, 14]} />
        <meshStandardMaterial
          color={UNTAI_ACCENTS.pureWhite}
          emissive={emissiveColor}
          emissiveIntensity={night ? 0.3 : 0.08}
          roughness={night ? 0.28 : 0.42}
          metalness={night ? 0.14 : 0.06}
        />
      </instancedMesh>
    </>
  );
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

/**
 * Merender lapisan manik 3D satu draw call di atas tali SVG Untai; aman gagal ke SVG bila WebGL absen.
 *
 * @param props - Dimensi kanvas, status aktif, ref sinkronisasi gesture/animasi, dan callback frame pertama.
 * @returns Elemen JSX kanvas 3D atau `null` bila dinonaktifkan/tidak tersedia.
 */
export default function BeadString3D({
  width, height, enabled, slideRef, isDraggingRef, animTriggerRef, onFrameNeededRef, onFirstFrame,
}: {
  width: number;
  height: number;
  enabled: boolean;
  slideRef: MutableRefObject<number>;
  isDraggingRef: MutableRefObject<boolean>;
  animTriggerRef: MutableRefObject<BeadSlideTrigger | null>;
  onFrameNeededRef: MutableRefObject<(() => void) | null>;
  onFirstFrame?: () => void;
}) {
  const { night } = useUntai();
  const [mounted, setMounted] = useState(false);
  const [focused, setFocused] = useState(true);
  const firstFrameRef = useRef(false);

  useFocusEffect(useCallback(() => {
    setFocused(true);
    return () => setFocused(false);
  }, []));

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const timer = setTimeout(() => { if (!cancelled) setMounted(true); }, 0);
    return () => { cancelled = true; clearTimeout(timer); };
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
            gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
            onCreated={({ gl }) => gl.setPixelRatio(Math.min(PixelRatio.get(), 1.5))}
            style={styles.canvas}
          >
            <InstancedBeadChain
              night={night}
              slideRef={slideRef}
              isDraggingRef={isDraggingRef}
              animTriggerRef={animTriggerRef}
              onFrameNeededRef={onFrameNeededRef}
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
  layer: { position: "absolute", left: 0, top: 0 },
  canvas: { flex: 1, backgroundColor: "transparent" },
});
