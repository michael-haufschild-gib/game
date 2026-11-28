import { between,clamp,nib,pin,playerHome,printedFacts } from "./score.js";
import { signingProgress } from "./turn.js";
import { floorAt } from "../../../cast/ensemble/floor.js";
import { wrist } from "../../../cast/ensemble/movement.js";
import { publicCounter,seatAtCounter } from "../../08-fraud/wicket/company.js";
const footing=[884,864,877];
const corners=[pin(-3,-9),pin(5,-4),pin(16,7)];
const outline=[[-9,-5],[9,-4],[10,3],[1,6],[-8,4]];
function phase(turn,beat){
  if(turn?.beat!==beat || turn.phase==="approach")return 0;
  return turn.phase==="withdraw"?1:turn.progress;
}
function setPalm(body,p,far=false){
  const a=[(p.x-body.x)/(body.facing*body.size)-body.lean,(p.y-body.y)/body.size-body.dip];
  if(far)body.far=a;else body.hand=a;
}
function planted(person,x,arena,side,ground){
  const b=person.body;
  b.x=x;b.y=ground(arena,x);b.profile=1;b.facing=side;
  b.travel=0;b.lean=2;b.dip=1.4;
  b.soles=[-5,6].map(dx=>[dx,(ground(arena,x+dx*side*b.size)-b.y)/b.size-1,0]);
  person.x=x;person.feetY=b.y;person.facing=side;
  return b;
}
function residents(state,area,turn,score,ground){
  const girl=state.players.find(p=>p.role==="child");
  const b=planted(girl,912,area,-1,ground),rest={x:910,y:b.y-58};
  const t=phase(turn,2),sand=phase(turn,1);
  const at=between(rest,playerHome,signingProgress(t));
  at.y-=4*Math.sin(Math.PI*signingProgress(t));
  if(score.done>=3 && !t){at.y-=5;at.x+=3;}
  const sift=Math.sin(Math.PI*clamp((sand-.7)/.3));
  const salt=between({x:905,y:b.y-30},{x:890,y:pin(0,-12).y},sift);
  setPalm(b,at);setPalm(b,salt,true);b.head=.16+.13*sift;
  score.salt=salt;
  const hand=wrist(b);girl.touchX=hand.x;girl.reachY=hand.y;
  score.playerPoint=score.done>=3?playerHome:at;
  const writer=state.players.find(p=>p.role==="silvio");
  if(!writer)return;
  const n=nib(0,score.ink[0]);
  if(phase(turn,0)>0){
    const lift=turn.phase==="withdraw"?1-turn.progress:clamp(turn.progress/.25);
    writer.leafHand=between({x:writer.touchX,y:writer.reachY},{x:n.x+1,y:n.y-4},lift);
    writer.facing=1;writer.pose="offer";
  }
}
function signing(j,state,score,ground){
  const {exchange}=j.drama,turn=exchange?.scene===61?exchange:null;
  const index=state.performed,t=phase(turn,2);
  score.ink=[0,1].map(i=>Number(score.done>i)||signingProgress(phase(turn,i)));
  score.writing=turn?.phase==="reach" && turn.progress>.25 && turn.beat<2 ? turn.beat : null;
  score.dust=clamp((phase(turn,1)-.83)/.17);
  score.pressed=score.done>=3?1:signingProgress(t);
  score.travel=travel(j.drama.exchange,score);
  residents(state,j.trail.terrain(61),turn,score,ground);
  state.objects=state.objects.filter(o=>!["pen","ticket"].includes(o.kind));
  for(const mark of state.marks){
    if(index>2){
      Object.assign(mark,pin(16,7),{label:"Feel the two pinholes in the empty writing board",palmSide:0});
      continue;
    }
    const p=corners[index];
    Object.assign(mark,p,{leafBeat:index,foot:footing[index],face:index===0?-1:1,palmSide:0,
      outline:{...p,points:outline}});
  }
}
function travel(turn,score){
  if(score.done<3)return 0;
  if(turn?.scene===61 && turn.beat===2 && turn.phase==="withdraw")return turn.progress;
  return 1;
}
function square(j,state,score,ground){
  const clerk=state.players.find(p=>p.role==="clerk"),ada=state.players.find(p=>p.role==="ada");
  const route=j.wicket.route,{x,side}=publicCounter(route);
  if(route)clerk.body.size=1.02;
  const b=planted(clerk,x,j.trail.terrain(63),side,ground);
  seatAtCounter(b,route);
  const nearSole=b.soles[1];
  const boot={x:b.x+side*b.size*(nearSole[0]+3.1),y:b.y+b.size*nearSole[1]-2};
  const hand=wrist(b),t=phase(j.drama.exchange,3);
  clerk.touchX=hand.x;clerk.reachY=hand.y;
  score.boot=boot;score.paper=boot;
  if(!j.findings.has(62) && j.legacyBefore<=62){
    state.marks=[];state.objects=state.objects.filter(o=>o.kind!=="proof");
    score.paper=null;return;
  }
  const free=state.performed>0?1:clamp((t-.18)/.52);
  b.soles[1][1]-=6*Math.sin(free*Math.PI);b.soles[1][2]=.32*Math.sin(free*Math.PI);
  score.ledger={x:b.x-side*(13+8*free),y:b.y-36,atCounter:Boolean(route)};setPalm(b,score.ledger,true);
  state.objects=state.objects.filter(o=>o.kind!=="proof");
  if(state.performed===0){
    const m=state.marks[0];
    if(m)Object.assign(m,boot,{leafBeat:3,foot:x+side*26,face:-side,palmSide:0,
      offer:route?hand:null,outline:{...boot,points:outline}});
    const lift=clamp((t-.45)/.5);
    score.paper=between(boot,{x:boot.x+4,y:boot.y-32},lift);
    score.pageAngle=-.17+lift*.32;
  }else if(state.performed===1){
    score.paper=j.scene===63?publicHand(j):null;
    const mark=state.marks[0];
    if(mark && ada){mark.x=ada.touchX;mark.y=ada.reachY;}
  }else score.paper={x:ada.touchX,y:ada.reachY};
}
function publicHand(j){
  const held=j.drama.exchange;
  if(held?.scene===63){
    const a=held.pose(j.trail);
    if(a.phase!=="approach")return {x:a.handWorldX-63*960,y:a.handY};
  }
  return {x:j.trail.x-63*960+j.trail.facing*12,y:j.trail.feet-34};
}
function carryPublicCopy(j,scene,state){
  if(scene!==j.scene || scene===63 || j.drama.book.get(63)?.length!==1)return;
  const p={x:j.trail.x-scene*960+j.trail.facing*12,y:j.trail.feet-34};
  state.objects=state.objects.filter(o=>o.kind!=="proof");
  state.objects.push({kind:"public-roll",owner:"mara",...p,player:printedFacts(j).player});
}
export function registerLeaf(j,scene,state){
  carryPublicCopy(j,scene,state);
  if(![6,61,62,63].includes(scene))return state;
  const score=printedFacts(j);
  if(scene===6){
    if(score.done>=3)state.objects=state.objects.filter(o=>!o.orchestraCutout);
    return state;
  }
  const ground=(spans,x)=>floorAt(spans,scene*960+x);
  if(scene===61)signing(j,state,score,ground);
  if(scene===62)score.travel=score.done===3?travel(j.drama.exchange,score):1;
  if(scene===63)square(j,state,score,ground);
  state.leaf=score;return state;
}
