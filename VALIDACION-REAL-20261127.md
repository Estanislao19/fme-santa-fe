# Validación final con Supabase real — 27/11/2026

Se utilizó la sesión administradora iniciada por el usuario y únicamente contenido temporal autorizado, identificado como `QA TEMP ... FME 20261127`. No se ejecutaron migraciones, SQL, resets, commits, pushes ni deploys.

## Guardado y lectura real

- **Rubros:** creación, edición del nombre, orden, activación y desactivación; aparición y retiro del filtro público. La asociación con una socia temporal se conservó al renombrar y bloqueó la eliminación mientras existía esa asociación.
- **Galerías:** carga de una imagen temporal, persistencia y visualización con ambos permisos habilitados; ocultamiento mediante la opción individual y la general, sin modificar imágenes principales. Antes de habilitar temporalmente el permiso general se verificó que las seis socias existentes tenían deshabilitada su galería individual.
- **Próxima capacitación:** capacitación temporal con fecha futura guardada y publicada; ocultamiento manual global; exclusión automática tras guardar una fecha pasada. La Home conservó sus seis bloques en ambos estados. No se modificó el historial existente.
- **Equipo:** integrante temporal publicado y visible en Nosotras; desactivación y retiro público comprobados. Los seis cargos iniciales quedaron como estaban, en borrador e inactivos.
- **Nosotras y sede:** guardado y relectura de información adicional y una URL de mapa de prueba con la sede oculta. El mapa de prueba no se publicó como ubicación de FME. Se restauraron exactamente los campos y la visibilidad originales.
- **Colaboradores y encuadres:** carga de fotografía temporal, guardado y aplicación pública de relleno, posición horizontal/vertical y zoom; restauración del encuadre completo. La desactivación retiró el registro temporal. Pablo Farías siguió visible en Colaborá, sin alterar su registro ni presentarlo como alianza formal.
- **Storage:** dos imágenes temporales subidas mediante el sistema existente. Al finalizar se retiraron sus referencias y se eliminaron únicamente esos dos archivos de prueba. La lista de los 18 archivos originales se conservó íntegra.

## Restauración

Se retiraron los cuatro registros temporales de contenido (socia, integrante, capacitación y colaborador) y el rubro temporal. Los conteos administrativos volvieron a seis socias, seis integrantes, dos capacitaciones y cuatro colaboradores.

Una comparación mediante hashes canónicos antes y después confirmó igualdad de los contenidos públicos existentes, datos de Nosotras, configuración de visibilidad, rubros públicos, beneficios e imágenes del inicio. No quedó contenido QA en las cinco páginas públicas revisadas. La configuración final volvió a galerías generales ocultas y próxima capacitación habilitada, sujeta a vigencia.

Los números de revisión, fechas de actualización y auditoría de las pruebas se conservan normalmente; no se borraron rastros de auditoría ni se intentó retroceder revisiones.

## Corrección detectada durante la prueba

La subida local devolvía `403 Origen no permitido` porque NextURL normaliza `127.0.0.1` como `localhost`. Se corrigió la validación de origen del endpoint de imágenes manteniendo la coincidencia exacta de origen en producción. La excepción local exige protocolo, puerto y Host reales coincidentes; no confía en encabezados reenviados.

Archivos de esta corrección:

- `lib/admin/request-origin.ts` (nuevo).
- `app/api/admin/media/route.ts`.
- `tests/images.test.ts`.
- Este informe.

Se agregó una prueba de regresión con NextRequest y casos de rechazo de orígenes, puertos, protocolos y Host ajenos. Las dos subidas reales posteriores funcionaron. No se cambiaron diseño, dependencias, claves, autenticación, RLS ni configuración de producción.

## Verificaciones finales

- `npm run typecheck`: correcto.
- `npm test`: 25 pruebas aprobadas, cero fallos. Incluye permisos/RLS, rechazo de usuarios no administradores, categorías, visibilidad, fechas, mapas, encuadres y cookies sin Proxy. Los casos de usuarios no administradores se prueban con HTTP controlado y PostgreSQL local; no se creó una cuenta real adicional.
- `npm run build`: correcto, Next.js 16.4.6. Sin entrada Proxy/Middleware.
- `npm run verify` sobre el build de producción local: 18 páginas públicas, 490 enlaces/anclas, ocho imágenes locales y 17 rutas privadas; login público y upload anónimo bloqueado.
- `git diff --check`: correcto. `.env.local` y los auxiliares privados de QA están ignorados.
- `git fetch origin main`: HEAD y origin/main coinciden en `df5c763`, cero commits de diferencia. Los cambios locales de las iteraciones 005/006 y esta corrección siguen pendientes de commit; todavía no están publicados en GitHub.

## Publicación

La actualización está validada para su publicación con la configuración existente de Netlify/Supabase. Las migraciones 005 y 006 ya están aplicadas según la comprobación del usuario y la lectura real de sus tablas; no volver a ejecutarlas. Esta validación no requiere una migración ni variables nuevas.

Tras la revisión del usuario, incorporar todos los archivos de las iteraciones pendientes al repositorio y publicar mediante el flujo existente. Un push a la rama conectada podría disparar el deploy automático de Netlify; no se realizó ese paso. El resultado desplegado deberá comprobarse en su dominio de producción después de publicar.
