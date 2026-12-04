# ODD — El Cofre de los Pétalos / Flor de Cristal — Beli

> **Este documento es la spec principal y la fuente de verdad del proyecto.**
> Si una instrucción de cualquier otro archivo (`AGENTS.md`, skills, comentarios) choca con este ODD, manda el ODD.
> El checklist de microtareas de abajo es el workspace tiqueable: se marca `[x]` solo lo verificado.

## Metadatos

| Campo | Valor |
| --- | --- |
| Destinataria | **Beli** (carta "Carta Beli"; **NO** Ivonne) |
| Remitente | Su mamá |
| Entrega | **viernes 4 de diciembre de 2026** |
| Tipo | Tarjeta interactiva de cumpleaños, una sola pantalla con scroll, 3D en Three.js |
| Proyecto Mis Proyectos | id **20**, "El Cofre de los Pétalos — Beli", Tarjetas — encargo, prioridad **alta** |
| Estado | ODD creado **2026-12-03** a petición expresa de Eduardo. No es la entrega final: Eduardo trabaja en paralelo comprimiendo los 4 modelos. |
| Líder / dev | Eduardo (el ODD es su workspace tiqueable) |

## Regla de trabajo (Eduardo, 2026-12-03)

- Las **6 fotos** NO se le pasan a Muse; se le pasan directo a OpenCode.
- Los **4 modelos GLB** tampoco se le pasan a Muse; se le pasan directo a OpenCode al final, ya comprimidos (**< 5 MB cada uno**), para la fase final de integración.
- **Fase inicial (este ODD, ahora):** configuración inicial del proyecto, fondo, colores, animaciones y pergamino. Sin modelos 3D reales ni fotos todavía (placeholders).
- **Fase final (después, otra versión):** integración de los modelos 3D y de las fotos.
- OpenCode instala automáticamente las skills necesarias (ver "Skills").
- No inventar IDs de YouTube, ni fotos, ni colores nuevos, ni fechas.

## Resumen del concepto

Una peonía de cristal en 3D, en el centro de la pantalla. Al inicio está cerrada como un capullo. Cada pétalo que se arranca con el dedo se convierte en una foto de Beli, con una frase de su mamá debajo. Cuando se arrancan los 6 pétalos, la flor queda totalmente abierta, sin brillo fuerte en el centro, y sale el pergamino con la carta final.

## Paleta — NO inventar colores nuevos

Usar exactamente los colores de las imágenes ya creadas y seleccionadas por Eduardo (mockups JPG en `~/workspace/imagine_media/`):

- Fondo **rosa / champán / melocotón acuarela**, con partículas doradas suaves.
- Pétalos **rosa cristal translúcido**, borde dorado.
- **Centro dorado suave, SIN brillo fuerte, SIN destello luminoso en el centro.** En el modelado 3D el centro no va a salir con mucho brillo; la idea es solo modelar la flor.
- Texto dorado / marrón suave (`#8A6D3B`, `#5C4033` como referencia de la tarjeta anterior, solo si coincide con las imágenes; si no, tomar el hex exacto de las imágenes).
- Fondo **NUNCA plano**; gradiente acuarela + bokeh + partículas, `pointer-events: none`.

> **Pendiente bloqueante de color:** extraer el hex exacto de los mockups cuando estén disponibles. Mientras tanto, la paleta provisional vive en `AGENTS.md` y en `src/index.css`, marcada como provisional.

## Las 3 imágenes / 4 modelados (referencia visual)

