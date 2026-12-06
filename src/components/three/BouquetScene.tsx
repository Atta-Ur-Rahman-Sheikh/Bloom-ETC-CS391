"use client";
/**
 * Cartoon 3D bouquet: procedural flowers with cel shading and ink outlines.
 * Heads and extras spring in when added and glide to new spots when the bouquet changes.
 */
import { createContext, useContext, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Outlines } from "@react-three/drei";
import * as THREE from "three";
import type { ExtraKind, FlowerType, Head } from "@/lib/bouquet3d";

const INK = "#1d1626";
const STEM = "#3a9d52";
const LEAF = "#4fbf6a";
const EUCALYPTUS = "#8cc7a1";

// Shared geometry, made once.
const SPHERE = new THREE.SphereGeometry(1, 22, 16);
const ICO = new THREE.IcosahedronGeometry(1, 1);
const DISC = new THREE.CylinderGeometry(1, 1, 1, 22);
const BOX = new THREE.BoxGeometry(1, 1, 1);
const STEM_GEO = new THREE.CylinderGeometry(0.022, 0.028, 1, 6);
STEM_GEO.translate(0, 0.5, 0); // pivot at the bottom
const LINE_GEO = new THREE.CylinderGeometry(0.006, 0.006, 1, 4);
LINE_GEO.translate(0, 0.5, 0);
/** Folded paper: few faces with flat normals so each fold catches the light differently. */
function folded(top: number, bottom: number, h: number, faces: number) {
  const g = new THREE.CylinderGeometry(top, bottom, h, faces, 1, true).toNonIndexed();
  g.computeVertexNormals();
  return g;
}
const CONE = folded(0.8, 0.08, 1.45, 8);
const TISSUE = folded(0.9, 0.3, 0.7, 10);

const GradientCtx = createContext<THREE.Texture | null>(null);

function useToonGradient() {
  return useMemo(() => {
    const tex = new THREE.DataTexture(new Uint8Array([90, 150, 210, 255]), 4, 1, THREE.RedFormat);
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

type V3 = [number, number, number];
type BlobProps = {
  color: string;
  position?: V3;
  rotation?: V3;
  scale: V3 | number;
  geometry?: THREE.BufferGeometry;
  outline?: number;
  side?: THREE.Side;
};

/** One toon-shaded mesh with an ink outline. */
function Blob({ color, position, rotation, scale, geometry = SPHERE, outline = 0.08, side }: BlobProps) {
  const gradient = useContext(GradientCtx);
  return (
    <mesh geometry={geometry} position={position} rotation={rotation} scale={scale}>
      <meshToonMaterial color={color} gradientMap={gradient} side={side} />
      {outline > 0 && <Outlines thickness={outline} color={INK} />}
    </mesh>
  );
}

function Ring({ n, offset = 0, children }: { n: number; offset?: number; children: (i: number) => React.ReactNode }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} rotation={[0, ((i + offset) / n) * Math.PI * 2, 0]}>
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
          <Ring n={12}>{() => <Blob color={shade(hex, -0.05)} position={[0, -0.01, 0.19]} rotation={[0.3, 0, 0]} scale={[0.05, 0.016, 0.11]} outline={0.14} />}</Ring>
          <Ring n={12} offset={0.5}>{() => <Blob color={hex} position={[0, 0.01, 0.18]} rotation={[0.15, 0, 0]} scale={[0.05, 0.016, 0.105]} outline={0.14} />}</Ring>
          <Blob color="#6b3f1d" geometry={DISC} position={[0, 0.03, 0]} scale={[0.13, 0.05, 0.13]} outline={0.05} />
          <Blob color="#8a5527" position={[0, 0.06, 0]} scale={[0.09, 0.025, 0.09]} outline={0} />
        </group>
      );
    case "lily":
      return (
        <group>
          <Ring n={3}>{() => <Blob color={shade(hex, -0.04)} position={[0, 0.02, 0.14]} rotation={[-0.4, 0, 0]} scale={[0.065, 0.02, 0.18]} outline={0.13} />}</Ring>
          <Ring n={3} offset={0.5}>{() => <Blob color={hex} position={[0, 0.05, 0.13]} rotation={[-0.65, 0, 0]} scale={[0.06, 0.02, 0.17]} outline={0.13} />}</Ring>
          <Ring n={5}>{() => <Blob color="#e0782e" position={[0, 0.15, 0.035]} scale={[0.014, 0.024, 0.014]} outline={0.35} />}</Ring>
          <Blob color="#ffe27a" position={[0, 0.05, 0]} scale={0.04} outline={0.2} />
        </group>
      );
    case "carnation":
      return (
        <group>
          <Ring n={10}>{() => <Blob color={shade(hex, -0.04)} position={[0, -0.01, 0.12]} rotation={[0.45, 0, 0]} scale={[0.075, 0.03, 0.075]} outline={0.13} />}</Ring>
          <Ring n={8} offset={0.5}>{() => <Blob color={hex} position={[0, 0.03, 0.08]} rotation={[0.2, 0, 0]} scale={[0.065, 0.03, 0.065]} outline={0.14} />}</Ring>
          <Blob color={shade(hex, 0.04)} geometry={ICO} position={[0, 0.06, 0]} scale={[0.08, 0.06, 0.08]} outline={0.1} />
        </group>
      );
    case "daisy":
      return (
        <group>
          <Ring n={16}>{() => <Blob color={hex} position={[0, 0, 0.14]} rotation={[0.12, 0, 0]} scale={[0.024, 0.011, 0.09]} outline={0.24} />}</Ring>
          <Blob color={hex === "#fffdf8" || hex.toLowerCase() === "#ffffff" ? "#ffd23f" : shade(hex, -0.22)} position={[0, 0.025, 0]} scale={[0.065, 0.04, 0.065]} outline={0.12} />
        </group>
      );
    case "filler":
      return (
        <group>
          {[[0, 0, 0], [0.08, -0.02, 0.04], [-0.07, -0.03, 0.05], [0.03, -0.04, -0.08], [-0.05, 0.01, -0.06], [0.1, -0.06, -0.03], [-0.1, -0.07, 0], [0.02, 0.05, 0.03]].map((p, i) => (
            <Blob key={i} color={hex} position={p as V3} scale={0.032} outline={0.25} />
          ))}
        </group>
      );
    default: // rose: three layers of cupped petals around a bud
      return (
        <group>
          <Ring n={5}>{() => <Blob color={shade(hex, -0.06)} position={[0, -0.03, 0.15]} rotation={[0.75, 0, 0]} scale={[0.12, 0.11, 0.04]} outline={0.11} />}</Ring>
          <Ring n={5} offset={0.5}>{() => <Blob color={hex} position={[0, 0.01, 0.1]} rotation={[0.3, 0, 0]} scale={[0.1, 0.11, 0.04]} outline={0.12} />}</Ring>
          <Ring n={3} offset={0.2}>{() => <Blob color={shade(hex, 0.03)} position={[0, 0.05, 0.05]} rotation={[-0.15, 0, 0]} scale={[0.07, 0.09, 0.035]} outline={0.15} />}</Ring>
          <Blob color={shade(hex, -0.08)} position={[0, 0.08, 0]} scale={[0.05, 0.06, 0.05]} outline={0.2} />
        </group>
      );
  }
}

