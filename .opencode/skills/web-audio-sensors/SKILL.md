---
name: web-audio-sensors
description: "YouTube IFrame API anclado al primer gesto del usuario para cumplir autoplay en Safari iOS y Chrome Android, y detección de soplido con Web Audio API (AudioContext + AnalyserNode) con apagado de pistas y fallback táctil. Use para la música de YouTube en el primer gesto, la barra del reproductor y los permisos/fallback táctil en El Cofre de los Pétalos (Beli)."
---

# YouTube API & Micrófono

## 1. YouTube IFrame API: solo dentro del gesto

- La API se puede precargar en `head`, pero **el reproductor se crea y se reproduce únicamente** dentro de `onClick` / `onTouchStart` del usuario. Prohibido crearlo en `useEffect`, en `onReady` del mount ni en un timer.
- iOS Safari exige gesto del usuario y `playsinline: 1`; Android Chrome exige que el gesto llegue antes de `playVideo()`.
- Parámetros obligatorios: `autoplay: 1`, `loop: 1`, `playlist: videoId` (el loop de YouTube solo funciona con `playlist`) y `playsinline: 1`. No silenciar el video para sortear la política.
- El `videoId` viene siempre de `src/config/giftData.ts`.

```ts
let apiPromise: Promise<any> | null = null;

function loadYouTubeApi(): Promise<any> {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    const previous = (window as any).onYouTubeIframeAPIReady;
    (window as any).onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve((window as any).YT);
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    document.head.appendChild(script);
  });
  return apiPromise;
}
```

```tsx
async function playOnGesture(videoId: string) {
  const YT = await loadYouTubeApi();
  playerRef.current?.destroy();
  playerRef.current = new YT.Player(hostRef.current!, {
    videoId,
    playerVars: {
      autoplay: 1,
      loop: 1,
      playlist: videoId,
      playsinline: 1,
      controls: 0,
      rel: 0,
      modestbranding: 1,
      disablekb: 1,
      fs: 0,
    },
    events: {
      onReady: (event: any) => void event.target.playVideo(),
    },
  });
}
```

- Llamar `playOnGesture(giftData.youtubeVideoId)` desde el botón de abrir caja. Si el video falla, la experiencia continúa igual: el error nunca bloquea la fase.
- Llamar `player.destroy()` y `clearInterval` de cualquier monitor de estado en el cleanup del componente.

## 2. Detección de soplido con Web Audio API

- `AudioContext` y `getUserMedia` se inician también desde un gesto (`onClick` de "Soplar velas"). En iOS llamar `await ctx.resume()` dentro de ese gesto.
- Solicitar audio sin procesamiento: `echoCancellation: false`, `noiseSuppression: false`, `autoGainControl: false`. Requiere HTTPS.
- Cadena: `MediaStreamSource -> AnalyserNode`, sin conectar al `destination` (evita eco). `fftSize: 1024`, `smoothingTimeConstant: 0.8`.
- Con 44.1kHz y fftSize 1024, cada bin son ~43Hz. Banda de aire/frío: bins 1–5; banda de soplo: bins 15–60.
- Calibrar 24 frames (~400ms) de ruido ambiente y comparar contra ese baseline. Disparar solo con 3 frames consecutivos por encima del umbral y 180ms de debounce entre velas.

```tsx
type BlowStatus = "idle" | "listening" | "denied" | "unsupported";

export function useBlowDetector(onBlow: () => void) {
  const [status, setStatus] = useState<BlowStatus>("idle");
  const refs = useRef<{
    stream?: MediaStream; ctx?: AudioContext; source?: MediaStreamAudioSourceNode;
    analyser?: AnalyserNode; raf?: number; cancelled: boolean;
  }>({ cancelled: false });

  const stop = useCallback(() => {
    const r = refs.current;
    r.cancelled = true;
    if (r.raf) cancelAnimationFrame(r.raf);
    r.analyser?.disconnect();
    r.source?.disconnect();
    r.stream?.getTracks().forEach((track) => track.stop());
    void r.ctx?.close();
    refs.current = { cancelled: false };
    setStatus("idle");
  }, []);

  const start = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) {
      setStatus("unsupported");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      const ctx = new AudioContext();
      await ctx.resume();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      Object.assign(refs.current, { stream, ctx, source, analyser, cancelled: false });

      const bins = new Uint8Array(analyser.frequencyBinCount);
      const band = (from: number, to: number) => {
        let sum = 0;
        for (let i = from; i < to; i++) sum += bins[i];
        return sum / (to - from) / 255;
      };
      let calibration = 24;
      let baseLow = 0;
      let baseAir = 0;
      let frames = 0;
      let last = 0;

      const tick = () => {
        const r = refs.current;
        if (r.cancelled || !r.analyser) return;
        r.analyser.getByteFrequencyData(bins);
        const low = band(1, 5);
        const air = band(15, 60);
        if (calibration > 0) {
          baseLow += low / 24;
          baseAir += air / 24;
          calibration -= 1;
        } else {
          const blow = low > Math.max(0.06, baseLow * 2.2) && air > Math.max(0.04, baseAir * 1.5);
          frames = blow ? frames + 1 : 0;
          const now = performance.now();
          if (frames >= 3 && now - last > 180) {
            last = now;
            frames = 0;
            onBlow();
          }
        }
        r.raf = requestAnimationFrame(tick);
      };
      setStatus("listening");
      tick();
    } catch {
      setStatus("denied");
    }
  }, [onBlow]);

  useEffect(() => stop, [stop]);
  return { status, start, stop };
}
```

## 3. Cierre obligatorio del micrófono

- Al apagar la **última vela**, llamar `stop()` en el mismo tick: `stream.getTracks().forEach(t => t.stop())`, `analyser.disconnect()`, `ctx.close()`. No esperar al desmontaje del componente.
- El cleanup del `useEffect` también llama `stop()` para cubrir navegación, cambio de fase y cierre de pestaña.
- Si hay un `setInterval` de muestreo alternativo, hacer `clearInterval` en el mismo lugar.

```tsx
function handleBlow() {
  setCandles((current) => {
    const next = current - 1;
    if (next === 0) stop();
    return Math.max(0, next);
  });
}
```

## 4. Fallback táctil obligatorio

- Cada vela es un `<button>` real con `aria-label="Apagar vela"` y `onClick`. El micrófono es un extra, nunca el único camino.
- Si `status` es `denied` o `unsupported`, mostrar automáticamente "Toca cada vela para apagarla" y ocultar el indicador de soplido.
- Botones de 44px mínimo y estados `:focus-visible` y `whileTap={{ scale: 0.92 }}`.
- Permiso denegado no se vuelve a pedir: guardar la decisión en estado de la fase y ofrecer solo el modo táctil.

## 5. Checklist de aceptación

- [ ] Reproductor creado dentro de `onClick` / `onTouchStart`, nunca en `useEffect`.
- [ ] `loop: 1` junto con `playlist` igual al `videoId`.
- [ ] `playsinline: 1` y sin mute forzado.
- [ ] `getTracks().forEach(t => t.stop())` al apagar la última vela y al desmontar.
- [ ] Modo táctil funciona con el micrófono denegado.
