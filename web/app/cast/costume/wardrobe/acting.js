import { turnipCap } from "./art.js";

const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function capReach(state,body) {
  const shoulder=body.shoulder;
  const crown=[shoulder[0]+4,shoulder[1]-20];
  const clothes=state.wardrobe;
  const hand=clothes.confessing?[shoulder[0]+18,shoulder[1]-3]:[shoulder[0]+15,shoulder[1]+12];
  if(clothes.offer) {
    const action=state.action;
    if(action) {
      const contact=[(action.handWorldX-state.actorWorldX)*state.facing,action.handY-state.floorY];
      return {crown,point:blend(crown,contact,clothes.offer),lift:clothes.offer};
    }
  }
  return {crown,point:blend(crown,hand,clothes.held),lift:clothes.held};
}
export function dressHand(state,body,wrist,far) {
  const clothes=state.wardrobe;
  if(!clothes || !far)return wrist;
  if(body.windCap)return blend(wrist,body.windCap.hand,body.windCap.reach);
  const cap=capReach(state,body);
  if(clothes.owner==="silvio" && cap.lift>0)return cap.point;
  if(clothes.confessing)return [body.shoulder[0]+24,body.shoulder[1]+3];
  if(clothes.reaching && state.actorX>=830 && state.actorX<855)return blend(wrist,cap.crown,.88);
  return wrist;
}
export function headwear(ctx,state,body,neck,angle) {
  const clothes=state.wardrobe;
  if(clothes?.owner!=="silvio")return;
  if(body.windCap){
    turnipCap(ctx,...body.windCap.center,body.windCap.angle,clothes.back?-1:1);
    return;
  }
  const cap=capReach(state,body),side=clothes.back?-1:1;
  if(cap.lift===0) {
    ctx.save();ctx.translate(...neck);ctx.rotate(angle);
    turnipCap(ctx,-1,-15.7,0,side);ctx.restore();return;
  }
  turnipCap(ctx,cap.point[0]-2,cap.point[1]-2,.65*cap.lift,side);
}
