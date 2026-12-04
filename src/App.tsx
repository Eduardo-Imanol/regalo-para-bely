import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import BackgroundFX from "./components/BackgroundFX";
import MusicPlayerBar from "./components/MusicPlayerBar";
import ParchmentLetter from "./components/ParchmentLetter";
import PhotoGallery from "./components/PhotoGallery";
import PhotoReveal, { type Reveal } from "./components/PhotoReveal";
import FlowerCanvas from "./components/flower/FlowerCanvas";
import giftData from "./config/giftData";
import { useMusicActions } from "./hooks/useMusic";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const REVEAL_HOLD_MS = 2300;
const GALLERY_DELAY_MS = REVEAL_HOLD_MS + 600;
const PARCHMENT_DELAY_MS = 5000;

function shuffle<T>(values: T[]): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export default function App() {
  const [opened, setOpened] = useState(false);
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const [galleryVisible, setGalleryVisible] = useState(false);
  const [parchmentVisible, setParchmentVisible] = useState(false);
  const [photos] = useState(() => shuffle(giftData.assets.photos));
  const [petalCount, setPetalCount] = useState(0);
  const { start } = useMusicActions();
  const pluckIndexRef = useRef(0);
  const revealTimerRef = useRef<number | null>(null);
  const galleryTimerRef = useRef<number | null>(null);
  const parchmentTimerRef = useRef<number | null>(null);
  const revealIdRef = useRef(0);
  const parchmentRef = useRef<HTMLElement | null>(null);

  const handleOpen = useCallback(() => {
    if (opened) return;
    setOpened(true);
    start();
  }, [opened, start]);

  const handlePluck = useCallback(() => {
    const { phrases } = giftData;
    const index = pluckIndexRef.current % phrases.length;
    pluckIndexRef.current += 1;

    const photo = photos[index % Math.max(1, photos.length)];
    if (!photo) return;

    revealIdRef.current += 1;
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
    }
    setReveal({ id: revealIdRef.current, src: photo, text: phrases[index].text });
    revealTimerRef.current = window.setTimeout(() => {
      setReveal(null);
      revealTimerRef.current = null;
    }, REVEAL_HOLD_MS);
  }, [photos]);

  const handleComplete = useCallback(() => {
    if (galleryTimerRef.current !== null) window.clearTimeout(galleryTimerRef.current);
    galleryTimerRef.current = window.setTimeout(() => {
      setGalleryVisible(true);
      galleryTimerRef.current = null;
    }, GALLERY_DELAY_MS);

    if (parchmentTimerRef.current !== null) window.clearTimeout(parchmentTimerRef.current);
    parchmentTimerRef.current = window.setTimeout(() => {
      setParchmentVisible(true);
      parchmentTimerRef.current = null;
    }, PARCHMENT_DELAY_MS);
  }, []);

  useEffect(() => {
    if (!parchmentVisible) return;
    const id = window.setTimeout(() => {
      parchmentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
    return () => window.clearTimeout(id);
  }, [parchmentVisible]);

  useEffect(
    () => () => {
      if (revealTimerRef.current !== null) window.clearTimeout(revealTimerRef.current);
      if (galleryTimerRef.current !== null) window.clearTimeout(galleryTimerRef.current);
      if (parchmentTimerRef.current !== null) window.clearTimeout(parchmentTimerRef.current);
    },
    [],
  );

  return (
    <main className="stage" aria-label="El Cofre de los Pétalos">
      <BackgroundFX />

      <div className="stage__shell">
        <header className="hero">
          <p className="hero__prompt">{giftData.intro.prompt}</p>
          <p className="hero__opening">{giftData.intro.opening}</p>
        </header>

        <section className="flower-stage" aria-label="Flor de cristal">
          <div className="flower-stage__glow" aria-hidden="true" />
          {opened && (
            <p className="petal-counter" aria-live="polite">
              {petalCount}/6
            </p>
          )}
          {opened && (
            <FlowerCanvas
              onPluck={handlePluck}
              onComplete={handleComplete}
              onProgress={setPetalCount}
            />
          )}
          {opened && (
            <PhotoGallery photos={photos} visible={galleryVisible} />
          )}
        </section>

        <ParchmentLetter ref={parchmentRef} visible={parchmentVisible} />
      </div>

      <AnimatePresence>
        {!opened && (
          <motion.button
            type="button"
            className="flash-gate"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: EASE_OUT }}
            onClick={handleOpen}
            onPointerDown={handleOpen}
            aria-label="Abrir la carta"
          >
            <motion.span
              className="flash-gate__core"
              initial={{ opacity: 0.92, scale: 0.98 }}
              animate={{ opacity: [0.82, 1, 0.88], scale: [0.985, 1, 0.992] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            />
            <span className="flash-gate__content">
              <span className="flash-gate__kicker">{giftData.cartaTitulo}</span>
              <span className="flash-gate__title">Para {giftData.recipient}</span>
              <span className="flash-gate__hint">Toca para comenzar</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {opened && (
          <motion.div
            className="flash-burst"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 0.85, times: [0, 0.25, 1], ease: "easeOut" }}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <PhotoReveal reveal={reveal} />

      {opened && <MusicPlayerBar />}
    </main>
  );
}
