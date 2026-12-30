'use strict';
(() => {
const $ = id => document.getElementById(id);
const datasets = window.MEDEA_DATASETS;
let data, meta, variables, components, sortedValues, medians, breaks, byCode, municipalities;
let qKey, iKey, dKey;
const initialYear = new URLSearchParams(location.hash.slice(1)).get('ano') === '2011' ? '2011' : '2021';
if (!window.L || !datasets?.[initialYear]) {$('status').textContent='No se ha podido cargar el mapa. Vuelve a abrir la página o utiliza la copia HTML completa.';return;}
const nfmt = (v,d=1) => Number.isFinite(v) ? v.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d}) : 'Sin dato';
const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const colors = ['#fff0cc','#f8cb8b','#e89055','#c04b3d','#7f1d34'];
const decileColors = ['#fff6df','#ffe9b9','#fbd79e','#f5bd7f','#efa168','#e28052','#d25f43','#b7413b','#982b38','#701a32'];
const qlabels=['Menor privación','Privación baja','Privación intermedia','Privación alta','Mayor privación'];
const components2021 = ['DESEMP','TOTMAN','TOTEVENT','INSTIN','INSTIN1629','EXTR','RGI'];
const variables2021 = {
 PRIV21_15:{label:'Índice de privación · Quintiles',short:'Quintil oficial',description:'Cinco grupos de secciones censales del conjunto de Euskadi. El valor 1 corresponde a las secciones más favorecidas y el 5 a las más desfavorecidas.',unit:'quintil'},
 PRIV21_110:{label:'Índice de privación · Deciles',short:'Decil oficial',description:'Diez grupos de secciones censales del conjunto de Euskadi. El valor 1 corresponde a las secciones más favorecidas y el 10 a las más desfavorecidas.',unit:'decil'},
 PRIV21:{label:'Índice de privación · Valor continuo',short:'Índice continuo',description:'Índice de privación socioeconómica publicado, con media 0 y desviación estándar 1. Los valores más altos indican mayor privación relativa.',unit:'índice'},
 DESEMP:{label:'Desempleo',short:'Desempleo',description:'Personas de 16 o más años sin empleo, incluidas las que buscan trabajo por primera vez, respecto a la población activa.',denominator:'Población activa.',source:'EUSTAT · Censos de población y viviendas 2021',unit:'%'},
 TOTMAN:{label:'Población trabajadora manual',short:'Trabajo manual',description:'Personas ocupadas o paradas que han trabajado antes en ocupaciones manuales: categorías 5, 6, 7, 8 y 9 de la CNO11 a un dígito.',denominator:'Población de 16 o más años ocupada o parada que ha trabajado antes.',source:'EUSTAT · Censos de población y viviendas 2021',unit:'%'},
 TOTEVENT:{label:'Población trabajadora eventual',short:'Trabajo eventual',description:'Personas asalariadas con contrato eventual o temporal, o paradas que han trabajado antes como asalariadas eventuales o temporales.',denominator:'Población de 16 o más años ocupada o parada que ha trabajado antes.',source:'EUSTAT · Censos de población y viviendas 2021',unit:'%'},
 INSTIN:{label:'Instrucción insuficiente · 16 y más años',short:'Estudios insuf. ≥16',description:'Personas de 16 o más años con estudios primarios o menos, según la definición del diccionario oficial. Incluye personas que acabaron EGB sin obtener el graduado escolar.',denominator:'Personas de 16 o más años.',source:'EUSTAT · Censos de población y viviendas 2021',unit:'%'},
 INSTIN1629:{label:'Instrucción insuficiente · 16 a 29 años',short:'Estudios insuf. 16–29',description:'Población joven con estudios primarios o menos. La variable está denominada para las edades de 16 a 29 años en el conjunto oficial.',denominator:'El diccionario publicado indica «Personas de entre 16 y 24 años», aunque el nombre, la definición y el numerador indican 16 a 29.',warning:'Discrepancia en el diccionario oficial: 16–29 años en el nombre y numerador; 16–24 en el denominador. Se muestran los porcentajes originales, sin recalcular.',source:'EUSTAT · Censos de población y viviendas 2021',unit:'%'},
 EXTR:{label:'Población extranjera nacida en país de renta baja',short:'Origen país renta baja',description:'Personas nacidas en países clasificados como de renta baja en el diccionario oficial. La clasificación usa el índice de desarrollo humano (IDH) y el IDH ajustado por desigualdad, con referencia a los países de la UE-15 en 2021. Se conserva la denominación oficial de la variable.',denominator:'Población total.',source:'EUSTAT · Censos de población y viviendas 2021',unit:'%'},
 RGI:{label:'Renta de Garantía de Ingresos',short:'Titulares de RGI',description:'Número de titulares de la Renta de Garantía de Ingresos por cada 100 viviendas familiares. Este porcentaje no equivale al porcentaje de habitantes que reciben RGI.',denominator:'Número de viviendas familiares.',source:'Lanbide · Gabinete Técnico · 2021',unit:'%'}
};
function quantile(a,p){if(!a.length)return NaN;const t=(a.length-1)*p,i=Math.floor(t);return a[i]+(a[Math.min(i+1,a.length-1)]-a[i])*(t-i)}
function loadYear(year){
 const edition=datasets[year]; data=edition.data; meta=edition.meta;
 qKey=year==='2011'?'PRIVMED15':'PRIV21_15';
 iKey=year==='2011'?'PRIVMED1':'PRIV21';
 dKey=year==='2011'?null:'PRIV21_110';
 variables=year==='2011'?{
  PRIVMED15:{...variables2021.PRIV21_15},
  PRIVMED1:{...variables2021.PRIV21,description:'Valor continuo original publicado por geoEuskadi para 2011. Un valor más alto indica mayor privación relativa dentro de esa edición.'}
 }:variables2021;
 components=year==='2011'?[]:components2021;
 sortedValues=Object.fromEntries(Object.keys(variables).map(k=>[k,data.features.map(f=>f.properties[k]).filter(Number.isFinite).sort((a,b)=>a-b)]));
 medians=Object.fromEntries(Object.keys(variables).map(k=>[k,quantile(sortedValues[k],.5)]));
 breaks=Object.fromEntries(Object.keys(variables).map(k=>[k,[.2,.4,.6,.8].map(p=>quantile(sortedValues[k],p))]));
 byCode=new Map(data.features.map(f=>[f.properties.code,f]));
 municipalities=[...new Map(data.features.map(f=>[f.properties.municipalityCode,{name:f.properties.municipality,code:f.properties.municipalityCode,territory:f.properties.territory}])).values()].sort((a,b)=>a.name.localeCompare(b.name,'es'));
}
loadYear(initialYear);
const aliases = {bilbo:'48020',bilbao:'48020',donostia:'20069','san sebastian':'20069','donostia-san sebastian':'20069',gasteiz:'01059',vitoria:'01059','vitoria-gasteiz':'01059'};
const state={year:initialYear,metric:qKey,territory:'',municipality:'',selected:null};
const map = L.map('map',{preferCanvas:true,minZoom:7,maxZoom:19,zoomSnap:.25,scrollWheelZoom:true}).setView([43.01,-2.62],8.25);
map.attributionControl.setPrefix(false);
let dataAttribution='';
function updateAttribution(){if(dataAttribution)map.attributionControl.removeAttribution(dataAttribution);dataAttribution='Datos '+state.year+': <a href="'+meta.sourceUrl+'" target="_blank" rel="noopener">Gobierno Vasco</a> · CC BY 4.0';map.attributionControl.addAttribution(dataAttribution);}
L.control.scale({imperial:false,position:'bottomleft'}).addTo(map);
const tileLayer = L.tileLayer('https://tms-ign-base.idee.es/1.0.0/IGNBaseTodo/{z}/{x}/{-y}.jpeg',{
 maxZoom:19,maxNativeZoom:17,
 attribution:'Callejero: <a href="https://www.ign.es/web/ign/portal/ide-area-nodo-ide-ign" target="_blank" rel="noopener">IGN / SCNE</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>'
});
let tileErrors=0;
tileLayer.on('loading',()=>{if(!$('basemap').checked)return;tileErrors=0;$('basemap-status').hidden=false;$('basemap-status').textContent='Cargando callejero del IGN…';});
tileLayer.on('tileerror',()=>{if(!$('basemap').checked)return;tileErrors++;$('basemap-status').hidden=false;$('basemap-status').textContent='No se ha podido cargar parte del callejero del IGN. Comprueba la conexión o vuelve a activar la casilla. Las secciones y sus datos siguen disponibles.';});
tileLayer.on('load',()=>{if($('basemap').checked&&tileErrors===0){$('basemap-status').textContent='Callejero del IGN cargado.';}});
const labelLayer=L.layerGroup();
[['Bilbao',43.263,-2.935],['Donostia / San Sebastián',43.319,-1.981],['Vitoria-Gasteiz',42.846,-2.673]].forEach(([name,lat,lng])=>L.marker([lat,lng],{interactive:false,icon:L.divIcon({className:'town-label',html:esc(name),iconSize:[160,20],iconAnchor:[0,0]})}).addTo(labelLayer));
labelLayer.addTo(map);
let layers=new Map();let polygons;let selectionOutline;
function inScope(f){const p=f.properties;return(!state.territory||p.territory===state.territory)&&(!state.municipality||p.municipalityCode===state.municipality)}
function scopeFeatures(){return data.features.filter(inScope)}
function scopeName(){return state.municipality ? municipalities.find(m=>m.code===state.municipality).name : state.territory || 'Todo Euskadi'}
function colorFor(p){const v=p[state.metric];if(!Number.isFinite(v))return'#bac5cb';if(state.metric===qKey)return colors[v-1];if(state.metric===dKey)return decileColors[v-1];return colors[breaks[state.metric].filter(b=>v>b).length]}
function valueFor(p,key=state.metric){if(key===qKey)return'Quintil '+p[key]+' / 5';if(key===dKey)return'Decil '+p[key]+' / 10';if(key===iKey)return nfmt(p[key],3);return nfmt(p[key])+' %'}
function style(f){return{color:'#694a42',weight:.55,opacity:.75,fillColor:colorFor(f.properties),fillOpacity:$('basemap').checked?.58:.95}}
function renderMap(fit=false){
 const scoped=scopeFeatures();
 if(polygons)polygons.remove();layers=new Map();
 polygons=L.geoJSON({type:'FeatureCollection',features:scoped},{style,onEachFeature:(f,layer)=>{
  layers.set(f.properties.code,layer);
  layer.bindTooltip('<strong>'+esc(f.properties.municipality)+'</strong><br>Sección '+esc(f.properties.code)+'<br>'+esc(variables[state.metric].short)+': '+esc(valueFor(f.properties)),{sticky:true});
  layer.on('click',()=>selectSection(f.properties.code));
  layer.on('mouseover',()=>layer.setStyle({weight:2,color:'#163e56',opacity:1}));
  layer.on('mouseout',()=>layer.setStyle(style(f)));
 }}).addTo(map);
 if(fit&&scoped.length)map.fitBounds(polygons.getBounds(),{padding:[22,22],maxZoom:16,animate:false});
 updateOutline();renderLegend();renderDistribution();renderSelection();updateStatus();
}
function updateOutline(){if(selectionOutline){selectionOutline.remove();selectionOutline=null}if(state.selected){const f=byCode.get(state.selected);selectionOutline=L.geoJSON(f,{style:{color:'#005d93',weight:3,opacity:1,fillOpacity:0},interactive:false}).addTo(map);}}
function updateStatus(extra=''){$('status').textContent=state.year+' · '+scopeName()+' · '+scopeFeatures().length.toLocaleString('es-ES')+' secciones'+(state.selected?' · Selección: '+state.selected:'')+(extra?' · '+extra:'')}
function renderLegend(){
 const k=state.metric;let items=[];
 $('map-title').textContent=variables[k].label+' · '+state.year;
 $('map-subtitle').textContent=k===qKey||k===dKey?'Clasificación oficial para el conjunto de Euskadi':k===iKey?'Valor original · Mayor valor, mayor privación':'Porcentaje publicado · Consulta el denominador en la ficha';
 if(k===qKey){items=colors.map((c,i)=>({color:c,label:'Q'+(i+1),sub:i===0?'Menor privación':i===4?'Mayor privación':''}));$('scale-note').textContent='Quintiles oficiales de Euskadi. La clasificación se mantiene al cambiar de ámbito.';}
 else if(k===dKey){items=decileColors.map((c,i)=>({color:c,label:'D'+(i+1),sub:i===0?'Menor':i===9?'Mayor':''}));$('scale-note').textContent='Deciles oficiales de Euskadi. D1: menor privación; D10: mayor privación.';}
 else{const b=breaks[k],unit=k===iKey?'':' %';items=colors.map((c,i)=>({color:c,label:i===0?'≤ '+nfmt(b[0],2)+unit:i===4?'> '+nfmt(b[3],2)+unit:nfmt(b[i-1],2)+' – '+nfmt(b[i],2)+unit,sub:''}));$('scale-note').textContent='Cinco intervalos calculados para este visor con los percentiles 20, 40, 60 y 80 de todas las secciones de Euskadi. Cortes redondeados a 2 decimales; consulta el valor exacto al seleccionar.';}
 $('legend').style.setProperty('--bins',items.length);$('legend').dataset.deciles=String(k===dKey);
 $('legend').innerHTML=items.map(x=>'<div class="legend-item"><span class="legend-swatch" style="background:'+x.color+'"></span><strong>'+esc(x.label)+'</strong>'+esc(x.sub)+'</div>').join('');
}
function renderDistribution(){const scoped=scopeFeatures(),counts=colors.map((_,i)=>scoped.filter(f=>f.properties[qKey]===i+1).length),max=Math.max(...counts,1);$('scope-label').textContent=scopeName();$('distribution').innerHTML=counts.map((n,i)=>'<div class="dist-row" aria-label="Quintil '+(i+1)+': '+n+' secciones"><span class="dist-label">Q'+(i+1)+'</span><div class="dist-track"><div class="dist-fill" style="width:'+(100*n/max)+'%;background:'+colors[i]+'"></div></div><span class="dist-count">'+n+'</span></div>').join('');}
function selectSection(code,zoom=false){
 if(!byCode.has(code))return;state.selected=code;
 const f=byCode.get(code);if(!inScope(f)){state.territory='';state.municipality='';$('territory').value='';renderMap(false);}
 if(zoom){const b=layers.get(code)?.getBounds();if(b)map.fitBounds(b,{padding:[70,70],maxZoom:16,animate:false});}
 updateOutline();renderSelection();updateStatus();saveHash();
}
function renderSelection(){
 $('clear-selection').hidden=!state.selected;
 const available=state.year==='2011'?'el índice continuo y el quintil oficial de 2011':'el índice y sus siete indicadores de 2021';
 if(!state.selected){$('section-info').innerHTML='<div class="empty"><h2>Explora una sección</h2><p>Haz clic en el mapa o busca su código para ver '+available+'.</p></div>';$('profile').innerHTML='<p class="profile-subtitle">'+state.year+' · '+meta.sections.toLocaleString('es-ES')+' secciones · '+meta.municipalities+' municipios.</p>'+(state.year==='2011'?unavailable2011():'');return;}
 const p=byCode.get(state.selected).properties,q=p[qKey];
 $('section-info').innerHTML='<h2 class="selected-title">'+esc(p.municipality)+'</h2><p class="section-code">'+state.year+' · '+esc(p.territory)+' · Sección '+esc(p.code)+'</p><div class="selection-value"><span class="quintile-badge" style="background:'+colors[q-1]+';color:'+(q<=2?'#492b1c':'#fff')+'">'+q+'</span><div><strong>'+qlabels[q-1]+'</strong><p>Quintil '+q+' de 5 en Euskadi · '+state.year+'</p></div></div><div class="index-stats"><div>Índice continuo<strong>'+nfmt(p[iKey],3)+'</strong></div>'+(dKey?'<div>Decil oficial<strong>'+p[dKey]+' / 10</strong></div>':'')+'</div>'+(state.year==='2011'&&p.code==='4802202001'?'<p class="source-note">geoEuskadi publica quintil 5; el Excel del Atlas indica 4 para esta sección. Se conserva el valor de geoEuskadi, fuente de esta capa.</p>':'');
 if(!components.length){$('profile').innerHTML=unavailable2011();return;}
 $('profile').innerHTML='<div class="profile-title"><h3>Perfil socioeconómico</h3></div><p class="profile-subtitle">Porcentajes de '+state.year+' · Selecciona una variable para verla en el mapa.</p><table class="profile-table"><thead><tr><th>Indicador</th><th>Sección</th><th>Mediana<br>Euskadi</th></tr></thead><tbody>'+components.map(k=>'<tr'+(state.metric===k?' class="active"':'')+'><td><button class="metric-button" data-metric="'+k+'">'+esc(variables[k].short)+'</button><button type="button" class="info-button" data-info="'+k+'" aria-label="Definición de '+esc(variables[k].label)+'">?</button></td><td>'+nfmt(p[k])+' %</td><td>'+nfmt(medians[k])+' %</td></tr>').join('')+'</tbody></table><p class="profile-subtitle">Mediana de las '+meta.sections.toLocaleString('es-ES')+' secciones de '+state.year+', sin ponderar por población. No es el porcentaje agregado de Euskadi.</p>';
 $('profile').querySelectorAll('[data-metric]').forEach(b=>b.onclick=()=>setMetric(b.dataset.metric));$('profile').querySelectorAll('[data-info]').forEach(b=>b.onclick=()=>openVariable(b.dataset.info));
}
function unavailable2011(){return '<div class="source-note"><h3>Componentes de 2011</h3><p class="profile-subtitle">Las fuentes utilizadas publican el índice y el quintil, pero no los cinco porcentajes por sección ni los deciles. Consulta sus componentes en «Variables de la edición». No se estiman valores ausentes.</p></div>';}
function setMetric(key){if(!variables[key])return;state.metric=key;$('metric').value=key;renderMap(false);saveHash();}
function clearSelection(){state.selected=null;updateOutline();renderSelection();updateStatus();saveHash();}
function updatePlaces(){const ms=municipalities.filter(m=>!state.territory||m.territory===state.territory);const fs=data.features.filter(f=>!state.territory||f.properties.territory===state.territory);$('places').innerHTML=ms.map(m=>'<option value="'+esc(m.name)+'">'+esc(m.territory)+'</option>').join('')+fs.map(f=>'<option value="'+f.properties.code+' · '+esc(f.properties.municipality)+'"></option>').join('');}
function searchPlace(){const raw=$('search').value.trim();if(!raw){state.municipality='';state.selected=null;renderMap(true);saveHash();return;}
 const code=raw.match(/^\d{10}/)?.[0];if(code&&byCode.has(code)){if(state.selected===code)return;const p=byCode.get(code).properties;state.territory=p.territory;state.municipality=p.municipalityCode;$('territory').value=p.territory;state.selected=null;updatePlaces();renderMap(false);selectSection(code,true);return;}
 const norm=normalize(raw);let found=municipalities.find(m=>normalize(m.name)===norm||m.code===raw||m.code===aliases[norm]);
 if(!found){const matches=municipalities.filter(m=>normalize(m.name).includes(norm));if(matches.length===1)found=matches[0];}
 if(found){if(state.municipality===found.code&&!state.selected)return;state.territory=found.territory;state.municipality=found.code;state.selected=null;$('territory').value=found.territory;$('search').value=found.name;updatePlaces();renderMap(true);saveHash();}else updateStatus('No se encuentra «'+raw+'». Elige una sugerencia o introduce un código de 10 dígitos.');
}
function reset(){state.territory='';state.municipality='';state.selected=null;$('territory').value='';$('search').value='';updatePlaces();renderMap(true);saveHash();}
function variableHtml(k){const v=variables[k];return'<div><h3>'+esc(v.label)+' <span class="definition-source">('+k+')</span></h3><p>'+esc(v.description)+'</p>'+(v.denominator?'<p><strong>Denominador:</strong> '+esc(v.denominator)+'</p>':'')+(v.warning?'<p class="warning">'+esc(v.warning)+'</p>':'')+(v.source?'<p class="definition-source">'+esc(v.source)+' · Unidad: porcentaje.</p>':'')+'</div>';}
function provenanceHtml(){
 const common='<p>Elaboración: Sendoa Ballesteros Peña, Universidad del País Vasco (EHU). Contacto: sendoa.ballesteros@ehu.eus. DOI de todas las versiones: <a href="https://doi.org/10.5281/zenodo.25640241" target="_blank" rel="noopener">10.5281/zenodo.25640241</a>.</p><p>Las dos ediciones conservan sus propios límites censales y sus valores originales. No se ha recalculado el índice. Un mismo código puede tener límites distintos; los valores estandarizados y los quintiles expresan privación relativa en cada edición y no permiten calcular un cambio absoluto entre años.</p>';
 const yearText=state.year==='2011'?'<p><strong>Referencia: 2011 · '+meta.sections.toLocaleString('es-ES')+' secciones.</strong> El catálogo de Open Data consultado se publicó el 8 de octubre de 2021; la explicación del Atlas indica una modificación del 21 de diciembre de 2017. Estas fechas no cambian el año de referencia.</p><p>Fuente de las geometrías, el índice continuo (PRIVMED1) y el quintil (PRIVMED15): capa MEDEA 2011 de geoEuskadi. Los nombres municipales proceden del Excel del Atlas de Euskadi, cruzado por el código IDESECCI11 de diez dígitos. Coinciden los 1.742 códigos y 1.741 quintiles.</p><p class="warning">Discrepancia de la sección 4802202001 (Karrantza): geoEuskadi publica quintil 5 y el Excel del Atlas quintil 4. Este visor conserva el 5 de la capa cartográfica. Las fuentes localizadas no aportan los valores por sección de los cinco componentes ni los deciles.</p><p>Se descargaron todas las geometrías mediante paginación del servicio oficial, en longitud y latitud (outSR=4326), con seis decimales y sin simplificación.</p>':'<p><strong>Referencia: 2021 · '+meta.sections.toLocaleString('es-ES')+' secciones. Publicación del catálogo: 13 de abril de 2023.</strong> Última edición oficial localizada al revisar las fuentes el 29 de diciembre de 2026. El catálogo no establece una periodicidad y el visor contiene una copia de los datos.</p><p>Fuente: Departamento de Salud del Gobierno Vasco, Servicio de Estudios e Investigación. La edición de 2021 incorpora siete indicadores. Las 1.714 filas del Excel se cruzaron con el shapefile del mismo conjunto por IDESECCI21, conservando los ceros iniciales. Coincidieron todos los códigos y valores con diferencias inferiores a 0,000001 por la precisión del shapefile. Se usan los valores del Excel.</p><p>La cartografía se transformó de ETRS89 / UTM 30N a longitud y latitud y se redondeó a seis decimales, sin simplificar polígonos.</p><p class="warning">INSTIN1629 presenta una discrepancia de edades en el diccionario: 16–29 años en el nombre y numerador, 16–24 en el denominador. Se conservan los porcentajes oficiales.</p>';
 return common+yearText+'<p>Los quintiles (y los deciles de 2021) son oficiales y se mantienen al filtrar. El índice continuo y los porcentajes usan cinco intervalos visuales propios, calculados con los percentiles de todas las secciones de la edición seleccionada.</p><p><a href="'+meta.sourceUrl+'" target="_blank" rel="noopener">Catálogo de Open Data Euskadi</a> · <a href="'+meta.xlsxUrl+'" target="_blank" rel="noopener">Excel original</a> · <a href="'+meta.methodUrl+'" target="_blank" rel="noopener">Metodología de '+state.year+'</a>'+(meta.geometryUrl?' · <a href="'+meta.geometryUrl+'" target="_blank" rel="noopener">Capa oficial geoEuskadi</a>':'')+'</p><p>Datos: Departamento de Salud del Gobierno Vasco. Licencia <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Biblioteca: Leaflet (BSD-2-Clause). Callejero opcional: IGN / SCNE (CC BY 4.0); requiere internet. Las secciones y los datos de ambos años están incluidos y funcionan sin conexión.</p>';
}
function renderEdition(){
 $('year').value=state.year;
 $('edition-title').textContent='MEDEA · '+state.year;
 $('edition-note').textContent=state.year==='2021'?'Edición predeterminada':'Edición histórica';
 $('intro-text').innerHTML='Consulta el índice de privación socioeconómica de <strong>'+state.year+'</strong> en las <strong>'+meta.sections.toLocaleString('es-ES')+' secciones censales</strong> de Euskadi.';
 $('edition-date').textContent=state.year==='2021'?'Datos: 2021 · Publicación: 13/04/2023':'Datos: 2011 · Catálogo: 08/10/2021';
 $('year-note').textContent='Cada año utiliza su cartografía y su metodología: 2011 tiene cinco componentes y 2021, siete. Los límites censales pueden variar. Los quintiles indican posición relativa dentro de cada edición.';
 $('metric').innerHTML=Object.entries(variables).map(([k,v])=>'<option value="'+k+'">'+esc(v.label)+'</option>').join('');
 $('metric').value=state.metric;
 $('definitions-title').textContent=state.year==='2021'?'Las siete variables y sus denominadores':'Variables de la edición 2011';
 $('definitions').innerHTML=state.year==='2021'?'<div class="definition-grid">'+components.map(variableHtml).join('')+'</div>':'<p>El índice de 2011 se construyó con cinco indicadores:</p><ul>'+meta.componentNames.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul><p>'+esc(meta.limitations)+'</p>';
 $('interpretation').innerHTML='<p>'+(state.year==='2021'?'El índice continuo de 2021 tiene media 0 y desviación estándar 1. ':'Se muestra el índice continuo publicado por geoEuskadi para 2011. ')+'Los valores más altos indican mayor privación relativa en la edición seleccionada. El quintil 1 identifica las secciones más favorecidas y el 5, las más desfavorecidas. Las clasificaciones oficiales se mantienen al filtrar.</p><p>Es un indicador del área de residencia. No describe la situación individual. La superficie de los polígonos no refleja la población. No deben restarse los índices de dos ediciones como medida de cambio absoluto.</p>';
 $('provenance').innerHTML=provenanceHtml();
 $('official-source').href=meta.sourceUrl;
 updateAttribution();
}
function setYear(year){
 if(!datasets[year]||state.year===year)return;
 const metricKind=state.metric===qKey?'q':state.metric===iKey?'i':state.metric===dKey?'d':state.metric;
 state.year=year;loadYear(year);
 state.metric=metricKind==='i'?iKey:metricKind==='d'&&dKey?dKey:variables[metricKind]?metricKind:qKey;
 state.selected=null;
 const municipality=municipalities.find(m=>m.code===state.municipality);
 if(!municipality)state.municipality='';
 $('search').value=municipality?.name||'';
 renderEdition();updatePlaces();renderMap(true);saveHash();
}
function openDialog(title,html){$('dialog-title').textContent=title;$('dialog-body').innerHTML=html;$('info-dialog').showModal();}
function openVariable(k){openDialog(variables[k].label,variableHtml(k));}
function download(content,filename,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function downloadCsv(){const keys=['year','code','municipality','municipalityCode','territory',...Object.keys(variables)],headers=['ano','codigo_seccion','municipio','codigo_municipio','territorio',...Object.keys(variables)];const cell=v=>'"'+String(v??'').replaceAll('"','""')+'"';const content='\ufeff'+headers.map(cell).join(';')+'\r\n'+scopeFeatures().map(f=>keys.map(k=>cell(k==='year'?state.year:typeof f.properties[k]==='number'?String(f.properties[k]).replace('.',','):f.properties[k])).join(';')).join('\r\n');download(content,'medea-'+state.year+'-'+(state.municipality||state.territory||'euskadi')+'.csv','text/csv;charset=utf-8');updateStatus('CSV descargado: '+scopeFeatures().length+' secciones');}
function saveHash(){if(new URLSearchParams(location.hash.slice(1)).get('vista')==='paralelo')return;const params=new URLSearchParams();if(state.year!=='2021')params.set('ano',state.year);if(state.metric!==qKey)params.set('variable',state.metric);if(state.territory)params.set('territorio',state.territory);if(state.municipality)params.set('municipio',state.municipality);if(state.selected)params.set('seccion',state.selected);const h=params.toString();try{history.replaceState(null,'',location.pathname+location.search+(h?'#'+h:''));}catch{}}
function restoreHash(){const p=new URLSearchParams(location.hash.slice(1));state.year=p.get('ano')==='2011'?'2011':'2021';loadYear(state.year);state.metric=qKey;state.territory='';state.municipality='';state.selected=null;$('search').value='';if(variables[p.get('variable')])state.metric=p.get('variable');if(['Araba/Álava','Bizkaia','Gipuzkoa'].includes(p.get('territorio')))state.territory=p.get('territorio');const muni=municipalities.find(m=>m.code===p.get('municipio'));if(muni){state.municipality=muni.code;state.territory=muni.territory;$('search').value=muni.name}const selected=byCode.get(p.get('seccion'));if(selected){state.selected=selected.properties.code;state.municipality=selected.properties.municipalityCode;state.territory=selected.properties.territory;$('search').value=selected.properties.code+' · '+selected.properties.municipality;}$('territory').value=state.territory;$('metric').value=state.metric;}
$('about').onclick=()=>openDialog('Fuentes y metodología · '+state.year,provenanceHtml());$('close-dialog').onclick=()=>$('info-dialog').close();$('info-dialog').onclick=e=>{if(e.target===$('info-dialog')){const r=$('info-dialog').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('info-dialog').close()}};
$('year').onchange=()=>setYear($('year').value);
$('metric').onchange=()=>setMetric($('metric').value);
$('territory').onchange=()=>{state.territory=$('territory').value;state.municipality='';state.selected=null;$('search').value='';updatePlaces();renderMap(true);saveHash()};
$('search').onchange=searchPlace;$('search').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();searchPlace()}});$('reset').onclick=reset;$('clear-selection').onclick=clearSelection;
$('basemap').onchange=()=>{tileErrors=0;if($('basemap').checked){tileLayer.addTo(map);labelLayer.remove()}else{tileLayer.remove();labelLayer.addTo(map);$('basemap-status').hidden=true;$('basemap-status').textContent='';}polygons.setStyle(style);updateStatus()};
$('csv').onclick=downloadCsv;$('geojson').onclick=()=>{download(JSON.stringify({type:'FeatureCollection',name:'MEDEA Euskadi '+state.year,features:scopeFeatures().map(f=>({...f,properties:{...f.properties,year:Number(state.year)}}))}),'medea-'+state.year+'-'+(state.municipality||state.territory||'euskadi')+'.geojson','application/geo+json');updateStatus('GeoJSON descargado: '+scopeFeatures().length+' secciones')};
window.addEventListener('hashchange',()=>{restoreHash();renderEdition();updatePlaces();renderMap(true)});
restoreHash();renderEdition();updatePlaces();renderMap(true);if(state.selected)selectSection(state.selected,true);
new ResizeObserver(()=>map.invalidateSize({pan:false})).observe($('map'));
})();