| Modelo | Descripción | Imagen de referencia |
| --- | --- | --- |
| Modelo 1 | Flor cerrada (capullo) | `media-generation-flor-de-cristal-cofre-petalos-0-072f9d15-4cce-442a-a7cc-85da49255838.jpg` (también `1000197698_0_3c27.jpg`) |
| Modelo 2 | Flor entreabierta: pétalos separados, centro dorado visible, sin brillo fuerte | `media-generation-flor-de-cristal-mas-abierta-0-787d8d06-ab41-4150-a4b8-a80f06e5c074.jpg` |
| Modelo 3 | Flor totalmente abierta: pétalos muy separados, centro suave, SIN brillo | `media-generation-flor-de-cristal-abierta-sin-br-0-5daef598-8019-4a30-805c-75a556481e0b.jpg` |
| Modelo 4 | Un solo pétalo solitario sobre el mismo fondo rosa | `media-generation-flor-de-cristal-petalo-solitar-0-725a2a1b-ad11-46bf-b003-f2cdd25a9f90.jpg` |

- Todos los modelos se **precargan al inicio** (una sola pantalla; cambio de Modelo A a Modelo B instantáneo).
- Cada modelo **< 5 MB**. Mismo origen, misma escala, misma posición, para que el cambio no se note.
- La cámara se acerca un poquito en cada cambio para enmascararlo.

## Flujo (una sola pantalla)

1. **Flash inicial** (como la transición Pantalla 1 → Pantalla 2 del regalo de la tarjeta de Ivonne).
2. Después del flash comienza la música y aparece el **Modelo 1**, flor grande, girando sola, lento, automáticamente.
3. Texto arriba desde el inicio: **"Arranca los pétalos"**.
   Texto de apertura (primera frase, arriba): *"Feliz cumpleaños hija, te quiero mucho, y sé que no es mucho, pero te regalo esta flor con las cualidades que más me gustan de ti."*
4. **Modelo 1** lleva 2 pétalos que brillan para arrancar. Se arrancan. Luego **Modelo 2** (2 pétalos), luego **Modelo 3** (2 pétalos). Total 6 pétalos, en grupos **2-2-2**.
5. **Arrancar un pétalo:** el pétalo que se puede arrancar brilla. Se arrastra con el dedo en cualquier dirección; al llegar al centro se transforma en la foto. La foto aparece en grande con su frase debajo, luego se va a un lado y se vuelve transparente/oculta (solo se ve un instante mientras se acomoda). Así la pantalla no se ve sucia/amontonada.
6. **Mover la flor vs. arrancar el pétalo (sin conflicto):**
   - Arrastrar sobre la flor o el fondo = gira la flor (OrbitControls).
   - Arrastrar empezando sobre el pétalo que brilla = arranca ese pétalo.
   - La flor gira y los pétalos aparte se mueven junto con ella (van emparentados al modelo principal).
7. Al final, con la flor totalmente abierta, aparecen momentáneamente **todas las fotos juntas** alrededor de la flor.
   - Tocar la flor = las fotos desaparecen; soltar = vuelven a aparecer.
   - Tocar una foto = zoom in; tocar fuera de la foto = zoom out.
8. **5 segundos después del último pétalo**, aparece el **pergamino** con la carta final, estilo pergamino, con scroll para ir bajando. El pergamino va en la lista/scroll sobre el fondo rosa; el modelado 3JS va en esa lista.
9. **Luces y animación alrededor:** estelas de luz brillante alrededor de la flor, partículas doradas suaves, bokeh, `pointer-events: none`. Luz tenue, nunca fuerte. Centro sin brillo fuerte.

## Las 6 frases — orden final de aparición: 1, 6, 5, 2, 4, 3

La frase larga de cada grupo da tiempo de leer mientras se carga/cambia el siguiente modelo por detrás, sin que se note.

| # | Frase (texto exacto) |
| --- | --- |
| 1 | Hija, cada año que cumples me recuerdas lo rápido que pasa el tiempo y lo hermoso que es verte crecer. |
| 2 | Desde que llegaste, mi vida tiene más luz, más color y más sentido, y verte crecer ha sido el regalo más grande que Dios me dio. |
| 3 | Eres una mujer valiente, con un corazón enorme, y aunque la vida te ponga pruebas, tú siempre encuentras la manera de salir adelante con amor. |
| 4 | Nunca dudes de lo mucho que vales, hija, eres capaz de todo lo que te propongas. |
| 5 | Me siento bendecida de ser tu mamá. |
| 6 | Nunca olvides que siempre voy a estar para ti, en lo bueno y en lo difícil. |

