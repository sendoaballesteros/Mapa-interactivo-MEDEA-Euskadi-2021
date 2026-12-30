# Mapa de privación socioeconómica de Euskadi

Elaborado por **Sendoa Ballesteros Peña**, Universidad del País Vasco (EHU). Contacto: sendoa.ballesteros@ehu.eus. Elaboración del visor: 2026.

**[Abrir el visor](https://sendoaballesteros.github.io/Mapa-interactivo-MEDEA-Euskadi-2021/)** · Versión del software: **3.2.0**.

DOI general, que representa todas las versiones y conduce a la más reciente: **[10.5281/zenodo.25640241](https://doi.org/10.5281/zenodo.25640241)**.

Cita general recomendada: Ballesteros Peña, Sendoa (2026). *Mapa interactivo MEDEA Euskadi (2011 y 2021)* [Software]. Zenodo. https://doi.org/10.5281/zenodo.25640241

Para reproducir una revisión concreta, utiliza el DOI de esa versión que aparece en Zenodo. Las versiones anteriores [v1](https://doi.org/10.5281/zenodo.25640242) y [v2](https://doi.org/10.5281/zenodo.25641162) permanecen accesibles. El archivo CITATION.cff utiliza el DOI general para la cita del proyecto.

Las aportaciones propias se distribuyen bajo **CC BY 4.0**. Consulta `LICENSE.txt` para la atribución recomendada, el texto íntegro de la licencia y los créditos de los datos y componentes de terceros. Conserva también `LEAFLET-LICENSE.txt` al redistribuir el visor.

Abre `mapa-medea-euskadi.html` con Chrome, Edge o Firefox. El archivo incluye la cartografía, los datos y las bibliotecas necesarias. Las consultas y las descargas funcionan sin conexión. La casilla «Callejero IGN» necesita internet y carga el mapa base oficial del IGN / SCNE. También funciona al abrir el HTML como archivo local.

## Selección del año

El selector «Año del índice» carga **2021 por defecto** o **2011**. Cada edición conserva su cartografía, sus campos y sus fuentes. La búsqueda y las descargas se aplican al año activo. Al cambiar de año se conserva el municipio cuando existe, pero se borra la selección de sección para evitar asumir que sus límites son iguales.

El año también se guarda en el enlace: #ano=2011. Los enlaces anteriores sin año siguen abriendo 2021.

| Edición | Secciones | Cartografía y valores | Variables disponibles |
| --- | ---: | --- | --- |
| 2021 | 1.714 | Excel y shapefile del conjunto oficial de 2021 | Quintiles, deciles, índice continuo y siete componentes |
| 2011 | 1.742 | Capa oficial MEDEA 2011 de geoEuskadi | Quintiles e índice continuo; sin deciles ni porcentajes de componentes en las fuentes localizadas |

Los dos índices expresan privación relativa dentro de su edición. Sus valores y quintiles no deben restarse como medida de cambio absoluto. Los límites de las secciones pueden variar, aunque compartan código.

## Comparación opcional de 2011 y 2021

El visor abre la vista individual de **2021**. Pulsa **«Comparar 2011 y 2021»** para mostrar los dos mapas. El de 2011 queda a la izquierda y el de 2021 a la derecha; en móvil se apilan para conservar un ancho legible. El zoom y el desplazamiento se sincronizan al mover cualquiera de ellos. El botón «Un año» devuelve la vista individual y su selección anterior.

La comparación tiene un buscador común, filtros por territorio y municipio, y permite elegir quintiles oficiales o índice continuo. Cada mapa conserva su leyenda y descargas CSV/GeoJSON. Seleccionar una sección en cualquiera de los mapas resalta el mismo código en ambos y muestra una **ficha conjunta** con los valores de 2011 y 2021. La ventana sobre el mapa también reúne ambos valores. En el índice continuo, los intervalos de color proceden de cada edición. No se calculan diferencias absolutas entre índices ni se igualan límites censales.

La ficha comprueba los límites mediante el área de **intersección dividida por el área de unión** de las dos geometrías, en una proyección cilíndrica equivalente esférica (radio 6.371.008,8 m). Una coincidencia de al menos **99,9 %** se etiqueta «Límites prácticamente coincidentes»; por debajo se indica «Límites distintos entre cartografías». Se muestran las superficies aproximadas y qué porcentaje de cada edición es común. El umbral admite pequeñas diferencias de representación y **no certifica cambios administrativos**. Un mismo código puede conservarse con una geometría diferente.

Si el código solo aparece en un año, se indica «Sin correspondencia por código» y no se asigna otra sección. Un fallo geométrico se muestra como «Límites sin verificar». El informe [comparacion-limites-2011-2021.json](comparacion-limites-2011-2021.json) contiene los resultados reproducibles: 1.681 códigos presentes en ambas ediciones y 94 presentes solo en una; 740 tienen coincidencia aproximada y 941 geometrías distintas según el umbral. Esta comprobación no sustituye un historial oficial de cambios censales ni una tabla de correspondencias.

El [enlace directo a la comparación](https://sendoaballesteros.github.io/Mapa-interactivo-MEDEA-Euskadi-2021/#vista=paralelo) abre esa vista de forma explícita. Su dirección conserva la zona, el zoom, el filtro y la variable. El enlace general sigue abriendo 2021.

## Qué permite en la edición 2021

- Buscar uno de los 251 municipios de Araba/Álava, Bizkaia y Gipuzkoa o una sección por su código de 10 dígitos.
- Consultar las 1.714 secciones censales y sus valores al hacer clic.
- Cambiar entre quintiles, deciles, índice continuo y siete variables socioeconómicas.
- Comparar cada porcentaje con la mediana de las secciones de Euskadi. Esa mediana no es una tasa agregada y no está ponderada por población.
- Descargar CSV o GeoJSON del municipio o territorio visible.
- Consultar definiciones, denominadores y fuentes. La dirección del visor conserva la selección en su fragmento, después de `#`.

## Datos de 2021: vigencia

La referencia de los datos es **2021**. La fecha de publicación y actualización del catálogo es **13 de abril de 2023**. Es la edición oficial más reciente localizada al consultar las fuentes el **24 de diciembre de 2026**. El catálogo indica «Sin periodicidad». No se presenta como información de 2026 y esta copia no se actualiza automáticamente.

El índice de 2021 sigue la metodología del proyecto MEDEA e incorpora siete indicadores. Las versiones anteriores de Euskadi se construyeron con cinco. Se muestran los valores oficiales; no se ha recalculado el índice.

## Variables

| Campo | Contenido | Unidad / denominador |
|---|---|---|
| PRIV21_15 | Quintil oficial de privación | 1: menor privación; 5: mayor privación |
| PRIV21_110 | Decil oficial de privación | 1: menor privación; 10: mayor privación |
| PRIV21 | Índice continuo oficial | Media 0 y desviación estándar 1; mayor valor indica mayor privación |
| DESEMP | Desempleo de personas de 16 o más años | % de población activa |
| TOTMAN | Personas ocupadas o paradas que han trabajado antes en ocupaciones manuales, CNO11 5–9 | % de personas de 16 o más años ocupadas o paradas que han trabajado antes |
| TOTEVENT | Personas ocupadas asalariadas eventuales o temporales, o paradas que han trabajado antes con esos contratos | % de personas de 16 o más años ocupadas o paradas que han trabajado antes |
| INSTIN | Instrucción insuficiente, estudios primarios o menos | % de población de 16 o más años |
| INSTIN1629 | Instrucción insuficiente de jóvenes | % publicado; el diccionario presenta una discrepancia de edades |
| EXTR | Población extranjera nacida en país de renta baja, según denominación oficial | % de población total; clasificación basada en IDH e IDH ajustado por desigualdad con referencia UE-15 de 2021 |
| RGI | Titulares de la Renta de Garantía de Ingresos | Titulares por cada 100 viviendas familiares |

**Discrepancia del diccionario:** en INSTIN1629, el nombre, la definición y el numerador señalan 16–29 años, mientras el denominador indica 16–24 años. Los datos se conservan tal como se publicaron. El Excel original y `diccionario-original.json` permiten consultar el texto íntegro.

## Clasificación y límites

Los quintiles y deciles proceden de las columnas oficiales y se mantienen al filtrar. Para las capas de porcentajes y del índice continuo, el visor crea cinco intervalos con los percentiles 20, 40, 60 y 80 de todas las secciones, mediante interpolación lineal. Esos intervalos sirven para colorear y no sustituyen los quintiles oficiales del índice. Los cortes de la leyenda se redondean a dos decimales. Las fichas muestran los porcentajes a un decimal y el índice a tres; CSV y GeoJSON conservan los valores del Excel.

El índice describe áreas y no permite atribuir su situación a cada residente. La superficie de los polígonos no refleja el número de habitantes. Los componentes tienen denominadores distintos; RGI no es el porcentaje de población perceptora.

## Preparación y control de calidad

Se cruzaron las filas del Excel con el shapefile del mismo conjunto por IDESECCI21. Se conservaron los ceros iniciales de los códigos. Hay 1.714 códigos únicos y coincidentes, sin valores ausentes en los siete componentes. Los valores del shapefile y del Excel coinciden con diferencias inferiores a 0,000001 por la precisión de almacenamiento. El visor utiliza el Excel.

Se transformó la cartografía ETRS89 / UTM 30N a longitud y latitud y se redondearon las coordenadas a seis decimales, sin simplificar polígonos. `validacion-datos.json` recoge los recuentos y rangos comprobados. Hay 240 secciones en Araba/Álava, 929 en Bizkaia y 545 en Gipuzkoa.

El CSV usa UTF-8 con BOM, punto y coma como separador y coma decimal. Los códigos censales son texto: al importar en Excel, selecciona el tipo Texto para `codigo_seccion` y `codigo_municipio`.

## Fuentes y licencia

- [Conjunto oficial de Open Data Euskadi](https://www.euskadi.eus/contenidos/estadistica/privacion2021/es_def/index.shtml).
- [Explicación oficial del índice](https://www.euskadi.eus/indice-de-privacion-socioeconomica-de-euskadi/web01-sede/es/).
- [Excel y diccionario original](https://www.euskadi.eus/contenidos/estadistica/privacion2021/opendata/2021_PRIVACION_SOCIOECONOMICA_EUSKADI.xlsx).
- [Shapefile oficial](https://www.euskadi.eus/contenidos/estadistica/privacion2021/opendata/2021_Privacion_Euskadi_SHAPEFILE.zip).

Datos: Departamento de Salud del Gobierno Vasco, Servicio de Estudios e Investigación. Licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Indicadores: EUSTAT, Censos de población y viviendas 2021; RGI: Lanbide, Gabinete Técnico. Cartografía censal: EUSTAT, seccionado 2021, distribuida en el conjunto oficial. Visor elaborado a partir de esos datos; no es una publicación oficial del Gobierno Vasco.

Biblioteca cartográfica: Leaflet 1.9.4 (licencia BSD-2-Clause). Callejero opcional: Mapa Base de España, IGN / SCNE, CC BY 4.0. La distribución incluye los avisos de licencia de Leaflet.

Servicio del callejero: `https://tms-ign-base.idee.es/1.0.0/IGNBaseTodo/{z}/{x}/{-y}.jpeg`. Es un servicio TMS: se invierte la fila de la tesela mediante `{-y}`. Se limita el nivel nativo a 17 y se permite ampliar hasta 19. Las teselas se solicitan al activar la capa; no están incluidas en el paquete. [Catálogo de servicios del IGN](https://www.ign.es/web/ign/portal/ide-area-nodo-ide-ign) y [política de datos](https://www.ign.es/web/ign/portal/politica-datos).

La revisión anterior sustituyó el servidor de teselas de OpenStreetMap para resolver el error 403 al abrir el HTML local, un entorno que no envía la cabecera web Referer. No se alteran los datos MEDEA ni sus clasificaciones.

## Datos de 2011

El índice continuo PRIVMED1, el quintil PRIVMED15 y la cartografía se descargaron de la [capa oficial de geoEuskadi](https://www.geo.euskadi.eus/geoeuskadi/rest/services/U11/WMS_SALUD/MapServer/101). Se recuperaron sus 1.742 registros mediante dos consultas paginadas, con outSR=4326 y geometryPrecision=6, sin simplificar polígonos. Los nombres municipales se cruzaron por IDESECCI11 con el [Excel del Atlas de Euskadi](https://atlaseuskadi.com/documentos/3_bases_datos/bases_datos/SOCIOECONOMICOS/PRIVACION_ECONOMICA_MEDEA.xlsx), incluido como 2011_PRIVACION_ECONOMICA_MEDEA.xlsx.

Los 1.742 códigos son únicos y coinciden entre fuentes. Hay 265 secciones en Araba/Álava, 930 en Bizkaia y 547 en Gipuzkoa. El año de referencia es **2011**. El [catálogo de Open Data](https://www.euskadi.eus/indice-privacion-socioeconomica-c-euskadi-secciones-censales/web01-s1ezaleh/es/) indica publicación el **08/10/2021** y licencia CC BY 4.0; la [explicación del Atlas](https://atlaseuskadi.com/socioeconomicos/2011/01_privacion_socioeconomica.html) indica modificación el 21/12/2017. Son fechas de difusión, no de referencia.

**Discrepancia entre fuentes:** la sección 4802202001 (Karrantza Harana/Valle de Carranza) tiene quintil **5 en geoEuskadi** y **4 en el Excel del Atlas**. Se conserva el **5 de geoEuskadi**, para que el quintil y el índice continuo procedan de la misma capa. El aviso aparece en su ficha y en la metodología. Los otros 1.741 quintiles coinciden. No se recalculan quintiles ni deciles.

El índice de 2011 se construyó con cinco indicadores: trabajo manual en la población ocupada, desempleo en la población activa, contratos eventuales en la población ocupada, instrucción insuficiente e instrucción insuficiente en jóvenes de 16 a 29 años. Las fuentes localizadas no aportan los cinco porcentajes por sección ni los deciles; el visor muestra esta limitación y no utiliza valores de 2021 para completar 2011.

medea-euskadi-2011.csv y medea-euskadi-2011.geojson contienen los datos de esa edición. metadatos-2011.json y validacion-datos-2011.json documentan el origen, los recuentos y la discrepancia. Las descargas generadas desde el visor incluyen el año tanto en el archivo como en los registros.

## Desarrollo y comprobación

Requiere Node.js 22 o posterior. Las bibliotecas necesarias están incluidas; no hace falta instalar paquetes. La preparación geométrica utiliza [polygon-clipping 0.15.7](https://github.com/mfogel/polygon-clipping), con sus licencias en `tools/vendor/`. El navegador utiliza el informe precalculado y funciona sin conexión.

```sh
node tools/build.mjs
node --test tests/*.test.mjs
```

El código editable está en src/. La compilación genera dos HTML autónomos idénticos: index.html para GitHub Pages y mapa-medea-euskadi.html para descargar y abrir localmente. Los datos de ambos años se incluyen en el HTML y no requieren una API durante la consulta. src/data.js se genera y se excluye del control de versiones.

## Actualización automática de Zenodo

El [flujo de publicación](.github/workflows/zenodo.yml) se ejecuta al publicar una **release estable en GitHub**, o manualmente indicando su etiqueta. Publica una nueva versión en la serie existente **10.5281/zenodo.25640241** mediante la API oficial de Zenodo. Un commit o push sin release no crea una versión en Zenodo.

La serie original se creó por carga manual. Para conservar ese DOI, este flujo utiliza newversion sobre el último registro publicado y comprueba su identificador de serie antes de escribir. No crea un depósito independiente como alternativa. La integración nativa GitHub–Zenodo debe quedar desactivada para este repositorio cuando se use el flujo, para evitar otra serie DOI.

**Configuración necesaria:** guardar en GitHub Actions el secreto de repositorio ZENODO_TOKEN, creado por la cuenta propietaria de los registros con los permisos deposit:write y deposit:actions. El token no se incluye en el repositorio ni se imprime. Puede autorizar la gestión de otros depósitos de esa cuenta; el flujo limita sus operaciones a la serie MEDEA mediante una comprobación del identificador. Consulta [SINCRONIZACION-ZENODO.md](SINCRONIZACION-ZENODO.md).

La publicación usa los metadatos de .zenodo.json, empaqueta el commit de la etiqueta, valida el tamaño de la subida y evita duplicar una versión ya publicada. Los fallos dejan un borrador revisable y no modifican las versiones publicadas.
