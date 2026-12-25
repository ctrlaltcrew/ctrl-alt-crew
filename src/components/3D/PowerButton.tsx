import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function Button3D({ on, onPress, still }: { on: boolean; onPress: () => void; still: boolean }) {
  const all = useRef<THREE.Group>(null);
  const cap = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  const [hover, setHover] = useState(false);

  useFrame(({ clock, pointer }, d) => {
    const t = still ? 0 : clock.elapsedTime;
    all.current!.rotation.x = THREE.MathUtils.damp(all.current!.rotation.x, 0.95 - pointer.y * 0.25, 4, d);
    all.current!.rotation.z = THREE.MathUtils.damp(all.current!.rotation.z, -pointer.x * 0.25, 4, d);
    all.current!.position.y = Math.sin(t) * 0.1;
    cap.current!.position.y = THREE.MathUtils.damp(cap.current!.position.y, !on ? 0.15 : hover ? 0.75 : 0.55, 14, d);
    glow.current!.color.lerp(new THREE.Color(on ? '#FFC928' : '#3A3B40'), 0.15);
    rings.current!.children.forEach((r, i) => { r.rotation.x = Math.PI / 2 + Math.sin(t * 0.6 + i * 2) * 0.35; r.rotation.y = t * (0.3 + i * 0.15); });
  });

  return (
    <group ref={all} rotation={[0.95, 0, 0]}>
      <mesh><cylinderGeometry args={[1.9, 2.1, 0.6, 64]} /><meshStandardMaterial color="#26272C" roughness={0.3} metalness={0.7} /></mesh>
      <mesh position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.55, 0.07, 16, 80]} /><meshBasicMaterial ref={glow} color="#FFC928" toneMapped={false} /></mesh>
      <group ref={cap} position={[0, 0.55, 0]} onClick={onPress} onPointerOver={() => { setHover(true); document.body.style.cursor = 'pointer'; }} onPointerOut={() => { setHover(false); document.body.style.cursor = ''; }}>
        <mesh><cylinderGeometry args={[1.3, 1.35, 0.6, 64]} /><meshStandardMaterial color="#F2F4F1" roughness={0.35} metalness={0.2} /></mesh>
        <mesh position={[0, 0.32, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.55, 0.09, 16, 64, Math.PI * 1.6]} /><meshBasicMaterial color="#1C1D20" /></mesh>
        <mesh position={[0, 0.32, -0.55]}><boxGeometry args={[0.18, 0.08, 0.6]} /><meshBasicMaterial color="#1C1D20" /></mesh>
      </group>
      <group ref={rings}>
        {[2.6, 3.05].map((r, i) => (<mesh key={r}><torusGeometry args={[r, 0.02, 8, 100]} /><meshBasicMaterial color={i ? '#F2F4F1' : '#FFC928'} transparent opacity={0.45} /></mesh>))}
      </group>
    </group>
  );
}

export default function PowerButton(props: { on: boolean; onPress: () => void; still: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(box.current!);
    return () => { io.disconnect(); document.body.style.cursor = ''; };
  }, []);
  return (
    <div ref={box} className="h-full w-full">
      <Canvas dpr={[1, 1.25]} frameloop={visible ? 'always' : 'never'} camera={{ position: [0, 0, 10], fov: 40 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 6, 5]} intensity={2} />
        <pointLight position={[-5, -2, 3]} intensity={30} />
        <Button3D {...props} />
      </Canvas>
    </div>
  );
}
