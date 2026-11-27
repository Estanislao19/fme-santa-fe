# Guía para Vale · Imágenes, colaboradores y Nosotras

## Activación y orden de migraciones

La migración **005 sigue pendiente e intacta**. En el SQL Editor de Supabase, ejecutar una sola vez y en este orden:

1. `supabase/migrations/202611260005_categories_visibility.sql`
2. **Nueva:** `supabase/migrations/202611260006_about_framing.sql`

No repetir 001–004, no ejecutar resets ni seeds generales. Codex no ejecutó SQL en el Supabase real. No se necesitan claves ni variables nuevas. No se hizo commit, push ni deploy.

La 006 amplía las colecciones permitidas de `fme_content` para incorporar **Equipo**, con las mismas políticas de publicación, RLS, permisos y revisiones del CMS actual. Crea `fme_about` para la presentación de Nosotras, historia, sede y sus fotografías. Importa el contenido de presentación actual y los seis cargos pendientes del archivo local como **borradores inactivos**, sin inventar nombres ni publicar fotografías de personas ajenas a FME. No sobrescribe registros anteriores.

Los encuadres se guardan en el JSON de cada ficha bajo `imageFrames`, asociados a la URL de la imagen. No se modifican archivos de Storage ni se duplican fotos.

`supabase/about-schema.sql` es la fuente del generador, no otro paso de instalación. `npx tsx scripts/generate-about-migration.ts` regenera únicamente el archivo SQL local; no ejecuta SQL remoto. No regenerar ni volver a ejecutar una migración ya aplicada.

## 1. Ajustar una fotografía o logo

1. Entrar en **Alianzas**, **Colaboradores**, **Capacitaciones** o **Equipo** y abrir la ficha existente.
2. Subir o cambiar una fotografía con el selector habitual, si hace falta. Para ajustar una foto existente no es necesario volver a subirla.
3. Ir a **Encuadre de imágenes**. Cada imagen principal, logo o imagen de galería tiene sus controles y tres vistas previas: horizontal, cuadrada y vertical.
4. **Imagen completa**, zoom **1×**, conserva todo el archivo dentro del contenedor. Es el valor inicial, también para logos, y evita recortes no deseados. Puede dejar aire alrededor de una imagen con una proporción diferente.
5. **Rellenar contenedor** ocupa todo el espacio y permite ajustar el punto de atención con **Posición horizontal** y **Posición vertical**. Revisar especialmente los rostros en las tres vistas previas.
6. **Zoom** permite ampliar entre 1× y 2×, sin deformar. Al ampliar se pueden recortar bordes; para ver todo, volver a Imagen completa y 1×.
7. **Restaurar encuadre original** quita el ajuste personalizado y vuelve al valor por defecto (completa, centrada, sin zoom). Guardar la ficha para publicar el cambio.

Los cambios de previsualización no se publican hasta **Guardar cambios**. Los contenedores, proporciones y formas editoriales de la web se conservan. Se aplican en logos, fotografías de colaboradores, galerías de alianzas, fotos de equipo y fotografías/galerías de capacitaciones, incluida la galería de Home cuando usa esas imágenes. Los videos no se recodifican ni se modifica su encuadre.

Las fotos de Home cargadas en **Imágenes del inicio** siguen siendo reemplazos independientes. Si un espacio usa una imagen distinta de la ficha, los ajustes de la ficha no se transfieren a otro archivo por su nombre o posición. Las imágenes originales de socias no se modifican en esta actualización.

## 2. Colaboradores y el caso de Pablo Farías

Se comprobó en modo lectura el registro existente de **Pablo Farías**, ID `097df3f6-cea4-4418-83ea-a949bfecfb71`: publicado, activo, orden 1 y con logo cargado. El registro conserva `demo: true`. La consulta pública de Supabase lo devuelve; RLS no lo estaba ocultando. Lo excluía un filtro adicional del componente que descartaba todos los registros DEMO.

La visualización pública ahora se decide por **Publicado + Activo**, como indica el administrador. Un registro DEMO publicado también se ve, identificado como demostración. No se cambió ningún dato de Pablo, no se creó otro registro y no se inventó información sobre él: se muestran su nombre, el campo de tipo/cargo, su logo y la descripción que ya estaban cargados.

Para gestionar el listado:

- **Publicar y activar:** muestra la ficha en «Quienes nos acompañan» de `/colabora` y en el grupo de colaboradores de `/alianzas`.
- **Desactivar:** oculta sin perder datos ni imágenes.
- **Archivar:** conserva la ficha y la retira del sitio; se puede recuperar como borrador.
- **Orden:** los números menores aparecen primero, dentro de su grupo.
- **Destacado:** tiene prioridad sobre el orden numérico. Home conserva como máximo una propuesta destacada en su bloque actual; no se agregan secciones.
- **Contenido DEMO / REEMPLAZAR:** identifica contenido de prueba, pero no funciona como un segundo interruptor oculto. Si Vale confirma que el contenido ya es oficial, puede quitar esa marca y guardar. Codex no la quitó automáticamente a Pablo ni a los ejemplos.

