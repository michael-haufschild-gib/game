export function officeCompany(scene,stage,walk,passed) {
  if(scene!==55)return stage;
  stage.wicketClerk=stage.players.some(p=>p.role==="clerk");
  if(passed || walk>=1)return stage;
  const waiting=p=>p.role!=="child"&&p.role!=="clerk";
  stage.players=stage.players.filter(waiting);
  stage.objects=stage.objects.filter(p=>p.owner!=="child"&&p.owner!=="clerk");
  stage.marks=stage.marks.filter(waiting);
  return stage;
}
export function publicCounter(route){
  return route?{x:route===1?174:244,side:-1}:{x:825,side:1};
}
export function seatAtCounter(body,route){
  if(route)Object.assign(body,{stance:1,dip:route===1?7:4,lean:1.7,hand:[18,-40],head:.23});
}
