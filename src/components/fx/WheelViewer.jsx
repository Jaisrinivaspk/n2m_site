"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

/**
 * A five-spoke alloy wheel, brake disc and caliper, generated entirely from
 * primitives — no model file to download, no licence to track, and it stays
 * sharp at any size. Lit by an in-scene studio rig rather than a fetched HDR,
 * so the whole thing works offline.
 */

const SPOKES = 5;
const R_RIM = 1.16; // rim face radius — large, for a low-profile look
const R_TIRE = 1.44; // outer tyre radius
const TIRE_W = 0.46; // tread width

function useSpokeGeometry() {
  return useMemo(() => {
    // Narrow at the hub, flaring only near the rim. Keeping the waist slim is
    // what separates a forged alloy from a plastic fan blade.
    const s = new THREE.Shape();
    s.moveTo(-0.1, 0.22);
    s.lineTo(0.1, 0.22);
    s.bezierCurveTo(0.115, 0.6, 0.14, 0.85, 0.2, R_RIM - 0.04);
    s.lineTo(-0.2, R_RIM - 0.04);
    s.bezierCurveTo(-0.14, 0.85, -0.115, 0.6, -0.1, 0.22);

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 3,
      curveSegments: 20,
    });
    geo.center();
    return geo;
  }, []);
}

function Wheel() {
  const group = useRef(null);
  const spin = useRef(null);
  const spokeGeo = useSpokeGeometry();

  useFrame((state, delta) => {
    const d = Math.min(delta, 1 / 30);

    // Constant roll.
    if (spin.current) spin.current.rotation.z -= d * 0.42;

    // Lean toward the pointer so it reads as a 3D object, not a video.
    // state.pointer is already normalised to -1..1 across the canvas.
    if (group.current) {
      const tx = -state.pointer.y * 0.26;
      const ty = state.pointer.x * 0.5;
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, tx, 3.2, d);
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, ty, 3.2, d);
    }
  });

  // Fully metallic surfaces have no diffuse term — they show the environment
  // and nothing else. Holding metalness just below 1 keeps a little base
  // colour so the spokes stay readable even where the studio rig has no
  // light to bounce back.
  const alloy = {
    color: "#aeb4bd",
    metalness: 0.92,
    roughness: 0.24,
    envMapIntensity: 2.4,
  };
  const alloyDark = {
    color: "#8b9099",
    metalness: 0.9,
    roughness: 0.45,
    envMapIntensity: 1.8,
  };
  const rubber = {
    color: "#0b0b0e",
    metalness: 0,
    roughness: 1,
    envMapIntensity: 0.25,
  };

  return (
    <group ref={group} rotation={[0, 0, 0]}>
      <group ref={spin}>
        {/* ---- Tyre ----
            Built from a tread band plus two flat sidewalls rather than one fat
            torus, so the sidewall stays low-profile instead of ballooning. */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[R_TIRE, R_TIRE, TIRE_W, 96, 1, true]} />
          <meshStandardMaterial {...rubber} side={THREE.DoubleSide} />
        </mesh>

        {[1, -1].map((side) => (
          <group key={side}>
            {/* Sidewall face */}
            <mesh position={[0, 0, (side * TIRE_W) / 2]} rotation={[side > 0 ? 0 : Math.PI, 0, 0]}>
              <ringGeometry args={[R_RIM, R_TIRE - 0.05, 96]} />
              <meshStandardMaterial {...rubber} color="#0d0d10" />
            </mesh>
            {/* Rounded shoulder joining sidewall to tread */}
            <mesh position={[0, 0, (side * (TIRE_W - 0.1)) / 2]}>
              <torusGeometry args={[R_TIRE - 0.05, 0.052, 14, 96]} />
              <meshStandardMaterial {...rubber} />
            </mesh>
          </group>
        ))}

        {/* Tread blocks */}
        {Array.from({ length: 56 }).map((_, i) => {
          const a = (i / 56) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * R_TIRE, Math.sin(a) * R_TIRE, 0]}
              rotation={[0, 0, a]}
            >
              <boxGeometry args={[0.035, 0.085, TIRE_W - 0.08]} />
              <meshStandardMaterial color="#060608" metalness={0} roughness={1} />
            </mesh>
          );
        })}

        {/* ---- Rim ---- */}
        {/* Outer lip, polished */}
        <mesh position={[0, 0, 0.11]}>
          <torusGeometry args={[R_RIM - 0.02, 0.055, 18, 96]} />
          <meshStandardMaterial {...alloy} roughness={0.1} />
        </mesh>
        {/* Barrel */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[R_RIM - 0.01, R_RIM - 0.01, TIRE_W - 0.04, 72, 1, true]} />
          <meshStandardMaterial {...alloyDark} side={THREE.DoubleSide} />
        </mesh>
        {/* Inner barrel face behind the spokes */}
        <mesh position={[0, 0, -0.14]}>
          <circleGeometry args={[R_RIM, 72]} />
          <meshStandardMaterial color="#121216" metalness={0.7} roughness={0.75} />
        </mesh>

        {/* ---- Spokes ---- */}
        {Array.from({ length: SPOKES }).map((_, i) => (
          <mesh
            key={i}
            geometry={spokeGeo}
            position={[
              Math.cos((i / SPOKES) * Math.PI * 2 + Math.PI / 2) * 0.66,
              Math.sin((i / SPOKES) * Math.PI * 2 + Math.PI / 2) * 0.66,
              0.05,
            ]}
            rotation={[0, 0, (i / SPOKES) * Math.PI * 2]}
          >
            <meshStandardMaterial {...alloy} />
          </mesh>
        ))}

        {/* ---- Hub ---- */}
        <mesh position={[0, 0, 0.07]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.27, 0.27, 0.15, 48]} />
          <meshStandardMaterial {...alloy} roughness={0.32} />
        </mesh>
        {/* Centre cap in brand red */}
        <mesh position={[0, 0, 0.15]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.135, 0.135, 0.045, 48]} />
          <meshStandardMaterial color="#b31414" metalness={0.45} roughness={0.3} />
        </mesh>
        {/* Lug nuts */}
        {Array.from({ length: SPOKES }).map((_, i) => {
          const a = (i / SPOKES) * Math.PI * 2 + Math.PI / SPOKES;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.15]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.038, 0.038, 0.05, 6]} />
              <meshStandardMaterial color="#8d939b" metalness={1} roughness={0.38} />
            </mesh>
          );
        })}
      </group>

      {/* ---- Brake disc (does not spin with the rim at the same rate) ---- */}
      <mesh position={[0, 0, -0.1]}>
        <ringGeometry args={[0.42, 1.0, 72]} />
        <meshStandardMaterial
          color="#5a5e66"
          metalness={1}
          roughness={0.55}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* ---- Caliper ----
          Sat behind the disc plane so the rim partially occludes it, the way a
          real caliper is only glimpsed between the spokes. */}
      <group position={[-0.74, 0.42, -0.2]} rotation={[0, 0, -0.52]}>
        <mesh>
          <boxGeometry args={[0.24, 0.5, 0.13]} />
          <meshStandardMaterial color="#c41818" metalness={0.4} roughness={0.35} />
        </mesh>
        {/* Pad line along the disc edge */}
        <mesh position={[0.1, 0, 0]}>
          <boxGeometry args={[0.05, 0.42, 0.14]} />
          <meshStandardMaterial color="#26262b" metalness={0.5} roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
}

