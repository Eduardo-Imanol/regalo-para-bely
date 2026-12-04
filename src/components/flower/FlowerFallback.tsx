import { useCallback, useState, type CSSProperties } from "react";

const PETAL_ANGLES = [0, 60, 120, 180, 240, 300];
const PLUCKABLE = new Set(PETAL_ANGLES.map((_, index) => index));

type FlowerFallbackProps = {
  onPluck: () => void;
  onComplete?: () => void;
};

export default function FlowerFallback({ onPluck, onComplete }: FlowerFallbackProps) {
  const [plucked, setPlucked] = useState<number[]>([]);

  const handlePluck = useCallback(
    (index: number) => {
      setPlucked((prev) => {
        if (prev.includes(index)) return prev;
        const next = [...prev, index];
        onPluck();
        if (Array.from(PLUCKABLE).every((id) => next.includes(id))) {
          onComplete?.();
        }
        return next;
      });
    },
    [onComplete, onPluck],
  );

  return (
    <div className="flower-canvas flower-fallback" aria-label="Flor de cristal">
      <div className="flower-fallback__bloom">
        {PETAL_ANGLES.map((angle, index) => {
          const style: CSSProperties = {
            transform: `rotate(${angle}deg) translateY(-46px)`,
          };
          if (PLUCKABLE.has(index)) {
            const isPlucked = plucked.includes(index);
            return (
              <button
                key={index}
                type="button"
                className={`flower-fallback__petal is-pluckable${isPlucked ? " is-plucked" : ""}`}
                style={style}
                onClick={() => handlePluck(index)}
                aria-label="Arrancar pétalo"
                disabled={isPlucked}
              />
            );
          }
          return (
            <span
              key={index}
              className="flower-fallback__petal"
              style={style}
              aria-hidden="true"
            />
          );
        })}
        <span className="flower-fallback__center" aria-hidden="true" />
      </div>
    </div>
  );
}
