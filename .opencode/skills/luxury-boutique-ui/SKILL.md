---
name: luxury-boutique-ui
description: "Estética boutique editorial mobile-first, glassmorphism de alto rendimiento y sistema tipográfico Cormorant Garamond / Playfair Display + Plus Jakarta Sans. Use al diseñar o implementar El Cofre de los Pétalos / Flor de Cristal (Beli): flor 3D, pétalos, fotos, pergamino/carta final y cualquier UI táctil de lujo en 360–430px."
---

# Estética Boutique & Glassmorphism

Reglas técnicas obligatorias para la experiencia "Cápsula del Tiempo / Cartas Mágicas". Aplicar antes de escribir cualquier componente visual.

## 1. Viewport y base móvil

- Diseñar primero para 360px; 430px es el techo. Ningún layout depende de anchos de escritorio.
- Altura siempre `100dvh`. Prohibido `100vh` (salta con el browser chrome en Safari iOS y Chrome Android).
- Meta viewport con `viewport-fit=cover`; todo borde expuesto usa `env(safe-area-inset-*)`.
- Raíz: `w-full max-w-[430px] mx-auto overflow-x-hidden`. Prohibido `w-screen` y `100vw`.
- `html, body, #root { overflow-x: hidden }`; `touch-action: manipulation` para eliminar el doble tap.

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

```css
:root {
  --ink: #2b2118;
  --ivory: #fbf7ef;
  --amber: #b8894b;
  --font-serif: var(--font-cormorant), Georgia, serif;
  --font-sans: var(--font-jakarta), system-ui, sans-serif;
}
html { height: 100%; overflow-x: hidden; }
body { min-height: 100dvh; margin: 0; background: var(--ivory); color: var(--ink); }
#root { min-height: 100dvh; overflow-x: hidden; }
.shell {
  width: 100%;
  max-width: 430px;
  margin-inline: auto;
  min-height: 100dvh;
  padding-top: max(1rem, env(safe-area-inset-top));
  padding-bottom: max(1.5rem, env(safe-area-inset-bottom));
  padding-left: env(safe-area-inset-left);
  padding-right: env(safe-area-inset-right);
}
```

## 2. Glassmorphism con presupuesto GPU

- Máximo **una** capa con `backdrop-filter` por pantalla; se toleran dos solo si no se solapan. Prohibido anidar blurs (padre + hijo).
- Usar `backdrop-blur-md` (12px). Prohibido `blur-2xl` / `blur-3xl` en superficies grandes o contenedores con scroll.
- Toda superficie de cristal lleva las tres capas: fondo translúcido + borde ámbar + sombra suave.
- `will-change: transform` solo mientras dura la animación; retirarlo al terminar. Prohibido `will-change: backdrop-filter`.
- Si no hay soporte o el usuario pide menos transparencia, degradar a fondo casi opaco sin blur.

```tsx
<div className="rounded-3xl border border-amber-200/40 bg-amber-50/55 px-5 py-6 shadow-[0_8px_30px_rgba(74,51,26,0.10)] backdrop-blur-md">
  <p className="font-serif text-2xl leading-tight text-ink">Una carta para ti</p>
</div>
```

```css
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass { background: rgba(251, 247, 239, 0.97); }
}
@media (prefers-reduced-transparency: reduce) {
  .glass { background: rgba(251, 247, 239, 0.97); backdrop-filter: none; }
}
```

## 3. Sistema tipográfico

- Titulares y cuerpo de cartas: `Cormorant Garamond` por defecto; `Playfair Display` reservado para la portada. Controles, etiquetas y contadores: `Plus Jakarta Sans`.
- Cargar con `next/font/google` o `<link>` con `display=swap`; exponer CSS variables. Prohibido repetir `font-family` inline.
- Escala: carta `clamp(1.25rem, 5.5vw, 1.6rem)` / leading 1.55; título `clamp(2.25rem, 11vw, 3.25rem)` / leading 1.05 / tracking -0.02em; controles `0.875rem` / tracking 0.08em / uppercase.
- Texto de carta ≥ 16px (evita zoom automático en iOS). Todo target táctil ≥ 44px.

```tsx
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  display: "swap",
  weight: ["400", "500", "600"],
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});
```

## 4. Paleta y superficies

- Fondo crema cálido, tinta marrón profunda, un único acento ámbar por pantalla.
- Gradientes estáticos, nunca animar `background-position`.
- Brillo interior con `box-shadow: inset 0 1px 0 rgba(255,255,255,.45)` en lugar de bordes blancos gruesos.

```tsx
<main className="relative isolate overflow-hidden bg-[radial-gradient(120%_80%_at_50%_0%,#fff8e9_0%,#f3e6d0_100%)]">
  <div className="shell">{children}</div>
</main>
```

## 5. Checklist de aceptación

- [ ] 360px sin desbordamiento horizontal.
- [ ] Una sola capa `backdrop-blur-md` visible por pantalla.
- [ ] Safe areas aplicadas arriba y abajo.
- [ ] Serif en carta y título; Jakarta en controles.
- [ ] Targets ≥ 44px y texto de carta ≥ 16px.
