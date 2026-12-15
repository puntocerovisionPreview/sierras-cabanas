# Instalación del panel y disponibilidad

La entrega usa PHP con PDO y una base pequeña, sin frameworks ni Node en el hosting. El frontend sigue siendo HTML, CSS y JavaScript. No incluye cobros, precios automáticos ni reservas automáticas.

## Estructura del paquete

Ejecutar `node scripts/package.cjs`. La carpeta `entrega/hosting` contiene:

```text
raíz del dominio/
  public_html/       index.html, assets/, api/, gestion/, .htaccess
  app/               backend y catálogo de origen
  scripts/           instalación e importación, sólo CLI
  private/           se crea al configurar: base, sesiones y acceso privado
```

Subir sólo el contenido de `public_html` a la carpeta pública. `app`, `scripts` y `private` deben quedar fuera. No subir el directorio del proyecto completo como sitio público. El paquete se prepara con una lista permitida y no incluye claves, sesiones ni bases.

## Requisitos y configuración

Requiere PHP 8.1 o posterior y PDO SQLite o PDO MySQL. Se probó localmente con PHP 8.4.28 y SQLite. MySQL está contemplado por el código, pero no se verificó una instalación MySQL ni el entorno de producción de este complejo. Confirmar extensiones y permisos en el hosting antes de publicar.

Crear `private/config.php` fuera de la carpeta pública a partir de `app/config.example.php`. Completar el dominio HTTPS exacto en `base_url`, la ruta privada de sesiones y un secreto aleatorio. Para SQLite, indicar una ruta absoluta a `private/sierras.sqlite`; para MySQL, usar una base propia, `charset=utf8mb4` y las credenciales del hosting. No reutilizar bases de los otros complejos.

Dar permisos de escritura al usuario PHP únicamente en el directorio privado necesario. No usar permisos 777 ni poner la base SQLite en `assets/` o `public_html/`.

Con el PHP del hosting y desde la raíz del dominio, ejecutar:

```text
php scripts/setup.php
```

La primera ejecución crea tablas y los siete alojamientos identificados en el catálogo. No carga ocupaciones ni habilita disponibilidad automáticamente. La clave inicial se guarda en `private/acceso-admin.txt` y no se imprime en la respuesta de la web. Entregarla por un canal privado. Una nueva ejecución preserva lo cargado; `--reset-password` cambia explícitamente la clave y guarda un nuevo acceso privado.

Si el hosting no ofrece una terminal, ejecutar la inicialización con una tarea CLI privada configurada en el hosting y retirarla después. No crear un instalador público.

## Activación

1. Verificar HTTPS, acceso a `/gestion/`, cierre de sesión y cambio de clave.
2. Revisar las siete fichas, su capacidad máxima y las fotografías completas. Los nombres numerados provienen del catálogo; todavía no se asignaron Sauce, Molle o Algarrobo a números sin evidencia.
3. Cargar todas las noches ocupadas reales con los responsables.
4. Habilitar las consultas desde el panel, confirmando la revisión.
5. Probar búsqueda, una unidad ocupada, una disponible y apertura de WhatsApp sin enviar una consulta real.
6. Verificar que `/private/config.php`, `/app/bootstrap.php` y `/scripts/setup.php` no sean accesibles en el dominio público.

La URL local no es un enlace compartible desde otra computadora. La versión visual para GitHub Pages tiene su propia guía GITHUB-PAGES.md; no publica el backend PHP ni ocupa fechas reales.

## Fotografías completas

Preparar una carpeta con `unidad-1` a `unidad-7` y sus imágenes originales JPEG, PNG o WebP. Ejecutar:

```text
php scripts/import-photos.php RUTA_DE_LA_CARPETA
```

Se incorporan todas las imágenes válidas de cada subcarpeta y se conservan sus bytes originales. El nombre publicado se basa en SHA-256 para evitar duplicados. Los originales permanecen en la carpeta de entrada. El manifiesto de importación se guarda de forma privada. No se mezclan imágenes entre unidades por semejanza visual.

Se incorporaron las 130 imágenes del ZIP entregado: diez por cada unidad numerada y sesenta en seis álbumes adicionales. Se conservaron sus bytes originales y no se inventaron equivalencias entre los nombres comerciales y las unidades numeradas.

## Copias y recuperación

La descarga del panel exporta fichas y ocupaciones, sin contraseñas. Para una recuperación completa, respaldar también `app`, los archivos públicos y `private/config.php`, más una copia consistente de la base. Usar las copias del hosting; si SQLite tiene WAL activo, detener las escrituras y respaldar consistentemente la base con sus archivos asociados o mediante una herramienta SQLite. No copiar sólo un archivo abierto y asumir que incluye todos los cambios.

Restaurar primero en una instalación de prueba. El JSON exportado por el panel es una copia de datos legible; no existe un botón de restauración automática. No reemplazar una base con datos reales usando la base de desarrollo o de pruebas.

## Pruebas locales

`npm run preview` inicia la web local y PHP. En Windows usa el runtime privado de `.tools/php`; fuera de Windows se puede definir `PHP_BINARY`. Para preparar la base local usar el comando PHP de instalación con PDO SQLite habilitado. La clave está en `private/acceso-admin.txt`.

`npm run check` comprueba diseño, siete fichas y videos, además de las pruebas de disponibilidad con una base aislada en `tests/.state`. No ejecuta pruebas contra la base real del panel ni envía mensajes a WhatsApp. Los resultados se guardan en `.preview/`.
