# Colaboradores: fotografía e Instagram

Corrección del 30/11/2026, sobre el proyecto existente. Sin migraciones SQL, variables nuevas, cambios de dependencias ni escrituras en Supabase real.

## Qué ocurría

La fotografía existente de Pablo Farías está guardada en `logo`, mientras `image` está vacío. Se mostraba en el contenedor horizontal de logos de 180 × 90 px. La imagen original es vertical (645 × 1280): al mostrarla completa, quedaba muy angosta. El contenedor anterior para fotografías también era horizontal, de 240 × 200 px.

Ahora los retratos tienen un espacio vertical 4:5 de hasta 320 × 400 px en escritorio, junto a la descripción. En celular pasan encima del texto, con ancho adaptable de hasta 360 px. No se fuerza relleno, recorte o zoom: se conserva el encuadre guardado por URL, con imagen completa como valor inicial. Los logos mantienen su presentación separada y completa.

La presentación automática contempla fotografías cargadas en `image` y retratos legados identificados como Persona, Diputado/a, Senador/a o Profesional. La administradora puede seleccionar explícitamente Retrato o Logo para cualquier otro caso, sin mover ni volver a subir archivos. Esto no cambia el cargo o tipo del registro.

## Instrucciones para Vale

1. Entrar en **Administrador → Colaboradores → Editar** el registro existente.
2. En **Presentación de la imagen**, elegir Automática, Retrato o Logo. Retrato usa Fotografía, o el archivo de Logo si Fotografía está vacío. Logo utiliza Logo, o Fotografía si no hay un logo cargado.
3. Mantener los controles habituales de imagen completa/rellenar, posición y zoom. Los ajustes existentes se conservan.
4. En **Instagram**, cargar la URL HTTPS del perfil oficial, por ejemplo `https://www.instagram.com/usuario/`. Guardar. Para quitar el enlace, vaciar el campo y guardar.

Instagram ya existía en el formulario y en los datos; ahora también se muestra públicamente. Se valida el dominio exacto de Instagram, se rechazan enlaces inseguros o de publicaciones y se eliminan parámetros de seguimiento y fragmentos. Se abre en otra pestaña con `noopener noreferrer`. Si está vacío o es inválido, no se renderiza el enlace ni un espacio reservado.

Pablo ya tenía un Instagram cargado por la clienta; se utiliza ese dato existente. No se agregó ni modificó su cuenta, fotografía, nombre, cargo, descripción, estado, orden o encuadre. No se creó ningún registro.

## Archivos

Modificados:

- `components/Institutional.tsx`
- `app/globals.css` (reglas limitadas a colaboradores)
- `lib/supporters.ts`
- `lib/admin/collections.ts`
- `lib/admin/validation.ts`
- `types/index.ts`

Agregados:

- `lib/instagram.ts`
- `tests/collaborators.test.ts`
- `COLABORADORES-FOTO-INSTAGRAM.md`

El selector se guarda dentro del JSON de contenido existente y reutiliza autenticación, guardado y RLS actuales. No necesita migración SQL. Los cambios posteriores desde admin se reflejan sin otro deploy.

## Validación

- `npm run typecheck`: correcto.
- `npm test`: 27 tests correctos, incluidos casos de retratos legados, logos, validación y normalización de Instagram, campo vacío y compatibilidad con registros anteriores.
- `npm run build`: correcto, Next.js 16.4.6, sin Proxy/Middleware.
- Navegador sobre el build local con datos reales de lectura: `/colabora` y `/alianzas`, a 375, 390, 430, 768, 1024 y 1440 px. Sin desbordamiento horizontal, una sola ficha de Pablo en cada página, encuadre completo y logos de Movify completos. Instagram existente con nueva pestaña y atributos seguros; registros sin Instagram no tienen enlace vacío. Sin errores de consola en la página revisada.
- Fotografía de Pablo cargada e inspeccionada visualmente en escritorio; se preserva su proporción original.
- El formulario reutiliza el campo existente y se verificó su validación de guardado mediante tests. No se realizó una edición real autenticada: la sesión del navegador estaba cerrada y se respetó la instrucción de no modificar datos reales.

No se hicieron commit, push ni deploy. La actualización queda preparada para revisión y publicación por el flujo existente de Netlify.
