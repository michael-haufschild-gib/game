// Make the five directional paper impressions once, only for a Canvas
// projector. Each basis shares the height tile and its exact alpha contour.
const impressions=new WeakMap();
const sides=["flat","east","west","south","north","front"];
const clamp=n=>Math.min(255,Math.max(0,Math.round(n)));

function page(width,height,reads=false){
  const sheet=document.createElement("canvas");
  sheet.width=width;sheet.height=height;
  return sheet.getContext("2d",{willReadFrequently:reads});
}
function pixel(data,width,x,y,center){
  const i=4*(y*width+x),mark=data[i+1]/255;
  return center+(data[i]-center)*mark;
}
function normal(data,width,height,x,y,unit){
  const h=data[4*(y*width+x)];
  const right=pixel(data,width,Math.min(width-1,x+1),y,h);
  const left=pixel(data,width,Math.max(0,x-1),y,h);
  const above=pixel(data,width,x,Math.max(0,y-1),h);
  const below=pixel(data,width,x,Math.min(height-1,y+1),h);
  const a=(left-right)*unit[0],b=(above-below)*unit[1];
  const z=1/Math.hypot(a,b,1);
  return [a*z,b*z,z-1];
}
function press(tile,size){
  const [sx,sy,w,h]=tile.crop;
  const src=page(w,h,true);
  src.drawImage(tile.image,sx,sy,w,h,0,0,w,h);
  const raw=src.getImageData(0,0,w,h).data;
  const out=sides.map(()=>page(w,h)),pixels=out.map(c=>c.createImageData(w,h));
  const unit=[4*w/(255*size[0]),4*h/(255*size[1])];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const k=4*(y*w+x),[nx,ny,nz]=normal(raw,w,h,x,y,unit);
    const slope=[0,nx,-nx,ny,-ny,nz];
    for(const [index,p] of pixels.entries()){
      const dye=clamp(128+80*slope[index]*raw[k+1]/255);
      p.data.fill(dye,k,k+3);
      p.data[k+3]=raw[k+3];
    }
  }
  out.forEach((ctx,i)=>ctx.putImageData(pixels[i],0,0));
  return Object.fromEntries(out.map((ctx,i)=>[sides[i],ctx.canvas]));
}
export function directionalTile(tile,physical){
  // Mirrored shoe profiles foreshorten during turns. Limit their cached
  // impressions to a normal stance and a folded edge.
  const full=tile.full??tile;
  const height=tile.source?physical[1]*full.crop[3]/tile.source[3]:physical[1];
  const thin=physical[0]/height<.18;
  let sheet=impressions.get(full.image);
  if(!sheet){sheet=new Map();impressions.set(full.image,sheet);}
  const key=full.crop.join(",")+"/"+Number(thin);
  if(!sheet.has(key))sheet.set(key,press(full,[physical[0],height]));
  return sheet.get(key);
}
