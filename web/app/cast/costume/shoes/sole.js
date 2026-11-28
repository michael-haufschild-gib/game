const ease=x=>{const v=Math.max(0,Math.min(1,x));return v*v*(3-2*v);};
export function shoeGesture(scene,step,worldX) {
  const inspect=scene===0 && (step===1 || step===3) || scene===63 && step===3;
  return inspect?{scene,step,worldX,age:0}:null;
}
export function shoeMoment(drama,j,dt) {
  const g=drama.shoeGesture;
  if(!g)return;
  g.age+=dt;
  if(g.age>2.25 || Math.abs(j.trail.x-g.worldX)>4 || j.input.action || j.scene!==g.scene)drama.shoeGesture=null;
}
export function ownShoeMark(state,j) {
  if(state.episode!=="square" || state.performed!==3 || j.scene!==63)return;
  const mark=state.marks.find(m=>m.role==="sill");
  if(!mark)return;
  mark.x=j.trail.x-63*960+j.trail.facing*9;
  mark.y=j.floorY-3;
  mark.personal=true;
}
export function turnedFoot(drama,scene) {
  const reach=drama.exchange;
  if(reach?.scene===scene && reach.mark.personal)
    return reach.phase==="withdraw"?1:ease(reach.progress);

  const g=drama.shoeGesture;
  if(!g || scene!==g.scene)return 0;
  return ease((g.age-.35)/.49)*(1-ease((g.age-1.50)/.55));
}
export function readSole(body,amount) {
  if(!amount)return;
  body.hip[0]-=3*amount;body.hip[1]+=5*amount;
  body.lean+=.56*amount;
  body.shoulder=[body.hip[0]+31*Math.sin(body.lean),body.hip[1]-31*Math.cos(body.lean)];
}
export function raisedShoe(foot,amount) {
  if(!amount)return foot;
  return {...foot,x:foot.x+(17-foot.x)*amount,y:foot.y+(-28-foot.y)*amount,pitch:foot.pitch+(.91-foot.pitch)*amount};
}
export function readingHand(wrist,amount) {
  return [wrist[0]+(19-wrist[0])*amount,wrist[1]+(-31-wrist[1])*amount];
}
