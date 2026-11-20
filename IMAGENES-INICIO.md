# Imágenes del inicio

## Activación

Ejecutar **una sola vez** en el SQL Editor del proyecto Supabase actual:

`supabase/migrations/202611200004_home_images.sql`

La migración crea `fme_home_images` con 24 espacios vacíos, RLS y control de revisión. No modifica tablas, registros, imágenes ni políticas anteriores. No ejecutar resets ni repetir migraciones anteriores. No requiere variables nuevas.

Esta actualización no fue publicada en Netlify. Hace falta desplegar el código una vez para habilitar la pantalla; después los cambios de fotografías no requieren nuevos deploys.

## Uso diario

1. Entrar con la cuenta administradora en **Imágenes del inicio**, `/admin/imagenes-inicio/`.
2. Ubicar el espacio por su título y vista previa: Presentación, Quiénes somos, Formación y comunidad, galería de actividades o Alianzas.
3. Elegir **Subir imagen** (JPG, PNG, WebP o AVIF, hasta 20 MB) o **Seleccionar de la biblioteca**. La carga existente optimiza a WebP de hasta 1600 px y guarda en `fme-media`.
4. Completar la descripción de la fotografía para lectores de pantalla.
5. Pulsar **Guardar esta imagen** y comprobar la confirmación. Cada espacio se guarda individualmente; subir un archivo por sí solo no publica el cambio.
6. Recargar la Home para comprobar el resultado, sin recompilar ni desplegar.

**Usar respaldo original** seguido de **Guardar esta imagen** restaura el contenido anterior. No borra archivos de Storage.

## Alcance y respaldos

- Portada: la foto reemplaza visualmente el video DEMO. El video sigue intacto y reaparece al restaurar el respaldo.
- Quiénes somos: cambia únicamente la fotografía institucional de Home.
- Formación: imagen principal y fotografías de galería independientes. No se alteran el video, las fotos ni los datos de la ficha de capacitación. Los espacios se muestran cuando hay una capacitación próxima publicada, como hasta ahora.
- Alianzas: cambia solo la fotografía de Home; conserva la ficha original. Se muestra cuando hay una alianza disponible.
- La galería conserva la cantidad actual de fotografías (hasta 20); no se agregan secciones.
- Las fotografías de socias siguen administrándose desde **Socias** y no se reemplazan automáticamente.
- Sin foto personalizada se utiliza el respaldo de `data/media.ts` o la imagen de la capacitación/alianza destacada. No se copiaron imágenes DEMO a Supabase ni se reemplazaron archivos existentes.
- La foto personalizada usa su descripción nueva y deja de mostrar la etiqueta DEMO. El respaldo conserva sus etiquetas. La etiqueta DEMO de una ficha de capacitación no desaparece por cambiar solo su foto.

## Seguridad

La pantalla y sus acciones verifican sesión y pertenencia a `fme_admins` del lado servidor. La RLS permite lectura pública y actualización solo por administradores. No otorga inserción ni borrado al cliente; los espacios se inicializan en la migración.

Se reutilizan `/api/admin/media`, el bucket y las políticas existentes. Solo se aceptan fotografías de la biblioteca del proyecto actual, comprobando su existencia. No se usan claves privadas ni `service_role`. Los archivos utilizados por Home quedan protegidos contra eliminación desde la biblioteca. La revisión evita sobrescribir ediciones concurrentes.

## Comprobación después de aplicar la migración

1. Sin sesión, `/admin/imagenes-inicio/` debe redirigir al login; una cuenta sin autorización no debe entrar.
2. Con la cuenta administradora, comprobar las vistas previas y nombres de espacios.
3. Subir una foto propia en Quiénes somos, describirla y guardar. Abrir Home y comprobar foto, texto alternativo y ausencia de etiqueta DEMO en ese espacio.
4. Elegir otra foto de la biblioteca y guardar: debe cambiar solo ese espacio.
5. Comprobar que la biblioteca marca la foto como utilizada e impide eliminarla mientras esté asociada.
6. Restaurar el respaldo y guardar; debe volver la imagen original y su etiqueta DEMO cuando corresponda.
7. Repetir en portada, capacitación, galería y alianza. Socias y fichas originales deben permanecer iguales. Revisar móvil y escritorio.

## Archivos de esta iteración

Agregados:

- `data/home-images.ts`
- `lib/admin/home-image-schema.ts`
- `lib/admin/media-files.ts`
- `lib/home-images.ts`
- `app/admin/home-image-actions.ts`
- `app/admin/(protected)/imagenes-inicio/page.tsx`
- `components/admin/HomeImagesEditor.tsx`
- `supabase/migrations/202611200004_home_images.sql`
- `tests/home-images.test.ts`
- `IMAGENES-INICIO.md`

Modificados:

- `sections/Home.tsx`
- `app/admin/(protected)/layout.tsx`
- `app/admin/(protected)/imagenes/page.tsx`
- `app/admin/actions.ts`
- `app/globals.css`
- `scripts/verify-dynamic.mjs`
- `README.md`
- `ADMINISTRADOR.md`

No se modifican las migraciones anteriores, las claves, la configuración de Netlify ni registros de la base real.

## Resultado de validación

- `npm run typecheck`: correcto.
- `npm test`: 16 pruebas correctas, incluidas RLS de la nueva tabla, edición concurrente, restauración y preservación de las tablas anteriores en PostgreSQL/PGlite aislado.
- `npm run build`: correcto, sin Proxy/Middleware. La advertencia de seguridad de la entrega inicial fue corregida posteriormente actualizando Next.js a 16.4.6; ver `SEGURIDAD-Y-PUBLICACION.md`.
- `npm run verify`: 20 páginas públicas, 538 enlaces/anclas, 15 imágenes y 13 rutas privadas verificadas, incluido `/admin/imagenes-inicio/` sin sesión.
- Home revisada a 375, 390, 430, 768, 1024 y 1440 px: seis bloques, sin scroll horizontal global.
- El agente no aplicó la migración al proyecto real ni subió imágenes de prueba. Posteriormente, la persona responsable confirmó que la nueva sección funciona: cambió una fotografía desde el administrador y la vio reflejada en Home.
