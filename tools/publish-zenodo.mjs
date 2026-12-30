import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';

export const CONCEPT='25640241';
const ORIGIN='https://zenodo.org';
function safeUrl(value){
 const u=new URL(value,ORIGIN);
 if(u.origin!==ORIGIN||!u.pathname.startsWith('/api/'))throw new Error('Enlace de API ajeno a Zenodo.');
 return u.href;
}
function assertConcept(record){
 const concept=String(record.conceptrecid??record.parent?.id??'');
 if(concept!==CONCEPT)throw new Error(`El registro no pertenece a la serie MEDEA ${CONCEPT}. Se detiene la publicación.`);
}
export async function publish({token,version,archive,metadata,fetchImpl=fetch,sleep=delay}){
 if(!token)throw new Error('Falta el secreto de GitHub ZENODO_TOKEN. No se ha modificado Zenodo.');
 if(!/^v?\d+\.\d+\.\d+(?:[-+][\w.-]+)?$/.test(version))throw new Error('La versión debe tener formato v3.0.0.');
 const normalizedVersion=version.replace(/^v/,'');
 const headers={'Authorization':`Bearer ${token}`,'Accept':'application/json','User-Agent':'MEDEA-Euskadi/3.0 (+https://github.com/sendoaballesteros/Mapa-interactivo-MEDEA-Euskadi-2021; sendoa.ballesteros@ehu.eus)'};
 async function request(url,method='GET',body){
  const options={method,headers:{...headers},redirect:'error',signal:AbortSignal.timeout(120000)};
  if(body!==undefined){options.body=Buffer.isBuffer(body)?body:JSON.stringify(body);options.headers['Content-Type']=Buffer.isBuffer(body)?'application/octet-stream':'application/json';}
  let response;
  for(let attempt=0;attempt<4;attempt++){
   try{response=await fetchImpl(safeUrl(url),{...options,signal:AbortSignal.timeout(120000)});}
   catch(error){throw new Error(`No se pudo conectar con Zenodo durante ${method} ${new URL(url,ORIGIN).pathname}: ${error.cause?.code||error.message}. Comprueba el estado del servicio antes de repetir.`);}
   if(response.status!==429||attempt===3)break;
   const retryAfter=response.headers.get('retry-after');
   const seconds=Number(retryAfter);
   const wait=retryAfter&&Number.isFinite(seconds)?Math.max(seconds,1)*1000:retryAfter&&!Number.isNaN(Date.parse(retryAfter))?Math.max(Date.parse(retryAfter)-Date.now(),1000):60000;
   await sleep(wait);
  }
  if(!response.ok)throw new Error(`Zenodo respondió HTTP ${response.status} a ${method} ${new URL(url,ORIGIN).pathname}. Revisa el borrador y los permisos; no se creará otra serie DOI.`);
  return response.status===204?null:response.json();
 }
 // Query only this concept. Never create an unrelated deposit as a fallback.
 const result=await request(`/api/records?q=conceptrecid%3A${CONCEPT}&all_versions=true&sort=mostrecent&size=100`);
 const versions=result.hits?.hits;
 if(!versions?.length)throw new Error('No se encuentra la serie DOI de MEDEA.');
 for(const record of versions)assertConcept(record);
 const already=versions.find(r=>String(r.metadata?.version??'').replace(/^v/,'')===normalizedVersion);
 if(already)return {id:already.id,doi:already.doi??already.metadata.doi,alreadyPublished:true};
 const latest=versions.find(r=>r.versions?.is_latest===true)||versions.reduce((a,b)=>Number(a.id)>Number(b.id)?a:b);
 const previousVersion=String(latest.metadata?.version??'');
 const created=await request(`/api/deposit/depositions/${latest.id}/actions/newversion`,'POST');
 assertConcept(created);
 const draftUrl=safeUrl(created.links.latest_draft);
 let draft=await request(draftUrl);
 assertConcept(draft);
 if(draft.submitted||String(draft.id)===String(latest.id))throw new Error('La respuesta no corresponde a una nueva versión en borrador.');
 const draftVersion=String(draft.metadata?.version??'');
 if(draftVersion&&draftVersion!==previousVersion&&draftVersion.replace(/^v/,'')!==normalizedVersion)throw new Error('Existe un borrador de otra versión. Revísalo antes de continuar.');
 const archiveName=`medea-euskadi-${normalizedVersion}.zip`;
 const related=[...(metadata.related_identifiers||[]),{identifier:`https://github.com/sendoaballesteros/Mapa-interactivo-MEDEA-Euskadi-2021/releases/tag/${version}`,relation:'isSupplementTo',scheme:'url'}];
 const nextMetadata={...metadata,version:normalizedVersion,publication_date:new Date().toISOString().slice(0,10),related_identifiers:related};
 delete nextMetadata.doi;delete nextMetadata.conceptdoi;delete nextMetadata.conceptrecid;
 // These are inherited file copies in the new draft, never published versions.
 for(const file of draft.files||[])await request(`${draftUrl}/files/${encodeURIComponent(file.id)}`,'DELETE');
 await request(draftUrl,'PUT',{metadata:nextMetadata});
 await request(`${safeUrl(draft.links.bucket)}/${archiveName}`,'PUT',archive);
 draft=await request(draftUrl);
 const uploaded=draft.files?.find(f=>f.filename===archiveName||f.key===archiveName);
 if(!uploaded||Number(uploaded.filesize??uploaded.size)!==archive.length)throw new Error('El archivo subido no coincide con el paquete preparado. El borrador no se publicará.');
 const published=await request(`${draftUrl}/actions/publish`,'POST');
 assertConcept(published);
 if(!published.submitted)throw new Error('Zenodo no ha confirmado la publicación.');
 return {id:published.record_id??published.id,doi:published.doi??published.metadata.doi,alreadyPublished:false};
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const token=process.env.ZENODO_TOKEN;
  if(!token)throw new Error('Falta el secreto de GitHub ZENODO_TOKEN. No se ha modificado Zenodo.');
  const version=process.env.RELEASE_TAG;
  const archive=fs.readFileSync(process.env.RELEASE_ARCHIVE||'release.zip');
  const metadata=JSON.parse(fs.readFileSync('.zenodo.json','utf8'));
  const result=await publish({token,version,archive,metadata});
  const summary=`${result.alreadyPublished?'Ya estaba publicada':'Publicada'} la versión ${version}: https://doi.org/${result.doi}\n\nDOI general: https://doi.org/10.5281/zenodo.${CONCEPT}\n`;
  console.log(summary);
  if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary);
 }catch(error){console.error(error.message);process.exitCode=1;}
}
