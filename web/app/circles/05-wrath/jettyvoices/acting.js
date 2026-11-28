import { floorAt } from "../../../cast/ensemble/floor.js";
import { oval,stroke } from "../../../cast/company/drawing.js";
export function gunwale(w){
  const x=w.prop(6,1),y=w.prop(6,2),a=w.prop(6,3);
  return [x+36*Math.cos(a)+6*Math.sin(a),y+36*Math.sin(a)-6*Math.cos(a)];
}
function strokeLift(turn,beat,age){
  if(beat===2)return Math.min(1,age/.44)*7;
  if(beat!==1||turn?.mark.role!=="neri")return 7;
  if(turn.phase==="withdraw")return 0;
  if(turn.phase==="reach")return 7*(1-turn.progress);
  return 7;
}
function handAt(rim,turn,beat,age){
  return [rim[0]-5,rim[1]+5-strokeLift(turn,beat,age)];
}
export function followStroke(turn,rim,beat,age){
  if(!rim||turn?.scene!==34||turn.mark.role!=="neri")return;
  const [x,y]=handAt(rim,turn,beat,age);
  turn.x=34*960+x;turn.y=y;
}
export function byBoat(j,state,rim,age){
  const n=state.players.find(p=>p.role==="neri");if(!n||!rim)return;
  const x=rim[0]+17,y=floorAt(j.trail.terrain(34),34*960+x);
  const grip=handAt(rim,j.drama.exchange,state.performed,age),face=-1,size=n.scale;
  Object.assign(n,{x,feetY:y,facing:face,touchX:grip[0],reachY:grip[1]});
  const p=n.body??{stance:0,soles:[[-6,0],[6,0]],far:[-3,-34],head:0,lean:0,dip:0};
  n.body={...p,x,y,size,profile:1,facing:face,lean:0,dip:0,hand:[(grip[0]-x)/(-size),(grip[1]-y)/size]};
  for(const m of state.marks)if(m.role==="neri")Object.assign(m,{x:grip[0],y:grip[1],palmSide:-1});
  const spoon=state.objects.find(o=>o.kind==="spoon");
  if(spoon?.owner==="neri")Object.assign(spoon,{x:grip[0],y:grip[1]});
  else if(!spoon&&state.performed>=1)state.objects.push({kind:"spoon",owner:"neri",x:grip[0],y:grip[1]});
}
export function tugCheek(c,p){
  const h=p.riverJaw;
  c.save();c.translate(0,-54.3);c.rotate(p.head);
  oval(c,5.9,-7.1,1.4,.32+h*1.55,"#54372f");
  stroke(c,[[4.7,-6.9+h*.95],[5.8,-6.6+h*1.1],[6.8,-6.85+h*.95]],"#c49679",.65);
  c.restore();
}
