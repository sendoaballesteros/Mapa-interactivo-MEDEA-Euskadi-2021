# Publicación de versiones en Zenodo

La serie MEDEA ya tiene un DOI general: **10.5281/zenodo.25640241**. Se conserva al crear nuevas versiones mediante la API oficial de Zenodo.

## Preparación inicial

1. Desactivar la preservación nativa del repositorio MEDEA en los ajustes de GitHub de Zenodo. Esa integración no está asociada a la serie creada manualmente. No cambiar el estado de otros repositorios.
2. Desde la cuenta de Zenodo propietaria del depósito, crear un token específico para este proyecto con `deposit:write` y `deposit:actions`.
3. En el repositorio de GitHub, abrir Settings → Secrets and variables → Actions → New repository secret. Nombre: `ZENODO_TOKEN`. Guardar el token como valor del secreto. No añadirlo a archivos, incidencias, chats ni notas de releases.

Los permisos del token pueden alcanzar otros depósitos de esa cuenta. El código de publicación comprueba la serie `25640241` antes de modificar un registro y no crea depósitos independientes. El secreto se entrega únicamente al paso de publicación, no a las pruebas.

## Publicar una versión

Actualizar el software, `package.json`, `CITATION.cff` y `CAMBIOS.md`, compilar y pasar las pruebas. Después publicar una release estable con una etiqueta nueva, por ejemplo `v3.0.0`. El flujo «Publicar versión en Zenodo» hará una copia del commit de esa etiqueta y publicará una nueva versión en la misma serie DOI.

El resultado aparece en el resumen de la ejecución de GitHub Actions, con el DOI específico y el DOI general. Los commits ordinarios y las releases preliminares no generan depósitos.

Si una release se publicó antes de configurar el secreto, ejecutar el flujo manualmente desde Actions e indicar su etiqueta. No es necesario borrar ni volver a publicar la release.

El flujo obtiene el publicador desde el commit que contiene la definición del propio flujo y obtiene el contenido que se archiva desde la etiqueta indicada. Así se puede corregir la conexión de publicación en `main` y reanudar una release anterior mediante ejecución manual, sin mover su etiqueta ni alterar el contenido archivado.

## Fallos y límites

- Sin `ZENODO_TOKEN`, el flujo se detiene antes de llamar a la API de Zenodo.
- Si la misma versión ya está publicada, termina sin crear otra.
- Si existe un borrador de otra versión, se detiene para evitar sobrescribirlo.
- Solo sustituye las copias de archivos del nuevo borrador. Las versiones publicadas se conservan.
- Si la subida no tiene el tamaño esperado, no publica el borrador.
- La API, los permisos o el servicio de Zenodo pueden cambiar; una ejecución correcta debe confirmarse en Actions y en el registro publicado.

Documentación: [API: nueva versión](https://developers.zenodo.org/#new-version), [archivar releases](https://help.zenodo.org/docs/vcs/archive-software/vcs-upload/).