Para ocultar «Empresa de ejemplo», «Institución de ejemplo» u otros registros de prueba, **Desactivar** o **Archivar** desde Colaboradores. No se borran automáticamente.

Las **alianzas institucionales** y las **personas o entidades colaboradoras** tienen grupos distintos. Una persona cargada en Colaboradores no se presenta como alianza formal ni se mueve a otra colección. En `/alianzas` no se repite la misma lista de alianzas al mostrar colaboradores.

## 3. Nuestro equipo

Abrir **Equipo** en el menú, `/admin/equipo/`.

- Los cargos que ya existían en el código se conservan como borradores inactivos, identificados por su función. Completar nombre y función confirmados antes de publicar.
- **Agregar:** completar nombre, función/cargo y, opcionalmente, descripción y foto. Se genera el slug con el sistema existente.
- **Editar foto:** usar la misma carga de imágenes y los controles de encuadre. No se requieren URLs escritas manualmente.
- **Publicar:** elegir Publicado y Contenido activo. Solo aparecen integrantes con nombre y función confirmados.
- **Ordenar:** cambiar Orden; un número menor se muestra primero.
- **Ocultar:** desactivar o archivar. Las fotografías y los datos se conservan para volver a mostrarlos.

La página no utiliza personas DEMO como reemplazo de integrantes sin nombre. Si no hay integrantes publicados, omite la sección completa, sin tarjetas vacías.

## 4. Nosotras y sede

Abrir **Nosotras y sede**, `/admin/nosotras/`.

Se pueden editar:

- Título principal e introducción.
- Título, bajada y texto de presentación.
- Fotografía institucional, descripción alternativa y encuadre.
- Historia: introducción, hitos, fechas o períodos, relato, orden y visibilidad individual. Los hitos anteriores sin confirmar se conservan ocultos. Se pueden agregar hitos y moverlos sin modificar código.
- Título e introducción del equipo. Los integrantes se gestionan en Equipo.
- Nombre de sede, dirección, localidad, provincia, horarios, email, WhatsApp, información adicional y una foto opcional.
- Visibilidad de la sede y del mapa, por separado.

Guardar con **Guardar Nosotras y sede**. Los cambios se ven al recargar `/nosotras`, sin un nuevo deploy.

**Misión, visión y valores** permanecen en **Configuración → Contenido institucional**, junto con los textos ya administrables de Home, Socias y Comunidad. No se duplican ni se sobrescriben en este módulo.

Los campos de sede sin confirmar se dejan **vacíos**. La sección omite campos vacíos y `[DATO A CONFIRMAR]`; si no hay información confirmada ni imagen/mapa, no muestra un bloque vacío. Ocultar la sede o el mapa no borra su configuración. Estos controles son de presentación, no convierten los datos en privados a través de la API pública. El header, footer y Contacto conservan su configuración actual, conforme al alcance solicitado.

## 5. Configurar el mapa

1. En Google Maps, abrir la ubicación real y elegir **Compartir → Insertar un mapa**.
2. Copiar únicamente la URL del atributo `src` del iframe. No pegar código HTML completo.
3. Pegarla en **URL de inserción del mapa**. Se muestra una vista previa si es válida.
4. Activar **Mostrar mapa** y guardar.

Se permiten URLs HTTPS de inserción de Google Maps (`www.google.com/maps/embed` o `maps.google.com/maps` con `output=embed`) y OpenStreetMap (`www.openstreetmap.org/export/embed.html`). No se necesitan claves API nuevas; URLs arbitrarias, JavaScript, HTML, credenciales y claves API en el enlace son rechazados. No se cargaron direcciones ni coordenadas inventadas.

El iframe usa carga diferida, título accesible, restricciones de sandbox y política de referrer. Desactivar Mostrar mapa conserva la URL para recuperarla después.

## 6. Prueba después de aplicar 005 y 006

1. Abrir `/colabora/` y encontrar a Pablo en Personas y entidades colaboradoras; comprobar el nombre, la descripción existente y su imagen completa. La marca DEMO permanece hasta que Vale decida retirarla.
2. En una alianza de prueba autorizada, alternar imagen completa/rellenar, mover el punto de atención y guardar. Revisar Home y `/alianzas` en celular y escritorio. Restaurar el encuadre y comprobar que el archivo de Storage no cambió.
3. Editar un borrador del equipo, completar datos confirmados de prueba autorizados, publicar, verificar en Nosotras y desactivar. La imagen debe permanecer en el administrador.
4. En Nosotras, editar texto/foto y guardar. Configurar sede y mapa únicamente con datos reales autorizados. Ocultar mapa o sede y comprobar que desaparezcan sus contenedores sin borrar datos.
5. Comprobar que una cuenta sin sesión vuelve al login y una cuenta ajena a `fme_admins` no puede guardar ni subir imágenes.

