# Versión 3.2.0 · 30 de diciembre de 2026

- Seleccionar una sección en cualquiera de los mapas abre una ficha conjunta de 2011 y 2021, emparejada por el código completo y resaltada en ambos mapas.
- Ventana sobre el mapa con los valores de ambos años y acceso a la ficha completa.
- Comprobación reproducible del solapamiento geométrico, con superficie por año y porcentajes de área común.
- Estados explícitos: límites prácticamente coincidentes (intersección/unión de al menos el 99,9 %), distintos entre cartografías, sin correspondencia por código o sin verificar.
- El cálculo no certifica cambios administrativos ni asigna equivalencias entre códigos distintos. No se calculan diferencias absolutas entre índices.
- Selección de sección y año de origen conservados en el enlace de comparación.
- Informe geométrico descargable en el repositorio y siete nuevas pruebas automáticas.
- La vista individual de 2021 sigue siendo la predeterminada.

# Versión 3.1.0 · 30 de diciembre de 2026

- Comparación opcional de 2011 y 2021 en dos mapas con zoom y desplazamiento sincronizados en ambas direcciones.
- Se conserva la vista individual de 2021 como apertura predeterminada.
- Búsqueda y filtros comunes; fichas y descargas independientes de cada edición.
- Comparación de quintiles oficiales o índice continuo con leyendas por año.
- Enlaces a la comparación que conservan ámbito, centro y zoom.
- Diseño adaptable: mapas juntos en ordenador y apilados en móvil.
- Pruebas automáticas de sincronización, prevención de bucles y retirada de eventos al cerrar.
- Se mantienen los datos, las geometrías originales y las advertencias de comparabilidad.

# Versión 3.0.1 · 30 de diciembre de 2026

- Corregida la URL canónica de la API de Zenodo para evitar una redirección rechazada por el cliente.
- El publicador respeta Retry-After cuando Zenodo limita temporalmente las peticiones.
- Actualizadas las acciones oficiales de GitHub y añadidas dos pruebas de regresión.

# Versión 3.0.0 · 29 de diciembre de 2026

- Selector de año: 2021 por defecto y 2011.
- Datos y cartografía oficiales de 1.742 secciones de 2011; se mantienen sin cambios las 1.714 de 2021.
- Variables, fichas, fuentes, estadísticas, filtros y descargas adaptados al año activo.
- Año incluido en los enlaces y en las exportaciones del visor; compatibilidad con enlaces anteriores.
- Nota de comparabilidad y documentación de los componentes no publicados de 2011.
- Discrepancia de Karrantza 4802202001 documentada: se conserva el quintil 5 de geoEuskadi.
- DOI general 10.5281/zenodo.25640241 en el visor, licencia y cita.
- Código editable, compilación reproducible y pruebas automáticas.
- Flujo preparado para actualizar la serie DOI existente al publicar releases, con el secreto ZENODO_TOKEN.

# Cambios de esta revisión

- Sustituido el servidor de teselas de OpenStreetMap por el Mapa Base de España del IGN / SCNE para resolver el error 403 al abrir el HTML como archivo local. El callejero sigue necesitando conexión a internet.
- Configurada correctamente la numeración TMS de las teselas, incluido el eje vertical invertido. El nivel nativo se limita a 17 y admite ampliación hasta 19.
- Añadidos mensajes de carga y error del callejero junto al mapa. La capa de privación se muestra más transparente al activar el callejero para facilitar su lectura.
- Incorporado el DOI de Zenodo en el visor, sus metadatos, la licencia y la documentación. Añadido `CITATION.cff` para GitHub.
- Corregida la atribución a **Sendoa Ballesteros-Peña**, según confirmación de la persona autora.

Los datos MEDEA de 2021, las geometrías censales y las clasificaciones oficiales se conservan. El registro de Zenodo con DOI [10.5281/zenodo.25640242](https://doi.org/10.5281/zenodo.25640242) identifica la v1. La [v2 con cartografía IGN](https://doi.org/10.5281/zenodo.25641162) también está depositada. Por sí solo, publicar estos cambios en GitHub no actualiza automáticamente el depósito en Zenodo.
