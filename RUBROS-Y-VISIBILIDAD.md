# Rubros y visibilidad · Guía para Vale

## Activar esta actualización

En el SQL Editor del proyecto Supabase existente, ejecutar **una sola vez**, completo:

`supabase/migrations/202611260005_categories_visibility.sql`

No repetir las migraciones 001–004, no ejecutar seeds ni resets. No se necesitan variables de entorno nuevas. Esta entrega no realiza commit, push ni deploy.

La migración agrega `active` y `revision` a los rubros existentes, conserva todos sus nombres, identificadores y órdenes, y crea la configuración `fme_display_settings`. No modifica los documentos de socias/capacitaciones, archivos ni asociaciones de imágenes. Los rubros existentes empiezan activos. Las galerías secundarias quedan ocultas por defecto.

Antes de aplicar la migración, el sitio utiliza los valores seguros por defecto (galerías ocultas; anuncio de próximas actividades solo con fechas válidas) y el administrador muestra instrucciones de activación en los controles nuevos.

## 1. Rubros de socias

Abrir **Rubros de socias** en el menú administrativo, `/admin/rubros/`, o **Configuración → Gestionar rubros de socias**.

- **Crear:** completar nombre, orden y visibilidad; pulsar **Crear rubro**.
- **Editar:** cambiar nombre u orden y pulsar **Guardar rubro**. Los números menores aparecen primero en los filtros públicos y en los accesos de Home.
- **Ocultar:** desmarcar **Rubro visible en los filtros públicos** y guardar. Desaparece de los filtros y la navegación por rubros, pero las socias continúan en «Todas», en las búsquedas y en sus perfiles. Sus fichas conservan el nombre del rubro como información descriptiva.
- **Reactivar:** volver a marcar la visibilidad y guardar.
- **Renombrar:** actualiza la asociación de todas sus socias en una misma transacción, incluyendo borradores, inactivas y archivadas. No cambia fotografías, nombres de socias, slugs ni otros datos. Las fichas que estaban abiertas antes del cambio deben recargarse para evitar una edición obsoleta.
- **Eliminar definitivamente:** disponible únicamente si no hay socias asociadas. El diálogo exige escribir el nombre exacto. PostgreSQL vuelve a comprobar las asociaciones: no alcanza con habilitar el botón desde el navegador. Si tiene socias, usar Ocultar; no se borran ni desasocian.

En el editor de socias se conservan todos los rubros, incluso ocultos, para no perder asociaciones. La web pública utiliza un cliente sin sesión administradora y RLS solo le devuelve rubros activos. Una URL antigua que solicite un rubro ya oculto vuelve a mostrar «Todas».

## 2. Fotografías secundarias

Hay dos permisos que deben estar activos simultáneamente:

1. **Configuración → Visibilidad en la web → Permitir galerías secundarias de socias**. Guardar visibilidad.
2. En **Socias → Editar**, marcar **Mostrar imágenes secundarias**, junto a la galería. Guardar cambios.

Por defecto ambos permisos se consideran desactivados: las socias anteriores no necesitan modificarse para ocultar las galerías. Activar el permiso general no activa automáticamente cada ficha.

Para ocultar todas, desactivar el permiso general. Para ocultar solo una, desactivar la opción de esa ficha. No se quitan URLs de galerías, no se borran archivos, no se cambia la fotografía principal. Se puede seguir subiendo o editando la galería desde el administrador mientras está oculta.

Al ocultar no se renderizan la galería, su título ni un contenedor vacío. Aunque estén habilitados ambos permisos, una galería sin fotos tampoco genera espacios vacíos ni fotografías DEMO de reemplazo. Los archivos son medios públicos de Supabase Storage; estos controles regulan su presentación en la web, no convierten los archivos en privados.

## 3. Próxima capacitación

En **Configuración → Visibilidad en la web**, activar o desactivar **Mostrar próxima capacitación** y guardar.

Para que una propuesta aparezca, además debe estar:

- Publicada y activa.
- Con Agenda **Próxima**.
- Con una fecha válida y todavía vigente.

En **Capacitaciones → Editar** se agregan:

- **Fecha y hora de inicio · Santa Fe**: control de calendario y hora.
- **Fecha y hora de finalización · Santa Fe**: opcional; no puede ser anterior al inicio y requiere completar el inicio.

La fecha editorial y el horario ya existentes se conservan para mostrar la información como hasta ahora. Los nuevos campos sirven para evaluar vigencia, sin inventar fechas ni cambiar el historial.

Si no se completan los nuevos campos, se reconocen fechas editoriales exactas **DD/MM/AAAA** o **AAAA-MM-DD**. El horario **HH:MM** (también seguido de `h` o `hs`) se interpreta en Santa Fe, UTC−03:00. Si solo se conoce el día, se conserva vigente hasta terminar ese día. Fechas sin año, textos ambiguos o `[DATO A CONFIRMAR]` no se anuncian como próximas; completar el nuevo calendario para esas propuestas.

Si se informa finalización, permanece vigente hasta esa hora, incluso si ya empezó. Sin finalización, deja de anunciarse al llegar al inicio. La selección prioriza destacados y luego la fecha más próxima.

Cuando se oculta o no hay una propuesta válida:

