# Mapa de privación socioeconómica de Euskadi

Elaborado por **Sendoa Ballesteros-Peña**, Universidad del País Vasco (EHU). Contacto: sendoa.ballesteros@ehu.eus. Elaboración del visor: 2026.

Registro en Zenodo (v2): **[DOI: 10.5281/zenodo.25641162](https://doi.org/10.5281/zenodo.25641162)**.

Cita recomendada: Ballesteros-Peña, Sendoa (2026). *Mapa interactivo MEDEA Euskadi (2021)* (v2). Zenodo. https://doi.org/10.5281/zenodo.25641162

El DOI identifica el registro depositado en Zenodo. Las correcciones posteriores del visor local o del repositorio no modifican por sí solas ese registro; para citar una revisión concreta debe utilizarse el DOI de la versión correspondiente.

DOI de todas las versiones del registro: [10.5281/zenodo.25640241](https://doi.org/10.5281/zenodo.25640241). El 25 de diciembre de 2026 se publicaron la [v1](https://doi.org/10.5281/zenodo.25640242) y la [v2](https://doi.org/10.5281/zenodo.25641162). El archivo `CITATION.cff` facilita la citación desde GitHub.

Las aportaciones propias se distribuyen bajo **CC BY 4.0**. Consulta `LICENSE.txt` para la atribución recomendada, el texto íntegro de la licencia y los créditos de los datos y componentes de terceros. Conserva también `LEAFLET-LICENSE.txt` al redistribuir el visor.

Abre `mapa-medea-euskadi.html` con Chrome, Edge o Firefox. El archivo incluye la cartografía, los datos y las bibliotecas necesarias. Las consultas y las descargas funcionan sin conexión. La casilla «Callejero IGN» necesita internet y carga el mapa base oficial del IGN / SCNE. También funciona al abrir el HTML como archivo local.

## Qué permite

- Buscar uno de los 251 municipios de Araba/Álava, Bizkaia y Gipuzkoa o una sección por su código de 10 dígitos.
- Consultar las 1.714 secciones censales y sus valores al hacer clic.
- Cambiar entre quintiles, deciles, índice continuo y siete variables socioeconómicas.
- Comparar cada porcentaje con la mediana de las secciones de Euskadi. Esa mediana no es una tasa agregada y no está ponderada por población.
- Descargar CSV o GeoJSON del municipio o territorio visible.
- Consultar definiciones, denominadores y fuentes. La dirección del visor conserva la selección en su fragmento, después de `#`.

## Vigencia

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

Esta revisión sustituye el servidor de teselas de OpenStreetMap para resolver el error 403 al abrir el HTML local, un entorno que no envía la cabecera web Referer. No se alteran los datos MEDEA ni sus clasificaciones.
