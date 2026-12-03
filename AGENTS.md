# Reglas del proyecto — El Cofre de los Pétalos / Flor de Cristal (Beli)

Tarjeta interactiva de cumpleaños: **una sola pantalla con scroll** y una flor de cristal en 3D (Three.js). Cada pétalo arrancado se convierte en una foto de Beli con una frase de su mamá; al arrancar los 6 pétalos la flor queda abierta y aparece el pergamino con la carta final.

> **Fuente de verdad:** `docs/ODD-carta-peonia.md`. Si algo no coincide, manda el ODD. Este archivo solo resume el modo de trabajo del agente.

## Identidad y entrega

- Destinataria: **Beli** (la carta se llama "Carta Beli"). **NO es Ivonne.** Nunca escribir "Ivonne".
- Remitente: su mamá. Entrega: **viernes 4 de diciembre de 2026**.
- Proyecto Mis Proyectos: id 20, "El Cofre de los Pétalos — Beli", Tarjetas — encargo, prioridad alta.
- Eduardo es el desarrollador y lidera. El ODD es el workspace tiqueable.

## Regla de trabajo (Eduardo, 2026-12-03)

- Las 6 fotos **no** pasan por Muse: se entregan directo a OpenCode.
- Los 4 modelos GLB **no** pasan por Muse: se entregan directo a OpenCode al final, comprimidos (**< 5 MB cada uno**), para la integración.
- **Fase inicial (ahora):** configuración del proyecto, fondo, colores, animaciones y pergamino. Sin modelos 3D reales ni fotos todavía (usar placeholders).
- **Fase final (después):** integrar los 4 modelos GLB y las 6 fotos.
- No inventar IDs de YouTube, ni fotos, ni colores nuevos, ni fechas.

## Método (ODD)

- Trabajar el checklist de `docs/ODD-carta-peonia.md` de arriba a abajo; marcar `[x]` solo lo verificado.
- Pantalla única: avanzar por bloques (fondo → flor base → pétalos → fotos → pergamino → música).
- Mobile-first a **360 px**, sin scroll horizontal. Revisar móvil antes que escritorio.
- Antes de escribir código de un bloque, cargar la skill correspondiente (abajo).

## Skills obligatorias

Se cargan antes de escribir código de cada bloque. Si dos reglas chocan, prevalece la más restrictiva. OpenCode las carga automáticamente desde `.opencode/skills/` y `~/workspace/custom-skills/`.

### Skills locales (ya instaladas en `.opencode/skills/`)

- [luxury-boutique-ui](.opencode/skills/luxury-boutique-ui/SKILL.md) — estética editorial mobile-first, glassmorphism, tipografía serif + sans.
- [motion-choreography](.opencode/skills/motion-choreography/SKILL.md) — `transform`/`opacity`, stagger, partículas ≤ 60–80 en móvil.
- [webgl-3d-performance](.opencode/skills/webgl-3d-performance/SKILL.md) — dpr [1,2], `dispose()` explícito, fallback SVG/CSS.
- [web-audio-sensors](.opencode/skills/web-audio-sensors/SKILL.md) — YouTube en el primer gesto, fallback táctil.
- [mobile-web-performance](.opencode/skills/mobile-web-performance/SKILL.md) — `giftData.ts`, fases lazy, imágenes sin CLS.
- [impeccable](.opencode/skills/impeccable/SKILL.md) — dirección de arte, verificación visual y cierre del acabado.
- [threejs](.opencode/skills/threejs/SKILL.md) — OpenCode Skills nº 287, MIT, three r186: escenas, GLB, Draco/KTX2, color y R3F.

### Skills externas requeridas (OpenCode Skills)

- `threejs` — instalada (nº 287, MIT, three r186). Escenas, GLB, Draco, KTX2, color, R3F. https://opencodeskills.dev/skills/framework/threejs/
- `threejs-gltf-loading` — GLTFLoader, DRACO/Meshopt/KTX2, AnimationMixer, cross-fade entre modelos. *(pendiente de fuente/instalación)*
- `threejs-scene-setup` — renderer, cámara, loop, resize. *(pendiente de fuente/instalación)*
- `threejs-materials-lighting` — materiales PBR, luces suaves, sin brillo fuerte en el centro. *(pendiente de fuente/instalación)*
- `webapp-testing` — probar en teléfono real, sin micrófono, sin fallos de carga. *(pendiente de fuente/instalación)*
- `framer-motion` — animaciones de interfaz (foto en grande, pergamino, flash). *(pendiente de fuente/instalación)*
- `impeccable` — pbakaus/impeccable; ya disponible localmente.

> Hoy `opencodeskills.dev` solo publica `framework/threejs` de esta lista; `threejs-gltf-loading`, `threejs-scene-setup`, `threejs-materials-lighting`, `webapp-testing` y `framer-motion` no están disponibles ahí (probable bundle Pro). No inventarlas: pedirlas a Eduardo o instalarlas cuando exista la fuente.

### Skills propias de Eduardo (leer antes de escribir prompts)

Viven en `~/workspace/custom-skills/` y están registradas en `opencode.json` (`skills.paths`). **No existen todavía en esta máquina**; cuando Eduardo las agregue, se cargan solas.

