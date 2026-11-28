import { rawToWorldY } from "../../../scenery/plates/registration.js";

const rawWidth=1672,rawHeight=941;
const piles=[
  {heel:174,sole:697,width:54,height:38,tone:"straw",role:"first-last"},
  {heel:215,sole:692,width:44,height:38,tone:"red",role:"red-last"},
  {heel:389,sole:676,width:49,height:33,tone:"rose",role:"second-last"},
];
const marks=new Map([["first-last",0],["red-last",1],["second-last",2]]);
function place(p) {
  const left=p.heel*960/rawWidth,y=rawToWorldY(1,left,p.sole*540/rawHeight);
  return {x:left,y,width:p.width*960/rawWidth,height:p.height*540/rawHeight};
}
export function courtContact(role) {
  const pile=piles[marks.get(role)];
  if(!pile)return null;
  const {x,y,width,height}=place(pile);
  return {x:x+width*.37,y:y-height*.53};
}
export function beyondRope(x,y) {
  if(!Number.isFinite(y))return false;
  return piles.some(p=>{const q=place(p);return Math.hypot(x-960-q.x-q.width*.5,y-q.y+q.height*.45)<29;});
}
export function dressLasts(stage,turn) {
  if(stage.episode!=="shoe-call")return;
  stage.objects=stage.objects.filter(o=>!marks.has(o.owner));
  for(const p of stage.players) {
    const point=courtContact(p.role);
    if(!point)continue;
    p.touchX=point.x;p.reachY=point.y;p.fitting=true;
  }
  if(stage.performed===1) {
    const readAnswer=stage.choices[0]===1;
    stage.marks=stage.marks.filter(m=>(m.role==="second-last")!==readAnswer);
  }
  for(const m of stage.marks) {
    Object.assign(m,courtContact(m.role));m.pile=marks.get(m.role);
  }
  for(const [i,p] of piles.entries()) {
    const active=turn?.scene===1 && turn.mark.pile===i;
    const lift=active && turn.phase==="withdraw"?Math.sin(Math.PI*turn.progress):0;
    const read=stage.choices.includes([0,2,1][i]);
    stage.objects.push({kind:"court-pair",owner:p.role,...place(p),i,tone:p.tone,read,lift});
  }
}
