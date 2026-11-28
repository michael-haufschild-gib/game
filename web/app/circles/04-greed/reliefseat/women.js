import { limb,oval,stroke } from "../../../cast/company/drawing.js";
import { performer } from "../../../engine/performers.js";
import { paper } from "./paper.js";
const inks={
  lena:{skirt:"#626044",shade:"#484634",skin:"#aa8b69",boot:"#504039"},
  irene:{skirt:"#485460",shade:"#3c424c",skin:"#946747",boot:"#443f38"},
};
function leg(ctx,from,knee,foot,ink,far){
  limb(ctx,from,knee,5.3,3.3,far?ink.shade:ink.skirt);
  limb(ctx,knee,foot,3.4,1.9,far?ink.shade:ink.skirt);
  stroke(ctx,[[foot[0]-1,foot[1]-2],foot,[foot[0]+5,foot[1]]],ink.boot,3.2);
}
function arm(ctx,a,b,c,ink){
  limb(ctx,a,b,3.6,2.9,ink.shade);limb(ctx,b,c,2.7,1.5,ink.skin);
  oval(ctx,...c,2.3,1.7,ink.skin);
}
function body(ctx,name,p,t){
  const ink=inks[name],lena=name==="lena";
  const planted=Math.sin(t);
  const dip=p.sit*8,hip=[0,-33+dip],lift=Math.abs(planted)*p.stride;
  const free=[-4-p.stride*planted,-1-lift*.32];
  const foot=[6+p.sit*13+p.stride*planted,-1];
  leg(ctx,hip,[-4+lift*.6,-14+dip],free,ink,true);
  leg(ctx,hip,[4+p.sit*11,-14+dip*.5],foot,ink,false);
  const lean=p.sit*2.4+p.balance;
  arm(ctx,[lean-3,-44+dip],[-8,-36+dip],[-6+p.stride*.5,-29+dip],ink);
  paper(ctx,name+"-coat",lean-8,-47+dip,17,25);
  paper(ctx,name+"-head",lean-5,-60+dip,12,15);
  const elbow=[lean+(lena?7:-7),-34+dip];
  arm(ctx,[lean+2,-42+dip],elbow,p.hand,ink);
}
function painter(ctx,name,x,y,pose,t){
  performer(ctx,x,y,1,surface=>{
    surface.save();surface.translate(x,y);body(surface,name,pose,t);surface.restore();
  });
}
function laundry(ctx,s,stride){
  const x=s.ireneX-6+stride*.5,y=s.ireneY-29;
  stroke(ctx,[[x-8,y+7],[x-6,y+15],[x+6,y+15],[x+9,y+7]],"#806144",2.8);
  stroke(ctx,[[x-8,y+7],[x-4,y],[x+1,y],[x+8,y+7]],"#bc9e74",1.6);
  for(let i=0;i<3;i++)stroke(ctx,[[x-6,y+8+i*2],[x+7,y+8+i*2]],"#b49a6d",1);
  stroke(ctx,[[x-5,y+7],[x-2,y+4],[x+1,y+9],[x+6,y+5]],"#b6b3a4",2.8);
}
function ireneHand(s){
  if(!s.credit)return [936,445];
  const rest=[s.ireneX-4,s.ireneY-32];
  const dx=s.palmX-rest[0],dy=s.palmY-rest[1],distance=Math.hypot(dx,dy);
  const near=s.trial>.72 && !s.missed?Math.max(0,1-distance/18):0;
  const withdraw=s.returned?Math.min(1,(s.trial-.94)/.06):0;
  return [rest[0]+dx*near*(1-withdraw),rest[1]+dy*near*(1-withdraw)];
}
export function women(ctx,s,t){
  const hand=ireneHand(s),moving=s.trial>0 && s.trial<.36;
  const p={sit:s.sit,stride:moving?3.6:0,balance:Math.sin(s.angle)*14,
    hand:[s.palmX-s.lenaX,s.palmY-s.lenaY]};
  const walking=(s.trial>.56 && s.trial<.83)||(s.laundry>0 && s.laundry<1);
  const i={sit:0,stride:walking?3:0,balance:-1.6,
    hand:[hand[0]-s.ireneX,hand[1]-s.ireneY]};
  painter(ctx,"irene",s.ireneX,s.ireneY,i,t*6);
  laundry(ctx,s,i.stride);
  painter(ctx,"lena",s.lenaX,s.lenaY,p,t*8);
  const held=s.returned?hand:[s.palmX,s.palmY];
  stroke(ctx,[[held[0]-2,held[1]+1],held,[held[0]+2,held[1]+2],[held[0]+4,held[1]+31]],"#715338",2.7);
  stroke(ctx,[[held[0]+2,held[1]+5],[held[0]+4,held[1]+30]],"#c6ab7d",.72);
}
