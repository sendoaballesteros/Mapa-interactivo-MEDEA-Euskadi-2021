import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {compareBoundaries,projectGeometry,area,MATCH_THRESHOLD} from '../tools/boundaries.mjs';
const polygon=ring=>({type:'Polygon',coordinates:[ring]});
const square=polygon([[0,0],[1,0],[1,1],[0,1],[0,0]]);
test('El orden de vértices, sentido y puntos intermedios no se interpretan como cambio de límites',()=>{
 const other=polygon([[1,1],[1,.5],[1,0],[0,0],[0,1],[1,1]]);
 const result=compareBoundaries(square,other);
 assert.equal(result.status,'similar');assert(Math.abs(result.iou-1)<1e-10);
});
test('Una división conserva el código pero produce una superficie diferente',()=>{
 const half=polygon([[0,0],[.5,0],[.5,1],[0,1],[0,0]]);
 const result=compareBoundaries(square,half);
 assert.equal(result.status,'different');assert(Math.abs(result.coverage2011-.5)<1e-10);assert(Math.abs(result.coverage2021-1)<1e-10);assert(Math.abs(result.iou-.5)<1e-10);
});
test('Cambios pequeños dentro del umbral se describen solo como coincidencia aproximada',()=>{
 const slightlySmaller=polygon([[0,0],[.9995,0],[.9995,1],[0,1],[0,0]]);
 assert.equal(compareBoundaries(square,slightlySmaller).status,'similar');assert.equal(MATCH_THRESHOLD,.999);
});
test('Se detecta un código que representa zonas sin solapamiento',()=>{
 const far=polygon([[2,0],[3,0],[3,1],[2,1],[2,0]]);const result=compareBoundaries(square,far);
 assert.equal(result.status,'different');assert.equal(result.iou,0);
});
test('Huecos y multipolígonos se incluyen en el área y la intersección',()=>{
 const holed={type:'Polygon',coordinates:[square.coordinates[0],[[.25,.25],[.75,.25],[.75,.75],[.25,.75],[.25,.25]]]};
 const multi={type:'MultiPolygon',coordinates:[holed.coordinates]};
 assert(area(projectGeometry(holed))<area(projectGeometry(square)));
 assert.equal(compareBoundaries(holed,multi).status,'similar');assert.equal(compareBoundaries(square,holed).status,'different');
});
test('La falta de un año y las geometrías no verificables no se marcan como coincidencia',()=>{
 assert.equal(compareBoundaries(square,null).status,'missing');assert.equal(compareBoundaries({type:'Point',coordinates:[0,0]},square).status,'unverified');assert.equal(compareBoundaries(polygon([[0,0],[0,0],[0,0]]),square).status,'unverified');
});
test('El informe cubre todos los códigos de ambas ediciones y documenta el método',()=>{
 const first=JSON.parse(fs.readFileSync(new URL('../medea-euskadi-2011.geojson',import.meta.url))).features;
 const second=JSON.parse(fs.readFileSync(new URL('../medea-euskadi-2021.geojson',import.meta.url))).features;
 const report=JSON.parse(fs.readFileSync(new URL('../comparacion-limites-2011-2021.json',import.meta.url)));
 const a=new Set(first.map(f=>f.properties.code)),b=new Set(second.map(f=>f.properties.code));
 assert.deepEqual(Object.keys(report.records).sort(),[...new Set([...a,...b])].sort());
 for(const [code,r] of Object.entries(report.records)){
  if(!a.has(code)||!b.has(code)){assert.equal(r.status,'missing');continue;}
  assert(['similar','different','unverified'].includes(r.status));
  if(r.status!=='unverified'){assert(r.iou>=0&&r.iou<=1);assert(r.coverage2011>=0&&r.coverage2011<=1);assert(r.coverage2021>=0&&r.coverage2021<=1);assert.equal(r.status,r.iou>=report.threshold?'similar':'different');}
 }
 assert.match(report.method,/No certifica cambios administrativos/);
});
