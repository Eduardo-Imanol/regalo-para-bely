---
name: motion-choreography
description: "Coreografía 2D con Framer Motion: solo transform y opacity aceleradas por hardware, staggerChildren, spring y partículas limitadas a 60–80 en móvil para sostener 60 FPS. Use al animar la flor de cristal, los pétalos, las fotos, el flash inicial, el pergamino, transiciones o partículas en El Cofre de los Pétalos (Beli)."
---

# Animación 2D & Física

## 1. Regla de oro: GPU sí, layout no

- Animar **únicamente** `transform` y `opacity`. Framer Motion las promueve a capas compuestas.
- Prohibido animar `width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, `padding`, `font-size`, `border-width` ni `filter: blur()` en elementos grandes.
- Sustituciones obligatorias:

| Prohibido | Usar en su lugar |
|---|---|
| `animate={{ width: 200 }}` | `animate={{ scaleX: 1 }}` con `style={{ originX: 0 }}` |
| `animate={{ top: 40 }}` | `animate={{ y: 40 }}` |
| `animate={{ height: "auto" }}` | `animate={{ scaleY: 1 }}` u opacity + `clipPath` estático |
| `transition: { duration }` en desplazamiento | `x` / `y` con `spring` |

- El prop `layout` solo se permite en cambios pequeños y medidos una vez. Prohibido en listas largas del timeline.

## 2. Coreografía escalonada

```tsx
import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";

const container: Variants = {
  hidden: {},
  show: { transition: { delayChildren: 0.15, staggerChildren: 0.08 } },
  exit: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.96 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 220, damping: 24, mass: 0.8 },
  },
  exit: { opacity: 0, y: -12, transition: { duration: 0.18, ease: "easeIn" } },
};

export function Reveal({ children }: { children: ReactNode }) {
  return (
    <motion.div variants={container} initial="hidden" animate="show" exit="exit">
      {children}
    </motion.div>
  );
}
```

- Cada hijo debe ser `motion.*` con `variants={item}`. Sin esto, el stagger no surte efecto.
- Curvas: `ease: [0.22, 1, 0.36, 1]` para entradas editoriales; `spring` para objetos físicos (tapa, cinta, velas).
- Duraciones: 0.25–0.45s en entradas, 0.15–0.25s en salidas. Solo la carta final puede superar 0.6s.
- Cambios de fase siempre con `<AnimatePresence mode="wait">`: nunca dos escenas con blur vivas a la vez.

## 3. Partículas con techo duro

- Una sola instancia de `<canvas>` de confeti en toda la app. Llamar `confetti.reset()` al desmontar.
- Móvil: 60–80 partículas como máximo. Escritorio: hasta 120. `deviceMemory <= 4` cuenta como gama baja.

```tsx
import confetti from "canvas-confetti";

export function celebrate() {
  const lowEnd = (navigator.deviceMemory ?? 8) <= 4 || window.innerWidth < 480;
  const count = lowEnd ? 60 : 120;
  confetti({
    particleCount: count,
    spread: 65,
    startVelocity: 28,
    origin: { y: 0.75 },
    scalar: 0.8,
    colors: ["#b8894b", "#f3d9a4", "#fffaf0"],
    disableForReducedMotion: true,
    ticks: 160,
    gravity: 1.1,
  });
}
```

- Con `tsparticles`: `fpsLimit: 60`, `detectRetina: false`, `number: { value: 70, density: { enable: false } }`, `fullScreen: { enable: false }` dentro de un `pointer-events-none`.
- Nunca dos motores de partículas activos simultáneamente ni partículas con `backdrop-filter`.
- `prefers-reduced-motion: reduce` elimina el confeti y deja únicamente un crossfade de opacity.

## 4. Velas y soplido

- Apagar la llama: `scale: 0` + `opacity: 0`. El `filter` del resplandor se deja estático; no se anima.
- Humo: 3 o 4 formas SVG con `y` y `opacity`. Prohibido un emisor continuo.
- `whileTap={{ scale: 0.92 }}` en cada vela para que el fallback táctil tenga feedback.

## 5. Checklist de aceptación

- [ ] Ninguna animación toca width, height, top o left.
- [ ] `staggerChildren` en el contenedor y `variants` en cada hijo.
- [ ] Confeti ≤ 80 en móvil y una sola instancia de canvas.
- [ ] `prefers-reduced-motion` respetado.
- [ ] `AnimatePresence mode="wait"` entre fases.
