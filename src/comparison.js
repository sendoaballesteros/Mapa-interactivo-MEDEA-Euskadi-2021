'use strict';
(() => {
const $=id=>document.getElementById(id), datasets=window.MEDEA_DATASETS;
if(!window.L||!datasets?.[2011]||!datasets?.[2021]||!window.MEDEA_MAP_SYNC)return;
const years=['2011','2021'], colors=['#fff0cc','#f8cb8b','#e89055','#c04b3d','#7f1d34'];
const labels=['Menor privación','Privación baja','Privación intermedia','Privación alta','Mayor privación'];
const keys={2011:{q:'PRIVMED15',i:'PRIVMED1'},2021:{q:'PRIV21_15',i:'PRIV21'}};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(v,d=2)=>Number.isFinite(v)?v.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d}):'Sin dato';
const normalize=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const features=Object.fromEntries(years.map(y=>[y,datasets[y].data.features]));
const byCode=Object.fromEntries(years.map(y=>[y,new Map(features[y].map(f=>[f.properties.code,f]))]));
const boundaryReport=window.MEDEA_BOUNDARIES;
const municipalities=[...new Map(years.flatMap(y=>features[y]).map(f=>[f.properties.municipalityCode,f.properties])).values()].sort((a,b)=>a.municipality.localeCompare(b.municipality,'es'));
const breaks=Object.fromEntries(years.map(y=>{const a=features[y].map(f=>f.properties[keys[y].i]).filter(Number.isFinite).sort((a,b)=>a-b);return [y,[.2,.4,.6,.8].map(p=>{const t=(a.length-1)*p,i=Math.floor(t);return a[i]+(a[Math.min(i+1,a.length-1)]-a[i])*(t-i)})]}));
const aliases={bilbao:'48020',bilbo:'48020',donostia:'20069','san sebastian':'20069','donostia-san sebastian':'20069',vitoria:'01059',gasteiz:'01059','vitoria-gasteiz':'01059'};
let active=false,maps={},layers={},outlines={},tiles={},sync,observer,saveTimer,resizeFrame,singleHash='',singleAbout;
let state={territory:'',municipality:'',metric:'quintile',selected:{2011:null,2021:null},code:'',fromYear:''};
const inScope=f=>(!state.territory||f.properties.territory===state.territory)&&(!state.municipality||f.properties.municipalityCode===state.municipality);
function color(f,y){const v=f.properties[keys[y][state.metric==='index'?'i':'q']];if(!Number.isFinite(v))return '#d6dfe3';const bin=state.metric==='quintile'?Math.max(0,Math.min(4,v-1)):breaks[y].filter(b=>v>b).length;return colors[bin]}
function style(f,y){return {color:'#58717d',weight:.55,fillColor:color(f,y),fillOpacity:$('comparison-basemap').checked?.64:.9}}
function saveHash(){
 if(!active)return;
 const p=new URLSearchParams({vista:'paralelo'});
 if(state.metric==='index')p.set('variable','indice');
 if(state.territory)p.set('territorio',state.territory);
 if(state.municipality)p.set('municipio',state.municipality);
 if(state.code){p.set('seccion',state.code);p.set('desde',state.fromYear);}
 const c=maps[2011].getCenter();p.set('lat',c.lat.toFixed(5));p.set('lng',c.lng.toFixed(5));p.set('zoom',maps[2011].getZoom());
 history.replaceState(null,'','#'+p.toString());
}
function scheduleSave(){clearTimeout(saveTimer);saveTimer=setTimeout(saveHash,150)}
function highlight(y,f){
 state.selected[y]=f||null;
 outlines[y].clearLayers();
 if(!f)return;
 L.geoJSON(f,{style:{color:'#003d59',weight:3,fillOpacity:0,interactive:false}}).addTo(outlines[y]);
}
function boundaryInfo(code){
 const r=boundaryReport?.records[code]||{status:'unverified'};
 if(r.status==='missing')return {title:'Sin correspondencia por código',kind:'unverified',text:'Este código solo aparece en una edición. Puede haber división, fusión o recodificación. No se asigna automáticamente otra sección ni se confirma qué cambio administrativo ocurrió.',r};
 if(r.status==='similar')return {title:'Límites prácticamente coincidentes',kind:'similar',text:'La intersección cubre al menos el 99,9 % de la unión de ambos polígonos. El umbral admite pequeñas diferencias cartográficas; no certifica que los límites administrativos sean idénticos.',r};
 if(r.status==='different')return {title:'Límites distintos entre cartografías',kind:'different',text:'Los polígonos del mismo código no representan la misma superficie: su coincidencia es inferior al 99,9 %. La diferencia puede incluir cambios censales o de representación cartográfica; no acredita por sí sola un cambio administrativo.',r};
 return {title:'Límites sin verificar',kind:'unverified',text:'No se ha podido comprobar la coincidencia geométrica. No se presupone que los límites sean iguales.',r};
}
function pairTable(code,compact=false){
 const value=(year,key)=>{const f=byCode[year].get(code);if(!f)return '<span class="pair-missing">Sin sección con este código</span>';return key==='municipality'?esc(f.properties.municipality):key==='q'?'Q'+esc(f.properties[keys[year].q])+' / 5':fmt(f.properties[keys[year].i],3)};
 const info=boundaryInfo(code),rows=[['Quintil oficial','q'],['Índice continuo','i']];
 if(!compact)rows.unshift(['Municipio','municipality']);
 return '<table class="pair-table"><caption class="sr-only">Sección '+esc(code)+': valores de 2011 y 2021</caption><thead><tr><th scope="col">'+(compact?'Variable':'Sección '+esc(code))+'</th><th scope="col">2011</th><th scope="col">2021</th></tr></thead><tbody>'+rows.map(([label,key])=>'<tr><th scope="row">'+label+'</th>'+years.map(y=>'<td>'+value(y,key)+'</td>').join('')+'</tr>').join('')+(!compact&&Number.isFinite(info.r.area2011)?'<tr><th scope="row">Superficie cartográfica</th><td>'+fmt(info.r.area2011/1e6,3)+' km²</td><td>'+fmt(info.r.area2021/1e6,3)+' km²</td></tr>':'')+'</tbody></table>';
}
function selectPair(year,feature,latlng){
 const code=feature.properties.code;state.code=code;state.fromYear=year;
 years.forEach(y=>{maps[y].closePopup();highlight(y,byCode[y].get(code))});
 const info=boundaryInfo(code),r=info.r;
 $('comparison-pair').classList.add('has-selection');
 $('comparison-pair-title').textContent=feature.properties.municipality+' · '+code;
 $('comparison-pair-content').innerHTML='<p class="pair-origin">Seleccionada desde MEDEA '+year+' · Emparejamiento por el código censal completo</p><p class="boundary-badge '+info.kind+'">'+info.title+'</p>'+pairTable(code)+'<p class="pair-explanation">'+info.text+'</p>'+(Number.isFinite(r.iou)?'<p class="pair-overlap">Coincidencia geométrica (intersección / unión): <strong>'+fmt(r.iou*100,3)+' %</strong>. Superficie común: <strong>'+fmt(r.coverage2011*100,2)+' % de 2011</strong> y <strong>'+fmt(r.coverage2021*100,2)+' % de 2021</strong>.</p>':'')+'<p class="pair-explanation">Los índices y quintiles son relativos a cada edición. No se calcula una diferencia absoluta entre valores. La superficie es aproximada y no representa población.</p>'+(code==='4802202001'?'<p class="warning">2011, Karrantza: geoEuskadi publica quintil 5 y el Excel del Atlas, 4. Se conserva el valor 5 de la cartografía.</p>':'')+'<details class="pair-method"><summary>Cómo se comprueban los límites</summary><p>Se comparan las geometrías publicadas para el mismo código mediante su área de intersección dividida por el área de unión. Se usa una proyección cilíndrica equivalente esférica, radio 6.371.008,8 m. Coincidencia aproximada: al menos el 99,9 %. Las cartografías pueden diferir en precisión y trazado. Esta comprobación no sustituye un historial oficial de cambios censales ni una tabla de correspondencias.</p></details>';
 $('comparison-clear-pair').hidden=false;
 if(latlng){const content=document.createElement('div');content.innerHTML='<strong>Sección '+esc(code)+'</strong>'+pairTable(code,true)+'<p class="boundary-badge '+info.kind+'">'+info.title+'</p><button type="button" class="text-button pair-popup-link" data-show-pair>Ver ficha conjunta y comprobación de límites</button>';content.querySelector('[data-show-pair]').addEventListener('click',()=>{$('comparison-pair').scrollIntoView({behavior:'smooth',block:'start'});$('comparison-pair-title').focus({preventScroll:true})});L.popup({maxWidth:390,minWidth:240,className:'pair-popup'}).setLatLng(latlng).setContent(content).openOn(maps[year]);}
 scheduleSave();
}
function render(){
 if(!active)return;
 for(const y of years){
  if(layers[y])maps[y].removeLayer(layers[y]);
  const scoped=features[y].filter(inScope);
  layers[y]=L.geoJSON(scoped,{style:f=>style(f,y),onEachFeature(f,layer){const p=f.properties;layer.bindTooltip('<strong>'+esc(p.municipality)+' · '+y+'</strong><br>Sección '+esc(p.code)+'<br>Quintil '+esc(p[keys[y].q])+' · Índice '+fmt(p[keys[y].i],3));layer.on('click',e=>selectPair(y,f,e.latlng));}}).addTo(maps[y]);
  outlines[y].bringToFront();
  $('comparison-count-'+y).textContent=scoped.length.toLocaleString('es-ES')+' secciones';
  $('comparison-legend-'+y).innerHTML=colors.map((c,i)=>{const b=breaks[y];const title=state.metric==='quintile'?'Q'+(i+1):(i===0?'≤ '+fmt(b[0]):i===4?'> '+fmt(b[3]):fmt(b[i-1])+' a '+fmt(b[i]));return '<div class="legend-item"><span class="legend-swatch" style="background:'+c+'"></span><strong>'+title+'</strong>'+(state.metric==='quintile'?labels[i]:'')+'</div>'}).join('');
  $('comparison-scale-'+y).textContent=state.metric==='quintile'?'Quintiles oficiales de '+y+'. Se conservan al filtrar.':'Índice '+y+': cortes P20, P40, P60 y P80 de esa edición. Son intervalos de color; no se recalculan al filtrar.';
 }
 const municipality=municipalities.find(m=>m.municipalityCode===state.municipality);
 $('comparison-status').textContent=(municipality?.municipality||state.territory||'Todo Euskadi')+' · Misma zona y zoom en ambos mapas';
 scheduleSave();
}
function fit(featuresToFit){if(featuresToFit.length){const bounds=L.geoJSON(featuresToFit).getBounds();if(bounds.isValid())maps[2011].fitBounds(bounds,{padding:[18,18],maxZoom:14,animate:false});}}
function clearSelections(){state.code='';state.fromYear='';years.forEach(y=>{highlight(y,null);maps[y].closePopup()});$('comparison-pair').classList.remove('has-selection');$('comparison-pair-title').textContent='Comparar una sección';$('comparison-pair-content').innerHTML='<p>Selecciona una sección en cualquiera de los mapas o busca su código. Aquí verás juntos los valores de 2011 y 2021 y la comprobación de sus límites.</p>';$('comparison-clear-pair').hidden=true;scheduleSave()}
function search(){
 const query=normalize($('comparison-search').value);if(!query)return;
 const code=query.match(/\b\d{10}\b/)?.[0];
 if(code){
  const found=years.flatMap(y=>features[y].filter(f=>f.properties.code===code));
  if(!found.length){$('comparison-status').textContent='No se encuentra ese código en 2011 ni en 2021.';return;}
  state.municipality=found[0].properties.municipalityCode;state.territory='';$('comparison-territory').value='';
  render();const y=byCode[2021].has(code)?'2021':'2011';selectPair(y,byCode[y].get(code));fit(found);return;
 }
 const muniCode=aliases[query]||query.match(/\b\d{5}\b/)?.[0];
 const exact=municipalities.find(m=>m.municipalityCode===muniCode||normalize(m.municipality)===query||normalize(m.municipality+' · '+m.municipalityCode)===query);
 const matches=exact?[exact]:municipalities.filter(m=>normalize(m.municipality).includes(query));
 if(matches.length!==1){$('comparison-status').textContent=matches.length?'Hay varios municipios. Elige uno de la lista.':'No se encuentra el municipio. Prueba su nombre o el código de una sección.';return;}
 state.municipality=matches[0].municipalityCode;state.territory='';$('comparison-territory').value='';clearSelections();render();fit(years.flatMap(y=>features[y].filter(inScope)));
}
function setHeader(){
 $('edition-title').textContent='MEDEA · 2011 / 2021';$('edition-note').textContent='Comparación sincronizada';
 $('about').onclick=()=>{$('dialog-title').textContent='Fuentes y límites de la comparación';$('dialog-body').innerHTML=document.querySelector('.comparison-sources').innerHTML.replace(/<summary>[\s\S]*?<\/summary>/,'');$('info-dialog').showModal();};
}
function enter(){
 if(active)return;
 singleHash=location.hash;singleAbout=$('about').onclick;
 const p=new URLSearchParams(location.hash.slice(1));
 state={territory:['Araba/Álava','Bizkaia','Gipuzkoa'].includes(p.get('territorio'))?p.get('territorio'):'',municipality:municipalities.some(m=>m.municipalityCode===p.get('municipio'))?p.get('municipio'):'',metric:p.get('variable')==='indice'?'index':'quintile',selected:{2011:null,2021:null}};
 active=true;$('single-view').hidden=true;$('comparison-view').hidden=false;
 $('view-single').classList.add('quiet');$('view-single').setAttribute('aria-pressed','false');$('view-compare').classList.remove('quiet');$('view-compare').setAttribute('aria-pressed','true');setHeader();
 $('comparison-territory').value=state.territory;$('comparison-metric').value=state.metric;$('comparison-search').value='';
 $('comparison-places').innerHTML=municipalities.map(m=>'<option value="'+esc(m.municipality+' · '+m.municipalityCode)+'"></option>').join('');
 for(const y of years){
  maps[y]=L.map('comparison-map-'+y,{preferCanvas:true,minZoom:7,maxZoom:19,zoomSnap:.25,zoomAnimation:false}).setView([43.01,-2.62],8.25);
  maps[y].attributionControl.setPrefix(false);maps[y].attributionControl.addAttribution('Datos '+y+': <a href="'+esc(datasets[y].meta.sourceUrl)+'" target="_blank" rel="noopener">Gobierno Vasco</a> · CC BY 4.0');
  L.control.scale({imperial:false,position:'bottomleft'}).addTo(maps[y]);
  for(const [name,lat,lng] of [['Bilbao',43.263,-2.935],['Donostia / San Sebastián',43.319,-1.981],['Vitoria-Gasteiz',42.846,-2.673]])L.marker([lat,lng],{interactive:false,icon:L.divIcon({className:'town-label',html:esc(name),iconSize:[150,20],iconAnchor:[0,0]})}).addTo(maps[y]);
  outlines[y]=L.featureGroup().addTo(maps[y]);
  tiles[y]=L.tileLayer('https://tms-ign-base.idee.es/1.0.0/IGNBaseTodo/{z}/{x}/{-y}.jpeg',{maxNativeZoom:17,maxZoom:19,attribution:'Callejero: IGN / SCNE · CC BY 4.0'});
  tiles[y].on('tileerror',()=>{$('comparison-basemap-status').hidden=false;$('comparison-basemap-status').textContent='No se ha podido cargar parte del callejero IGN. Revisa la conexión. Los datos MEDEA siguen disponibles.';});
  maps[y].on('moveend',scheduleSave);
 }
 sync=window.MEDEA_MAP_SYNC.syncMaps(maps[2011],maps[2021]);
 render();clearSelections();
 const selectedYear=p.get('desde')==='2011'?'2011':'2021',selected=byCode[selectedYear].get(p.get('seccion'))||byCode[selectedYear==='2011'?'2021':'2011'].get(p.get('seccion'));
 if(selected)selectPair(byCode[selectedYear].has(selected.properties.code)?selectedYear:selectedYear==='2011'?'2021':'2011',selected);
 const lat=Number(p.get('lat')),lng=Number(p.get('lng')),zoom=Number(p.get('zoom'));
 if(p.has('lat')&&p.has('lng')&&p.has('zoom')&&Number.isFinite(lat)&&Math.abs(lat)<=85&&Number.isFinite(lng)&&Math.abs(lng)<=180&&zoom>=7&&zoom<=19)maps[2011].setView([lat,lng],zoom,{animate:false});
 else fit(years.flatMap(y=>features[y].filter(inScope)));
 if($('comparison-basemap').checked)years.forEach(y=>tiles[y].addTo(maps[y]));
 if(window.ResizeObserver){observer=new ResizeObserver(()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{if(!active)return;const c=maps[2011].getCenter(),z=maps[2011].getZoom();years.forEach(y=>maps[y].invalidateSize({pan:false}));maps[2011].setView(c,z,{animate:false});sync.syncFrom(maps[2011]);});});years.forEach(y=>observer.observe($('comparison-map-'+y)));}
}
function exit(){
 if(!active)return;
 active=false;clearTimeout(saveTimer);cancelAnimationFrame(resizeFrame);observer?.disconnect();sync?.stop();years.forEach(y=>maps[y].remove());maps={};layers={};outlines={};tiles={};
 $('single-view').hidden=false;$('comparison-view').hidden=true;$('view-single').classList.remove('quiet');$('view-single').setAttribute('aria-pressed','true');$('view-compare').classList.add('quiet');$('view-compare').setAttribute('aria-pressed','false');
 const restored=new URLSearchParams(singleHash.slice(1));if(restored.get('vista')==='paralelo'){restored.delete('vista');restored.delete('lat');restored.delete('lng');restored.delete('zoom');restored.delete('variable');restored.delete('desde');}
 const hash=restored.toString();history.replaceState(null,'',location.pathname+location.search+(hash?'#'+hash:''));
 $('about').onclick=singleAbout;window.dispatchEvent(new HashChangeEvent('hashchange'));
}
function download(y,format){
 const scoped=features[y].filter(inScope).map(f=>({...f,properties:{...f.properties,year:Number(y)}}));let text,type;
 if(format==='geojson'){text=JSON.stringify({type:'FeatureCollection',features:scoped});type='application/geo+json';}
 else{const fields=['year',...Object.keys(features[y][0].properties).filter(k=>k!=='year')];const quote=v=>'"'+String(typeof v==='number'?String(v).replace('.',','):v??'').replaceAll('"','""')+'"';text='\ufeff'+fields.join(';')+'\r\n'+scoped.map(f=>fields.map(k=>quote(f.properties[k])).join(';')).join('\r\n');type='text/csv;charset=utf-8';}
 const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download='medea-'+y+'-comparacion'+(state.municipality?'-'+state.municipality:state.territory?'-'+normalize(state.territory).replace(/[^a-z0-9]/g,'-'):'-euskadi')+'.'+format;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('view-single').addEventListener('click',exit);$('view-compare').addEventListener('click',enter);
$('comparison-clear-pair').addEventListener('click',clearSelections);
$('comparison-metric').addEventListener('change',()=>{state.metric=$('comparison-metric').value;render()});
$('comparison-territory').addEventListener('change',()=>{state.territory=$('comparison-territory').value;state.municipality='';$('comparison-search').value='';clearSelections();render();fit(years.flatMap(y=>features[y].filter(inScope)))});
$('comparison-reset').addEventListener('click',()=>{state.territory='';state.municipality='';$('comparison-territory').value='';$('comparison-search').value='';clearSelections();render();fit(years.flatMap(y=>features[y]))});
$('comparison-search').addEventListener('change',search);$('comparison-search').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();search()}});
$('comparison-basemap').addEventListener('change',()=>{const show=$('comparison-basemap').checked;$('comparison-basemap-status').hidden=true;years.forEach(y=>{if(show)tiles[y].addTo(maps[y]);else maps[y].removeLayer(tiles[y]);layers[y].setStyle(f=>style(f,y))})});
document.querySelectorAll('[data-comparison-download]').forEach(button=>button.addEventListener('click',()=>download(button.dataset.comparisonDownload,button.dataset.format)));
window.addEventListener('hashchange',()=>{if(new URLSearchParams(location.hash.slice(1)).get('vista')==='paralelo'){if(active){active=false;clearTimeout(saveTimer);observer?.disconnect();sync?.stop();years.forEach(y=>maps[y].remove());}enter();}else if(active){singleHash=location.hash;exit();}});
if(new URLSearchParams(location.hash.slice(1)).get('vista')==='paralelo')enter();
})();
