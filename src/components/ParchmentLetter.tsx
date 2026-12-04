import { forwardRef } from "react";
import { motion } from "framer-motion";
import giftData from "../config/giftData";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

type ParchmentLetterProps = {
  visible: boolean;
};

const ParchmentLetter = forwardRef<HTMLElement, ParchmentLetterProps>(function ParchmentLetter(
  { visible },
  ref,
) {
  if (!visible) return null;

  const { letter, cartaTitulo } = giftData;

  return (
    <motion.section
      ref={ref}
      className="parchment"
      aria-label={cartaTitulo}
      initial={{ opacity: 0, y: 28, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, ease: EASE_OUT }}
    >
      <div className="parchment__paper">
        <p className="parchment__eyebrow">{cartaTitulo}</p>
        <div className="parchment__body">
          {letter.paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className={`parchment__paragraph${index === 0 ? " parchment__paragraph--lead" : ""}`}
            >
              {paragraph}
            </p>
          ))}
        </div>
        <footer className="parchment__footer">
          <p className="parchment__signoff">{letter.signoff}</p>
          <p className="parchment__signature">{letter.signature}</p>
        </footer>
      </div>
    </motion.section>
  );
});

export default ParchmentLetter;
