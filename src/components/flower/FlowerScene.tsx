import { OrbitControls, useGLTF } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import giftData from "../../config/giftData";

const MODEL_URLS = giftData.assets.models;

const ENABLE_DRACO = false as const;
const ENABLE_MESHOPT = true as const;

useGLTF.preload(MODEL_URLS.closed, ENABLE_DRACO, ENABLE_MESHOPT);
useGLTF.preload(MODEL_URLS.halfOpen, ENABLE_DRACO, ENABLE_MESHOPT);
useGLTF.preload(MODEL_URLS.open, ENABLE_DRACO, ENABLE_MESHOPT);
useGLTF.preload(MODEL_URLS.petal, ENABLE_DRACO, ENABLE_MESHOPT);

const TOTAL_PETALS = 6;
const FLOWER_Y = -0.66;
const CAMERA_STAGE_Z = [3.95, 3.65, 3.4];
const PLUCK_PX = 100;
const FADE_LAMBDA = 24;

const ZERO_SCALE = new THREE.Vector3(0.001, 0.001, 0.001);
const tmpVec = new THREE.Vector3();

type Slot = {
  position: [number, number, number];
  rotation: [number, number, number];
};

function makeSlot(x: number, y: number, z: number, tilt = 0.38): Slot {
  const yaw = Math.atan2(x, z);
  return {
    position: [x, y, z],
    // Orientado radialmente: eje Y del pétalo hacia arriba, cara cóncava hacia afuera
    rotation: [tilt, yaw + Math.PI, 0],
  };
}

const PETAL_SLOTS: Slot[][] = [
  [makeSlot(-0.62, 0.62, 0.72, 0.42), makeSlot(0.62, 0.62, 0.72, 0.42)],
  [makeSlot(-0.74, 0.56, 0.64, 0.36), makeSlot(0.74, 0.56, 0.64, 0.36)],
  [makeSlot(-0.86, 0.5, 0.56, 0.3), makeSlot(0.86, 0.5, 0.56, 0.3)],
];

function useClonedModel(url: string) {
  const { scene } = useGLTF(url, ENABLE_DRACO, ENABLE_MESHOPT);

  const cloned = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      const source = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const clones = source.map((material) => material.clone());
      mesh.material = Array.isArray(mesh.material) ? clones : clones[0];
    });
    return copy;
  }, [scene]);

  useEffect(
    () => () => {
      cloned.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (!mesh.isMesh) return;
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        materials.forEach((material) => material.dispose());
      });
    },
    [cloned],
  );

  return cloned;
}

function StudioEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = environment;
    return () => {
      scene.environment = null;
      environment.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

function CameraDolly({ stage }: { stage: number }) {
  const { camera } = useThree();
  const target = CAMERA_STAGE_Z[Math.min(CAMERA_STAGE_Z.length - 1, stage)];

  useFrame((_, delta) => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    camera.position.z = THREE.MathUtils.damp(camera.position.z, target, 4, delta);
  });

  return null;
}

function FlowerModel({ url, active }: { url: string; active: boolean }) {
  const group = useRef<THREE.Group>(null);
  const materials = useRef<THREE.MeshStandardMaterial[]>([]);
  const opacity = useRef(active ? 1 : 0);
  const scene = useClonedModel(url);

  useEffect(() => {
    const list: THREE.MeshStandardMaterial[] = [];
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      const source = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      source.forEach((material) => {
        const standard = material as THREE.MeshStandardMaterial;
        standard.transparent = true;
        standard.depthWrite = false;
        standard.envMapIntensity = 0.6;
        list.push(standard);
      });
    });
    materials.current = list;
  }, [scene]);

  useFrame((_, delta) => {
    opacity.current = THREE.MathUtils.damp(opacity.current, active ? 1 : 0, FADE_LAMBDA, delta);
    const value = opacity.current;
    for (const material of materials.current) material.opacity = value;
    if (group.current) group.current.visible = value > 0.01;
  });

  return (
    <group ref={group} visible={active}>
      <primitive object={scene} />
    </group>
  );
}

type PluckPetalProps = {
  id: number;
  slot: Slot;
  plucked: boolean;
  onPluck: (id: number) => void;
  onDraggingChange: (dragging: boolean) => void;
};