**Mapeo de aparición (no reordenar ni reescribir):**

| Pétalo | Frase |
| --- | --- |
| Pétalo 1 | Frase 1 |
| Pétalo 2 | Frase 6 |
| Pétalo 3 | Frase 5 |
| Pétalo 4 | Frase 2 |
| Pétalo 5 | Frase 4 |
| Pétalo 6 | Frase 3 |

## Fotos

- **6 fotos**, en orden aleatorio, sin orden específico.
- Las entrega/ordena Eduardo directo a OpenCode. **NO inventar fotos**; las fotos de los mockups son solo ejemplos.

## Música — 3 canciones en lista, mismo sistema que la tarjeta anterior

Duplicar **SOLO** el sistema de música del repo `https://github.com/Eduardo-Imanol/capsula-del-tiempo` (ver ODD Ivonne): `src/hooks/useMusic.tsx` (YouTube IFrame API, reproductor oculto, loop) y `src/components/MusicPlayerBar.tsx` (barra fija abajo: play/pausa, corazón, progreso, mute). La música empieza con el primer toque (no autoplay al abrir, por Safari).

Lista, en este orden (3 canciones, para que no se repita una sola):

1. Las Mañanitas (la misma canción de cumpleaños)
2. No crezcas más — Tercer Cielo
3. Gracias a ti

- **NO** usar "Como la flor" de Selena: la letra es de despecho, no queda para una mamá a su hija.
- Los IDs de YouTube de las 3 canciones los pone OpenCode / Eduardo (**no inventar IDs**).

## Carta final — Carta Beli (texto EXACTO, no modificar)

Archivo: `carta-beli-final.txt` (en la raíz del proyecto). Usar exactamente ese archivo.

```text
Mi querida hija,

Hoy, en el día de tu cumpleaños, me detengo un momento a mirar atrás y a agradecerle a la vida por el regalo más hermoso que me ha dado: tú.

Desde el momento en que llegaste, llenaste mis días de una luz y una alegría que no conocía. Verte crecer, descubrir el mundo con esa mirada única, tropezarte, levantarte y convertirte en la gran persona que eres hoy, ha sido el mayor orgullo de mi vida.

Quiero que sepas que, sin importar cuántos años cumplas o los caminos que decidas tomar, siempre estaré aquí. Seré tu refugio cuando lo necesites, tu porrista más fiel en tus triunfos y la primera en abrazarte si el camino se pone difícil.

Te deseo un año lleno de sueños cumplidos, de risas sinceras, de valentía para alcanzar lo que deseas y de mucha paz en tu corazón. Que nunca se apague esa chispa tan hermosa que te hace ser tú misma.

¡Feliz cumpleaños, amor de mi vida! Te amo con todo mi corazón.

Con todo mi amor,
Tu mamá
```

## Skills

Se cargan antes de escribir código de cada bloque. OpenCode las carga automáticamente desde `.opencode/skills/`, `.agents/skills/` y `~/workspace/custom-skills/`.

### Locales (instaladas en `.opencode/skills/`)

| Bloque | Skill |
| --- | --- |
| Estética, UI, tipografía, glass | `luxury-boutique-ui` |
| Animaciones, partículas, stagger | `motion-choreography` |
| Flor 3D, GLB, luces, raycast, dispose | `webgl-3d-performance` |
| Escenas Three.js, glTF, Draco/KTX2, color, R3F | `threejs` |
| Música YouTube, permisos, sensores | `web-audio-sensors` |
| Estructura, `giftData.ts`, lazy, CLS | `mobile-web-performance` |
| Dirección de arte y cierre visual | `impeccable` |

### Externas requeridas (OpenCode Skills)

