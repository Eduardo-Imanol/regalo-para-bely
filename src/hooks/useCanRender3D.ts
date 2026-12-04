import { useEffect, useState } from "react";

type NavigatorWithMemory = Navigator & { deviceMemory?: number };

export function useCanRender3D() {
  const [ok, setOk] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
      const memory = (navigator as NavigatorWithMemory).deviceMemory ?? 8;
      const cores = navigator.hardwareConcurrency ?? 8;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const lowPower = memory <= 4 || cores <= 4;
      setOk(Boolean(gl) && !lowPower && !reduced);
    } catch {
      setOk(false);
    }
  }, []);

  return ok;
}
