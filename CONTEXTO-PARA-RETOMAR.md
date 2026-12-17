# Contexto para retomar Sierras Cabañas en otra computadora

Actualizado: 17 de diciembre de 2026. Última entrega funcional anterior a este documento: `8b815da`.
Este es un resumen de continuidad, no una exportación literal del chat ni una copia de las bases o credenciales.

## Mensaje para el nuevo Codex

Estoy continuando un proyecto existente de Sierras Cabañas. Leé este documento, revisá el estado real del repositorio y seguí desde la última versión. No reconstruyas el sitio ni cambies diseños aprobados por iniciativa propia. Si pido un ajuste concreto, limitá el cambio a eso y comprobá que la consulta móvil siga funcionando.

## Enlaces y rama

- Repositorio: https://github.com/puntocerovisionPreview/sierras-cabanas
- Rama de trabajo y publicación: `codex/sierras-web`.
- Código de la rama: https://github.com/puntocerovisionPreview/sierras-cabanas/tree/codex/sierras-web
- Sitio público: https://puntocerovisionpreview.github.io/sierras-cabanas/
- Último enlace compartido: https://puntocerovisionpreview.github.io/sierras-cabanas/?v=galeria-compacta
- Acciones de publicación: https://github.com/puntocerovisionPreview/sierras-cabanas/actions
- Panel público de muestra: https://puntocerovisionpreview.github.io/sierras-cabanas/gestion/
- Google Maps oficial: https://maps.app.goo.gl/TTvvBGMoa2UC57Bs9
- WhatsApp: https://wa.me/5493515172571
- Entrada de WhatsApp original: https://wa.me/message/V7E44QYJP2YXJ1
- Instagram: https://www.instagram.com/sierrascabanas/
- Facebook: https://www.facebook.com/104035884400687
- TikTok: https://www.tiktok.com/@sierrascabanas
- Plantilla comprada, Hartfield: https://themeforest.net/item/hartfield-farm-stay-cabins-country-activities-html-template/65562372
- Referencias de trabajos anteriores del usuario: https://villalasonada.somospuntocero.online/ y https://cabañaschascomus.com.ar

El objetivo es que Sierras tenga identidad propia, diferenciada de esos dos trabajos.

## Alcance acordado con el usuario

- Sitio de cabañas en Los Nogales 310, Mayu Sumaj, Córdoba.
- Siete unidades físicas: Cabaña 1, 2, 3 y 4; Departamento 5, 6 y 7.
- Panel simple para que los responsables carguen, editen y liberen períodos ocupados por unidad.
- El huésped elige alojamiento, ingreso, salida, adultos, menores, edades y comentario opcional, y prepara una consulta por WhatsApp.
- En el backend real, una estadía con noches ocupadas no habilita esa consulta. Las fichas y fotos siguen visibles.
- El servidor revalida disponibilidad inmediatamente antes de abrir WhatsApp.
- NO hay cotizador, precios calculados, cobros, reservas automáticas ni sincronización con otras plataformas.
- Consultar no bloquea fechas. Los responsables acuerdan precio/condiciones por WhatsApp y luego cargan la ocupación.
- La salida es exclusiva: ingreso el 17 y salida el 20 ocupa las noches 17, 18 y 19.
- No inventar capacidades. Actualmente las siete capacidades máximas del catálogo semilla están sin confirmar (`null`).
- No asociar Sauce, Molle o Algarrobo a unidades numeradas sin confirmación: aparecen como recorridos de videos, no como unidades adicionales.

## Estado real: muestra pública y aplicación completa

GitHub Pages está publicado por pedido expreso como VERSIÓN VISUAL DE REVISIÓN.

- Las fechas que muestra son ejemplos y no indican ocupaciones reales.
- El formulario demo puede preparar WhatsApp, aclarando que la disponibilidad debe confirmarse y que proviene de una muestra.
- El login de Pages es sólo diseño: no autentica ni guarda ocupaciones.
- Pages no ejecuta PHP. No presentar esta muestra como un sistema de disponibilidad ya operativo en producción.

El repositorio también contiene la aplicación real: HTML/CSS/JS + PHP/PDO/SQLite. El hosting definitivo para activar ese backend sigue pendiente. MySQL está contemplado pero no fue validado en una instalación real.

