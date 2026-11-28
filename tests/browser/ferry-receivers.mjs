import { bearing,wick } from "../../web/app/circles/05-wrath/witness-lantern/fit.js";

const [lx,ly]=wick;
const at=(x,slope)=>ly+(x-lx)*slope;
const inside=(slope,w)=>Math.min(at(w.x,slope)-(w.y-w.half+1),w.y+w.half-1-at(w.x,slope));
const inFlap=(slope,w)=>Math.min(at(w.x,slope)-(w.y+w.half-1),w.seat+17.4-at(w.x,slope));

// Survey rays in the photographed slits, independently of either renderer.
// Pick the one furthest from an edge so raster antialiasing cannot change the verdict.
function survey(level,list,second){
  const f=bearing(level),g=bearing(list);
  let best={slope:0,margin:-Infinity};
  for(let n=-110;n<=45;n++){
    const slope=n*.001;
    const cone=21-Math.abs(at(632,slope)-f.shaft);
    const solid=inFlap(slope,g.windows[Number(second)]);
    const first=second?inside(slope,g.windows[0]):Infinity;
    const margin=Math.min(cone,solid,first,...f.windows.map(w=>inside(slope,w)));
    if(margin>best.margin)best={slope,margin};
  }
  if(best.margin<2.5)throw Error("Real boat never exposed a well-separated test ray "+JSON.stringify(best));
  return best.slope;
}
export function receiverSites(s){
  const near=survey(s.reading,s.listing,false),far=survey(s.reading,s.opposite,true);
  const high=(s.arrival.shadowX-ly)/(632-lx);
  const sites={off:[581,291],behindWick:[377,367],high:[676,at(676,high)]};
  for(const [name,slope] of [["near",near],["far",far]]){
    for(const [place,x] of [["Fore",475],["Mid",556],["Aft",712]])sites[name+place]=[x,at(x,slope)];
  }
  return {sites,palm:{x:634,y:at(634,near),slope:near}};
}
export function redReadings(pixels,sites){
  const out={};
  for(const [name,[x,y]] of Object.entries(sites)){
    let red=0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)red+=pixels[4*((Math.floor(y)+dy)*960+Math.floor(x)+dx)];
    out[name]=red/9;
  }
  return out;
}
export function compare(on,off){
  const r={};
  for(const key of Object.keys(on.red))r[key]=on.red[key]-off.red[key];
  let change=0;
  for(let i=0;i<on.palm.length;i++)change+=Math.abs(on.palm[i]-off.palm[i]);
  r.palm=change/on.palm.length;return r;
}
