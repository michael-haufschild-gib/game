// The packing and the damaged heel have distinct positions even when Mara's
// body is large enough to cover both shoes on a narrow screen.
const linenEdge=[[-25,-1],[-22,-8],[-15,-12],[-5,-9],[6,-12],[19,-7],[25,-3],[21,0],[0,2]];
function shoe(sill,side,step,daylight) {
  const left=side==="left",packed=!daylight && step<(left?1:2);
  const settled=daylight ? step>=3 : step>=4;
  const x=sill.x+(left?-15:settled?10:16);
  const y=sill.reachY+5-(left?1:0);
  const angle=settled?0:left && step>0?-.28:left ? .08 : -.17;
  return {kind:"work-shoe",owner:"sill",side,x,y,angle,packed,part:left?"slip":"packing"};
}
function clearSill(state) {
  state.objects=state.objects.filter(o=>o.owner!=="sill" || !["shoes","slip","packing"].includes(o.kind));
}
function offeredAt(state,left,right) {
  if(state.episode==="square")return null;
  return state.performed===0?left:right;
}
export function layShoes(state) {
  if(state.episode!=="shoes" && state.episode!=="square")return state;
  const sill=state.players.find(p=>p.role==="sill"),daylight=state.episode==="square";
  const step=state.performed;
  clearSill(state);
  const left=shoe(sill,"left",step,daylight),right=shoe(sill,"right",step,daylight);
  const linen={kind:"linen-pair",owner:"sill",x:sill.x,y:sill.reachY+5};
  if(daylight && step<3)state.objects.push(linen);
  else state.objects.push(left,right);
  const offered=offeredAt(state,left,right);
  const mark=state.marks.find(m=>m.role==="sill");
  if(mark && daylight && step===2){
    mark.x=linen.x-7;mark.y=linen.y-6;
    mark.outline={x:linen.x,y:linen.y,points:linenEdge};
  }else if(mark && offered) {
    mark.x=offered.x-3;mark.y=offered.y-8;
  }
  return state;
}
