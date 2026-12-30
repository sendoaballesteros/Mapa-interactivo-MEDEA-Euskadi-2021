(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MEDEA_MAP_SYNC=api;
})(typeof window==='undefined'?{}:window,function(){
 'use strict';
 function syncMaps(left,right){
  let locked=false,active=true;
  function syncFrom(source){
   if(locked||!active)return;
   const target=source===left?right:left;
   const center=source.getCenter(),zoom=source.getZoom(),other=target.getCenter();
   if(target.getZoom()===zoom&&Math.abs(center.lat-other.lat)<1e-9&&Math.abs(center.lng-other.lng)<1e-9)return;
   locked=true;
   try{target.stop();target.setView([center.lat,center.lng],zoom,{animate:false});}
   finally{locked=false;}
  }
  const fromLeft=()=>syncFrom(left),fromRight=()=>syncFrom(right);
  left.on('move zoom',fromLeft);right.on('move zoom',fromRight);
  syncFrom(left);
  return {syncFrom,stop(){active=false;left.off('move zoom',fromLeft);right.off('move zoom',fromRight);}};
 }
 return {syncMaps};
});