La instalación nueva empieza con consultas en pausa hasta revisar el inventario y cargar todas las ocupaciones. No activar disponibilidad real sin esa revisión.

## Diseño actual y decisiones que se deben respetar

1. Home a todo el ancho con fotos reales que cambian sutilmente. Diseño responsive.
2. Logo solo en el navbar: el logo ya incluye el nombre, no repetir “Sierras / Mayu Sumaj” al lado.
3. Navbar de escritorio tipo isla flotante redondeada. El usuario pidió volumen hacia afuera, SIN borde blanco, anillos blancos ni biseles hundidos. No volver a introducir esos contornos.
4. Evitar mezclar fondos crema y mostaza; usar la paleta blanca y azul grisáceo de los refinamientos actuales.
5. Alojamientos primero, con una acción clara por ficha. Evitar CTA repetidos y redirecciones a un formulario final o subpáginas.
6. En celular se navega entre unidades con un selector; no reponer la tira horizontal de pestañas recortadas.
7. La ventana del alojamiento tiene tres pasos en celular: Alojamiento → Fechas → Consulta. La descripción y prestaciones con iconos están visibles al comenzar.
8. En Fechas, la foto, el calendario y Continuar caben juntos incluso a 320 × 568 y con meses de seis filas. No romper ese ajuste ni duplicar calendarios nativos.
9. Las fotos de cada ficha se pueden tocar para abrir un visor grande con imagen COMPLETA (`object-fit: contain`), flechas y deslizamiento. Al cerrarlo, se vuelve al mismo alojamiento y se conservan las fechas. En escritorio también se ven completas y grandes.
10. Las flechas visuales son SVG locales, para que no aparezcan como emojis en teléfonos. Conservar `assets/js/iconos.js` y sus llamadas tras renderizados dinámicos.
11. Los cinco videos están reunidos en una sola sección con reproductor y lista para elegir. No reponer las dos secciones de videos ni los scrollbars horizontales visibles. Los MP4 se cargan sólo al reproducir y no deben sonar todos a la vez.
12. La galería “Así se ve la pausa / Un vistazo a tus próximos días” volvió a la GRILLA COMPACTA ORIGINAL. El último rediseño de fotos enormes y escalonadas fue rechazado por ocupar demasiado espacio, especialmente en celular. El usuario aclaró que sólo quería modernizar la vista AL AMPLIAR. Mantener la grilla compacta y el visor moderno. No volver a agrandar esa sección.
13. Ubicación y preguntas frecuentes comparten una base clara y coherente. Conservar el mapa interactivo y el enlace oficial de Google Maps.
14. El footer aprobado tiene foto real del río de Mayu Sumaj, “Hasta la próxima escapada” y tarjeta translúcida redondeada con logo, ubicación y redes. Contacto/“Empezá a planearlo” se integra sobre ese mismo paisaje. El usuario pidió RESTAURAR ese footer; no volver a quitar su tarjeta ni sustituirlo por otro diseño.
15. El paisaje del footer tiene crédito a la Comuna de Mayu Sumaj. Fuente en `assets/images/FUENTES.md`.

Últimas entregas relevantes:
- `8b815da`: restauró galería compacta, conservando visor moderno.
- `2eec69b`: visor completo para fotos de unidades, retorno sin perder fechas y flechas SVG.
- `fb6babf`: restauró footer translúcido y quitó el borde blanco del navbar.

## Fotografías, catálogo y videos

Se incorporaron las 130 fotos del ZIP suministrado por el usuario: diez por cada unidad numerada (70), más sesenta fotos repartidas en seis álbumes adicionales. Las fotos de los álbumes no representan nuevas unidades físicas. Se conservaron los originales importados; no inventar correspondencias por parecido.

No hace falta descargar nuevamente el catálogo. Las imágenes y videos que usa el sitio están versionados en `assets/`. Los nombres de recorridos no son un inventario adicional de cabañas.

Las fichas y sus textos públicos están en `app/catalog-seed.json` y `assets/data/catalogo-demo.json`. Si se modifican fichas, revisar la coherencia entre el backend y la muestra de Pages. La base local puede contener ediciones posteriores: no reemplazarla con la semilla.

