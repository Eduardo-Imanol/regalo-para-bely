# run — carta-peonia

> Comandos y arranque del proyecto. Actualizar si cambia el stack.

## Servicios

| Servicio | Comando | Puerto | Notas |
|---|---|---|---|
| Web (Vite dev) | `npm run dev` | 5173 | SPA React + TS, sin backend ni DB |
| Preview (opcional) | `npm run preview` | 4173 | requiere `npm run build` antes |

## Arranque rápido (orden)

1. `npm install` (solo si falta `node_modules/`)
2. `npm run dev` en background
3. Verificar: `curl -s -o /dev/null -w "%{http_code}" http://localhost:5173/` → `200`

## Variables de entorno

- Ninguna. No hay `.env` ni servicios externos con claves.

## Troubleshooting

- Puerto ocupado: `lsof -ti:5173 | xargs kill` o `npm run dev -- --port 5174`.
- Typecheck: `npm run typecheck`.
- Build de producción: `npm run build` (salida en `dist/`).
