import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {compareBoundaries,MATCH_THRESHOLD} from './boundaries.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=y=>JSON.parse(fs.readFileSync(path.join(root,`medea-euskadi-${y}.geojson`),'utf8')).features;
export function buildBoundaries(){
 const first=new Map(read(2011).map(f=>[f.properties.code,f])),second=new Map(read(2021).map(f=>[f.properties.code,f]));
 const codes=[...new Set([...first.keys(),...second.keys()])].sort(),records={};
 for(const code of codes){const result=compareBoundaries(first.get(code)?.geometry,second.get(code)?.geometry);records[code]=Object.fromEntries(Object.entries(result).map(([k,v])=>[k,typeof v==='number'?Number(v.toFixed(k.startsWith('area')||k==='shared'?3:9)):v]));}
 const report={method:'Intersección y unión de las cartografías de 2011 y 2021 para códigos coincidentes. Proyección cilíndrica equivalente esférica (R=6371008.8 m). Coincidencia aproximada si área de intersección / área de unión >= 0.999. No certifica cambios administrativos ni establece equivalencias entre códigos distintos.',threshold:MATCH_THRESHOLD,library:'polygon-clipping 0.15.7',records};
 fs.writeFileSync(path.join(root,'comparacion-limites-2011-2021.json'),JSON.stringify(report)+'\n');
 const counts={};for(const record of Object.values(records))counts[record.status]=(counts[record.status]||0)+1;
 console.log('Comparación geométrica: '+JSON.stringify(counts));return report;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))buildBoundaries();
