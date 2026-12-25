import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

type V = [number, number, number];
const Y = '#FFC928', W = '#F2F4F1', G = '#3A3C43';
const Mat = ({ c }: { c: string }) => <meshStandardMaterial color={c} roughness={0.35} metalness={0.4} />;
const Box = ({ s, p, c, r = 0.1 }: { s: V; p: V; c: string; r?: number }) => (
  <RoundedBox args={s} position={p} radius={Math.min(r, Math.min(...s) / 2.1)}><Mat c={c} /></RoundedBox>
);
const Ball = ({ p, c, r = 0.25 }: { p: V; c: string; r?: number }) => (
  <mesh position={p}><sphereGeometry args={[r, 24, 24]} /><Mat c={c} /></mesh>
);

function Link3D({ a, b }: { a: V; b: V }) {
  const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  return <mesh position={from.clone().add(to).multiplyScalar(0.5)} quaternion={q}><cylinderGeometry args={[0.035, 0.035, from.distanceTo(to), 8]} /><Mat c={G} /></mesh>;
}

const nodes: V[] = [[-2, 1.2, 0], [-2, -1.2, 0.4], [0, 1.8, -0.4], [0, 0, 0.6], [0, -1.8, -0.2], [2, 0.8, 0], [2, -0.9, 0.3]];
const edges = [[0, 2], [0, 3], [1, 3], [1, 4], [2, 5], [3, 5], [3, 6], [4, 6]];

function Gear({ p, r, c, dir }: { p: V; r: number; c: string; dir: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, d) => { ref.current!.rotation.z += d * dir / r; });
  return (
    <group ref={ref} position={p}>
      <mesh><torusGeometry args={[r, r * 0.22, 16, 48]} /><Mat c={c} /></mesh>
      {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return (
        <mesh key={i} position={[Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3, 0]} rotation={[0, 0, a]}><boxGeometry args={[r * 0.3, r * 0.28, r * 0.35]} /><Mat c={c} /></mesh>
      ); })}
      <Ball p={[0, 0, 0]} c={W} r={r * 0.28} />
    </group>
  );
}

const models = [
  <>{nodes.map((n, i) => <Ball key={i} p={n} c={i === 3 ? Y : W} r={i === 3 ? 0.55 : 0.3} />)}{edges.map(([a, b]) => <Link3D key={`${a}${b}`} a={nodes[a]} b={nodes[b]} />)}</>,
  <><Box s={[3.2, 1.9, 0.6]} p={[-0.5, 0.6, 0]} c={Y} r={0.3} /><Box s={[2.6, 1.4, 0.6]} p={[0.8, -1.1, 0.7]} c={W} r={0.3} />{[-1.3, -0.5, 0.3].map((x) => <Ball key={x} p={[x, 0.6, 0.4]} c="#1C1D20" r={0.22} />)}</>,
  <><Box s={[4.6, 3, 0.25]} p={[0, 0, 0]} c={G} /><Box s={[4.3, 0.45, 0.12]} p={[0, 1.1, 0.2]} c={W} /><Box s={[2, 1.6, 0.3]} p={[-1, -0.25, 0.45]} c={Y} /><Box s={[1.8, 0.7, 0.3]} p={[1.1, 0.2, 0.7]} c={W} /><Box s={[1.8, 0.7, 0.3]} p={[1.1, -0.7, 0.35]} c={W} /></>,
  <><Box s={[2.2, 4.2, 0.35]} p={[0, 0, 0]} c={G} r={0.17} /><Box s={[1.9, 3.8, 0.1]} p={[0, 0, 0.2]} c="#17181B" />{[1.1, 0, -1.1].map((y, i) => <Box key={y} s={[1.5, 0.85, 0.2]} p={[i === 1 ? 0.6 : 0, y, 0.5]} c={i === 1 ? Y : W} />)}</>,
  <>{[1.3, 0, -1.3].map((y, i) => <group key={y} position={[0, y, 0]}><mesh><cylinderGeometry args={[1.7, 1.7, 0.95, 48]} /><Mat c={i === 1 ? Y : G} /></mesh><mesh position={[0, 0.5, 0]}><cylinderGeometry args={[1.72, 1.72, 0.08, 48]} /><Mat c={W} /></mesh></group>)}</>,
  <><Gear p={[-0.9, -0.3, 0]} r={1.3} c={Y} dir={1} /><Gear p={[1.5, 1.1, 0]} r={0.75} c={W} dir={-1} /><Gear p={[1.4, -1.4, 0]} r={0.6} c={G} dir={-1} /></>,
];

function Stage({ active, still }: { active: number; still: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const [shown, setShown] = useState(active);
  const spin = useRef(0);
  useFrame(({ clock, pointer }, d) => {
    const g = ref.current!;
    const leaving = shown !== active && !still;
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, leaving ? 0 : 1, leaving ? 16 : 7, d));
    spin.current = THREE.MathUtils.damp(spin.current, active * Math.PI * 2, 5, d);
    if (shown !== active && (still || g.scale.x < 0.08)) setShown(active);
    const t = still ? 0 : clock.elapsedTime;
    g.rotation.y = spin.current + Math.sin(t * 0.6) * 0.35 + pointer.x * 0.4;
    g.rotation.x = 0.15 - pointer.y * 0.2;
    g.position.y = Math.sin(t) * 0.12;
  });
  return <group ref={ref}>{models[shown]}</group>;
}

export default function ServiceModel(props: { active: number; still: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} className="h-full w-full">
      <Canvas dpr={[1, 1.25]} frameloop={visible ? 'always' : 'never'} camera={{ position: [0, 0, 10], fov: 40 }}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[4, 6, 6]} intensity={2.2} />
        <pointLight position={[-5, -3, 3]} intensity={30} />
        <Stage {...props} />
      </Canvas>
    </div>
  );
}
