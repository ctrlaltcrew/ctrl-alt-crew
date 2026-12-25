import { MutableRefObject, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

const Y = '#FFC928';
const N = 96;
type V = [number, number, number];
type Props = { progress: MutableRefObject<number>; still: boolean };

const arrow = ['......##', '......##', '..#...##', '.##...##', '########', '.##.....', '..#.....'];
const enter = arrow.flatMap((r, y) => [...r].flatMap((c, x) => (c === '#' ? [[(x - 3.5) * 0.5, (6 - y) * 0.5 - 0.3] as const] : [])));

// The same 96 blocks in five shapes: plinth, neural sphere, screen, loop, enter arrow.
const shapes: ((i: number, t: number) => V)[] = [
  (i) => [((i % 6) - 2.5) * 0.62, -2.2 + Math.floor(i / 24) * 0.42, (Math.floor(i / 6) % 4 - 1.5) * 0.62],
  (i, t) => { const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996 + t * 0.25; const s = 2.1 + Math.sin(t * 2 + i) * 0.08; return [Math.cos(a) * r * s, y * s, Math.sin(a) * r * s]; },
  (i, t) => { const x = (i % 12) - 5.5, y = Math.floor(i / 12) - 3.5; return [x * 0.45, y * 0.45, Math.sin(x * 0.6 + y * 0.5 + t * 2) * 0.35]; },
  (i, t) => { const a = (i / N) * Math.PI * 2 + t * 0.3, w = a * 6; return [Math.cos(a) * (2.2 + Math.cos(w) * 0.4), Math.sin(a) * (2.2 + Math.cos(w) * 0.4), Math.sin(w) * 0.5]; },
  (i) => { const [x, y] = enter[i % enter.length]; return [x, y, -Math.floor(i / enter.length) * 0.5]; },
];

function legend(text: string) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#FFFFFF'; g.font = '700 110px Montserrat, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 128);
  return new THREE.CanvasTexture(c);
}

function Cap({ text, position, rotation }: { text: string; position: V; rotation: V }) {
  const map = useMemo(() => legend(text), [text]);
  const key = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  const [down, setDown] = useState(false);
  useFrame((_, d) => {
    const g = key.current!;
    g.position.z = THREE.MathUtils.damp(g.position.z, down ? -0.35 : hover ? 0.5 : 0, 12, d);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, hover ? 1.1 : 1, 12, d));
  });
  return (
    <group position={position} rotation={rotation}>
    <group ref={key} onPointerOver={(e) => { e.stopPropagation(); setHover(true); }} onPointerOut={() => { setHover(false); setDown(false); }} onPointerDown={() => setDown(true)} onPointerUp={() => setDown(false)}>
      <RoundedBox args={[1.9, 1.05, 1.1]} radius={0.2} smoothness={5}>
        <meshStandardMaterial color="#26272C" roughness={0.35} metalness={0.6} />
      </RoundedBox>
      <mesh position={[0, 0, 0.56]}><planeGeometry args={[1.7, 0.85]} /><meshBasicMaterial map={map} transparent toneMapped={false} /></mesh>
    </group>
    </group>
  );
}

/** Soft shaft of light falling from the upper right. */
function Beam() {
  return (
    <mesh position={[2.8, 1.8, -2.5]} rotation={[0, 0, -0.62]}>
      <planeGeometry args={[6, 14]} />
      <shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending}
        vertexShader="varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }"
        fragmentShader="varying vec2 v; void main(){ float w=mix(.5,.16,v.y); float e=smoothstep(w,w*.35,abs(v.x-.5)); gl_FragColor=vec4(.92,.95,1.,e*.16*smoothstep(0.,.35,v.y)); }" />
    </mesh>
  );
}

