import { Bounds, ContactShadows, Edges, Environment, Grid, OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Focus, Move3D, Rotate3D } from "lucide-react";
import { memo, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { buildPrismMesh } from "../lib/geometry";
import type { ThemeMode } from "../store/prismStore";
import type { GeometryStatsResult, PrismParameters } from "../types/geometry";

interface Viewer3DProps {
  parameters: PrismParameters;
  stats: GeometryStatsResult;
  theme: ThemeMode;
}

export function Viewer3D({ parameters, stats, theme }: Viewer3DProps) {
  const isDark = theme === "dark";
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [isLaidDown, setIsLaidDown] = useState(false);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const floorY = isLaidDown ? -Math.max(stats.bottomSquareSide, stats.topSquareSide) / 2 - 1 : -stats.height / 2 - 1;

  function resetView() {
    controlsRef.current?.reset();
    setIsAutoRotating(false);
  }

  return (
    <section className="viewer-shell">
      <div className="viewer-meta">
        <div>
          <span>Vista 3D</span>
          <strong>{parameters.kind === "straight" ? "Prisma Octogonal Recto" : "Prisma Octogonal Troncoconico"}</strong>
        </div>
        <div className="viewer-tools" aria-label="Controles del visor">
          <button
            type="button"
            title={isAutoRotating ? "Detener rotacion" : "Rotacion automatica"}
            className={isAutoRotating ? "active" : ""}
            onClick={() => setIsAutoRotating((current) => !current)}
            aria-pressed={isAutoRotating}
          >
            <Rotate3D size={16} />
          </button>
          <button
            type="button"
            title={isLaidDown ? "Ver pieza vertical" : "Ver pieza acostada"}
            className={isLaidDown ? "active" : ""}
            onClick={() => setIsLaidDown((current) => !current)}
            aria-pressed={isLaidDown}
          >
            <Move3D size={16} />
          </button>
          <button type="button" title="Centrar pieza" onClick={resetView}>
            <Focus size={16} />
          </button>
        </div>
      </div>

      <div className="viewer-canvas" data-export-viewer>
        <Canvas shadows dpr={[1, 2]} gl={{ antialias: true, preserveDrawingBuffer: true }}>
          <color attach="background" args={[isDark ? "#151516" : "#f8f8f5"]} />
          <PerspectiveCamera makeDefault position={[280, 230, 360]} fov={42} />
          <ambientLight intensity={1.15} />
          <directionalLight
            castShadow
            intensity={2.2}
            position={[260, 420, 180]}
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />
          <directionalLight intensity={0.72} position={[-240, 160, -260]} />
          <Bounds fit clip observe margin={1.75}>
            <group rotation={[0, 0, isLaidDown ? Math.PI / 2 : 0]}>
              <PrismModel parameters={parameters} />
            </group>
          </Bounds>
          <Grid
            position={[0, floorY, 0]}
            args={[520, 520]}
            cellSize={20}
            sectionSize={80}
            cellThickness={0.45}
            sectionThickness={0.8}
            cellColor={isDark ? "#333337" : "#dedfd8"}
            sectionColor={isDark ? "#4a4458" : "#c9ccc2"}
            fadeDistance={560}
            fadeStrength={1.1}
          />
          <ContactShadows
            opacity={0.22}
            scale={520}
            blur={2.6}
            far={stats.height + 100}
            position={[0, floorY + 0.5, 0]}
          />
          <Environment preset="studio" />
          <OrbitControls
            ref={controlsRef}
            makeDefault
            enableDamping
            enablePan
            autoRotate={isAutoRotating}
            autoRotateSpeed={1.35}
            dampingFactor={0.08}
            minDistance={120}
            maxDistance={900}
            minPolarAngle={0.01}
            maxPolarAngle={Math.PI - 0.01}
            screenSpacePanning
          />
        </Canvas>
      </div>

      <div className="viewer-readout">
        <span>Inferior {stats.bottomSquareSide.toFixed(0)} mm</span>
        <span>Superior {stats.topSquareSide.toFixed(0)} mm</span>
        <span>Altura {stats.height.toFixed(0)} mm</span>
      </div>
    </section>
  );
}

const PrismModel = memo(function PrismModel({ parameters }: { parameters: PrismParameters }) {
  const geometry = useMemo(() => {
    const mesh = buildPrismMesh(parameters);
    const prismGeometry = new THREE.BufferGeometry();
    prismGeometry.setAttribute("position", new THREE.BufferAttribute(mesh.positions, 3));
    prismGeometry.setAttribute("normal", new THREE.BufferAttribute(mesh.normals, 3));
    prismGeometry.setIndex(new THREE.BufferAttribute(mesh.indices, 1));
    prismGeometry.computeBoundingSphere();
    return prismGeometry;
  }, [parameters]);

  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial color="#d7b785" roughness={0.62} metalness={0.05} flatShading />
      <Edges color="#8b6f4e" threshold={18} />
    </mesh>
  );
});
