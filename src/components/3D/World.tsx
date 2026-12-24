import { ReactNode, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

const BLUE = '#0055FF';
const GAP = 10; // world units between page sections
const held = new Set<string>();

function Key({ label, w = 2, hot, position, rotation }: { label: string; w?: number; hot?: string; position: [number, number, number]; rotation?: [number, number, number] }) {
  const cap = useRef<THREE.Group>(null);
  const mat = useRef<THREE.MeshPhysicalMaterial>(null);
  const map = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256 * (w / 2); c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#fff'; g.font = '800 68px sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(label, c.width / 2, 128);
    return new THREE.CanvasTexture(c);
  }, [label, w]);

  useFrame(() => {
    const down = !!hot && held.has(hot);
    cap.current!.position.z = THREE.MathUtils.lerp(cap.current!.position.z, down ? -0.35 : 0, 0.25);
    mat.current!.emissiveIntensity = down ? 1.6 : 0.12;
  });

  return (
    <group position={position} rotation={rotation}>
      <RoundedBox args={[w + 0.25, 2.25, 0.3]} radius={0.12} position={[0, 0, -0.55]}>
        <meshBasicMaterial color={BLUE} toneMapped={false} />
      </RoundedBox>
      <group ref={cap}>
        <RoundedBox args={[w, 2, 0.9]} radius={0.3} smoothness={6}>
          <meshPhysicalMaterial ref={mat} color="#1b2436" emissive={BLUE} roughness={0.25} metalness={0.5} clearcoat={1} />
        </RoundedBox>
        <mesh position={[0, 0, 0.46]}>
          <planeGeometry args={[w * 0.85, 1.7]} />
          <meshBasicMaterial map={map} transparent toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/** Rippling field of keys that travels with the camera. */
function Floor() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const o = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock, camera }) => {
    let i = 0;
    for (let x = 0; x < 30; x++) for (let z = 0; z < 18; z++) {
      const wave = Math.sin(x * 0.5 + clock.elapsedTime) * Math.cos(z * 0.6 + clock.elapsedTime * 0.7);
      o.position.set((x - 14.5) * 1.15, camera.position.y - 5.5 + wave * 0.45, -z * 1.15);
      o.updateMatrix();
      mesh.current!.setMatrixAt(i++, o.matrix);
    }
    mesh.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, 540]} frustumCulled={false}>
      <boxGeometry args={[0.9, 0.35, 0.9]} />
      <meshStandardMaterial color="#111a30" emissive={BLUE} emissiveIntensity={0.18} roughness={0.3} metalness={0.7} />
    </instancedMesh>
  );
}

/** Places a section's object beside the text on wide screens, above it on narrow ones. */
function Stage({ index, side, children }: { index: number; side: number; children: ReactNode }) {
  const { width, height } = useThree((s) => s.size);
  const narrow = width / height < 1;
  return (
    <group position={[narrow ? 0 : side * 3.3, -index * GAP + (narrow ? 1.9 : 0), 0]} scale={narrow ? 0.5 : Math.min(1, width / height / 1.7)}>
      <Float speed={2} floatIntensity={0.8} rotationIntensity={0.35}>{children}</Float>
    </group>
  );
}

function Spin({ children, speed = 0.25 }: { children: ReactNode; speed?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, d) => { ref.current!.rotation.y += d * speed; ref.current!.rotation.x += d * speed * 0.4; });
  return <group ref={ref}>{children}</group>;
}

function Rig() {
  const mouse = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const move = (e: PointerEvent) => { mouse.current = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 }; };
    const down = (e: KeyboardEvent) => held.add(e.key.toLowerCase());
    const up = (e: KeyboardEvent) => held.delete(e.key.toLowerCase());
    const clear = () => held.clear();
    addEventListener('pointermove', move); addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', clear);
    return () => { removeEventListener('pointermove', move); removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', clear); clear(); };
  }, []);
  useFrame(({ camera }) => {
    const y = -(scrollY / innerHeight) * GAP;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, mouse.current.x * 1.6, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, y - mouse.current.y, 0.08);
    camera.lookAt(0, camera.position.y, 0);
  });
  return null;
}

export default function World() {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 9], fov: 45 }}>
      <color attach="background" args={['#05060A']} />
      <fog attach="fog" args={['#05060A', 10, 26]} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 6]} intensity={2.5} />
      <Rig />
      <pointLight position={[-6, 2, 4]} color={BLUE} intensity={60} />
      <Floor />
      <Sparkles count={350} scale={[22, 60, 10]} position={[0, -20, -2]} size={3} speed={0.4} color="#7FA6FF" />

      <Stage index={0} side={1}>
        <group rotation={[-0.35, -0.4, 0.08]}>
          <Key label="CTRL" hot="control" position={[-1.25, 1.2, 0]} />
          <Key label="ALT" hot="alt" position={[1.25, 1.2, 0.4]} />
          <Key label="CREW" hot="c" w={4.5} position={[0, -1.3, 0.8]} />
        </group>
      </Stage>
      <Stage index={1} side={-1}>
        <Spin>
          <mesh><icosahedronGeometry args={[2.4, 2]} /><meshBasicMaterial color={BLUE} wireframe /></mesh>
          <points><icosahedronGeometry args={[2.45, 3]} /><pointsMaterial size={0.09} color="#fff" /></points>
          <mesh><icosahedronGeometry args={[1.1, 0]} /><meshStandardMaterial color="#5B8CFF" emissive={BLUE} emissiveIntensity={1.2} flatShading /></mesh>
        </Spin>
      </Stage>
      <Stage index={2} side={1}>
        <group rotation={[0, -0.45, 0]}>
          {[0, 1, 2].map((i) => (
            <group key={i} position={[i * 0.55 - 0.5, i * 0.55 - 0.5, i * 1.1 - 1]}>
              <RoundedBox args={[3.8, 2.4, 0.08]} radius={0.04}><meshPhysicalMaterial color="#5B8CFF" transparent opacity={0.22} roughness={0.1} clearcoat={1} /></RoundedBox>
              {[0.7, 0.2, -0.3].map((y, j) => (
                <mesh key={y} position={[-0.5 + j * 0.2, y, 0.07]}><boxGeometry args={[2.2 - j * 0.4, 0.18, 0.04]} /><meshBasicMaterial color={j ? '#5B8CFF' : '#fff'} /></mesh>
              ))}
            </group>
          ))}
        </group>
      </Stage>
      <Stage index={3} side={-1}>
        <Spin speed={0.5}>
          <mesh><torusKnotGeometry args={[1.5, 0.42, 180, 24]} /><meshPhysicalMaterial color={BLUE} roughness={0.12} metalness={0.9} clearcoat={1} emissive={BLUE} emissiveIntensity={0.2} /></mesh>
        </Spin>
      </Stage>
      <group position={[0, -4 * GAP + 1.9, -1]}>
        <Float speed={2}><Key label="ENTER ↵" hot="enter" w={5} position={[0, 0, 0]} rotation={[-0.4, 0, 0]} /></Float>
      </group>
    </Canvas>
  );
}
