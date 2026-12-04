import { AnimatePresence, motion } from "framer-motion";

export type Reveal = {
  id: number;
  src: string;
  text: string;
};

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function PhotoReveal({ reveal }: { reveal: Reveal | null }) {
  return (
    <div className="photo-reveal" aria-live="polite">
      <AnimatePresence>
        {reveal && (
          <motion.figure
            key={reveal.id}
            className="photo-reveal__card"
            initial={{ opacity: 0, scale: 0.68, y: 14, x: 0 }}
            animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
            exit={{
              opacity: 0,
              scale: 0.82,
              x: 150,
              transition: { duration: 0.5, ease: EASE_OUT },
            }}
            transition={{ type: "spring", stiffness: 210, damping: 24, mass: 0.9 }}
          >
            <img
              className="photo-reveal__img"
              src={reveal.src}
              alt="Un recuerdo de Beli"
              draggable={false}
            />
            <figcaption className="photo-reveal__phrase">{reveal.text}</figcaption>
          </motion.figure>
        )}
      </AnimatePresence>
    </div>
  );
}