/** In-scene studio rig: large soft key, hard rim lights in the brand colours. */
function Studio() {
  return (
    <Environment resolution={256}>
      {/* Key: a big soft softbox above and in front. */}
      <Lightformer
        form="rect"
        intensity={4.2}
        position={[0, 4, 4]}
        rotation={[-Math.PI / 5, 0, 0]}
        scale={[10, 5, 1]}
        color="#ffffff"
      />
      {/* Fill from camera side, so the spoke faces are never pure black. */}
      <Lightformer intensity={1.5} position={[0, 0, 6]} scale={[9, 9, 1]} color="#8d96a6" />
      {/* Brand rim lights, left red and right amber. */}
      <Lightformer
        intensity={6}
        position={[-5, 1, 2]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[6, 5, 1]}
        color="#ff2a2a"
      />
      <Lightformer
        intensity={5}
        position={[5, -0.8, 2]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[6, 5, 1]}
        color="#ffc400"
      />
      {/* Bounce from below. */}
      <Lightformer intensity={2} position={[0, -4, 2]} scale={[8, 3, 1]} color="#5a5f6b" />
    </Environment>
  );
}

export default function WheelViewer() {
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, 1.75]}
      // Far enough back that the tyre clears the frame with room to lean.
      camera={{ position: [0, 0, 6.4], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={0.3} />
      <directionalLight position={[3, 4, 6]} intensity={1.3} />
      <directionalLight position={[-5, -1, 2]} intensity={0.6} color="#ff5a3c" />
      <Studio />
      <Wheel />
    </Canvas>
  );
}
