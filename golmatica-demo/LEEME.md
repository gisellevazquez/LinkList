# Demo de Golmática (compilada aparte)

Es la app real de Golmática (mismas pantallas, pixel art, efectos y generador de problemas) sin cuentas, sin servidor y sin base de datos:
`src/lib/demo-servidor.ts` hace en el navegador lo que en la app real hacen `/api/estado` y `/api/jugada`; el progreso queda en `localStorage`.
Se quitaron: cuentas, perfil, tabla semanal y taller de arte.

## Rearmarla (cuando cambie la app real)
1. Copiar los cambios de `src/` desde la app real, salvo `src/lib/demo-servidor.ts`, `juego.ts` (llamadas a `demoEstado`/`demoJugada`), `Encabezado.tsx` y `Cancha.tsx` (sin perfil/tabla/taller), y `src/app/` (layout, page, leccion).
2. `cd golmatica-demo && npm install`
3. Compilar (en Git Bash con `MSYS_NO_PATHCONV=1`): `NEXT_PUBLIC_BASE_PATH=/golmatica-demo npx next build`
4. Reemplazar el contenido de `../public/golmatica-demo/` por el de `out/`.

Para verla: `npm run preview` en la raíz (con `npm run dev` las carpetas de `public/` no abren solas).
