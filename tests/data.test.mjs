import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';

const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
for(const [year,count] of [[2011,1742],[2021,1714]])test(`Datos y cartografía propios de ${year}`,()=>{
 const data=JSON.parse(read(`medea-euskadi-${year}.geojson`));
 assert.equal(data.features.length,count);
 assert.equal(new Set(data.features.map(f=>f.properties.code)).size,count);
 for(const f of data.features){
  assert.match(f.properties.code,/^(01|20|48)\d{8}$/);
  assert.equal(f.properties.code.slice(0,5),f.properties.municipalityCode);
  const q=f.properties[year===2011?'PRIVMED15':'PRIV21_15'];
  assert(Number.isInteger(q)&&q>=1&&q<=5);
  assert(Number.isFinite(f.properties[year===2011?'PRIVMED1':'PRIV21']));
  const polygons=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
  for(const polygon of polygons)for(const ring of polygon){
   assert(ring.length>=4);
   assert.deepEqual(ring[0],ring.at(-1));
   for(const [lon,lat] of ring){assert(lon>-4&&lon<0&&lat>42&&lat<44);}
  }
 }
});

test('La edición 2021 conserva todos sus valores y geometrías publicados',()=>{
 const baseline=execFileSync('git',['show','8693aca:medea-euskadi-2021.geojson'],{encoding:'utf8',maxBuffer:10*1024*1024});
 assert.deepEqual(JSON.parse(read('medea-euskadi-2021.geojson')),JSON.parse(baseline));
});

test('La diferencia entre fuentes de 2011 queda trazada sin recalcular el quintil',()=>{
 const data=JSON.parse(read('medea-euskadi-2011.geojson'));
 const record=data.features.find(f=>f.properties.code==='4802202001');
 assert.equal(record.properties.PRIVMED15,5);
 const report=JSON.parse(read('validacion-datos-2011.json'));
 assert.deepEqual(report.quintileMismatches,[{code:'4802202001',atlasQuintile:4,geoEuskadiQuintile:5}]);
 assert.equal(report.componentsAvailable,false);
 assert.equal(report.decilesAvailable,false);
 assert(data.features.every(f=>!('DESEMP' in f.properties)&&!('PRIV21' in f.properties)));
});

test('Los dos HTML son idénticos, autónomos e incluyen las dos ediciones',()=>{
 const html=read('index.html');
 assert.equal(html,read('mapa-medea-euskadi.html'));
 assert.match(html,/<option value="2021" selected>/);
 assert.match(html,/10\.5281\/zenodo\.25640241/);
 assert(!html.includes('25641162'));
 assert(!/<script[^>]+src=/.test(html));
 const scripts=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)];
 for(const s of scripts)new vm.Script(s[1]);
 const payload=scripts.find(s=>s[1].includes('window.MEDEA_DATASETS='));
 const context={window:{}};
 vm.runInNewContext(payload[1],context);
 assert.equal(context.window.MEDEA_DATASETS[2011].data.features.length,1742);
 assert.equal(context.window.MEDEA_DATASETS[2021].data.features.length,1714);
});