const UP = new THREE.Vector3(0, 1, 0);
const BASE: V3 = [0, -1.05, 0];

/** Where each head sits: spread on a dome above the wrap, with a little natural variety. */
function layout(n: number) {
  const out: { quat: THREE.Quaternion; len: number; spin: number; size: number }[] = [];
  const maxAngle = n <= 1 ? 0 : Math.min(0.95, Math.max(0.3, Math.acos(1 - n * 0.0095)));
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const t = n <= 1 ? 0 : (i + 0.5) / n;
    const phi = Math.acos(1 - t * (1 - Math.cos(maxAngle)));
    const theta = i * golden;
    const dir = new THREE.Vector3(Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta));
    const len = 1.4 + (((i * 37) % 10) / 10 - 0.5) * 0.16 - phi * 0.12;
    out.push({
      quat: new THREE.Quaternion().setFromUnitVectors(UP, dir),
      len,
      spin: ((i * 53) % 360) * (Math.PI / 180),
      size: 0.92 + ((i * 29) % 10) * 0.018,
    });
  }
  return out;
}

/** Springy 0→1 scale, so new things pop in. */
function useSpring(target: number) {
  const s = useRef({ v: 0, x: 0 });
  return () => {
    const sp = s.current;
    sp.v += (target - sp.x) * 0.2;
    sp.v *= 0.7;
    sp.x += sp.v;
    return Math.max(0.001, sp.x);
  };
}

