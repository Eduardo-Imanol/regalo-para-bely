import { useCallback, useState, type CSSProperties } from "react";

const PETAL_ANGLES = [0, 60, 120, 180, 240, 300];
const TOTAL = PETAL_ANGLES.length;

type FlowerFallbackProps = {
  onPluck: () => void;
  onComplete?: () => void;
  onProgress?: (count: number) => void;
};

export default function FlowerFallback({ onPluck, onComplete, onProgress }: FlowerFallbackProps) {
  const [plucked, setPlucked] = useState<number[]>([]);

  const handlePluck = useCallback(
    (index: number) => {
      setPlucked((prev) => {
        if (prev.includes(index)) return prev;
        const next = [...prev, index];
        onProgress?.(next.length);
        onPluck();
        if (next.length >= TOTAL) onComplete?.();
        return next;
      });
    },
    [onComplete, onPluck, onProgress],
  );

  return (
    <div className="flower-canvas flower-fallback" aria-label="Flor de cristal">
      <div className="flower-fallback__bloom">
        {PETAL_ANGLES.map((angle, index) => {
          const style: CSSProperties = {
            transform: `rotate(${angle}deg) translateY(-46px)`,
          };
          const isPlucked = plucked.includes(index);
          const stage = Math.min(2, Math.floor(plucked.length / 2));
          const isActive = !isPlucked && Math.floor(index / 2) === stage;
          return (
            <button
              key={index}
              type="button"
              className={`flower-fallback__petal is-pluckable${isPlucked ? " is-plucked" : ""}${isActive ? " is-active" : ""}`}
              style={style}
              onClick={() => isActive && handlePluck(index)}
              aria-label="Arrancar pétalo"
              disabled={!isActive}
            />
          );
        })}
        <span className="flower-fallback__center" aria-hidden="true" />
      </div>
    </div>
  );
}
