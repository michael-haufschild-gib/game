import { bearings,loadAtSill } from "../../circles/07-violence/boardends/paint.js";
import { accountPage } from "../../circles/09-treachery/signing/paper.js";
import { accountBench,deskHands } from "../../circles/09-treachery/signing/paint.js";
import { holdPassage, returnDetail } from "./returning.js";
import { oval, stroke } from "../../cast/company/drawing.js";
import { cast, drawPuppet } from "../../cast/company/puppet.js";
import { drawObject } from "./objects.js";
import { drawAndri } from "../../arcs/andri/painter.js";
import { drawChorus } from "../../arcs/chorus/theatre.js";
import { tombLid } from "../../cast/costume/wardrobe/counter.js";
import { firstCopy } from "../../circles/08-fraud/backcourt/rack-reader.js";
import { drawPaperOrchestra,drawHeldPlayer } from "../../circles/01-limbo/paperorchestra/paint.js";
import { showWitnessPrint } from "../../circles/05-wrath/witness-keeper/paint.js";

const TYPES = { child:"girl" };

function sill(ctx, p) {
  const y=p.reachY+6;
  stroke(ctx,[[p.x-28,y+1],[p.x+26,y]],"#3c302b",5);
  stroke(ctx,[[p.x-28,y-1],[p.x+26,y-2]],"#ae8f67",1.2);
  for(const dx of [-18,15]) stroke(ctx,[[p.x+dx,y+2],[p.x+dx+1,p.feetY]],"#57483d",3);
}
function actor(ctx,p) {
  if(p.fitting)return;
  if(p.role==="sill"){sill(ctx,p);return;}
  const role=TYPES[p.role]??p.role;
  const pose=p.body??cast(p.x,p.feetY,p.scale,p.facing);
  if(!p.body){pose.hand=[(p.touchX-p.x)/p.facing/p.scale,(p.reachY-p.feetY)/p.scale];}
  drawPuppet(ctx,role,pose);
  firstCopy(ctx,pose);
}
function markLight(ctx,mark,t) {
  if(mark.quiet && !mark.focused)return;
  const a=mark.focused ? 1 : .38+.12*Math.sin(t*1.7);
  ctx.save(); ctx.globalAlpha=a;
  if(mark.focused) {
    stroke(ctx,[[mark.x-16,mark.y-4],[mark.x-16,mark.y-12],[mark.x-9,mark.y-12]],"#e8d7a9",1.4);
    stroke(ctx,[[mark.x+16,mark.y+4],[mark.x+16,mark.y+12],[mark.x+9,mark.y+12]],"#e8d7a9",1.4);
  } else oval(ctx,mark.x+4,mark.y-3,2,.8,"#ecd7a4");
  ctx.restore();
}
function company(ctx,room,show,drawSilvio) {
  for(const p of show.players) {
    if(p.role==="silvio" && drawSilvio) drawSilvio(ctx,room,p);
    else actor(ctx,p);
  }
}
export function drawDrama(ctx,room,drawSilvio) {
  const show=room.drama;
  drawAndri(ctx,room);
  drawChorus(ctx,room);
  if(!show || (!show.hasResidents && !show.objects.length))return;
  const t=room.reducedMotion?1:room.time??0;
  ctx.save();
  tombLid(ctx,room);
  drawPaperOrchestra(ctx,room);
  accountBench(ctx,room);
  bearings(ctx,room);
  company(ctx,room,show,drawSilvio);
  showWitnessPrint(ctx,room);
  loadAtSill(ctx,room);
  holdPassage(ctx,room);
  returnDetail(ctx,show);
  for(const prop of show.objects){
    if(prop.owner==="stand")stroke(ctx,[[prop.x-11,prop.y+5],[prop.x+10,prop.y+5]],"#705c48",2.2);
    if(prop.kind==="public-roll")accountPage(ctx,prop,{player:prop.player,ink:[1,1],pressed:1},.71,0,true);
    else if(prop.orchestraCutout)drawHeldPlayer(ctx,prop);
    else drawObject(ctx,prop);
  }
  deskHands(ctx,room);
  for(const mark of show.marks)markLight(ctx,mark,t);
  ctx.restore();
}
