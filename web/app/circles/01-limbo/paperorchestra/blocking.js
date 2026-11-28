import { wrist } from "../../../cast/ensemble/movement.js";
import { clamp,fitting,pencil,rankMark } from "./geometry.js";

function pose(p,place,hand,posture,time) {
  const [x,y,scale,face]=place,[dip,lean]=posture;
  const b={x,y,size:scale,facing:face,profile:1,lean,dip,head:.12+dip*.009};
  b.stance=1.5+dip*.11;b.far=[8+dip*.29,-39+dip*.28];
  b.hand=[(hand.x-x)/face/scale-lean,(hand.y-y)/scale-dip];
  b.far[1]+=Math.sin(time*.77)*1.5;
  const contact=wrist(b);
  Object.assign(p,{body:b,x,feetY:y,scale,facing:face,touchX:contact.x,reachY:contact.y});
}
function residentMarks(state,house){
  const data=house.data;
  for(const p of state.players){
    if(p.role==="child"){
      const lift=data[0],tip=state.performed>=3;
      const x=846-18*house.arrival,y=409,dip=2+6*house.arrival+lift*4;
      const point=tip?{x:826-27*lift,y:386-4*lift}:{x:810-lift*11,y:408-lift*26};
      const hand={x:point.x+(1-house.arrival)*22,y:point.y-(1-house.arrival)*19};
      pose(p,[x,y,.81,-1],hand,[dip,3.6],house.clock);
      p.body.stance+=Math.sin(house.arrival*2*Math.PI)*3;
    }else if(p.role==="usher"){
      const beat=state.performed;
      const point=beat>=2?{x:867,y:381-6*Math.max(0,1-house.downbeat)}:pencil(data);
      if(beat===0){point.x=887;point.y=391;}
      const x=901-14*house.arrival,y=409+14*clamp((x-857)/46);
      pose(p,[x,y,1.05,-1],point,[5.5,2.4],house.clock);
    }
  }
}
function retarget(mark,at){
  Object.assign(mark,at,{palmSide:0});
}
function target(state,mark,data){
  const beat=state.performed;
  if(mark.relay){
    const child=state.players.find(p=>p.role==="child");
    retarget(mark,{x:child.touchX,y:child.reachY});return;
  }
  if(beat===0 || beat===3){
    retarget(mark,{...fitting(beat===0?"toe":"pin",data),tread:beat===0?"open":"close"});return;
  }
  if(beat===1){retarget(mark,pencil(data));mark.pencil=true;}
  if(beat===2){retarget(mark,rankMark(mark.option,data));mark.rank=true;}
  if(beat===4){retarget(mark,rankMark(state.choices[2],data));}
}
function keepObjects(state) {
  const played=state.performed;
  state.objects=state.objects.filter(o=>{
    if(o.kind==="board"||o.kind==="ticket")return false;
    if(o.owner==="mara")return true;
    if(o.kind==="baton")return played>=2;
    return !["fiddle","reed"].includes(o.kind)||played>=3;
  });
  for(const obj of state.objects){
    if(["fiddle","reed"].includes(obj.kind))obj.orchestraCutout=true;
    if(obj.owner==="mara")continue;
    const p=state.players.find(person=>person.role===obj.owner);
    if(p){obj.x=p.touchX;obj.y=p.reachY;}
  }
}
export function dressPit(state,house){
  residentMarks(state,house);
  if(!state.marks.length&&!state.performed){
    state.marks.push({id:"orchestra.tread.waiting",role:"child",option:-1,quiet:true,peek:true,
      label:"Test the ticket caught in the loose tread"});
  }
  for(const mark of state.marks)target(state,mark,house.data);
  keepObjects(state);
}
