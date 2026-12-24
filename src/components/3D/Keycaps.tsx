import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

function Key({ label, x }: { label: string; x: number }) {
  const ref = useRef<THREE.Group>(null);
  const [down, setDown] = useState(false);
  const texture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#F5F7FA';
    g.font = '700 64px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(label, 128, 128);
    return new THREE.CanvasTexture(c);
  }, [label]);

  useFrame(({ clock, pointer }) => {
    const k = ref.current!;
    k.position.y = Math.sin(clock.elapsedTime + x) * 0.08 - (down ? 0.25 : 0);
    k.rotation.x = 0.75 - pointer.y * 0.15;
    k.rotation.y = pointer.x * 0.25;
  });

  return (
    <group ref={ref} position={[x, 0, 0]} onPointerOver={() => setDown(true)} onPointerOut={() => setDown(false)}>
      <RoundedBox args={[1.5, 1.5, 0.7]} radius={0.18}>
        <meshStandardMaterial color={down ? '#0055FF' : '#151A24'} roughness={0.35} metalness={0.4} />
      </RoundedBox>
      <mesh position={[0, 0, 0.36]}>
        <planeGeometry args={[1.3, 1.3]} />
        <meshBasicMaterial map={texture} transparent />
      </mesh>
    </group>
  );
}

export default function Keycaps() {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    o.observe(box.current!);
    return () => o.disconnect();
  }, []);
  return (
    <div ref={box} className="h-full w-full" aria-hidden="true">
      <Canvas dpr={[1, 1.5]} frameloop={visible ? 'always' : 'never'} camera={{ position: [0, 0, 7], fov: 45 }}
        onCreated={({ camera, size }) => { camera.position.z = Math.max(7, 7 * (1.7 / (size.width / size.height))); }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[3, 4, 5]} intensity={2} />
        <pointLight position={[-4, -2, 3]} color="#0055FF" intensity={30} />
        <Key label="CTRL" x={-1.8} />
        <Key label="ALT" x={0} />
        <Key label="CREW" x={1.8} />
      </Canvas>
    </div>
  );
}
