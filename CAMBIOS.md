# Cambios de esta revisión

- Sustituido el servidor de teselas de OpenStreetMap por el Mapa Base de España del IGN / SCNE para resolver el error 403 al abrir el HTML como archivo local. El callejero sigue necesitando conexión a internet.
- Configurada correctamente la numeración TMS de las teselas, incluido el eje vertical invertido. El nivel nativo se limita a 17 y admite ampliación hasta 19.
- Añadidos mensajes de carga y error del callejero junto al mapa. La capa de privación se muestra más transparente al activar el callejero para facilitar su lectura.
- Incorporado el DOI de Zenodo en el visor, sus metadatos, la licencia y la documentación. Añadido `CITATION.cff` para GitHub.
- Corregida la atribución a **Sendoa Ballesteros-Peña**, según confirmación de la persona autora.

Los datos MEDEA de 2021, las geometrías censales y las clasificaciones oficiales se conservan. El registro de Zenodo con DOI [10.5281/zenodo.25640242](https://doi.org/10.5281/zenodo.25640242) identifica la v1. La [v2 con cartografía IGN](https://doi.org/10.5281/zenodo.25641162) también está depositada. Por sí solo, publicar estos cambios en GitHub no actualiza automáticamente el depósito en Zenodo.
