---
name: mobile-web-performance
description: "Arquitectura modular y rendimiento móvil: contenido centralizado en src/config/giftData.ts, carga diferida de fases con React.lazy + Suspense y prefetch durante la caja de regalo, imágenes con dimensiones y lazy loading, y cero overflow horizontal. Use al estructurar la app, el giftData.ts, la carga diferida de modelos y fotos o revisar el FCP en 4G de El Cofre de los Pétalos (Beli)."
---

# Rendimiento & Arquitectura Modular

## 1. Fuente única de contenido

- Textos, fechas, fotos, nombres, número de velas y `youtubeVideoId` viven **exclusivamente** en `src/config/giftData.ts`.
- Prohibido hardcodear cadenas, rutas de imagen, IDs de video o fechas dentro de componentes. Los componentes solo consumen el objeto tipado.
- Toda fecha se guarda en ISO (`2024-05-12`) y se formatea en la capa de presentación con `Intl.DateTimeFormat`.

```ts
export type TimelinePhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type TimelineEntry = {
  id: string;
  date: string;
  title: string;
  body: string;
  photo: TimelinePhoto;
};

export const giftData = {
  recipient: "Nombre",
  sender: "Nombre",
  letter: {
    salutation: "Querida...",
    paragraphs: ["..."],
    closing: "Con cariño,",
  },
  cake: { candleCount: 5, candleColors: ["#b8894b", "#f3d9a4"] },
  timeline: [] as TimelineEntry[],
  youtubeVideoId: "VIDEO_ID",
} satisfies GiftData;
```

## 2. Fases diferidas con prefetch temprano

- La caja de regalo se importa de forma estática: es la única fase del bundle inicial. Pastel 3D y carta final van con `React.lazy`.
- Empezar el prefetch en el primer `touchstart` / `pointerdown` de la caja, con un `setTimeout` de reserva por si el usuario no interactúa.
- `Suspense` con un skeleton ligero de la misma forma y tamaño que la fase (evita saltos de layout).

```tsx
import { lazy, Suspense, useEffect, useState } from "react";
import { GiftBoxPhase } from "./phases/GiftBoxPhase";

const CakePhase = lazy(() => import("./phases/CakePhase"));
const LetterPhase = lazy(() => import("./phases/LetterPhase"));

const preloadCake = () => import("./phases/CakePhase");
const preloadLetter = () => import("./phases/LetterPhase");

type Phase = "gift" | "cake" | "letter";

export function App() {
  const [phase, setPhase] = useState<Phase>("gift");

  useEffect(() => {
    const id = window.setTimeout(() => void preloadCake(), 1500);
    return () => window.clearTimeout(id);
  }, []);

  function advance() {
    if (phase === "gift") void preloadLetter();
    setPhase(phase === "gift" ? "cake" : "letter");
  }

  return (
    <Suspense fallback={<PhaseSkeleton />}>
      {phase === "gift" && <GiftBoxPhase onOpen={() => { preloadCake(); advance(); }} />}
      {phase === "cake" && <CakePhase onFinish={advance} />}
      {phase === "letter" && <LetterPhase />}
    </Suspense>
  );
}
```

- Prohibido importar `three`, `framer-motion`, `canvas-confetti` ni `tsparticles` desde el entry point. Deben quedar detrás de la fase que los usa.
- Presupuesto inicial en 4G: ≤ 120KB de JS gzip, ≤ 30KB de CSS, una fuente con `display=swap` y cero imágenes por encima de la línea de flotación.

## 3. Imágenes sin CLS

- Toda imagen lleva `width` y `height` explícitos (o `aspect-ratio` en CSS). Nunca se reserva el espacio con `auto` solo.
- `loading="lazy"` y `decoding="async"` en las fotos del timeline. La imagen hero usa `loading="eager"` y `fetchPriority="high"`.
- Formato WebP/AVIF con `srcset` y `sizes="(max-width: 430px) 100vw, 430px"`.
- En el timeline, `content-visibility: auto` con `contain-intrinsic-size` para no pintar tarjetas fuera de pantalla.

```tsx
<img
  src={entry.photo.src}
  alt={entry.photo.alt}
  width={entry.photo.width}
  height={entry.photo.height}
  loading="lazy"
  decoding="async"
  className="h-auto w-full rounded-2xl"
/>
```

## 4. Cero overflow horizontal

- `overflow-x-hidden` en `html`, `body` y `#root`, además del contenedor `.shell`.
- Prohibido `w-screen` y `100vw` cerca de scrollbars. Usar `w-full`.
- Elementos decorativos absolutos llevan `pointer-events-none` y `-z-10`; se recortan con `overflow-hidden` en su padre.
- Textos largos: `break-words` / `hyphens-auto`. Nunca `whitespace-nowrap` en el cuerpo de la carta.
- `-webkit-tap-highlight-color: transparent` y `touch-action: manipulation` en el raíz.

## 5. Checklist de aceptación

- [ ] Cero literales de contenido fuera de `giftData.ts`.
- [ ] Solo la caja de regalo está en el bundle inicial.
- [ ] Prefetch del pastel y la carta antes de que los necesite el usuario.
- [ ] Imágenes con dimensiones, lazy en timeline y eager solo en hero.
- [ ] Sin scroll horizontal a 360px, 390px ni 430px.