- `~/workspace/custom-skills/direccion-visual-pantallas/SKILL.md` — protocolo visual de 6 pasos (gap audit, atmósfera, materialidad 2D vs 3D, tipografía, interactividad/fallbacks, modularidad en `giftData.ts`). Los prompts deben seguir este protocolo, no una descripción plana.
- `~/workspace/custom-skills/desarrollo-odd-opencode/SKILL.md` — ODD para OpenCode.
- `~/workspace/custom-skills/sdd-a-odd-opencode/SKILL.md` — base SDD → ODD.

## Regla Bloom (de la tarjeta Ivonne, sigue vigente)

- **NO** usar `@react-three/postprocessing` (rompe con `three@0.186.0`). Ya está fuera de `package.json`; no agregarlo.
- Bloom nativo de Three.js: `EffectComposer` + `RenderPass` + `UnrealBloomPass` de `three/addons/postprocessing/*`, **solo si hace falta** y con fuerza baja.
- Centro de la flor **sin brillo fuerte**.

## Protocolo visual (resumen; la skill completa manda)

1. **Gap audit:** actual vs. referencia (ELIMINAR / CONSERVAR).
2. **Atmósfera:** nunca color plano; gradiente acuarela rosa/champán con hex exactos, bokeh y partículas `pointer-events: none`.
3. **Materialidad:** HTML/CSS para UI, Canvas/Three.js para la flor real. Si el GLB ya existe, **NO** re-esculpirlo; darle color/material/luz en Three.js. Por material: hex, roughness, metalness, clearcoat.
4. **Tipografía:** serif editorial para títulos/carta, sans limpia para etiquetas/botones; texto exacto en español, móvil `100dvh`, 360–430 px, un control por función.
5. **Interactividad y fallbacks:** trigger, duración/easing, estados de carga/permiso, fallback si el GLB falla (imagen), no autoplay de audio sin toque del usuario.
6. **Modularidad:** datos variables en `giftData.ts`; `dpr={[1, 2]}`, limpieza, límite de partículas, lazy loading.

## Prompts (OpenCode no ve las imágenes)

- Un prompt = un microtask = un cambio visible: objetivo, especificación, archivos, qué debe verse/funcionar y cómo verificarlo.
- OpenCode **no tiene visión** de las imágenes de referencia: describir todo en palabras (colores/hex, tamaños, posiciones, animaciones).

## Paleta (provisional — confirmar hex exacto)

Tomar el **hex exacto** de los mockups JPG creados por Eduardo (`~/workspace/imagine_media/`). Mientras no estén disponibles, usar provisionalmente estos valores de la tarjeta de Ivonne:

| Nombre | Variable CSS | Valor |
| --- | --- | --- |
| Champán cálido | `--champagne` | `#F9EEDD` |
| Champán medio | `--champagne-medio` | `#F3D9B8` |
| Melocotón | `--peach` | `#EFB98A` |
| Melocotón claro | `--peach-claro` | `#E8C4A8` |
| Lavanda clara | `--lavender` | `#CBB3D1` |
| Lavanda oscura | `--lavender-oscuro` | `#A98FB8` |
| Rosa dorado | `--rose-gold` | `#D9A08C` |
| Rosa dorado oscuro | `--rose-gold-oscuro` | `#B76E79` |
| Dorado chispas/texto | `--dorado` | `#C9A227` |
| Dorado claro | `--dorado-claro` | `#E8C87A` |
| Texto principal | `--texto` | `#8A6D3B` |
| Texto de la carta | `--texto-carta` | `#5C4033` |

- El fondo **nunca** es plano: degradado acuarela + bokeh + partículas (`pointer-events: none`).
- Centro dorado **suave**: sin brillo fuerte ni destello luminoso en el centro.

## Contenido exacto (no improvisar)

- **Carta final:** usar `carta-beli-final.txt` palabra por palabra. No modificar.
- **6 frases:** orden de aparición **1, 6, 5, 2, 4, 3** (ver ODD). No reordenar ni reescribir.
- **Fotos:** 6, en orden aleatorio; las entrega Eduardo. No inventar ni usar las de los mockups.
- **Música:** 3 canciones en lista con el mismo sistema de la tarjeta anterior (YouTube IFrame API, barra fija). Los IDs los define Eduardo. **No** usar "Como la flor" de Selena.

## Técnica

- Stack: **React 18 + Vite + TypeScript + Tailwind + Three.js / React Three Fiber** (mismo que `capsula-del-tiempo`).
- Sistema de música y pergamino: duplicar **solo** el sistema de `capsula-del-tiempo` (`src/hooks/useMusic.tsx`, `src/components/MusicPlayerBar.tsx`, `src/stages/FinalLetterStage.tsx`); no copiar contenido.
- Contenido visible centralizado en `src/config/giftData.ts`.
- Comandos: `npm run dev` (5173), `npm run build`, `npm run typecheck`. Ver `run.md`.

## Verificación antes de cerrar

- `npm run typecheck` y `npm run build` limpios.
- A 360 px: sin scroll horizontal, fondo animado, textos legibles, partículas con `pointer-events: none`.
- WebGL con fallback si falla.