- Home conserva sus seis bloques y el texto de formación/comunidad, pero no renderiza la ficha de capacitación, sus fotos, video, galería, fecha, descripción ni botones de inscripción.
- La agenda pública no renderiza el bloque de próximas capacitaciones vacío.
- El detalle publicado sigue accesible por su URL para conservar enlaces y contenido, pero no ofrece inscripción si la propuesta no está vigente o está deshabilitada la opción general.
- Las realizadas conservan su presentación y su Agenda. No se cambia automáticamente ningún registro a «Realizada», ya que una fecha vencida no confirma que el encuentro haya sucedido. Marcarlo como Realizada desde el administrador cuando corresponda.

La vigencia se evalúa del lado servidor al cargar o recargar la página, sin recompilar ni desplegar. Una página que permanece abierta antes del vencimiento se actualiza al recargarla.

## Seguridad y concurrencia

Las páginas y cada Server Action comprueban sesión y `fme_admins` en servidor. La RLS existente de administración de rubros se conserva; la lectura pública se limita a activos. La tabla nueva solo admite actualización por administradores y lectura pública de los dos controles.

Las revisiones evitan pisar ediciones de otra sesión. Los triggers de PostgreSQL conservan asociaciones al renombrar y bloquean el borrado de rubros usados, incluso si sus socias no son públicas. No se utilizan claves privadas, service role ni Proxy/Middleware.

## Prueba manual después de aplicar la migración

Realizarla con autorización y con contenido de prueba identificado; no alterar socias, fotografías o actividades oficiales solo para probar.

1. Crear un rubro temporal sin socias, editar su nombre y orden, desactivarlo y comprobar que desaparezca de filtros/Home. Reactivarlo y eliminarlo escribiendo su nombre en la confirmación.
2. Con una socia de prueba autorizada asociada a otro rubro de prueba, comprobar que no se pueda eliminar el rubro. Ocultarlo: la socia debe seguir en «Todas», búsqueda y perfil. Renombrarlo y comprobar que la ficha conserve la asociación.
3. En una socia con galería de prueba, comprobar las cuatro combinaciones de permisos general/individual: solo se muestra cuando ambos están activos. Comprobar que ocultar y mostrar no cambie las imágenes ni obligue a subirlas nuevamente.
4. Crear una capacitación de prueba con inicio futuro, publicarla/activarla y verificar su aparición con el control general activo. Desactivar el control: desaparecen la ficha de Home, el listado de próximas y la inscripción. Reactivar y verificar que vuelva.
5. Probar una finalización vencida y una fecha pendiente de confirmar: ninguna debe anunciarse como próxima. El administrador debe conservar los registros y las realizadas no deben cambiar.
6. Sin sesión, `/admin/rubros/` y Configuración deben llevar a login. Una cuenta autenticada ajena a `fme_admins` no debe guardar cambios.

## Archivos

Agregados: `supabase/migrations/202611260005_categories_visibility.sql`, `lib/display-rules.ts`, `lib/display-settings.ts`, `lib/admin/display-schema.ts`, `lib/admin/member-categories.ts`, `app/admin/display-actions.ts`, `app/admin/(protected)/rubros/page.tsx`, `components/admin/DisplaySettingsEditor.tsx`, `components/admin/MemberCategoriesEditor.tsx`, `tests/categories-visibility.test.ts` y esta guía.

Modificados: `lib/admin/collections.ts`, `lib/admin/validation.ts`, `types/index.ts`, `components/admin/RecordEditor.tsx`, `components/MemberDirectory.tsx`, `app/admin/(protected)/[collection]/[id]/page.tsx`, `app/admin/(protected)/configuracion/page.tsx`, `app/admin/(protected)/layout.tsx`, `app/admin/(protected)/imagenes-inicio/page.tsx`, `app/admin/admin.css`, `app/socias/[slug]/page.tsx`, `app/capacitaciones/page.tsx`, `app/capacitaciones/[slug]/page.tsx`, `sections/Home.tsx`, `scripts/verify-dynamic.mjs`, `README.md` y `ADMINISTRADOR.md`.

## Validación del 26/11/2026

- `npm run typecheck`: correcto.
- `npm test`: **20 pruebas aprobadas**. Las nuevas cubren las combinaciones de visibilidad de galerías, fechas/horarios/vencimiento, creación/edición/orden/activación/desactivación de rubros, bloqueo de eliminación con socias archivadas, eliminación de rubros vacíos, renombrado conservando fotos y asociaciones, RLS de administrador/no administrador y revisiones concurrentes.
- La migración 005 se ejecutó únicamente en PostgreSQL/PGlite aislado, sobre las migraciones anteriores. Se compararon las filas anteriores para comprobar que la migración no modifica datos, fotos ni asociaciones existentes.
- `npm run build`: correcto con Next.js 16.4.6, sin Proxy/Middleware.
- Verificación HTTP sobre el build: **18 páginas públicas, 491 enlaces/anclas, 13 imágenes locales y 14 rutas privadas** correctas. Las rutas existentes de detalles se conservan; el recorrido público es más corto porque ya no enlaza una propuesta sin fecha vigente.
- Navegador: Home conserva seis bloques y no renderiza la ficha de próxima capacitación sin fecha válida. Home y un perfil público revisados en 375, 390, 430, 768, 1024 y 1440 px, sin scroll horizontal global. El perfil conserva su imagen principal y no renderiza galería secundaria ni título vacío.
- Búsqueda y filtro por rubro comprobados sobre el directorio real, en modo lectura. `/admin/rubros/` sin sesión redirige correctamente al login; sin errores de consola durante la revisión.
- No se ejecutó SQL ni se hicieron cambios en el Supabase real. La prueba autenticada de los controles nuevos contra ese proyecto queda pendiente de aplicar la migración y seguir la prueba manual anterior. No se realizó commit, push ni deploy.
