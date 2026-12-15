# Vista de revisión en GitHub Pages

Esta publicación es una versión visual para compartir y revisar el diseño. Conserva las siete unidades, sus diez fotos, los álbumes del complejo, los videos y la interacción de la consulta.

Las fechas son de ejemplo: no representan las ocupaciones del complejo. Si se abre WhatsApp, el mensaje pide verificar la disponibilidad real y aclara que proviene de la muestra. El acceso de administración permite ver su diseño, pero no inicia sesión ni guarda datos en Pages.

La web completa con gestión compartida de ocupaciones sigue en el backend PHP del proyecto. GitHub Pages no ejecuta PHP. Para publicar esa parte se requiere el hosting descrito en GUIA-INSTALACION.md.

## Generar la versión visual

```text
npm run build:pages
npm run check:pages
```

El generador usa assets/data/catalogo-demo.json, con datos públicos. En la computadora de desarrollo puede actualizarlo mediante el exportador PHP. En GitHub Actions usa el JSON ya versionado y lo incluye en el módulo de la muestra, sin una petición adicional para cargar las fichas ni acceso a bases o claves.

La carpeta generada site-preview está ignorada por Git y contiene únicamente la muestra pública. No incluye PHP, contraseñas, bases, sesiones, investigaciones o archivos del cliente. El flujo .github/workflows/pages.yml genera el sitio y publica sólo esa carpeta.

## Diseño de la consulta

Consultar fechas abre directamente la ventana del alojamiento. No despliega bloques debajo de la ficha. La descripción y los servicios con iconos se muestran antes del calendario; las fotos se recorren con controles sobre la imagen y deslizamiento en móvil. Al cerrar, el formulario vuelve a quedar oculto en la ficha, conservando la selección.

En celular, las fichas usan una galería nativa de ancho completo y una navegación entre alojamientos que acompaña el recorrido. La consulta conserva las fotos visibles y ofrece una barra inferior para elegir fechas, continuar con los datos del grupo y abrir WhatsApp. Se validan las edades de menores y se conserva la selección al cerrar y volver a abrir. La tipografía de los campos evita el zoom automático en los navegadores móviles que lo aplican a textos pequeños.

La página presenta primero los alojamientos y después la información del complejo y sus recorridos. Cada ficha tiene una única acción de consulta; los accesos repetidos desde videos, cabecera y contacto se retiraron. La ubicación incorpora Google Maps con el identificador del punto oficial y el enlace de indicaciones compartido por los dueños.
