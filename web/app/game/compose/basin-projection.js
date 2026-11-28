import { floorHeight } from "../journey/ground.js";
import { dryInFrame,wetRects } from "../../scenery/terrain/dry-passage.js";
import { frontElevation } from "../../scenery/terrain/terrain.js";

import { fieldHeight } from "../../engine/water-grid.js";

const dx=7.5;
const clamp=(n,limit)=>Math.max(0,Math.min(limit,n));
function height(state,x,z){
  return state.surfaceField?fieldHeight(state.surfaceField,x-(state.surfaceOrigin??0),z):frontElevation(state,x);
}

function waterPath(ctx,state,span,base) {
  const start=Math.max(base,span.left),end=Math.min(base+960,span.right);
  ctx.beginPath();ctx.moveTo(start-base,floorHeight(span,start));
  for(let x=start;x<end;x+=dx)ctx.lineTo(x-base,span.waterline-frontElevation(state,x));
  ctx.lineTo(end-base,span.waterline-frontElevation(state,end));
  ctx.lineTo(end-base,floorHeight(span,end));ctx.closePath();ctx.clip();
  return [start,end];
}

function patch(c,source,rays,pass) {
  const {x,y,w,h,depth,slopeX,slopeZ,level,rise}=rays;
  if(pass==="transmit"){
    const reach=28+depth;
    c.globalAlpha=.69*Math.exp(-depth*.009);
    c.drawImage(source,x+slopeX*reach,y+slopeZ*reach,w,h,x,y,w,h);
    return;
  }
  const reach=110+depth;
  c.globalAlpha=.83-.36*clamp((depth+slopeZ*85)/100,1);
  const top=level-(depth+h)*1.65+slopeZ*reach+rise*2;
  c.drawImage(source,x+slopeX*reach,top,w,h*1.65,x,-y-h,w,h);
}

function strips(c,source,state,reach,pass) {
  const {start,end,base,span}=reach;
  for(let world=start;world<end;world+=dx){
    const w=Math.min(end-world,dx),x=world-base,center=world+w*.5;
    const level=span.waterline-frontElevation(state,center),bottom=Math.min(540,Math.ceil(floorHeight(span,center)));
    for(let y=Math.floor(level);y<bottom;y+=6){
      const h=Math.min(bottom-y,6),depth=Math.max(0,y-level),z=(depth+h*.5)*2;
      const slopeX=(height(state,center+4,z)-height(state,center-4,z))*.125;
      const slopeZ=(height(state,center,z+3)-height(state,center,z-3))/6;
      patch(c,source,{x,y,w,h,depth,slopeX,slopeZ,level,rise:height(state,center,z)},pass);
    }
  }
}

function fill(c,source,state,span,base) {
  c.save();
  const [start,end]=waterPath(c,state,span,base),reach={start,end,base,span};
  c.fillStyle="#121713";c.fillRect(start-base,0,end-start,540);
  c.save();c.scale(1,-1);strips(c,source,state,reach,"reflect");c.restore();
  strips(c,source,state,reach,"transmit");
  c.globalAlpha=.14;c.fillStyle="#193835";c.fillRect(start-base,0,end-start,540);
  c.restore();
}

export function paintBasins(c,source,state,base) {
  const dry=dryInFrame(base);
  for(const room of state.locations??[state]){
    c.save();c.beginPath();wetRects(c,room.origin-base,dry);c.clip();
    for(const span of room.terrain??[]){
      if(span.kind===4 && span.right>base && span.left<base+960)fill(c,source,state,span,base);
    }
    c.restore();
  }
}