- `threejs` — instalada (nº 287, MIT, three r186). Escenas, GLB, Draco, KTX2, color, R3F. https://opencodeskills.dev/skills/framework/threejs/
- `threejs-gltf-loading` — instalada (`gamedev-skills/awesome-gamedev-agent-skills`). GLTFLoader, DRACO/Meshopt/KTX2, AnimationMixer, cross-fade.
- `threejs-scene-setup` — instalada (`gamedev-skills/awesome-gamedev-agent-skills`). renderer, cámara, loop, resize, OrbitControls.
- `threejs-materials-lighting` — instalada (`gamedev-skills/awesome-gamedev-agent-skills`). materiales PBR, luces suaves, sin brillo fuerte en el centro.
- `webapp-testing` — instalada (`anthropics/skills`). Playwright para probar la web local.
- `framer-motion` — instalada (`Mindrally/skills`). animaciones de interfaz (foto en grande, pergamino, flash).
- `impeccable` — pbakaus/impeccable; local en `.opencode/skills/`.

> Las 5 de skills.sh viven en `.agents/skills/`; `threejs` e `impeccable` en `.opencode/skills/`. Verificar con `npx skills list` y `opencode debug skill`.

### Propias de Eduardo (leer antes de escribir prompts)

Viven en `~/workspace/custom-skills/` (registradas en `opencode.json` → `skills.paths`). **Aún no existen en esta máquina.**

- `direccion-visual-pantallas/SKILL.md` — protocolo visual de 6 pasos (gap audit, atmósfera, materialidad 2D vs 3D, tipografía, interactividad/fallbacks, modularidad en `giftData.ts`).
- `desarrollo-odd-opencode/SKILL.md` — ODD para OpenCode.
- `sdd-a-odd-opencode/SKILL.md` — base SDD → ODD.

## Regla Bloom (de la tarjeta Ivonne, sigue vigente)

- **NO** usar `@react-three/postprocessing` (rompe con `three@0.186.0`). Ya está fuera de `package.json`; no agregarlo.
- Bloom nativo de Three.js: `EffectComposer` + `RenderPass` + `UnrealBloomPass` de `three/addons/postprocessing/*`, **solo si hace falta** y con fuerza baja.
- Centro de la flor **sin brillo fuerte**.

## Protocolo visual (resumen; la skill completa manda)

1. **Gap audit:** actual vs. referencia (ELIMINAR / CONSERVAR).
2. **Atmósfera:** nunca color plano; gradiente acuarela rosa/champán con hex exactos, bokeh y partículas `pointer-events: none`.
3. **Materialidad:** HTML/CSS para UI, Canvas/Three.js para la flor; si el GLB existe, **no** re-esculpirlo. Por material: hex, roughness, metalness, clearcoat.
4. **Tipografía:** serif editorial en títulos/carta, sans en etiquetas/botones; español exacto, `100dvh`, 360–430 px, un control por función.
5. **Interactividad y fallbacks:** trigger, duración/easing, estados de carga/permiso, fallback si el GLB falla, sin autoplay de audio sin toque.
6. **Modularidad:** datos variables en `giftData.ts`; `dpr={[1, 2]}`, limpieza, partículas limitadas, lazy loading.

> Un prompt = un microtask = un cambio visible (objetivo, especificación, archivos, resultado esperado, verificación). OpenCode **no ve las imágenes**: describir colores/hex, tamaños, posiciones y animaciones en palabras.

## Checklist de microtareas (tiqueable)

### Fase inicial — configuración (ahora)

