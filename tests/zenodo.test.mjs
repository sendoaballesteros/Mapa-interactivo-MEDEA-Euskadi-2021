import test from 'node:test';
import assert from 'node:assert/strict';
import {publish,CONCEPT} from '../tools/publish-zenodo.mjs';
const latest={id:25641162,conceptrecid:CONCEPT,metadata:{version:'v2'}};
const draftUrl='https://zenodo.org/api/deposit/depositions/30000000';
const bucket='https://zenodo.org/api/files/test-bucket';
const draft={id:30000000,conceptrecid:CONCEPT,submitted:false,metadata:{version:'v2'},files:[{id:'old-file'}],links:{bucket}};
const archive=Buffer.from('test-archive');
const metadata={title:'MEDEA Euskadi',upload_type:'software',license:'cc-by-4.0'};
const options={token:'dummy-test-token',version:'v3.0.0',archive,metadata};
const response=(object,status=200)=>new Response(status===204?null:JSON.stringify(object),{status,headers:{'Content-Type':'application/json'}});

test('Sin secreto no se realizan llamadas ni se publica',async()=>{
 let called=false;
 await assert.rejects(publish({...options,token:'',fetchImpl:()=>{called=true;}}),/Falta el secreto/);
 assert.equal(called,false);
});

test('Una serie DOI diferente detiene la publicación antes de escribir',async()=>{
 const calls=[];
 await assert.rejects(publish({...options,fetchImpl:async(url,request)=>{
  calls.push(request.method);return response({hits:{hits:[{...latest,conceptrecid:'99999'}]}});
 }}),/no pertenece a la serie/);
 assert.deepEqual(calls,['GET']);
});

test('Reejecutar una versión ya publicada no crea duplicados',async()=>{
 let calls=0;
 const result=await publish({...options,fetchImpl:async()=>{
  calls++;return response({hits:{hits:[{...latest,doi:'10.5281/zenodo.30000000',metadata:{version:'3.0.0'}}]}});
 }});
 assert.equal(calls,1);
 assert.equal(result.alreadyPublished,true);
});

test('La publicación usa newversion en el DOI existente y sustituye solo archivos del borrador',async()=>{
 const calls=[];let reads=0;
 const result=await publish({...options,fetchImpl:async(url,request)=>{
  calls.push({url,method:request.method});
  assert.equal(new URL(url).origin,'https://zenodo.org');
  assert(!url.includes(options.token));
  if(url.includes('/api/records?'))return response({hits:{hits:[latest]}});
  if(url.endsWith('/actions/newversion'))return response({...latest,links:{latest_draft:draftUrl}},201);
  if(url===draftUrl&&request.method==='GET')return response(++reads===1?draft:{...draft,files:[{filename:'medea-euskadi-3.0.0.zip',filesize:archive.length}]});
  if(request.method==='DELETE'){assert.equal(url,draftUrl+'/files/old-file');return response(null,204);}
  if(url===draftUrl&&request.method==='PUT'){
   const body=JSON.parse(request.body);
   assert.equal(body.metadata.version,'3.0.0');
   assert.equal(body.metadata.doi,undefined);
   return response(draft);
  }
  if(url===bucket+'/medea-euskadi-3.0.0.zip'){assert.equal(request.headers['Content-Type'],'application/octet-stream');assert.deepEqual(request.body,archive);return response({size:archive.length});}
  if(url===draftUrl+'/actions/publish')return response({...draft,submitted:true,doi:'10.5281/zenodo.30000000'},202);
  throw new Error('Llamada no prevista: '+request.method+' '+url);
 }});
 assert.equal(result.doi,'10.5281/zenodo.30000000');
 assert.equal(calls.filter(c=>c.method==='POST').length,2);
 assert(!calls.some(c=>c.url==='https://zenodo.org/api/deposit/depositions'&&c.method==='POST'));
});

test('Un archivo incompleto no llega a publicarse',async()=>{
 let published=false;
 await assert.rejects(publish({...options,fetchImpl:async(url,request)=>{
  if(url.includes('/api/records?'))return response({hits:{hits:[latest]}});
  if(url.endsWith('/actions/newversion'))return response({...latest,links:{latest_draft:draftUrl}},201);
  if(request.method==='GET')return response({...draft,files:[]});
  if(url.endsWith('/actions/publish'))published=true;
  return response(draft);
 }}),/archivo subido no coincide/);
 assert.equal(published,false);
});

test('La consulta utiliza la URL canónica sin redirección',async()=>{
 const result=await publish({...options,fetchImpl:async(url)=>{
  assert.equal(new URL(url).pathname,'/api/records');
  return response({hits:{hits:[{...latest,doi:'10.5281/zenodo.30000000',metadata:{version:'3.0.0'}}]}});
 }});
 assert.equal(result.alreadyPublished,true);
});

test('Respeta Retry-After de Zenodo antes de volver a consultar',async()=>{
 let calls=0;const waits=[];
 await publish({...options,sleep:async(ms)=>waits.push(ms),fetchImpl:async()=>{
  if(++calls===1)return new Response('limit',{status:429,headers:{'Retry-After':'60'}});
  return response({hits:{hits:[{...latest,doi:'10.5281/zenodo.30000000',metadata:{version:'3.0.0'}}]}});
 }});
 assert.equal(calls,2);assert.deepEqual(waits,[60000]);
});