/** A stem + head that springs in and glides to its target. */
function Stem({ head, target, scale }: { head: Head; target: ReturnType<typeof layout>[number]; scale: number }) {
  const pivot = useRef<THREE.Group>(null);
  const bloom = useRef<THREE.Group>(null);
  const stem = useRef<THREE.Mesh>(null);
  const spring = useSpring(scale * target.size);

  useFrame((_, dt) => {
    const k = Math.min(1, dt * 7);
    if (pivot.current) pivot.current.quaternion.slerp(target.quat, k);
    if (bloom.current) {
      bloom.current.position.y += (target.len - bloom.current.position.y) * k;
      bloom.current.scale.setScalar(spring());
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
        <group rotation={[0, target.spin, 0]}>
          <FlowerHead type={head.type} hex={head.hex} />
        </group>
      </group>
    </group>
  );
}

/** Eucalyptus sprigs poking out between the flowers. */
function Greenery({ count }: { count: number }) {
  const sprigs = Math.min(7, Math.max(3, Math.round(count / 2.5)));
  return (
    <Ring n={sprigs} offset={0.3}>
      {(i) => (
        <group position={BASE} rotation={[0.62 + (i % 2) * 0.12, 0, 0]}>
          <Blob color={STEM} geometry={STEM_GEO} scale={[1, 1.32, 1]} outline={0} />
          {[0.75, 0.92, 1.08, 1.22].map((y, j) => (
            <group key={j} position={[0, y, 0]} rotation={[0, j * 1.3, 0]}>
              <Blob color={j % 2 ? EUCALYPTUS : shade(EUCALYPTUS, -0.06)} position={[0.055, 0, 0]} rotation={[0, 0, -0.5]} scale={[0.05, 0.012, 0.045]} outline={0.18} />
              <Blob color={EUCALYPTUS} position={[-0.055, 0, 0]} rotation={[0, 0, 0.5]} scale={[0.05, 0.012, 0.045]} outline={0.18} />
            </group>
          ))}
        </group>
      )}
    </Ring>
  );
}

function Wrap({ color }: { color: string }) {
  const gradient = useContext(GradientCtx);
  const tissue = shade(color, 0.22);
  return (
    <group>
      {/* tissue paper inside, with a ruffled rim */}
      <Blob color={tissue} geometry={TISSUE} position={[0, -0.6, 0]} scale={1} outline={0.02} side={THREE.DoubleSide} />
      <Ring n={14}>
        {(i) => <Blob color={i % 2 ? tissue : shade(tissue, -0.05)} position={[0, -0.27, 0.84]} rotation={[-0.35, 0, 0]} scale={[0.19, 0.055, 0.022]} outline={0.12} />}
      </Ring>
      {/* outer folded paper */}
      <Blob color={color} geometry={CONE} position={[0, -1.02, 0]} scale={1} outline={0.03} side={THREE.DoubleSide} />
      {/* leaves peeking over the rim */}
      <Ring n={7} offset={0.25}>
        {(i) => <Blob color={i % 2 ? LEAF : shade(LEAF, -0.08)} position={[0, -0.22, 0.6]} rotation={[-1.0, 0, 0]} scale={[0.12, 0.022, 0.3]} outline={0.12} />}
      </Ring>
      {/* ribbon + bow */}
      <group position={[0, -1.32, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.2, 0.045, 10, 24]} />
          <meshToonMaterial color="#ff5c93" gradientMap={gradient} />
          <Outlines thickness={0.02} color={INK} />
        </mesh>
        <group position={[0, 0.02, 0.22]}>
          <Blob color="#ff5c93" position={[-0.13, 0.05, 0]} rotation={[0, 0, 0.5]} scale={[0.14, 0.075, 0.045]} outline={0.11} />
          <Blob color="#ff5c93" position={[0.13, 0.05, 0]} rotation={[0, 0, -0.5]} scale={[0.14, 0.075, 0.045]} outline={0.11} />
          <Blob color="#e93d7a" position={[-0.06, -0.15, 0]} rotation={[0, 0, 0.25]} scale={[0.035, 0.14, 0.025]} outline={0.15} />
          <Blob color="#e93d7a" position={[0.06, -0.15, 0]} rotation={[0, 0, -0.25]} scale={[0.035, 0.14, 0.025]} outline={0.15} />
          <Blob color="#e93d7a" scale={0.055} outline={0.2} />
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
    group.current.rotation.z = Math.sin(t * 0.9) * 0.03;
    group.current.position.y = Math.sin(t * 1.3) * 0.025;
  });
  return (
    <group ref={group}>
      <Wrap color={wrap} />
      {heads.length > 1 && <Greenery count={heads.length} />}
      {heads.map((h, i) => (
        <Stem key={i} head={h} target={targets[i]} scale={scale} />
      ))}
    </group>
  );
}

/* ───────────── Extras ───────────── */

// Floor height inside the bouquet group (which sits 0.25 up), level with the shadow.
const GROUND = -1.8;

function Pop({ children, position, rotation }: { children: React.ReactNode; position: V3; rotation?: V3 }) {
  const ref = useRef<THREE.Group>(null);
  const spring = useSpring(1);
  useFrame(() => ref.current?.scale.setScalar(spring()));
  return (
    <group ref={ref} position={position} rotation={rotation} scale={0.001}>
      {children}
    </group>
  );
}

function HeartShape({ color, scale = 1, outline = 0.12 }: { color: string; scale?: number; outline?: number }) {
  return (
    <group scale={scale}>
      <Blob color={color} position={[-0.05, 0.03, 0]} scale={[0.065, 0.065, 0.03]} outline={outline} />
      <Blob color={color} position={[0.05, 0.03, 0]} scale={[0.065, 0.065, 0.03]} outline={outline} />
      <Blob color={color} position={[0, -0.04, 0]} rotation={[0, 0, Math.PI / 4]} scale={[0.07, 0.07, 0.03]} outline={outline} />
    </group>
  );
}

function Card() {
  return (
    <Pop position={[-0.5, -0.05, 0.55]} rotation={[0, 0.45, -0.15]}>
      <Blob color="#c8a26b" geometry={LINE_GEO} position={[0, -0.75, -0.01]} scale={[3, 0.75, 3]} outline={0} />
      <Blob color="#fffdf8" geometry={BOX} scale={[0.46, 0.32, 0.014]} outline={0.025} />
      <group position={[0, 0.01, 0.012]}>
        <HeartShape color="#ff5c93" scale={1} outline={0.1} />
      </group>
    </Pop>
  );
}

function Chocolates() {
  return (
    <Pop position={[0.78, GROUND + 0.09, 0.35]} rotation={[0, -0.5, 0]}>
      <Blob color="#7a4a2b" geometry={BOX} scale={[0.46, 0.18, 0.36]} outline={0.02} />
      <Blob color="#5b3520" geometry={BOX} position={[0, 0.095, 0]} scale={[0.47, 0.03, 0.37]} outline={0.02} />
      <Blob color="#ffd23f" geometry={BOX} position={[0, 0.01, 0]} scale={[0.07, 0.2, 0.375]} outline={0.02} />
      <Blob color="#ffd23f" geometry={BOX} position={[0, 0.01, 0]} scale={[0.475, 0.2, 0.07]} outline={0.02} />
      <group position={[0, 0.13, 0]}>
        <Blob color="#ffd23f" position={[-0.06, 0.02, 0]} rotation={[0, 0, 0.5]} scale={[0.07, 0.035, 0.03]} outline={0.15} />
        <Blob color="#ffd23f" position={[0.06, 0.02, 0]} rotation={[0, 0, -0.5]} scale={[0.07, 0.035, 0.03]} outline={0.15} />
        <Blob color="#f0b800" scale={0.03} outline={0.25} />
      </group>
    </Pop>
  );
}

function Teddy() {
  const fur = "#c98a55";
  const light = "#f0c9a0";
  return (
    <Pop position={[-0.85, GROUND, 0.3]} rotation={[0, 0.55, 0]}>
      <group scale={1.25}>
        {/* legs */}
        <Blob color={fur} position={[-0.09, 0.06, 0.08]} scale={[0.06, 0.055, 0.08]} outline={0.12} />
        <Blob color={fur} position={[0.09, 0.06, 0.08]} scale={[0.06, 0.055, 0.08]} outline={0.12} />
        {/* body */}
        <Blob color={fur} position={[0, 0.17, 0]} scale={[0.14, 0.15, 0.12]} outline={0.07} />
        <Blob color={light} position={[0, 0.15, 0.08]} scale={[0.08, 0.09, 0.05]} outline={0.1} />
        {/* arms */}
        <Blob color={fur} position={[-0.14, 0.2, 0.04]} rotation={[0, 0, 0.6]} scale={[0.045, 0.08, 0.045]} outline={0.14} />
        <Blob color={fur} position={[0.14, 0.2, 0.04]} rotation={[0, 0, -0.6]} scale={[0.045, 0.08, 0.045]} outline={0.14} />
        {/* head */}
        <group position={[0, 0.4, 0]}>
          <Blob color={fur} scale={[0.13, 0.12, 0.12]} outline={0.07} />
          <Blob color={fur} position={[-0.1, 0.1, 0]} scale={0.045} outline={0.16} />
          <Blob color={fur} position={[0.1, 0.1, 0]} scale={0.045} outline={0.16} />
          <Blob color={light} position={[0, -0.03, 0.1]} scale={[0.055, 0.042, 0.035]} outline={0.12} />
          <Blob color={INK} position={[0, -0.01, 0.135]} scale={[0.018, 0.013, 0.01]} outline={0} />
          <Blob color={INK} position={[-0.045, 0.03, 0.105]} scale={0.014} outline={0} />
          <Blob color={INK} position={[0.045, 0.03, 0.105]} scale={0.014} outline={0} />
          <Blob color="#ff8fb8" position={[-0.075, -0.015, 0.09]} scale={[0.02, 0.012, 0.01]} outline={0} />
          <Blob color="#ff8fb8" position={[0.075, -0.015, 0.09]} scale={[0.02, 0.012, 0.01]} outline={0} />
        </group>
      </group>
    </Pop>
  );
}

function Balloon() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.position.y = Math.sin(t * 1.4) * 0.05;
    ref.current.rotation.z = Math.sin(t * 0.9) * 0.06;
  });
  return (
    <Pop position={[1.05, GROUND, -0.35]}>
      {/* weight on the floor, string up to a gold foil heart */}
      <Blob color="#ffd23f" geometry={DISC} position={[0, 0.03, 0]} scale={[0.07, 0.06, 0.07]} outline={0.12} />
      <Blob color={INK} geometry={LINE_GEO} position={[0, 0.06, 0]} rotation={[0, 0, 0.04]} scale={[0.8, 2.15, 0.8]} outline={0} />
      <group ref={ref}>
        <group position={[-0.08, 2.4, 0]}>
          <HeartShape color="#ffc928" scale={2.9} outline={0.06} />
          <Blob color="#f0b000" position={[0, -0.25, 0]} scale={[0.03, 0.035, 0.03]} outline={0.2} />
          <Blob color="#fff6c9" position={[-0.13, 0.15, 0.08]} scale={[0.04, 0.06, 0.01]} outline={0} />
        </group>
      </group>
    </Pop>
  );
}