function PluckPetal({ id, slot, plucked, onPluck, onDraggingChange }: PluckPetalProps) {
  const { camera, size } = useThree();
  const pivot = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const glowMaterials = useRef<THREE.MeshStandardMaterial[]>([]);
  const [hovered, setHovered] = useState(false);
  const pluckedRef = useRef(plucked);
  pluckedRef.current = plucked;

  const scene = useClonedModel(MODEL_URLS.petal);

  const scale = 0.34;

  const center = useMemo(() => {
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(scene);
    return box.getCenter(new THREE.Vector3());
  }, [scene]);

  useMemo(() => {
    const list: THREE.MeshStandardMaterial[] = [];
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      const source = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      source.forEach((material) => {
        const standard = material as THREE.MeshStandardMaterial;
        standard.emissive.set("#f3d9b8");
        standard.emissiveIntensity = 0.9;
        standard.transparent = true;
        standard.depthWrite = false;
        standard.envMapIntensity = 0.8;
        list.push(standard);
      });
    });
    glowMaterials.current = list;
  }, [scene]);

  useFrame((state, delta) => {
    const innerGroup = inner.current;
    if (!innerGroup) return;

    if (pluckedRef.current) {
      innerGroup.scale.lerp(ZERO_SCALE, Math.min(1, delta * 9));
      if (pivot.current) {
        pivot.current.position.lerp(tmpVec.set(0, 0, 1.5), Math.min(1, delta * 4));
      }
      for (const material of glowMaterials.current) {
        material.emissiveIntensity = THREE.MathUtils.damp(
          material.emissiveIntensity,
          0,
          8,
          delta,
        );
      }
      if (innerGroup.scale.x < 0.02 && pivot.current) pivot.current.visible = false;
      return;
    }

    const pulse = 0.9 + Math.sin(state.clock.elapsedTime * 2.4 + id) * 0.45;
    for (const material of glowMaterials.current) {
      material.emissiveIntensity = hovered ? 1.9 : pulse;
    }
    const breathe = hovered ? 1.06 : 1 + Math.sin(state.clock.elapsedTime * 1.6 + id) * 0.02;
    innerGroup.scale.lerp(tmpVec.set(breathe, breathe, breathe), Math.min(1, delta * 8));
  });

  const handlePointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (pluckedRef.current || !pivot.current) return;
    event.stopPropagation();

    onDraggingChange(true);
    setHovered(true);

    const startX = event.clientX;
    const startY = event.clientY;
    const startPosition = pivot.current.position.clone();
    const fov = camera instanceof THREE.PerspectiveCamera ? camera.fov : 40;
    const distance = camera.position.length();
    const worldPerPx =
      (2 * Math.tan((fov * Math.PI) / 360) * distance) / Math.max(1, size.height);

    let finished = false;
    let dragPx = 0;

    const detach = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };

    const finish = (trigger: boolean) => {
      if (finished) return;
      finished = true;
      detach();
      setHovered(false);
      onDraggingChange(false);
      if (trigger) {
        onPluck(id);
      } else if (pivot.current) {
        pivot.current.position.copy(startPosition);
      }
    };

    const onMove = (moveEvent: PointerEvent) => {
      if (finished || !pivot.current) return;
      camera.updateMatrixWorld();
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      dragPx = Math.hypot(dx, dy);
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
      const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
      const offset = right
        .multiplyScalar(dx * worldPerPx)
        .add(up.multiplyScalar(-dy * worldPerPx));
      pivot.current.position.set(
        startPosition.x + offset.x,
        startPosition.y + offset.y,
        startPosition.z + offset.z,
      );
      if (dragPx >= PLUCK_PX) finish(true);
    };

    const onUp = () => finish(dragPx >= PLUCK_PX);

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  return (
    <group
      ref={pivot}
      position={slot.position}
      onPointerDown={handlePointerDown}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <group ref={inner} rotation={slot.rotation}>
        <group scale={scale}>
          <group position={[-center.x, -center.y, -center.z]}>
            <primitive object={scene} />
          </group>
        </group>
      </group>
    </group>
  );
}

function LoadingBloom() {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.6;
  });

  return (
    <group>
      <ambientLight intensity={0.8} />
      <mesh ref={ref}>
        <torusGeometry args={[0.5, 0.035, 16, 72]} />
        <meshStandardMaterial
          color="#e8c87a"
          emissive="#c9a227"
          emissiveIntensity={0.45}
          roughness={0.4}
          metalness={0.3}
        />
      </mesh>
    </group>
  );
}

export default function FlowerScene({
  onPluck,
  onComplete,
}: {
  onPluck: () => void;
  onComplete?: () => void;
}) {
  const [pluckedIds, setPluckedIds] = useState<number[]>([]);
  const pluckedSet = useRef<Set<number>>(new Set());
  const spin = useRef<THREE.Group>(null);
  const dragging = useRef(false);
  const controlsRef = useRef<any>(null);

  const count = pluckedIds.length;
  const stage = Math.min(2, Math.floor(count / 2));
  const pair = [stage * 2, stage * 2 + 1];

  const handlePluck = useCallback(
    (id: number) => {
      if (pluckedSet.current.has(id)) return;
      pluckedSet.current.add(id);
      const next = Array.from(pluckedSet.current);
      setPluckedIds(next);
      onPluck();
      if (next.length >= TOTAL_PETALS) onComplete?.();
    },
    [onComplete, onPluck],
  );

  const setDragging = useCallback((value: boolean) => {
    dragging.current = value;
    if (controlsRef.current) controlsRef.current.enabled = !value;
  }, []);

  useFrame((state) => {
    if (!spin.current) return;
    if (!dragging.current) {
      spin.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.26) * 0.42;
    }
  });

  return (
    <Suspense fallback={<LoadingBloom />}>
      <StudioEnvironment />
      <CameraDolly stage={stage} />

      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 5, 6]} intensity={1.15} color="#fff6e6" />
      <directionalLight position={[-4, 2, -3]} intensity={0.4} color="#f3d9b8" />
      <pointLight position={[-3, -1, 4]} intensity={0.4} color="#e8c4a8" />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.08}
        minPolarAngle={Math.PI / 2 - 0.4}
        maxPolarAngle={Math.PI / 2 + 0.4}
        rotateSpeed={0.7}
      />

      <group ref={spin} position={[0, FLOWER_Y, 0]}>
        <FlowerModel url={MODEL_URLS.closed} active={stage === 0} />
        <FlowerModel url={MODEL_URLS.halfOpen} active={stage === 1} />
        <FlowerModel url={MODEL_URLS.open} active={stage === 2} />

        {pair.map((petalId) => {
          const slot = PETAL_SLOTS[stage][petalId - stage * 2];
          return (
            <PluckPetal
              key={petalId}
              id={petalId}
              slot={slot}
              plucked={pluckedIds.includes(petalId)}
              onPluck={handlePluck}
              onDraggingChange={setDragging}
            />
          );
        })}
      </group>
    </Suspense>
  );
}
