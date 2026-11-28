import { clipOpening } from "./gulf.js";
import { queueWalk,viewAge } from "./gulf-queue-walk.js";
import { supportPair } from "./gulf-queue-family.js";
import { legs,sideArm,support,torso } from "./gulf-queue-paper.js";

function neighbour(c,p){
  const h=p.height,dip=(p.near.rise+p.far.rise)*.16;
  const hip=[p.x,p.y-h*.39+dip],neck=[p.x+.47-p.beat*.55,p.y-h*.81+dip];
  const body={hip,neck,head:[neck[0]+.15,neck[1]-h*.075],shoulder:[neck[0]+.21,neck[1]+h*.1]};
  legs(c,p,body);torso(c,p,body,1);sideArm(c,p,body);
}
export function familyOnBridge(c,father,daughter,open){
  const p=supportPair([father,daughter],open);
  legs(c,daughter,p.b);legs(c,father,p.a);
  torso(c,father,p.a,1,"father");
  torso(c,daughter,p.b,1-2*p.turned,"daughter");
  support(c,p);
}
export function drawProcession(ctx,room){
  if(room.scene!==0 || !room.recess)return;
  const {picture,box}=room.recess;
  const actors=queueWalk(room,picture,viewAge(ctx,room));
  ctx.save();clipOpening(ctx,room.recess);
  for(const p of actors){
    if(p.x<box[0]-16 || p.x>box[0]+box[2]+16 || p.id===7)continue;
    if(p.id===6)familyOnBridge(ctx,p,actors[7],Boolean(room.lowerRowNamed));
    else neighbour(ctx,p);
  }
  ctx.restore();
}