- [x] Crear configuración de OpenCode (`opencode.json`, `AGENTS.md`, este ODD, `run.md`).
- [x] Instalar skills externas vía skills.sh: `threejs-*` (gamedev), `webapp-testing` (anthropics), `framer-motion` (Mindrally) en `.agents/skills/`.
- [x] Instalar skills locales + `threejs` (nº 287) + `impeccable` en `.opencode/skills/`.
- [x] Registrar `~/workspace/custom-skills` en `opencode.json` (pendiente de que Eduardo las agregue).
- [x] Deps `three` r186, `@react-three/fiber`, `@react-three/drei`, `framer-motion`; sin `@react-three/postprocessing`.
- [x] Scaffold en blanco, solo fondo rosa acuarela, corriendo en local (`npm run dev`, 5173).
- [x] Dejar la carta exacta en `carta-beli-final.txt`.
- [x] Esqueleto React + Vite + TS + Tailwind + R3F instalado y compilando (`npm run typecheck`, `npm run build`).
- [x] Variables CSS de paleta provisional en `src/index.css` (marcadas como pendientes de hex exacto).
- [x] Fondo animado: gradiente acuarela + bokeh + partículas doradas + estelas de luz con `pointer-events: none` (mobile-first, 360–430px, `100dvh`).
- [x] Estructura de `src/config/giftData.ts` con frases, apertura y placeholders de fotos/IDs/modelos.
- [x] Escena base de la flor girando lento, centrada, sin brillo fuerte en el centro (GLB de ejemplo).
- [x] Flash inicial + transición (<1s, no bloquea); música arranca en el primer toque (YouTube IFrame API, sin ID aún = no bloquea).
- [x] Textos de apertura: "Arranca los pétalos" + primera frase (serif, dorado, legibles en móvil).
- [x] Lógica de grupos 2-2-2 y cambio de Modelo 1 → 2 → 3 con fundido ~150 ms y cámara acercándose.
- [x] Interacción pétalo (brilla + arrastre) vs. giro de la flor (OrbitControls), sin conflicto.
- [x] Transformación pétalo → foto + frase; foto se aparta y se oculta.
- [x] Vista final de las 6 fotos alrededor de la flor (tocar flor / tocar foto).
- [x] Pergamino con la carta final a los 5 s del último pétalo (scroll).
- [x] Sistema de música YouTube (lista de 3, barra fija) duplicado de `capsula-del-tiempo`, sin IDs inventados.
- [ ] Fallback WebGL (SVG/CSS) verificado.
- [ ] Revisión visual a 360 px sin scroll horizontal + `npm run build` limpio.

### Fase final — integración (después)

- [x] Integrar los 4 modelos GLB (ejemplo, pendiente reemplazar por los optimizados < 5 MB c/u), precargados y alineados.
- [x] Integrar las 6 fotos (orden aleatorio) con su frase según el orden 1-6-5-2-4-3.
- [ ] Definir e integrar los IDs de YouTube de las 3 canciones.
- [ ] Confirmar hex exacto de la paleta desde los mockups y reemplazar los provisionales.
- [ ] QA final en móvil real (Safari iOS y Chrome Android) + build de producción.

## Dudas / pendientes (no bloquean la configuración)

1. Hex exacto de los mockups (aún no disponibles en `~/workspace/imagine_media/`).
2. IDs de YouTube de las 3 canciones (los define Eduardo).
3. Las 6 fotos y los 4 GLB (los entrega Eduardo al final).
4. Skills externas ya instaladas vía skills.sh (ver sección Skills); `threejs` desde opencodeskills.dev.
5. `~/workspace/custom-skills/` no existe en esta máquina; se cargará sola cuando Eduardo la agregue.

---

## Anexo — Spec original íntegra (texto entregado por Eduardo, 2026-12-03)

> Se conserva sin parafrasear como registro de origen. Ante cualquier duda, este anexo y las secciones de contenido exacto de arriba mandan.

El Cofre de los Pétalos / Flor de Cristal — Beli
Para: Beli (así le dicen; carta "Carta Beli", NO Ivonne)
Entrega: viernes 4 de diciembre de 2026
Tipo: tarjeta interactiva de cumpleaños, una sola pantalla con scroll, 3D en Three.js
Proyecto Mis Proyectos: id 20, "El Cofre de los Pétalos — Beli", Tarjetas — encargo, prioridad alta
Estado: ODD creado 2026-12-03 a petición expresa de Eduardo. NO es la entrega final; Eduardo trabaja en paralelo comprimiendo los 4 modelos.

