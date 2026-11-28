import { rawToWorldY } from "../../../scenery/plates/registration.js";
import { shorePose } from "../../../cast/upstage-company/banks.js";
export const origin=34*960;
const hinge=[-.5,-49],lips=[5.4,-2];
function rotate([x,y],a){return [x*Math.cos(a)-y*Math.sin(a),y*Math.cos(a)+x*Math.sin(a)];}
function rearMouth(p){
  const h=rotate(lips,p.nod);
  const [x,y]=rotate([h[0]+hinge[0],h[1]+hinge[1]],p.tilt);
  return [origin+428+.84*(p.x+p.size*p.facing*(p.lean+x)),
    rawToWorldY(34,428,381)+.84*(p.y+p.size*(p.dip+y))];
}
function frontMouth(p){
  const a=p.body;
  if(!a)return [origin+p.x+p.facing*4,p.feetY-63*p.scale];
  const [x,y]=rotate([5.9,-7.1],a.head);
  return [origin+a.x+a.facing*a.size*(a.profile??1)*(a.lean+x),a.y+a.size*(a.dip-54.3+y)];
}
function player(room,person,level){
  const p=room.drama.players.find(p=>p.role===person);
  if(!p)return null;
  if(p.body&&level>0){
    const b=p.body;p.body={...b,riverJaw:level,head:b.head-.113*level};
  }
  return frontMouth(p);
}
export function places(room,s){
  const choir=shorePose({time:0,beat:s.beat,reduced:true,throats:s.throats});
  const spoon=room.drama.objects.find(o=>o.kind==="spoon");
  const neri=player(room,"neri",s.throats.neri??0),ada=player(room,"ada",s.throats.ada??0);
  return {neri,ada,washer:rearMouth(choir.woman),caulker:rearMouth(choir.man),
    spoon:spoon?[origin+spoon.x+5,spoon.y-5]:neri};
}
