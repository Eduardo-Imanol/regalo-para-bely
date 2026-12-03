---
name: webgl-3d-performance
description: "Renderizado 3D ligero con Three.js / React Three Fiber: dpr limitado a [1,2], materiales baratos, dispose() explícito al cambiar de fase y fallback SVG/CSS 3D obligatorio. Use para la flor de cristal 3D (pétalos, centro, modelos GLB), escenas matcap, composiciones multicapa o cuando WebGL pueda fallar en móvil."
---

# 3D & Renderizado Ligero

## 1. Presupuesto del canvas

- `dpr={[1, 2]}` siempre. Prohibido usar el DPR nativo (3 en iPhone) o fijar 2 sin techo.
- `gl={{ antialias: false, alpha: true, stencil: false, powerPreference: "high-performance" }}`.
- `frameloop="demand"` si la escena está quieta hasta la interacción; llamar `invalidate()` al cambiar de fase.
- Sin `shadows`, sin `contactShadows` y sin postprocesado (bloom, DOF) en móvil.
- Presupuesto por escena: < 40k triángulos, < 6 materiales, una textura por material, texturas ≤ 1024px.

```tsx
<Canvas
  dpr={[1, 2]}
  frameloop="demand"
  gl={{ antialias: false, alpha: true, stencil: false, powerPreference: "high-performance" }}
  camera={{ position: [0, 2.2, 4.2], fov: 42 }}
>
  <ambientLight intensity={0.9} />
  <directionalLight position={[3, 5, 2]} intensity={1.1} />
  <Cake />
</Canvas>
```

## 2. Materiales y geometrías

- Preferir `meshMatcapMaterial` (sin luces) para el pastel. Alternativa: `meshStandardMaterial` con `roughness={0.85}`, `metalness={0}` y máximo dos luces.
- Prohibido `meshPhysicalMaterial`, `transmission`, `clearcoat`, environment maps grandes y `MeshReflectorMaterial`.
- Segmentos bajos: `cylinderGeometry args={[1, 1, 0.6, 32]}`. Reutilizar la misma geometría con `useMemo` para capas y velas.
- Velas repetidas: `instancedMesh` / `<Instances>`, nunca N meshes independientes.

```tsx
const cakeGeometry = useMemo(() => new THREE.CylinderGeometry(1, 1, 0.6, 32), []);
const matcap = useLoader(THREE.TextureLoader, "/matcaps/porcelain.webp");

<mesh geometry={cakeGeometry}>
  <meshMatcapMaterial matcap={matcap} />
</mesh>
```

## 3. Limpieza explícita al cambiar de fase

- React Three Fiber libera objetos al desmontar, pero la fase 3D debe liberar además texturas cargadas a mano y cualquier objeto creado fuera del árbol.
- Ejecutar el cleanup en `useEffect` y desmontar el `<Canvas>` con `AnimatePresence mode="wait"` al avanzar de fase.
- Cancelar `requestAnimationFrame` y quitar listeners de `resize` en el mismo cleanup.

```tsx
useEffect(() => {
  return () => {
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      mesh.geometry?.dispose();
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material) => {
        if (!material) return;
        Object.values(material).forEach((value) => {
          if (value instanceof THREE.Texture) value.dispose();
        });
        material.dispose();
      });
    });
    matcap.dispose();
    gl.dispose();
  };
}, [scene, gl, matcap]);
```

## 4. Fallback obligatorio

- Comprobar soporte y potencia antes de montar WebGL. Si falla, renderizar la composición SVG/CSS 3D equivalente: la historia no puede depender del canvas.
- Señales de fallback: sin `webgl2` ni `webgl`, `deviceMemory <= 4`, `hardwareConcurrency <= 4`, `prefers-reduced-motion: reduce` o evento `webglcontextlost`.

```tsx
function useCanRender3D() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    const lowPower = (navigator.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setOk(Boolean(gl) && !lowPower && !reduced);
  }, []);
  return ok;
}
```

- Fallback: el mismo pastel en SVG con `<g transform="...">` y velas CSS usando `transform: rotateY() translateZ()` dentro de `perspective: 800px`.
- Máximo tres capas en el fallback, sin librerías nuevas y sin imágenes adicionales.
- El fallback consume los mismos datos de `giftData.ts` y los mismos handlers de velas que la versión 3D.

## 5. Checklist de aceptación

- [ ] `dpr={[1, 2]}` y `antialias: false`.
- [ ] Sin sombras ni postprocesado.
- [ ] `dispose()` de geometrías, materiales, texturas y renderer.
- [ ] Fallback SVG/CSS probado con WebGL desactivado.
- [ ] Canvas desmontado al salir de la fase.
