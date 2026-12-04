import { AnimatePresence, motion, type Variants } from "framer-motion";
import { useCallback, useEffect, useState } from "react";

type PhotoGalleryProps = {
  photos: string[];
  visible: boolean;
};

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.07, delayChildren: 0.05 },
  },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

const item: Variants = {
  hidden: { opacity: 0, scale: 0.55 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { type: "spring", stiffness: 240, damping: 22, mass: 0.8 },
  },
  exit: { opacity: 0, scale: 0.65, transition: { duration: 0.18 } },
};

export default function PhotoGallery({ photos, visible }: PhotoGalleryProps) {
  const [holding, setHolding] = useState(false);
  const [zoom, setZoom] = useState<number | null>(null);

  useEffect(() => {
    if (!visible) {
      setHolding(false);
      setZoom(null);
    }
  }, [visible]);

  useEffect(() => {
    if (!holding) return;
    const release = () => {
      setHolding(false);
    };
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [holding]);

  useEffect(() => {
    if (zoom === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setZoom(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom]);

  const startHold = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.stopPropagation();
      setHolding(true);
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        /* noop */
      }
    },
    [],
  );

  return (
    <>
      <AnimatePresence>
        {visible && (
          <motion.div
            className="photo-gallery"
            variants={container}
            initial="hidden"
            animate="show"
            exit="exit"
          >
            <div
              className={`photo-gallery__ring${holding ? " is-hidden" : ""}`}
              aria-hidden={holding}
            >
              {photos.map((src, index) => {
                const total = Math.max(1, photos.length);
                const angle = -90 + (index * 360) / total;
                return (
                  <div
                    key={src}
                    className="photo-gallery__slot"
                    style={{
                      transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(calc(-1 * var(--ring-r))) rotate(${-angle}deg)`,
                    }}
                  >
                    <motion.button
                      type="button"
                      className="photo-gallery__thumb"
                      variants={item}
                      onClick={() => setZoom(index)}
                      aria-label={`Ampliar foto ${index + 1}`}
                    >
                      <img src={src} alt="" draggable={false} loading="lazy" />
                    </motion.button>
                  </div>
                );
              })}
            </div>

            {zoom === null && (
              <button
                type="button"
                className="photo-gallery__hold"
                aria-label="Mantén tocada la flor para ocultar las fotos y suelta para volver"
                onPointerDown={startHold}
                onContextMenu={(event) => event.preventDefault()}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {zoom !== null && (
          <motion.div
            className="photo-zoom"
            onClick={() => setZoom(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            role="dialog"
            aria-modal="true"
            aria-label="Foto ampliada"
          >
            <motion.figure
              className="photo-zoom__frame"
              onClick={(event) => event.stopPropagation()}
              initial={{ scale: 0.6, opacity: 0, y: 18 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 24, mass: 0.9 }}
            >
              <img
                src={photos[zoom]}
                alt="Recuerdo de Beli ampliado"
                draggable={false}
              />
            </motion.figure>
            <span className="photo-zoom__hint">Toca fuera para volver</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
