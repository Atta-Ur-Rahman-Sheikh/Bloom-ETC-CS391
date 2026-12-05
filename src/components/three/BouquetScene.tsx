"use client";
/**
 * Cartoon 3D bouquet: procedural flowers with cel shading and ink outlines.
 * Heads spring in when added and glide to new spots when the bouquet changes.
 */
import { createContext, useContext, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Outlines } from "@react-three/drei";
import * as THREE from "three";
import type { FlowerType, Head } from "@/lib/bouquet3d";

const INK = "#1d1626";
const STEM = "#3fae5a";
const LEAF = "#52c46e";

// Shared geometry, made once.
const SPHERE = new THREE.SphereGeometry(1, 20, 14);
const ICO = new THREE.IcosahedronGeometry(1, 1);
const DISC = new THREE.CylinderGeometry(1, 1, 1, 20);
const STEM_GEO = new THREE.CylinderGeometry(0.025, 0.03, 1, 6);
STEM_GEO.translate(0, 0.5, 0); // pivot at the bottom
const CONE = new THREE.CylinderGeometry(0.78, 0.07, 1.45, 7, 1, true); // 7 faces: folded paper

const GradientCtx = createContext<THREE.Texture | null>(null);

function useToonGradient() {
  return useMemo(() => {
    const tex = new THREE.DataTexture(new Uint8Array([70, 160, 255]), 3, 1, THREE.RedFormat);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.needsUpdate = true;
    return tex;
  }, []);
}

function shade(hex: string, amt: number) {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l + amt)));
  return `#${c.getHexString()}`;
}

type BlobProps = {
  color: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale: [number, number, number] | number;
  geometry?: THREE.BufferGeometry;
  outline?: number;
  side?: THREE.Side;
};

/** One toon-shaded mesh with an ink outline. */
function Blob({ color, position, rotation, scale, geometry = SPHERE, outline = 0.09, side }: BlobProps) {
  const gradient = useContext(GradientCtx);
  return (
    <mesh geometry={geometry} position={position} rotation={rotation} scale={scale}>
      <meshToonMaterial color={color} gradientMap={gradient} side={side} />
      {outline > 0 && <Outlines thickness={outline} color={INK} />}
    </mesh>
  );
}

function Ring({ n, children }: { n: number; children: (i: number) => React.ReactNode }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} rotation={[0, (i / n) * Math.PI * 2, 0]}>
          {children(i)}
        </group>
      ))}
    </>
  );
}