La prueba de escritura contra el Supabase real requiere una sesión administradora y autorización para los datos de prueba. Las pruebas automatizadas usan PostgreSQL/PGlite aislado y no modifican registros reales.

## Archivos de esta ampliación

Agregados:

- `lib/image-framing.ts`
- `lib/supporters.ts`
- `lib/about-rules.ts`
- `lib/about.ts`
- `lib/admin/about-schema.ts`
- `data/about.ts`
- `components/admin/ImageFrameControls.tsx`
- `components/admin/AboutEditor.tsx`
- `app/admin/about-actions.ts`
- `app/admin/(protected)/nosotras/page.tsx`
- `supabase/about-schema.sql`
- `scripts/generate-about-migration.ts`
- `supabase/migrations/202611260006_about_framing.sql`
- `tests/about-framing.test.ts`
- Esta guía.

Modificados:

- `components/ui.tsx`
- `components/Institutional.tsx`
- `components/TrainingCard.tsx`
- `components/admin/RecordEditor.tsx`
- `lib/admin/collections.ts`
- `lib/admin/validation.ts`
- `lib/content.ts`
- `types/index.ts`
- `data/home-images.ts`
- `sections/Home.tsx`
- `app/nosotras/page.tsx`
- `app/alianzas/page.tsx`
- `app/capacitaciones/[slug]/page.tsx`
- `app/admin/actions.ts`
- `app/admin/(protected)/imagenes/page.tsx`
- `app/admin/(protected)/[collection]/page.tsx`
- `app/admin/(protected)/[collection]/[id]/page.tsx`
- `app/admin/(protected)/layout.tsx`
- `app/admin/admin.css`
- `app/globals.css`
- `scripts/verify-dynamic.mjs`
- `README.md`
- `ADMINISTRADOR.md`

Se conservaron los cambios de la iteración anterior. La 005 no se modificó: SHA256 `20EC505A3042F3E9AE5ED4805050E875D78FBBC58C964951203D1967C52846AA`. Next.js permanece en 16.4.6; no se alteraron dependencias, configuración Netlify, claves, header ni footer.

## Validación realizada

- `npm run typecheck`: correcto.
- `npm test`: **24 pruebas aprobadas**, incluidas validación de encuadres, rechazo de deformación/zoom fuera de rango, orden y conservación de DEMO en colaboradores, mapas permitidos y rechazados, publicación de equipo con datos confirmados y RLS de equipo/Nosotras.
- Migración 006 ejecutada solo en PostgreSQL/PGlite aislado, después de 001–005. Se compararon todas las filas anteriores de contenido, administradores, categorías, institucional, valores, beneficios, imágenes de inicio, visibilidad y objetos de Storage: no se modifican al aplicar 006. Los únicos registros de contenido agregados son los seis cargos anteriores como borradores inactivos. Las pruebas ejercitan creación, edición, publicación y desactivación sin perder fotos ni encuadres.
- `npm run build`: correcto con **Next.js 16.4.6**, sin Proxy/Middleware.
- Verificación HTTP: **18 páginas públicas, 490 enlaces/anclas, 8 imágenes locales y 17 rutas privadas** correctas; login público y upload anónimo bloqueado.
- Verificación real, solo lectura: Pablo Farías aparece con su registro existente en `/colabora` y `/alianzas`. Su marca DEMO se conserva y su nombre no se duplica como otro colaborador. En el navegador, los logos de Pablo y Movify usan `object-fit: contain`, sin la antigua limitación de 150 × 75 px. Las tres fotografías de la galería de Movify usan imagen completa y posición centrada.
- `/colabora` y `/nosotras` revisadas en **375, 390, 430, 768, 1024 y 1440 px**, sin scroll horizontal global. El contenido principal de Nosotras no muestra `[DATO A CONFIRMAR]`, equipo sin nombres, mapa pendiente ni contenedores vacíos de esas secciones. El footer conserva su contenido anterior por pedido expreso.
- Sin errores de consola durante la revisión del navegador. `/admin/nosotras` sin sesión redirige a login.
- Los formularios autenticados de equipo/sede, el guardado de encuadres y la visualización de un mapa configurado en el proyecto real quedan pendientes de aplicar manualmente **005 y 006** y realizar la prueba autorizada. No se simula esa aceptación con los tests de la base aislada.

### Causas visuales revisadas

`PhotoPlaceholder` y `PhotoGallery` usaban `object-fit: cover` en contenedores con alturas/proporciones editoriales; ahora aceptan encuadre por imagen. Los logos se mantienen en sus cajas originales con `contain`. La regla `.companion-list img` limitaba incluso fotografías a 150 × 75 px y agregaba margen superior; se anula únicamente para las nuevas cajas de logo/foto, evitando el recorte adicional. Las fotos de socias y las demás secciones no reciben ajustes automáticos.