function Scene({ progress, still }: Props) {
  const blocks = useRef<THREE.InstancedMesh>(null);
  const stage = useRef<THREE.Group>(null);
  const hero = useRef<THREE.Group>(null);
  const p = useRef(progress.current);
  const o = useMemo(() => new THREE.Object3D(), []);
  const { width, height } = useThree((s) => s.size);
  const narrow = width < height;

  useLayoutEffect(() => {
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) blocks.current!.setColorAt(i, c.set(i % 11 === 0 ? Y : i % 7 === 0 ? '#F2F4F1' : '#34363D'));
    blocks.current!.instanceColor!.needsUpdate = true;
  }, []);

  useFrame(({ clock, camera, pointer }, d) => {
    p.current = still ? Math.round(progress.current) : THREE.MathUtils.damp(p.current, progress.current, 3.5, d);
    const a = Math.min(Math.floor(p.current), shapes.length - 2);
    const f = p.current - a;
    const t = still ? 0 : clock.elapsedTime;
    for (let i = 0; i < N; i++) {
      // Each block leaves at its own moment, arcs outward, then lands.
      const k = THREE.MathUtils.smoothstep(f, (i / N) * 0.35, 0.65 + (i / N) * 0.35);
      const from = shapes[a](i, t), to = shapes[a + 1](i, t), burst = Math.sin(k * Math.PI);
      o.position.set(...(from.map((v, j) => v + (to[j] - v) * k) as V));
      o.position.x += Math.sin(i * 12.9) * burst * 1.5;
      o.position.z += Math.cos(i * 7.3) * burst * 2;
      o.rotation.set(burst * 3, burst * (i % 5), 0);
      o.updateMatrix();
      blocks.current!.setMatrixAt(i, o.matrix);
    }
    blocks.current!.instanceMatrix.needsUpdate = true;
    const lift = THREE.MathUtils.smoothstep(p.current, 0, 0.8);
    hero.current!.position.y = lift * 7;
    hero.current!.rotation.y = lift * 2;
    hero.current!.visible = lift < 0.99;
    stage.current!.position.set(narrow ? 0 : 2.8, narrow ? 1.7 : 0, 0);
    stage.current!.scale.setScalar(narrow ? 0.55 : Math.min(1, width / height / 1.6));
    stage.current!.rotation.y = -0.35 + Math.sin(p.current * 1.7) * 0.35 + (still ? 0 : pointer.x * 0.15);
    camera.position.set(Math.sin(p.current * 1.3) * 0.9, 0.5 + Math.sin(p.current * 2) * 0.5 + (still ? 0 : pointer.y * 0.3), 10 - Math.sin(p.current * Math.PI) ** 2 * 1.2);
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <group ref={stage}>
        <instancedMesh ref={blocks} args={[undefined, undefined, N]} frustumCulled={false}>
          <boxGeometry args={[0.38, 0.38, 0.38]} />
          <meshStandardMaterial roughness={0.4} metalness={0.45} />
        </instancedMesh>
        <group ref={hero}>
          <Cap text="CTRL" position={[-0.75, -0.3, 0.3]} rotation={[0, 0.25, 0]} />
          <Cap text="ALT" position={[0.95, 0.15, -0.4]} rotation={[0.1, -0.35, -0.12]} />
          <Cap text="CREW" position={[0.15, 1.2, 0.1]} rotation={[-0.05, 0.1, 0.1]} />
        </group>
      </group>
      <Beam />
      <Sparkles count={70} position={[2.5, 1, 0]} scale={[5, 7, 3]} size={2.2} speed={still ? 0 : 0.25} color="#FFFFFF" />
      <mesh position={[0, 0, -5]}><planeGeometry args={[50, 30]} /><meshStandardMaterial color="#35363A" roughness={1} /></mesh>
      <mesh position={[0, -2.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 20]} />
        <meshStandardMaterial color="#101114" roughness={0.6} metalness={0.4} />
      </mesh>
    </>
  );
}

export default function Room(props: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} className="h-full w-full">
    <Canvas frameloop={visible ? 'always' : 'never'} dpr={1} gl={{ powerPreference: 'high-performance' }} camera={{ position: [0, 0.5, 10], fov: 40 }} eventSource={document.body} eventPrefix="client">
      <color attach="background" args={['#1C1D20']} />
      <fog attach="fog" args={['#1C1D20', 10, 24]} />
      <ambientLight intensity={0.35} />
      <spotLight position={[8, 8, 4]} angle={0.5} penumbra={0.9} intensity={600} color="#FFFFFF" />
      <pointLight position={[-4, 1, 3]} intensity={12} color="#F2F4F1" />
      <Scene {...props} />
    </Canvas>
    </div>
  );
}
