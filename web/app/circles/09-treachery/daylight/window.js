import { oval,path,stroke } from "../../../cast/company/drawing.js";
import { kitchenHands } from "./lucia.js";
import { dryingHook } from "./fittings.js";
import { eyeHeight,pane } from "./sight.js";
import { paintedTimber } from "./scenery.js";

const PANE=new Path2D(pane.svg);
function frost(){
  const ice=new Path2D();
  for(let i=0;i<29;i++){
    const x=-56+(i*41)%112,y=i%3===0?12+(i%4):-30+Math.abs(x)*.17-(i%7);
    ice.moveTo(x,y);ice.lineTo(x+1.4,y-2.3);ice.moveTo(x+1,y-1.1);ice.lineTo(x+2.7,y-1.5);
  }
  return ice;
}
const ICE=frost();
function pantry(ctx,cold,drift){
  const room=paintedTimber("kitchen");
  ctx.fillStyle=cold?"#474943":"#a18b71";ctx.fillRect(-126,-54,252,102);
  // The small sash is at 9% of the photograph's width. Its sill and the
  // folded linen stay visible beyond the hands when viewed straight on.
  ctx.save();ctx.translate(drift,0);
  if(room)ctx.drawImage(room,-65,-50,191,82);
  else {
    ctx.fillStyle=cold?"#a3a39a":"#ccb999";ctx.fillRect(-48,-33,22,26);
    stroke(ctx,[[-37,-34],[-37,-6]],"#58574e",1.9);
    stroke(ctx,[[-48,-20],[-26,-20]],"#5a554b",1.2);
  }
  if(cold){ctx.fillStyle="rgba(83,104,119,.28)";ctx.fillRect(-65,-50,191,82);}
  ctx.restore();
}
function kitchen(ctx,beat,cold,drop,drift){
  pantry(ctx,cold,drift);
  stroke(ctx,[[-67,14],[62,12]],cold?"#6c675b":"#6c5041",6);
  for(let i=0;i<3;i++)stroke(ctx,[[29+i*4,6],[30+i*4,12]],"#b7a48d",1);
  kitchenHands(ctx,beat,cold,drop);
  oval(ctx,25,11,1.4,.8,"#bbb096");
}
function daylight(ctx,camera,cold){
  if(!cold)return;
  const x=-32+Math.max(-12,Math.min(12,camera));
  const wash=ctx.createLinearGradient(x,-34,x+44,18);
  wash.addColorStop(0,"rgba(204,210,198,.46)");wash.addColorStop(1,"rgba(177,181,169,0)");
  ctx.fillStyle=wash;ctx.beginPath();ctx.moveTo(x-18,-32);ctx.lineTo(x+5,-32);
  ctx.lineTo(x+62,15);ctx.lineTo(x+9,15);ctx.fill();
}
export function windowPane(ctx,p,room){
  const s=room.daylight,cold=Boolean(s.cold),press=room.scene===62;
  ctx.save();ctx.translate(p.x,p.y-eyeHeight);
  const sight=Math.max(-35,Math.min(35,((room.actorX??p.x)-p.x)*.24));
  path(ctx,PANE,"#333a3b","#a69e8a");
  ctx.save();ctx.clip(PANE);ctx.translate(press?-sight:sight*.37,0);
  ctx.globalAlpha*=cold?(.44+.55*(1-Math.abs(sight)/40)):Math.min(1,Math.max(s.kitchen,s.handLight));
  kitchen(ctx,room.reducedMotion&&!cold?0:s.morning,cold,s.fall,press?sight*.67:-sight*.23);
  daylight(ctx,sight,cold);ctx.restore();
  stroke(ctx,[[-59,14],[-20,18],[43,16],[60,14]],"#605b55",3.1);
  stroke(ctx,[[-47,-27],[-30,-35],[-16,-37]],cold?"#c6ccc1":"#b5a384",1.35);
  if(press){
    ctx.save();ctx.clip(PANE);ctx.translate(25+s.parallax,10);ctx.scale(.6,.52);dryingHook(ctx);ctx.restore();
    stroke(ctx,[[45,-30],[48,15]],"#4c4841",2.4);
  }
  ctx.strokeStyle=cold?"rgba(206,212,203,.43)":"rgba(179,165,143,.29)";ctx.lineWidth=.72;ctx.stroke(ICE);
  const rim=paintedTimber("serving-frame");
  if(rim)ctx.drawImage(rim,-69,-56,138,92);
  ctx.restore();
  stroke(ctx,[[p.x-39,p.y-eyeHeight+17],[p.x-39,p.y-6],[p.x-5,p.y]],"#726657",1.9);
  stroke(ctx,[[p.x-7,p.y],[p.x+5,p.y-1]],"#c4ad88",3.1);
}
