"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { vertexShader, fragmentShader } from "./shaders/heroShader";

function HeatField() {
  const mat = useRef(null);
  const { size, viewport } = useThree();
  const pointer = useRef(new THREE.Vector2(0.5, 0.45));
  const smoothed = useRef(new THREE.Vector2(0.5, 0.45));

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0.5, 0.45) },
      uIntensity: { value: 0 },
    }),
    []
  );

  useFrame((state, delta) => {
    const u = mat.current?.uniforms;
    if (!u) return;

    u.uTime.value += Math.min(delta, 1 / 30); // clamp so a stalled tab cannot jump
    u.uRes.value.set(size.width, size.height);

    // state.pointer is -1..1; the shader wants 0..1.
    pointer.current.set(state.pointer.x * 0.5 + 0.5, state.pointer.y * 0.5 + 0.5);
    smoothed.current.lerp(pointer.current, 0.045);
    u.uMouse.value.copy(smoothed.current);

    // Fade up on first paint instead of popping in.
    u.uIntensity.value = THREE.MathUtils.damp(u.uIntensity.value, 1, 2.2, delta);
  });

  void viewport;

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Rendered only at the "full" motion tier — the caller decides that, and shows
 * a CSS gradient in its place otherwise.
 */
export default function ShaderHero() {
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, 1.6]}
      gl={{
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
        stencil: false,
        depth: false,
      }}
      // No lights, no shadows, no scene graph to update beyond one quad.
      flat
      legacy={false}
    >
      <HeatField />
    </Canvas>
  );
}
