import { MutableRefObject, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

// Each shape is drawn in keycaps. '#' is an off-white key, 'o' an orange one.
const shapes = [
  ['##########', '#o##o##o##', '##########', '##oooooo##'],
  ['.###...ooo', '#...#...o.', '#...#...o.', '#####...o.', '#...#...o.', '#...#...o.', '#...#..ooo'],
  ['..#....o..#..', '.#....o....#.', '#....o......#', '.#..o......#.', '..#o......#..'],
  ['..#####..', '.#.....#.', '#.......o', '#.....ooo', '#........', '.#.....#.', '..#####..'],
  ['........oo', '........oo', '..o.....oo', '.oo.....oo', 'oooooooooo', '.oo.......', '..o.......'],
].map((rows) => {
  const w = Math.max(...rows.map((r) => r.length));
  return rows.flatMap((r, y) => [...r].flatMap((c, x) =>
    c === '.' ? [] : [{ x: x - (w - 1) / 2, y: (rows.length - 1) / 2 - y, hot: c === 'o' }]));
});

const COUNT = Math.max(...shapes.map((s) => s.length));
const bone = new THREE.Color('#F4F1E8');
const orange = new THREE.Color('#FF5A1F');
// Overshoot, then settle.
const back = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

type Props = { chapter: MutableRefObject<number>; still: boolean };

function Board({ chapter, still }: Props) {
  const board = useRef<THREE.Group>(null);
  const keys = useRef<(THREE.Group | null)[]>([]);
  const { width, height } = useThree((s) => s.size);
  const anim = useMemo(() => ({
    shape: -1, start: 0,
    from: Array.from({ length: COUNT }, (_, i) => new THREE.Vector4((i % 9) - 4, 12 + (i % 5), 8, 0)),
  }), []);

  useFrame(({ clock, pointer }) => {
    const now = clock.elapsedTime;
    if (anim.shape !== chapter.current) {
      keys.current.forEach((k, i) => anim.from[i].set(k!.position.x, k!.position.y, k!.position.z, anim.shape < 0 ? 0 : k!.scale.x));
      if (anim.shape < 0) keys.current.forEach((_, i) => anim.from[i].set((i % 9) - 4, 12, 6, 1));
      anim.shape = chapter.current;
      anim.start = now;
    }
    const cells = shapes[anim.shape];
    keys.current.forEach((k, i) => {
      const cell = cells[i];
      const f = anim.from[i];
      const raw = still ? 1 : THREE.MathUtils.clamp((now - anim.start - i * 0.012) / 0.9, 0, 1);
      const t = raw === 1 ? 1 : back(raw);
      const x = cell?.x ?? 0, y = cell?.y ?? 0;
      k!.position.set(f.x + (x - f.x) * t, f.y + (y - f.y) * t, f.z * (1 - t) + Math.sin(Math.PI * raw) * 3);
      k!.rotation.x = still ? 0 : (1 - raw) * Math.PI * 2;
      k!.scale.setScalar(Math.max(0.001, f.w + ((cell ? 1 : 0) - f.w) * raw));
      const cap = k!.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
      cap.material.color.lerp(cell?.hot ? orange : bone, 0.12);
    });
    const wide = width > height;
    const size = shapes[anim.shape].reduce((m, c) => Math.max(m, Math.abs(c.x) * 2 + 1), 0);
    const zoom = Math.min((width * (wide ? 0.52 : 0.9)) / size, (height * (wide ? 0.7 : 0.4)) / 8);
    board.current!.scale.setScalar(THREE.MathUtils.lerp(board.current!.scale.x, zoom, 0.08));
    board.current!.position.set(wide ? width * 0.2 : 0, wide ? 0 : height * 0.18, 0);
    board.current!.rotation.set(-0.55 - (still ? 0 : pointer.y * 0.12), still ? 0 : pointer.x * 0.2, 0.12);
  });

  return (
    <group ref={board} scale={40}>
      {Array.from({ length: COUNT }, (_, i) => (
        <group key={i} ref={(el) => (keys.current[i] = el)}>
          <RoundedBox args={[0.88, 0.88, 0.6]} radius={0.14} smoothness={4} castShadow receiveShadow>
            <meshStandardMaterial color="#F4F1E8" roughness={0.65} />
          </RoundedBox>
        </group>
      ))}
    </group>
  );
}

export default function Keys(props: Props) {
  return (
    <Canvas orthographic flat shadows dpr={[1, 1.5]} camera={{ position: [0, 0, 1000], near: 1, far: 3000 }}
      eventSource={document.body} eventPrefix="client">
      <ambientLight intensity={0.75} />
      <directionalLight position={[-300, 500, 600]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-1200} shadow-camera-right={1200} shadow-camera-top={900} shadow-camera-bottom={-900} shadow-camera-far={2500} />
      <Board {...props} />
    </Canvas>
  );
}
