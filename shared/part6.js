// A deterministic grid gives narrow wings and courtyard buildings usable
// samples even when the average vertex lies outside the roof.
function roofSamplePoints(rings){
  const exterior=rings[0];
  if(!exterior?.length)return [];
  const longitudes=exterior.map(p=>p[0]),latitudes=exterior.map(p=>p[1]);
  const west=Math.min(...longitudes),east=Math.max(...longitudes);
  const south=Math.min(...latitudes),north=Math.max(...latitudes);
  const metreScale=111320,longitudeScale=metreScale*Math.cos((south+north)*Math.PI/360);
  const columns=Math.max(3,Math.min(22,Math.ceil((east-west)*longitudeScale/3.2)));
  const rows=Math.max(3,Math.min(22,Math.ceil((north-south)*metreScale/3.2)));
  const points=[];
  for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
    const longitude=west+(i+.5)*(east-west)/columns;
    const latitude=south+(j+.5)*(north-south)/rows;
    let inside=false;
    for(const ring of rings)for(let k=0,l=ring.length-1;k<ring.length;l=k++){
      const a=ring[k],b=ring[l];
      if((a[1]>latitude)===(b[1]>latitude))continue;
      if(longitude<(b[0]-a[0])*(latitude-a[1])/(b[1]-a[1])+a[0])inside=!inside;
    }
    if(inside)points.push([longitude,latitude]);
  }
  return points;
}
function medianRoofColour(samples){
  const usable=samples.filter(rgb=>rgb&&Math.max(...rgb)>52&&!(rgb[1]>rgb[0]*1.02&&rgb[1]>=rgb[2]));
  if(!usable.length)return null;
  return [0,1,2].map(channel=>{
    const sorted=usable.map(rgb=>rgb[channel]).sort((a,b)=>a-b);
    const middle=Math.floor(sorted.length/2);
    return sorted.length%2?sorted[middle]:(sorted[middle-1]+sorted[middle])*.5;
  });
}

