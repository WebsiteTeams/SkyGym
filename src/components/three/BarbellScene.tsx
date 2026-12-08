"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, Sparkles } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";

/** Bevelled weight plate profile (radius, height), revolved around the Y axis. */
const PLATE_PROFILE = [
  [0.2, 0.17], [0.5, 0.17], [0.5, 0.13], [1.25, 0.13], [1.25, 0.15], [1.42, 0.15],
  [1.5, 0.1], [1.5, -0.1], [1.42, -0.15], [1.25, -0.15], [1.25, -0.13], [0.5, -0.13],
  [0.5, -0.17], [0.2, -0.17], [0.2, 0.17],
].map(([x, y]) => new THREE.Vector2(x, y));

function Plate({ y, accent = false }: { y: number; accent?: boolean }) {
  const geometry = useMemo(() => new THREE.LatheGeometry(PLATE_PROFILE, 96), []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <group position={[0, y, 0]}>
      <mesh geometry={geometry}>
        <meshPhysicalMaterial color={accent ? "#1a2f9e" : "#141926"} metalness={0.92} roughness={0.28} clearcoat={0.6} clearcoatRoughness={0.25} />
      </mesh>
      {/* glowing inlay rings on both faces */}
      {[0.157, -0.157].map((h) => (
        <mesh key={h} position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.34, 0.014, 12, 128]} />
          <meshStandardMaterial color="#2048f5" emissive="#2048f5" emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function Barbell() {
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const reduce = useReducedMotion();

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g || reduce) return;
    const t = state.clock.elapsedTime;
    const scroll = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.4);
    const ease = 1 - Math.pow(0.001, dt); // frame-rate independent smoothing
    const targetY = -0.65 + Math.sin(t * 0.35) * 0.18 + pointer.current.x * 0.45 + scroll * 1.1;
    const targetX = pointer.current.y * 0.25 + scroll * 0.35;
    g.rotation.y += (targetY - g.rotation.y) * ease;
    g.rotation.x += (targetX - g.rotation.x) * ease;
    g.position.y += (-scroll * 0.9 - g.position.y) * ease;
  });

  return (
    <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.6} enabled={!reduce}>
      <group rotation={[0, 0, 0.2]} scale={0.56}>
        <group ref={group} rotation={[0, -0.65, 0]}>
          {/* inner group lays the bar (local Y) along X */}
          <group rotation={[0, 0, Math.PI / 2]}>
            {/* bar + sleeves */}
            <mesh>
              <cylinderGeometry args={[0.09, 0.09, 8.6, 32]} />
              <meshStandardMaterial color="#aab2c4" metalness={1} roughness={0.22} />
            </mesh>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[0, s * 2.1, 0]}>
                <cylinderGeometry args={[0.19, 0.19, 3.4, 48]} />
                <meshStandardMaterial color="#d4d9e6" metalness={1} roughness={0.16} />
              </mesh>
            ))}
            {/* plates (big accent plate inside, smaller outside) and collars */}
            {[-1, 1].map((s) => (
              <group key={s}>
                <Plate y={s * 1.15} accent />
                <Plate y={s * 1.55} />
                <mesh position={[0, s * 1.88, 0]}>
                  <cylinderGeometry args={[0.3, 0.3, 0.2, 48]} />
                  <meshStandardMaterial color="#e6e9f2" metalness={1} roughness={0.12} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>
    </Float>
  );
}

function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={4} position={[0, 5, 3]} scale={[10, 2, 1]} color="#ffffff" />
      <Lightformer form="rect" intensity={6} position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} color="#4b6bff" />
      <Lightformer form="rect" intensity={3} position={[5, -1, 2]} rotation-y={-Math.PI / 2} scale={[6, 2, 1]} color="#a9bcff" />
      <Lightformer form="ring" intensity={2} position={[0, 0, -6]} scale={8} color="#2048f5" />
    </Environment>
  );
}

/** Hero 3D stage. Renders only while on screen and while the tab is visible. */
export default function BarbellScene() {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 9], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        aria-hidden
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 5, 6]} intensity={1.6} />
        <pointLight position={[-5, -1, 3]} intensity={30} color="#2048f5" />
        <Studio />
        <Barbell />
        <Sparkles count={50} scale={[9, 6, 4]} size={2.4} speed={0.3} opacity={0.55} color="#8fa6ff" />
      </Canvas>
    </div>
  );
}