/** A flower head facing +Y. */
function FlowerHead({ type, hex }: { type: FlowerType; hex: string }) {
  switch (type) {
    case "sunflower":
      return (
        <group>
          <Ring n={12}>{() => <Blob color={hex} position={[0, 0, 0.2]} rotation={[0.2, 0, 0]} scale={[0.055, 0.018, 0.11]} outline={0.15} />}</Ring>
          <Blob color="#6b3f1d" geometry={DISC} position={[0, 0.02, 0]} scale={[0.13, 0.05, 0.13]} outline={0.05} />
        </group>
      );
    case "lily":
      return (
        <group>
          <Ring n={6}>{() => <Blob color={hex} position={[0, 0.04, 0.13]} rotation={[-0.55, 0, 0]} scale={[0.06, 0.02, 0.17]} outline={0.14} />}</Ring>
          <Ring n={3}>{() => <Blob color="#ff9a3d" position={[0, 0.13, 0.04]} scale={0.022} outline={0.3} />}</Ring>
          <Blob color="#ffe27a" position={[0, 0.04, 0]} scale={0.04} outline={0.2} />
        </group>
      );
    case "carnation":
      return (
        <group>
          <Ring n={9}>{() => <Blob color={hex} position={[0, 0, 0.12]} rotation={[0.35, 0, 0]} scale={[0.08, 0.035, 0.08]} outline={0.14} />}</Ring>
          <Blob color={shade(hex, -0.06)} geometry={ICO} position={[0, 0.05, 0]} scale={[0.12, 0.09, 0.12]} outline={0.08} />
        </group>
      );
    case "daisy":
      return (
        <group>
          <Ring n={16}>{() => <Blob color={hex} position={[0, 0, 0.14]} rotation={[0.1, 0, 0]} scale={[0.026, 0.012, 0.09]} outline={0.25} />}</Ring>
          <Blob color={shade(hex, -0.2)} position={[0, 0.02, 0]} scale={[0.07, 0.04, 0.07]} outline={0.12} />
        </group>
      );
    case "filler":
      return (
        <group>
          {[[0, 0, 0], [0.08, -0.02, 0.04], [-0.07, -0.03, 0.05], [0.03, -0.04, -0.08], [-0.05, 0.01, -0.06], [0.1, -0.06, -0.03], [-0.1, -0.07, 0]].map((p, i) => (
            <Blob key={i} color={hex} position={p as [number, number, number]} scale={0.035} outline={0.25} />
          ))}
        </group>
      );
    default: // rose
      return (
        <group>
          <Ring n={6}>{() => <Blob color={hex} position={[0, -0.01, 0.15]} rotation={[0.55, 0, 0]} scale={[0.12, 0.12, 0.05]} outline={0.12} />}</Ring>
          <Ring n={4}>{() => <Blob color={shade(hex, -0.04)} position={[0, 0.03, 0.075]} rotation={[-0.15, 0, 0]} scale={[0.095, 0.11, 0.045]} outline={0.14} />}</Ring>
          <Blob color={shade(hex, -0.1)} position={[0, 0.06, 0]} scale={[0.07, 0.08, 0.07]} outline={0.18} />
        </group>
      );
  }
}

const UP = new THREE.Vector3(0, 1, 0);
const BASE: [number, number, number] = [0, -1.05, 0];

/** Where each head sits: spread on a dome above the wrap. */
function layout(n: number) {
  const out: { quat: THREE.Quaternion; len: number }[] = [];
  const maxAngle = n <= 1 ? 0 : Math.min(0.95, Math.max(0.3, Math.acos(1 - n * 0.0095)));
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const t = n <= 1 ? 0 : (i + 0.5) / n;
    const phi = Math.acos(1 - t * (1 - Math.cos(maxAngle)));
    const theta = i * golden;
    const dir = new THREE.Vector3(Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta));
    const len = 1.4 + (((i * 37) % 10) / 10 - 0.5) * 0.14 - phi * 0.12;
    out.push({ quat: new THREE.Quaternion().setFromUnitVectors(UP, dir), len });
  }
  return out;
}

/** A stem + head that springs in and glides to its target. */
function Stem({ head, target, scale }: { head: Head; target: { quat: THREE.Quaternion; len: number }; scale: number }) {
  const pivot = useRef<THREE.Group>(null);
  const bloom = useRef<THREE.Group>(null);
  const stem = useRef<THREE.Mesh>(null);
  const s = useRef({ v: 0, x: 0 });

  useFrame((_, dt) => {
    const k = Math.min(1, dt * 7);
    if (pivot.current) pivot.current.quaternion.slerp(target.quat, k);
    // springy bloom
    const sp = s.current;
    sp.v += (scale - sp.x) * 0.22;
    sp.v *= 0.72;
    sp.x += sp.v;
    if (bloom.current) {
      bloom.current.position.y += (target.len - bloom.current.position.y) * k;
      bloom.current.scale.setScalar(Math.max(0.001, sp.x));
    }
    if (stem.current && bloom.current) stem.current.scale.y = bloom.current.position.y;
  });

  const gradient = useContext(GradientCtx);
  return (
    <group ref={pivot} position={BASE}>
      <mesh ref={stem} geometry={STEM_GEO}>
        <meshToonMaterial color={STEM} gradientMap={gradient} />
      </mesh>
      <group ref={bloom} position={[0, target.len, 0]} scale={0.001}>
        <FlowerHead type={head.type} hex={head.hex} />
      </group>
    </group>
  );
}

