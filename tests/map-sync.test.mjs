import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {syncMaps}=createRequire(import.meta.url)('../src/map-sync.js');
class MapStub{
 constructor(lat,lng,zoom){this.center={lat,lng};this.zoom=zoom;this.listeners={};this.updates=0;}
 getCenter(){return {...this.center}}
 getZoom(){return this.zoom}
 on(events,fn){for(const e of events.split(' '))(this.listeners[e]??=new Set()).add(fn)}
 off(events,fn){for(const e of events.split(' '))this.listeners[e]?.delete(fn)}
 emit(e){for(const fn of this.listeners[e]??[])fn()}
 stop(){}
 setView(center,zoom){this.updates++;assert(this.updates<100,'No debe haber recursión entre mapas');this.center=Array.isArray(center)?{lat:center[0],lng:center[1]}:{...center};this.zoom=zoom;this.emit('zoom');this.emit('move');return this;}
}
test('La comparación comienza con el mismo centro y zoom',()=>{const a=new MapStub(43,-2.5,9),b=new MapStub(42,-3,8);const sync=syncMaps(a,b);assert.deepEqual(b.getCenter(),a.getCenter());assert.equal(b.getZoom(),9);assert.equal(a.updates,0);assert.equal(b.updates,1);sync.stop()});
test('Desplazar cualquiera de los mapas sincroniza cada movimiento intermedio',()=>{const a=new MapStub(43,-2.5,9),b=new MapStub(43,-2.5,9);const sync=syncMaps(a,b);for(const source of [a,b]){const target=source===a?b:a;for(let i=0;i<5;i++){source.center={lat:43+i*.01,lng:-2.5+i*.02};source.emit('move');assert.deepEqual(target.getCenter(),source.getCenter());assert.equal(target.getZoom(),source.getZoom())}}sync.stop()});
test('El zoom se sincroniza en ambas direcciones sin bucles',()=>{const a=new MapStub(43,-2.5,9),b=new MapStub(43,-2.5,9);const sync=syncMaps(a,b);a.setView([43.2,-2.3],12.25);assert.equal(b.getZoom(),12.25);b.setView([42.9,-2.8],10);assert.equal(a.getZoom(),10);assert.deepEqual(a.getCenter(),b.getCenter());assert.equal(a.updates,2);assert.equal(b.updates,2);sync.stop()});
test('Salir de la comparación elimina los eventos de sincronización',()=>{const a=new MapStub(43,-2.5,9),b=new MapStub(43,-2.5,9);const sync=syncMaps(a,b);sync.stop();a.setView([44,-1],12);assert.equal(b.getZoom(),9);sync.syncFrom(a);assert.equal(b.getZoom(),9);for(const map of [a,b])for(const listeners of Object.values(map.listeners))assert.equal(listeners.size,0)});
