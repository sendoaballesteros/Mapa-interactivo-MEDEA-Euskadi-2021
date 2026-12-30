import polygonClipping from './vendor/polygon-clipping.js';
// Equal-area cylindrical coordinates on a sphere. Coordinates are intersected
// in this same projection, so intersections and surface ratios are consistent.
const R=6371008.8, radians=Math.PI/180;
export const MATCH_THRESHOLD=.999;
export function projectGeometry(geometry){
 if(!geometry||!['Polygon','MultiPolygon'].includes(geometry.type))throw new Error('Geometría no poligonal');
 const polygons=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;
 return polygons.map(p=>p.map(ring=>ring.map(([lon,lat])=>[R*lon*radians,R*Math.sin(lat*radians)])));
}
function ringArea(ring){
 if(ring.length<3)return 0;
 const [ox,oy]=ring[0];let sum=0;
 for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];sum+=(a[0]-ox)*(b[1]-oy)-(b[0]-ox)*(a[1]-oy)}
 return Math.abs(sum)/2;
}
export function area(polygons){return polygons.reduce((sum,p)=>sum+Math.max(0,ringArea(p[0])-p.slice(1).reduce((holes,r)=>holes+ringArea(r),0)),0)}
export function compareBoundaries(first,second){
 if(!first||!second)return {status:'missing'};
 try{
  const a=projectGeometry(first),b=projectGeometry(second),area2011=area(a),area2021=area(b);
  if(!(area2011>0&&area2021>0))return {status:'unverified'};
  const shared=Math.min(area2011,area2021,area(polygonClipping.intersection(a,b)));
  const union=area2011+area2021-shared,iou=shared/union;
  return {status:iou>=MATCH_THRESHOLD?'similar':'different',area2011,area2021,shared,iou,coverage2011:shared/area2011,coverage2021:shared/area2021};
 }catch{return {status:'unverified'}}
}