function Extras({ extras }: { extras: ExtraKind[] }) {
  return (
    <>
      {extras.includes("card") && <Card />}
      {extras.includes("chocolate") && <Chocolates />}
      {extras.includes("teddy") && <Teddy />}
      {extras.includes("balloon") && <Balloon />}
    </>
  );
}

/** Eases the camera in or out so extras next to the bouquet stay in frame. */
function CameraRig({ distance }: { distance: number }) {
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3 } | null;
  const v = useMemo(() => new THREE.Vector3(), []);
  // Only move while settling after the target distance changes, so the user's own zoom isn't overridden.
  const state = useRef({ goal: distance, settling: false });
  useFrame(({ camera }, dt) => {
    const st = state.current;
    if (st.goal !== distance) {
      st.goal = distance;
      st.settling = true;
    }
    if (!controls || !st.settling) return;
    v.copy(camera.position).sub(controls.target);
    const len = v.length();
    if (Math.abs(len - distance) < 0.01) {
      st.settling = false;
      return;
    }
    v.setLength(len + (distance - len) * Math.min(1, dt * 4));
    camera.position.copy(controls.target).add(v);
  });
  return null;
}

export type BouquetSceneProps = {
  heads: Head[];
  wrap?: string;
  extras?: ExtraKind[];
  autoRotate?: boolean;
  zoom?: boolean;
};

