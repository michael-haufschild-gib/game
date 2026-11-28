import { area,cols,cuffEdge,piece,rows } from "./seams.js";

const stock=new WeakMap(),width=64,height=88;
function surface(w,h){
  const c=document.createElement("canvas");c.width=w;c.height=h;
  return c.getContext("2d");
}
function imprint(art,key){
  const ctx=surface(width,height);
  ctx.drawImage(art.sheet,...art.parts[key].box,0,0,width,height);
  // Read once from the original coloured paper. Its torn edge, engraved
  // strokes and pale grain determine where the sizing takes up the stain.
  const ink=ctx.getImageData(0,0,width,height),a=ink.data,cold=art.role==="silvio";
  for(let i=0;i<a.length;i+=4){
    const u=((i/4)%width+.5)/width,v=(Math.floor(i/4/width)+.5)/height;
    if(key==="hand" && v>cuffEdge(art.role,u)){a[i+3]=0;continue;}
    const grain=(a[i]*.28+a[i+1]*.56+a[i+2]*.16)/255;
    a[i]=a[i]*.21+(cold?3:8);a[i+1]=a[i+1]*.29+4;a[i+2]=a[i+2]*.41+5;
    a[i+3]=Math.max(0,(a[i+3]-100)/155)*255*(.66+.24*grain);
  }
  ctx.putImageData(ink,0,0);
  return ctx.canvas;
}
function tile(art,key,part){
  let book=stock.get(art.sheet);
  if(!book){
    const patch=surface(cols,rows);
    book={art:new Map(),sewn:new Map(),patch,stamp:patch.createImageData(cols,rows)};
    stock.set(art.sheet,book);
  }
  if(!book.art.has(key))book.art.set(key,imprint(art,key));
  if(!book.sewn.has(part)){
    book.sewn.set(part,{original:book.art.get(key),ctx:surface(width,height),patch:book.patch,
      stamp:book.stamp,levels:new Uint8Array(area)});
  }
  return book.sewn.get(part);
}
function stain(tile,water,offset){
  let changed=false;
  for(let i=0;i<area;i++){
    const tone=Math.round(31*water[offset+i]);
    if(tile.levels[i]===tone)continue;
    tile.levels[i]=tone;changed=true;
  }
  if(!changed)return;
  for(let i=0;i<area;i++)tile.stamp.data[i*4+3]=tile.levels[i]*255/31;
  tile.patch.putImageData(tile.stamp,0,0);
  const c=tile.ctx;
  c.clearRect(0,0,width,height);c.drawImage(tile.original,0,0);
  c.globalCompositeOperation="destination-in";c.drawImage(tile.patch.canvas,0,0,width,height);
  c.globalCompositeOperation="source-over";
}
export function paintDye(ctx,art,key,dest){
  const part=piece(key,art.far),water=art.moisture;
  if(!water || !Number.isInteger(part))return;
  const offset=part*area;
  let visible=false;
  for(let i=0;i<area;i++)if(water[offset+i]>.016){visible=true;break;}
  if(!visible)return;
  const strip=tile(art,key,part);
  stain(strip,water,offset);
  ctx.save();ctx.globalCompositeOperation="source-atop";
  ctx.drawImage(strip.ctx.canvas,...dest);ctx.restore();
}
