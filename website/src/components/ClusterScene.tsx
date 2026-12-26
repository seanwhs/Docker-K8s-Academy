import { Canvas } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import { useState, useRef, useEffect } from "react";
import { Mesh } from "three";

interface PodSpec { id: number; node: number; generation: 0 | 1; ready: boolean; }

const NODE_POSITIONS: [number, number, number][] = [
  [-3.2, -1.2, 0],
  [0, -1.2, 2.6],
  [3.2, -1.2, 0],
];

function PodMesh({ pod }: { pod: PodSpec }) {
  const ref = useRef<Mesh>(null);
  useEffect(() => {
    let t = 0;
    let raf = 0;
    const anim = () => {
      t += 0.02;
      if (ref.current) {
        const [nx, , nz] = NODE_POSITIONS[pod.node];
        const idx = (pod.id % 6) - 2.5;
        ref.current.position.set(nx + idx * 0.8, -0.6 + Math.abs(Math.sin(t + pod.id)) * 0.25, nz + Math.cos(t * 0.7 + pod.id) * 0.4);
        ref.current.rotation.y = t;
      }
      raf = requestAnimationFrame(anim);
    };
    anim();
    return () => cancelAnimationFrame(raf);
  }, [pod]);
  const color = pod.generation === 1 ? "#FF6A3B" : "#15857A";
  return (
    <mesh ref={ref} castShadow>
      <sphereGeometry args={[0.34, 24, 24]} />
      <meshStandardMaterial color={pod.ready ? color : "#C49B72"} roughness={0.35} />
    </mesh>
  );
}

function NodePad({ index, name }: { index: number; name: string }) {
  const [x, , z] = NODE_POSITIONS[index];
  return (
    <group position={[x, -1.35, z]}>
      <mesh receiveShadow>
        <boxGeometry args={[3.1, 0.18, 1.9]} />
        <meshStandardMaterial color="#E3DED4" />
      </mesh>
      <Html center distanceFactor={9} position={[0, 0.5, 0]}>
        <span style={{ fontSize: 13, fontWeight: 700, color: "#0E5F58", fontFamily: "Archivo, sans-serif" }}>{name}</span>
      </Html>
    </group>
  );
}

export default function ClusterScene() {
  const [pods, setPods] = useState<PodSpec[]>(
    Array.from({ length: 6 }, (_, i) => ({ id: i, node: i % 3, generation: 0 as 0 | 1, ready: true })),
  );
  const [rolling, setRolling] = useState(false);

  useEffect(() => {
    if (!rolling) return;
    const timer = setInterval(() => {
      setPods(current => {
        const notReady = current.find(p => p.generation === 1 && !p.ready);
        if (notReady) {
          return current.map(p => (p.id === notReady.id ? { ...p, ready: true } : p));
        }
        const oldPod = current.find(p => p.generation === 0);
        if (oldPod) {
          return current.map(p => (p.id === oldPod.id ? { ...p, generation: 1, ready: false } : p));
        }
        setRolling(false);
        return current;
      });
    }, 700);
    return () => clearInterval(timer);
  }, [rolling]);

  const deploy = () => {
    setPods(cur => cur.length >= 12 ? cur : [...cur, { id: Date.now() % 100000, node: cur.length % 3, generation: 0, ready: false }]);
  };
  const roll = () => {
    if (pods.some(p => p.generation === 0)) setRolling(true);
  };
  const reset = () => {
    setRolling(false);
    setPods(Array.from({ length: 6 }, (_, i) => ({ id: i, node: i % 3, generation: 0 as 0 | 1, ready: true })));
  };

  return (
    <div className="relative h-full" data-testid="cluster-scene">
      <Canvas camera={{ position: [0, 4.2, 7.4], fov: 46 }} shadows
        onCreated={({ gl }) => { gl.domElement.addEventListener("webglcontextlost", e => e.preventDefault()); }}>
        <color attach="background" args={["#F7F5F0"]} />
        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 8, 4]} intensity={1.1} castShadow />
        {/* control plane */}
        <mesh position={[0, 0.6, -2.2]} castShadow>
          <boxGeometry args={[2.2, 1.2, 1.2]} />
          <meshStandardMaterial color="#0E5F58" />
        </mesh>
        <Html center distanceFactor={10} position={[0, 1.55, -2.2]}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#0E5F58", fontFamily: "Archivo, sans-serif" }}>Control plane</span>
        </Html>
        {NODE_POSITIONS.map((_, i) => (
          <NodePad key={i} index={i} name={`node-${String.fromCharCode(97 + i)}`} />
        ))}
        {pods.map(p => <PodMesh key={p.id} pod={p} />)}
        <OrbitControls maxPolarAngle={Math.PI / 2.1} minDistance={5} maxDistance={14} />
      </Canvas>
      <div className="absolute bottom-3 left-3 flex flex-wrap gap-2 rounded-xl border border-line bg-white/95 p-2">
        <button onClick={deploy} className="rounded-lg bg-teal px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-deep" data-testid="scene-deploy">Deploy pod</button>
        <button onClick={roll} className="rounded-lg bg-flame px-3 py-1.5 text-xs font-medium text-white hover:opacity-90" data-testid="scene-roll">Roll out v2</button>
        <button onClick={reset} className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-teal-deep hover:bg-paper" data-testid="scene-reset">Reset fleet</button>
        <span className="px-2 py-1 text-xs text-muted">
          teal = v1 Ready · orange = v2 · tan = becoming Ready
        </span>
      </div>
    </div>
  );
}
