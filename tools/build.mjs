import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildBoundaries} from './build-boundaries.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replaceAll('\r\n','\n');
const json=p=>JSON.parse(read(p));
const editions=Object.fromEntries(['2021','2011'].map(year=>[year,{data:json(`medea-euskadi-${year}.geojson`),meta:json(`metadatos-${year}.json`)}]));
const boundaries=buildBoundaries();
const script='window.MEDEA_DATASETS='+JSON.stringify(editions).replaceAll('<','\\u003c')+';\nwindow.MEDEA_BOUNDARIES='+JSON.stringify(boundaries).replaceAll('<','\\u003c')+';\n';
fs.writeFileSync(path.join(root,'src/data.js'),script);
let html=read('src/index.html')
 .replace('<link rel="stylesheet" href="vendor/leaflet.css">',()=>'<style>\n'+read('src/vendor/leaflet.css')+'\n</style>')
 .replace('<link rel="stylesheet" href="styles.css">',()=>'<style>\n'+read('src/styles.css')+'\n</style>')
 .replace('<script defer src="vendor/leaflet.js"></script>',()=>'<script>\n'+read('src/vendor/leaflet.js')+'\n</script>')
 .replace('<script defer src="data.js"></script>','')
 .replace('<script defer src="app.js"></script>','')
 .replace('<script defer src="map-sync.js"></script>','')
 .replace('<script defer src="comparison.js"></script>','')
 .replace('</body>',()=>'<script>\n'+script+'\n</script>\n'+['app.js','map-sync.js','comparison.js'].map(name=>'<script>\n'+read('src/'+name)+'\n</script>').join('\n')+'\n</body>');
for(const name of ['index.html','mapa-medea-euskadi.html'])fs.writeFileSync(path.join(root,name),html);
console.log(`HTML completo: ${(Buffer.byteLength(html)/1024/1024).toFixed(2)} MiB. 2021: ${editions[2021].data.features.length}; 2011: ${editions[2011].data.features.length}.`);