Regla de trabajo (Eduardo, 2026-12-03)
- Las 6 fotos NO se le pasan a Muse; se le pasan directo a OpenCode.
- Los 4 modelos GLB tampoco se le pasan a Muse; se le pasan directo a OpenCode al final, ya comprimidos (< 5 MB cada uno), para la fase final de integración.
- Fase inicial (este ODD, ahora): configuración inicial del proyecto, fondo, colores, animaciones, pergamino.
- Fase final (después, otra versión): integración de los modelos 3D y de las fotos.
- OpenCode instala automáticamente las skills necesarias (ver "Skills").
- Eduardo es el desarrollador y lidera; Muse automatiza lo repetitivo (investigación + ODD). El ODD es su workspace tiqueable.

Resumen del concepto
Una peonía de cristal en 3D, en el centro de la pantalla. Al inicio está cerrada como un capullo. Cada pétalo que se arranca con el dedo se convierte en una foto de Beli, con una frase de su mamá debajo. Cuando se arrancan los 6 pétalos, la flor queda totalmente abierta, sin brillo fuerte en el centro, y sale el pergamino con la carta final.

Paleta — NO inventar colores nuevos
- Usar exactamente los colores de las imágenes ya creadas y seleccionadas por Eduardo (mockups JPG en ~/workspace/imagine_media/).
- Fondo rosa / champán / melocotón acuarela, con partículas doradas suaves.
- Pétalos rosa cristal translúcido, borde dorado.
- Centro dorado suave, SIN brillo fuerte, SIN destello luminoso en el centro. En el modelado 3D el centro no va a salir con mucho brillo; la idea es solo modelar la flor.
- Texto dorado / marrón suave (#8A6D3B, #5C4033 como referencia de la tarjeta anterior, solo si coincide con las imágenes; si no, tomar el hex exacto de las imágenes).
- Fondo NUNCA plano; gradiente acuarela + bokeh + partículas, pointer-events: none.

Las 3 imágenes / 3 modelados (referencia visual)
- Modelo 1 — Flor cerrada. Imagen: media-generation-flor-de-cristal-cofre-petalos-0-072f9d15-4cce-442a-a7cc-85da49255838.jpg (también la subida por Eduardo 1000197698_0_3c27.jpg).
- Modelo 2 — Flor entreabierta. Imagen: media-generation-flor-de-cristal-mas-abierta-0-787d8d06-ab41-4150-a4b8-a80f06e5c074.jpg. Más abierta que la primera, pétalos separados, centro dorado visible, sin brillo fuerte.
- Modelo 3 — Flor totalmente abierta. Imagen: media-generation-flor-de-cristal-abierta-sin-br-0-5daef598-8019-4a30-805c-75a556481e0b.jpg. Aún más abierta, pétalos muy separados, centro suave, SIN brillo.
- Modelo 4 — Un solo pétalo. Imagen: media-generation-flor-de-cristal-petalo-solitar-0-725a2a1b-ad11-46bf-b003-f2cdd25a9f90.jpg. Un pétalo solitario, sobre el mismo fondo rosa, sin la flor completa.
Todos los modelos se precargan al inicio (una sola pantalla, cambio de Modelo A a Modelo B instantáneo). Cada modelo < 5 MB. Mismo origen, misma escala, misma posición, para que el cambio no se note. Cámara se acerca un poquito en cada cambio para enmascararlo.

Flujo (una sola pantalla)
- Flash inicial (como la transición Pantalla 1 → Pantalla 2 del regalo en la tarjeta de Ivonne). Después del flash, comienza la música y aparece el Modelo 1, flor grande, girando sola, lento, automáticamente.
- Texto arriba desde el inicio: "Arranca los pétalos".
- Texto de apertura (primera frase, arriba): "Feliz cumpleaños hija, te quiero mucho, y sé que no es mucho, pero te regalo esta flor con las cualidades que más me gustan de ti."
- Modelo 1 lleva 2 pétalos que brillan para arrancar. Se arrancan. Luego Modelo 2 (2 pétalos), luego Modelo 3 (2 pétalos). Total 6 pétalos, en grupos 2-2-2.
- Arrancar un pétalo: el pétalo que se puede arrancar brilla. Se arrastra con el dedo en cualquier dirección. Al llegar al centro, se transforma en la foto: la foto aparece en grande, con su frase debajo, y luego se va a un lado y se vuelve transparente / oculta (solo se ve un instante mientras se acomoda). Así la pantalla no se ve sucia / amontonada.
- Mover la flor vs. arrancar el pétalo (sin conflicto): arrastrar con el dedo sobre la flor o el fondo = gira la flor (como el pastel, OrbitControls). Arrastrar empezando sobre el pétalo que brilla = arranca ese pétalo. La flor gira y los pétalos que están aparte se mueven junto con ella (van pegados / emparentados al modelo principal).
- Al final, con la flor totalmente abierta, aparecen momentáneamente todas las fotos juntas alrededor de la flor.
- Tocar la flor = las fotos desaparecen; soltar = vuelven a aparecer.
- Tocar una foto = zoom in; tocar fuera de la foto = zoom out.
- 5 segundos después del último pétalo, aparece el pergamino con la carta final, estilo pergamino, con scroll para ir bajando. El pergamino va en una lista / scroll sobre el fondo rosa; el modelado 3JS va en esa lista.
- Luces y animación alrededor: estelas de luz brillante alrededor de la flor, partículas doradas suaves, bokeh, pointer-events: none. Luz tenue, nunca fuerte. Centro sin brillo fuerte.

Las 6 frases — orden final: 1, 6, 5, 2, 4, 3
(La frase larga de cada grupo da tiempo de leer mientras se carga / cambia el siguiente modelo por detrás, sin que se note.)
1. Hija, cada año que cumples me recuerdas lo rápido que pasa el tiempo y lo hermoso que es verte crecer.
2. Desde que llegaste, mi vida tiene más luz, más color y más sentido, y verte crecer ha sido el regalo más grande que Dios me dio.
3. Eres una mujer valiente, con un corazón enorme, y aunque la vida te ponga pruebas, tú siempre encuentras la manera de salir adelante con amor.
4. Nunca dudes de lo mucho que vales, hija, eres capaz de todo lo que te propongas.
5. Me siento bendecida de ser tu mamá.
6. Nunca olvides que siempre voy a estar para ti, en lo bueno y en lo difícil.
Orden de aparición (1, 6, 5, 2, 4, 3):
- Pétalo 1 → frase 1
- Pétalo 2 → frase 6
- Pétalo 3 → frase 5
- Pétalo 4 → frase 2
- Pétalo 5 → frase 4
- Pétalo 6 → frase 3
Fotos: 6 fotos, en orden aleatorio, sin orden específico. Eduardo las ordena mientras programa / se las pasa directo a OpenCode. NO inventar fotos; las fotos de los mockups son solo ejemplos.

Música — 3 canciones en lista, mismo sistema que la tarjeta anterior
- Duplicar SOLO el sistema de música del repo https://github.com/Eduardo-Imanol/capsula-del-tiempo (ver ODD Ivonne): src/hooks/useMusic.tsx (YouTube IFrame API, reproductor oculto, loop) y src/components/MusicPlayerBar.tsx (barra fija abajo, play/pausa, corazón, progreso, mute). La música empieza con el primer toque (no autoplay al abrir, por Safari).
- Lista, en este orden (3 canciones, para que no se repita una sola): Las Mañanitas (la misma canción de cumpleaños); No crezcas más — Tercer Cielo; Gracias a ti.
- NO usar "Como la flor" de Selena: la letra es de despecho, no queda para una mamá a su hija.
- Los IDs de YouTube de las 3 canciones los pone OpenCode / Eduardo (no inventar IDs).

Carta final — Carta Beli (texto EXACTO, no modificar ni una palabra)
Archivo: carta-beli-final.txt (en esta misma carpeta). Usar exactamente ese archivo. (Texto completo en la sección "Carta final" de este ODD y en `carta-beli-final.txt`.)
