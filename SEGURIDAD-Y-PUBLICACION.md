# Seguridad y publicación · 20 de noviembre de 2026

## Actualización aplicada

- Next.js: **16.4.2 → 16.4.6**, versión estable de la misma rama.
- `@next/env` y los binarios SWC del lockfile quedan alineados en 16.4.6, incluidos los de Linux usados por Netlify.
- React y React DOM permanecen en **19.3.1**, compatibles con Next.js y sin avisos en la auditoría consultada.
- Cambios de dependencias únicamente en `package.json` y `package-lock.json`. No cambian componentes, estilos, diseño, datos, autenticación, RLS ni variables de entorno.
- La actualización de seguridad no requiere SQL. La migración 004 de Imágenes del inicio ya probada por la persona responsable no debe repetirse.

La auditoría anterior detectaba siete avisos en Next.js, con rangos que terminaban en 16.4.4. La versión 16.4.6 queda fuera de esos rangos. No se utilizó `npm audit fix --force`, no se silenciaron las comprobaciones y no se introdujeron versiones canary.

Fuentes oficiales consultadas:

- [Aviso de Netlify del 3 de noviembre de 2026](https://www.netlify.com/changelog/2026-11-03-nextjs-security-vulnerabilities/).
- [Avisos de seguridad de Next.js](https://github.com/vercel/next.js/security/advisories).
- Metadatos y auditoría del registro oficial `registry.npmjs.org`.

## Validación local

- `npm audit --include=dev --json`: **0 vulnerabilidades conocidas** al consultar el registro en esta fecha.
- `npm ls next react react-dom @next/env @next/swc-win32-x64-msvc --depth=1`: versiones alineadas, sin conflictos de dependencias pares.
- `npm run typecheck`: correcto.
- `npm test`: **16 pruebas aprobadas**. Incluyen Auth, cookies/renovación/logout, permisos, RLS, CRUD, Storage, institucional, beneficios e imágenes de Home en entornos controlados y PostgreSQL/PGlite aislado.
- `npm run build`: correcto con **Next.js 16.4.6**, sin advertencia de seguridad y sin Proxy/Middleware.
- `npm run verify` sobre el build actualizado: **20 páginas públicas, 538 enlaces/anclas, 14 imágenes locales y 13 rutas privadas** comprobadas. Login público, upload anónimo rechazado y nueva pantalla protegida.
- La persona responsable confirmó previamente carga y guardado reales de una foto desde el administrador y su aparición en Home. Esta actualización no modificó registros ni subió archivos al Supabase real.

Una auditoría sin avisos refleja el estado del registro consultado; no reemplaza futuras actualizaciones de seguridad.

## Estado de GitHub

Repositorio verificado: `https://github.com/Estanislao19/fme-santa-fe.git`.

La base local `main` quedó alineada con `origin/main`, commit `de6639e` (beneficios), conservando todos los archivos de trabajo. No había commits locales divergentes ni cambios preparados en el índice. Se conservan los cambios de Imágenes del inicio y el parche de seguridad pendientes de commit.

Se comprobó ausencia de conflictos de integración pendientes, `git diff --check`, exclusión de `.env.local`, `.next`, `node_modules` y `.netlify`, y una búsqueda básica de claves privadas/tokens en los archivos candidatos. No se realizó commit, push ni deploy desde esta actualización.

## Subir cuando se decida publicar

Un push a la rama de producción puede iniciar un deploy automático. **No ejecutar el push hasta estar listo para publicar**. Si se quiere subir código para revisión sin desplegar, pausar primero los builds automáticos del sitio y revisar también su configuración de branch deploys/Deploy Previews.

En PowerShell, desde el proyecto:

```powershell
Set-Location -LiteralPath 'C:\Users\estan\Documents\ChatGPT\mujeres emprendedoras'
git status
git diff --check
git add --all
git diff --cached --stat
git commit -m "Administrar imágenes del inicio y actualizar Next.js por seguridad"
git pull --rebase origin main
git push origin main
```

`git add --all` incluye los archivos nuevos de Imágenes del inicio y su migración, además del lockfile. Las carpetas generadas y `.env.local` están ignoradas. Revisar el resumen preparado antes del commit; si se incorporan cambios ajenos mientras tanto, volver a validar antes de publicar. No usar force push.

## Netlify

1. En el sitio existente, confirmar repositorio `Estanislao19/fme-santa-fe` y rama de producción `main`.
2. Mantener **Node 22**, comando **`npm run build`** y directorio **`.next`**. No publicar `out/` ni agregar un redirect SPA.
3. Conservar las variables Supabase existentes y `FME_ALLOW_LOCAL_CONTENT=false`. `NEXT_PUBLIC_SITE_URL` en producción debe ser `https://fme-santa-fe.netlify.app`, no localhost. No subir `.env.local` al repositorio.
4. Cuando se autorice publicar, subir el commit. Si los builds automáticos están habilitados, Netlify iniciará el deploy. Si estaban pausados, reanudarlos y ejecutar **Trigger deploy → Clear cache and deploy site** para regenerar las dependencias y el adaptador.
5. El adaptador Next.js está configurado por detección automática, sin versión fijada en este proyecto. Verificar en el log **`@netlify/plugin-nextjs` 5.16.6 o posterior**, versión mínima indicada por Netlify para la corrección correspondiente. Si aparece una versión antigua, limpiar la caché y revisar que no exista un pin externo al repositorio. No reutilizar artefactos viejos de `.netlify`.
6. Confirmar en el log **Next.js 16.4.6**, build correcto y ausencia de `Proxy (Middleware)`.
7. Al terminar el deploy, comprobar Home, Socias, Beneficios, login/logout y **Imágenes del inicio**, incluida una modificación real autorizada y su visualización pública. Los datos existentes y las imágenes de Storage se conservan.

Alternativa por CLI, únicamente cuando se autorice publicar y con el sitio correcto ya vinculado:

```powershell
netlify deploy --prod --build
```

El build local fue validado. No se ejecutó un deploy ni se afirma haber validado todavía el nuevo adaptador en producción.