function Wrap({ color }: { color: string }) {
  const gradient = useContext(GradientCtx);
  return (
    <group>
      <Blob
        color={color}
        geometry={CONE}
        position={[0, -1.02, 0]}
        scale={1}
        outline={0.03}
        side={THREE.DoubleSide}
      />
      {/* leaves peeking over the rim */}
      <Ring n={6}>
        {(i) => <Blob color={i % 2 ? LEAF : shade(LEAF, -0.08)} position={[0, -0.28, 0.55]} rotation={[-0.9, 0, 0]} scale={[0.13, 0.025, 0.32]} outline={0.12} />}
      </Ring>
      {/* ribbon + bow */}
      <group position={[0, -1.32, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.2, 0.045, 10, 24]} />
          <meshToonMaterial color="#ff5c93" gradientMap={gradient} />
          <Outlines thickness={0.02} color={INK} />
        </mesh>
        <group position={[0, 0.02, 0.22]}>
          <Blob color="#ff5c93" position={[-0.12, 0.04, 0]} rotation={[0, 0, 0.5]} scale={[0.13, 0.07, 0.04]} outline={0.12} />
          <Blob color="#ff5c93" position={[0.12, 0.04, 0]} rotation={[0, 0, -0.5]} scale={[0.13, 0.07, 0.04]} outline={0.12} />
          <Blob color="#e93d7a" position={[-0.06, -0.14, 0]} rotation={[0, 0, 0.25]} scale={[0.035, 0.13, 0.025]} outline={0.15} />
          <Blob color="#e93d7a" position={[0.06, -0.14, 0]} rotation={[0, 0, -0.25]} scale={[0.035, 0.13, 0.025]} outline={0.15} />
          <Blob color="#e93d7a" scale={0.05} outline={0.2} />
        </group>
      </group>
    </group>
  );
}

function Bouquet({ heads, wrap }: { heads: Head[]; wrap: string }) {
  const group = useRef<THREE.Group>(null);
  const targets = useMemo(() => layout(heads.length), [heads.length]);
  const scale = heads.length > 22 ? 0.85 : 1;
  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime();
    group.current.rotation.z = Math.sin(t * 0.9) * 0.035;
    group.current.position.y = Math.sin(t * 1.3) * 0.03;
  });
  return (
    <group ref={group}>
      <Wrap color={wrap} />
      {heads.map((h, i) => (
        <Stem key={i} head={h} target={targets[i]} scale={scale} />
      ))}
    </group>
  );
}

export type BouquetSceneProps = {
  heads: Head[];
  wrap?: string;
  autoRotate?: boolean;
  zoom?: boolean;
};

export default function BouquetScene({ heads, wrap = "#e7b98a", autoRotate = true, zoom = true }: BouquetSceneProps) {
  const gradient = useToonGradient();
  return (
    <Canvas camera={{ position: [0, 0.5, 4.1], fov: 38 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
      <GradientCtx.Provider value={gradient}>
        <ambientLight intensity={1.1} />
        <directionalLight position={[3, 5, 4]} intensity={1.8} />
        <directionalLight position={[-4, 2, -2]} intensity={0.4} />
        <group position={[0, 0.25, 0]}>
          <Bouquet heads={heads} wrap={wrap} />
        </group>
        {/* flat cartoon shadow */}
        <mesh position={[0, -1.55, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.55, 32]} />
          <meshBasicMaterial color={INK} transparent opacity={0.16} />
        </mesh>
        <OrbitControls
          enablePan={false}
          enableZoom={zoom}
          minDistance={2.6}
          maxDistance={6}
          minPolarAngle={0.5}
          maxPolarAngle={1.9}
          autoRotate={autoRotate}
          autoRotateSpeed={1.6}
          target={[0, -0.15, 0]}
        />
      </GradientCtx.Provider>
    </Canvas>
  );
}