Enlaces verificados por unidad:
- Cabaña 1: https://wa.me/p/4140708069278613/5493515172571
- Cabaña 2: https://wa.me/p/3520531334702578/5493515172571
- Cabaña 3: https://wa.me/p/3555212674559917/5493515172571
- Cabaña 4: https://wa.me/p/3720394474689758/5493515172571
- Departamento 5: https://wa.me/p/3459223607517549/5493515172571
- Departamento 6: https://wa.me/p/3497438017040198/5493515172571
- Departamento 7: https://wa.me/p/4561004420631141/5493515172571

## Archivos principales

- `index.html`: estructura de la home, galería del complejo, mapa, FAQ, footer y diálogos.
- `assets/css/experiencia.css`: últimos ajustes de navbar, footer, móvil y visor. Se retiraron las reglas de la galería gigante rechazada.
- `assets/css/mobile.css`, `jerarquia.css`, `refinamientos.css`, `galeria-alojamiento.css`, `coleccion.css`, `alojamientos.css`: estilos anteriores aún activos. Revisar la cascada antes de agregar reglas.
- `assets/css/hartfield.css`: base de la plantilla. Contiene reglas globales con `!important`, por ejemplo tamaños de h2; comprobar estilos calculados.
- `assets/js/alojamientos.js`: siete fichas, calendario, selección, estados móviles, formulario y apertura de fotos completas.
- `assets/js/sierras.js`: menú, slideshow, videos y visor general reutilizado también por las unidades.
- `assets/js/iconos.js`: convierte flechas aisladas en SVG. Invocarlo tras renderizados dinámicos cuando corresponda.
- `assets/js/prestaciones.js`: iconos de prestaciones.
- `assets/js/demo-pages.js`: API simulada exclusivamente para la muestra estática.
- `gestion/index.html`, `assets/js/panel.js`, `assets/css/login.css`: administración real y diseño del acceso.
- `api/index.php`, `app/bootstrap.php`, `app/config.example.php`: backend y configuración de ejemplo.
- `scripts/setup.php`: inicialización local/hosting por CLI; no carga ocupaciones.
- `scripts/import-photos.php`, `scripts/export-catalog.php`: importación/exportación.
- `scripts/build-pages.cjs`: exporta sólo la muestra pública a `site-preview/`.
- `scripts/preview.cjs`: servidor Node en 4173 con PHP en 4174.
- `.github/workflows/pages.yml`: publicación automática.

Guías complementarias: `README.md`, `GITHUB-PAGES.md`, `GUIA-INSTALACION.md`, `GUIA-DUENOS.md`. Algunas descripciones de UI de esas guías son anteriores a los últimos ajustes; este documento y el código actual reflejan las decisiones de diseño más recientes.

## Retomar desde la laptop

```bash
git clone --branch codex/sierras-web https://github.com/puntocerovisionPreview/sierras-cabanas.git
cd sierras-cabanas
npm install
git status
git log -5 --oneline
```

Si ya existe el checkout, revisar primero cambios locales y después actualizar la rama. No usar `git reset --hard` ni descartar trabajo sin revisar.

Para trabajar con la muestra visual sin configurar PHP:

```bash
npm run build:pages
```

Servir `site-preview/` con un servidor HTTP estático local; no hace falta PHP para esa versión. Si la laptop tiene Python, sirve este comando:

```bash
python -m http.server 4173 --bind 127.0.0.1 --directory site-preview
```

Abrir http://127.0.0.1:4173/ . Eso sigue siendo una muestra con fechas de ejemplo.

Para probar el backend real se requiere PHP 8.1+ con PDO SQLite (probado con PHP 8.4.28), configuración/base privadas y ejecutar `php scripts/setup.php` con la extensión correspondiente habilitada. Después `npm run preview` sirve la web y `/gestion/` en el puerto 4173.

ATENCIÓN: el runtime PHP de esta PC vive en `.tools/php/` y no está en Git. El lanzador Windows usa `.tools/php/ext` para las DLL; un clon nuevo no trae ese entorno. Preparar un runtime equivalente o adaptar el lanzador a la instalación de la laptop. No suponer que `npm install` instala PHP.

Una instalación nueva genera su propia clave en `private/acceso-admin.txt`; no recupera la clave ni las ocupaciones del equipo original. No copiar aquí contraseñas ni subirlas a GitHub.

