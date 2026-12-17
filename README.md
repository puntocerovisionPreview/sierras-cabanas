# Sierras Cabañas

Para retomar desde otra computadora o chat de Codex, leer primero [CONTEXTO-PARA-RETOMAR.md](CONTEXTO-PARA-RETOMAR.md), con los enlaces, decisiones de diseño actuales, estado del panel y límites de la muestra pública.

Para compartir la **versión visual de revisión en GitHub Pages**, leer [GITHUB-PAGES.md](GITHUB-PAGES.md). Esa muestra identifica las fechas como ejemplos y no conecta el panel PHP. La aplicación completa descrita debajo conserva la gestión real de ocupaciones.

Web sobre Hartfield, con siete fichas, galerías, videos locales y un calendario personalizado dentro de cada alojamiento. El huésped selecciona fechas, personas y notas en esa misma ficha. Las consultas se preparan en WhatsApp sólo si todas las noches están disponibles. Panel sencillo para marcar ocupaciones; sin cotizador, cobros ni reservas automáticas.

## Vista previa local

`npm run preview` sirve la web en http://127.0.0.1:4173/ y el panel en http://127.0.0.1:4173/gestion/. Usa PHP y SQLite locales. La clave está en `private/acceso-admin.txt`, fuera de las rutas públicas y de los paquetes.

Preparar primero la base con `php scripts/setup.php`. En Windows se usa el runtime privado `.tools/php`, con PDO SQLite y PDO MySQL habilitados. En otros entornos se puede definir `PHP_BINARY`. Node es para vista previa y pruebas, no se requiere en el hosting.

## Funcionamiento

- Siete fichas numeradas del catálogo: cabañas 1 a 4 y departamentos 5 a 7. Otros nombres comerciales y Sauce/Molle/Algarrobo se conservan sin inventar equivalencias.
- Cada ficha tiene una composición de ancho completo con tres imágenes, galería completa y detalles. Elegir fechas abre una ventana con fotos, información siempre visible, prestaciones con iconos y un único calendario. Permite estadías entre meses; el botón WhatsApp se habilita después de comprobar disponibilidad y capacidad máxima cuando esté confirmada y cargada. No despliega ni oculta bloques debajo de la ficha y no redirige a una subpágina.
- Antes de abrir WhatsApp, el servidor vuelve a comprobar disponibilidad. No crea reservas ni bloqueos.
- Los responsables cargan, editan o liberan períodos desde `/gestion/`. La salida es exclusiva: ingreso 17/salida 20 ocupa las noches 17, 18 y 19.
- La disponibilidad empieza en pausa. Se habilita después de revisar y cargar las ocupaciones reales.
- Panel con contraseña, sesión, CSRF, validación de origen y límite de intentos. Se rechazan cambios concurrentes por versión.

## Fotografías

El usuario entregó `Sierras Cabañas - Catálogo.zip`: 130 fotos en trece carpetas. Se incorporaron las diez fotos de cada uno de los siete alojamientos numerados y sesenta fotos en seis álbumes adicionales. `entrega/verificacion-fotos-recibidas.json` verifica por SHA-256 que ninguna imagen del ZIP falta en las galerías. Se detuvo la descarga de fotos externas conforme a su instrucción.

`material/fotos/` contiene `unidad-1` a `unidad-7`, `pileta-y-quincho` y `rio`. El importador conserva originales y evita duplicados por SHA-256:

`php scripts/import-photos.php RUTA_CARPETA`

Las galerías recorren todas las imágenes incorporadas. Pileta, quincho y río se mantienen separados de las unidades.

## Instalación y entrega

Leer `GUIA-INSTALACION.md` y `GUIA-DUENOS.md`. `node scripts/package.cjs` prepara `entrega/hosting` con una lista permitida. La web, API y panel van en `public_html`; `app`, `scripts` y `private` quedan fuera.

No se incluyen claves, sesiones, bases ni ocupaciones en los paquetes. Se exportan las fichas actuales y rutas de fotos para conservar las galerías al instalar. No se publicó nada ni se conectaron bases de otros complejos.

Probado con PHP 8.4.28/SQLite local. MySQL está contemplado en el código, pero no se validó MySQL ni el hosting real.

## Diseño

CSS original en `assets/css/hartfield.css`; personalización en `sierras.css`, `immersive.css`, `disponibilidad.css`, `alojamientos.css` `coleccion.css` y `galeria-alojamiento.css`. Interacciones de las fichas en `alojamientos.js`. Tipografías locales y licencias incluidas. Original en `referencias/hartfield-original/`.

Portada de pantalla completa, fundidos suaves, pausa y movimiento reducido. Cinco videos de Facebook se cargan sólo al reproducir. Fichas, galerías y panel adaptados a móvil y escritorio. Corregido el límite de ancho que dejaba márgenes al alejar el zoom.

## Pruebas

`npm run check` ejecuta verificaciones visuales y pruebas de disponibilidad. `npm run check:availability` verifica backend y flujo manual con una base aislada; no utiliza ocupaciones reales ni envía mensajes.

Resultados en `.preview/verification.json` y `.preview/availability-verification.json`. Cubren cruces y adyacencias, consultas desactualizadas, permisos, versiones, cambio de clave, privacidad e importación sin pérdida de galerías.
