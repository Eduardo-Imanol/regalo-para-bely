import { Canvas } from "@react-three/fiber";
import { useCanRender3D } from "../../hooks/useCanRender3D";
import FlowerFallback from "./FlowerFallback";
import FlowerScene from "./FlowerScene";

type FlowerCanvasProps = {
  onPluck: () => void;
  onComplete?: () => void;
  onProgress?: (count: number) => void;
};

export default function FlowerCanvas({ onPluck, onComplete, onProgress }: FlowerCanvasProps) {
  const canRender3D = useCanRender3D();

  if (!canRender3D) return <FlowerFallback onPluck={onPluck} />;

  return (
    <div className="flower-canvas">
      <Canvas
        dpr={[1, 2]}
        gl={{
          antialias: false,
          alpha: true,
          stencil: false,
          powerPreference: "high-performance",
        }}
        camera={{ position: [0, 0, 3.95], fov: 40 }}
      >
        <FlowerScene onPluck={onPluck} onComplete={onComplete} onProgress={onProgress} />
      </Canvas>
    </div>
  );
}