## Pruebas

- `npm run check:pages`: muestra de Pages en subdirectorio, cuatro anchos, formulario, visor completo, retorno con fechas, swipe táctil, flechas SVG y galería compacta.
- `npm run check:compact`: seis medidas desde 320 × 568; foto, calendario de seis filas, estado y Continuar visibles sin scroll.
- `npm run check:availability`: backend real con base aislada; ocupaciones, solapamientos, seguridad y consultas.
- `npm run check`: revisión general del sitio y pruebas de disponibilidad.

Las pruebas de navegador usan `playwright-core` y una ruta de Chrome Windows configurada en sus archivos. En otra computadora/sistema puede requerirse adaptar esa ruta. Las de disponibilidad requieren también el entorno PHP. No ejecutar pruebas contra una base de producción.

Se verificaron la entrega visual, el visor y la consulta móvil antes de la última publicación. No significa que el hosting real del complejo ya esté instalado.

Incidencia local conocida: OneDrive bloqueó un archivo de `site-preview/assets/images/catalogo/` con EPERM al sobrescribir la exportación. Se verificó una exportación limpia bajo `.preview/gallery-preview/` mediante scripts temporales. La compilación de GitHub Actions en un checkout limpio pasó. Si vuelve a suceder, usar un destino de exportación limpio; no borrar originales ni carpetas privadas para resolver un bloqueo de la carpeta generada.

## Publicar cambios

1. Revisar el diff, comprobar el diseño en móvil/escritorio y ejecutar las pruebas adecuadas.
2. Hacer commit de los archivos del cambio y push a `codex/sierras-web`.
3. Revisar el workflow en Actions hasta que termine correctamente.
4. Comprobar la URL pública y el cambio concreto. Actualizar las versiones de CSS/JS en `index.html` si cambian esos recursos.

El workflow hace build y despliegue; no sustituye las pruebas funcionales locales. Tiene un nombre de artifact por intento y una espera de registro del artifact: se añadieron para resolver fallos reales de publicación. No quitarlos sin motivo.

La autenticación GitHub de la otra computadora debe configurarse allí; el login de esta PC no viaja dentro del repositorio. No copiar tokens al chat.

## Lo que NO está en GitHub

Por `.gitignore`: `private/`, bases SQLite, sesiones, claves, `.tools/`, `node_modules/`, `.preview/`, `site-preview/`, `entrega/`, `investigacion/`, `material/`, `referencias/`, ZIP originales y algunos maestros PNG de imágenes mejoradas.

- El código y los assets necesarios para publicar la muestra sí están en Git.
- El historial de esta conversación de Codex tampoco forma parte del repositorio.
- El paquete de hosting generado se encuentra localmente en `entrega/hosting/`; se puede regenerar con `node scripts/package.cjs` cuando el runtime y la configuración local estén preparados.
- Para conservar la configuración y ocupaciones existentes hay que llevar una copia privada aparte. Respaldar SQLite consistentemente: no copiar a ciegas sólo el archivo principal de una base abierta con WAL.
- Una copia completa de la carpeta original puede contener secretos. Mantenerla en almacenamiento privado, nunca subirla al repositorio público ni a `public_html`.

## Pendientes y cuidados

- Elegir/preparar el hosting PHP definitivo y dominio final para activar el sistema real.
- Confirmar capacidad de cada unidad, condiciones, horarios, mascotas y cualquier dato aún no validado con los responsables.
- Cargar ocupaciones reales, revisar las siete unidades y recién entonces habilitar consultas en el backend.
- Mantener independientes este complejo y los otros clientes. No reutilizar bases, claves o configuración de Villa La Soñada/Cabañas Chascomús.
- No enviar mensajes de WhatsApp a los responsables ni a terceros al probar. Las pruebas automatizadas interceptan la navegación.
- No instalar un motor de reservas/cotización, ni agregar cobros o integraciones, sin que el usuario amplíe expresamente el alcance.
- Mantener los cambios centrados en el pedido actual. El usuario rechazó varias reinterpretaciones innecesarias de elementos ya aprobados.

Ruta de la computadora original, sólo como referencia: `C:/Users/.Cero/OneDrive/Documentos/ChatGPT/sierras cabañas web`. No asumir que existe en la laptop.