export default function BouquetScene({ heads, wrap = "#e7b98a", extras = [], autoRotate = true, zoom = true }: BouquetSceneProps) {
  const gradient = useToonGradient();
  const wide = extras.some((e) => e === "chocolate" || e === "teddy" || e === "balloon");
  return (
    <Canvas camera={{ position: [0, 0.45, 4.3], fov: 38 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
      <GradientCtx.Provider value={gradient}>
        <hemisphereLight args={["#fff4e6", "#c9b8ff", 0.9]} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 5, 4]} intensity={1.7} />
        <directionalLight position={[-4, 2, -2]} intensity={0.5} color="#ffd9ec" />
        <group position={[0, 0.25, 0]}>
          <Bouquet heads={heads} wrap={wrap} />
          <Extras extras={extras} />
        </group>
        {/* flat cartoon shadow */}
        <mesh position={[0, -1.55, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[wide ? 1.9 : 1, 1, 1]}>
          <circleGeometry args={[0.55, 40]} />
          <meshBasicMaterial color={INK} transparent opacity={0.14} />
        </mesh>
        <CameraRig distance={wide ? 5.7 : 4.3} />
        <OrbitControls
          makeDefault
          enablePan={false}
          enableZoom={zoom}
          minDistance={2.6}
          maxDistance={7}
          minPolarAngle={0.5}
          maxPolarAngle={1.9}
          autoRotate={autoRotate}
          autoRotateSpeed={1.4}
          target={[0, -0.25, 0]}
        />
      </GradientCtx.Provider>
    </Canvas>
  );
}
