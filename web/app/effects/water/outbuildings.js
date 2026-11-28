import { immersed,vessel } from "./vessel.js";

function copperCan(slot,x,y,fill,wide,extra={}){
  const depth=(wide?14:12)*fill;
  return vessel(slot,x-(wide?15:10),x+(wide?15:10),y-3-depth,y-3,{moving:true,...extra});
}
function hearth(q){
  const id=q.idOf(1205);
  if(id===undefined)return [];
  const spoon=q.idOf(1204),x=q.x(id),y=q.y(id)+17;
  const contacts=spoon===undefined?[]:[immersed(q.x(spoon)-4,q.y(spoon)+3,7,4)];
  return [copperCan(4,x,y,.73,true,{contacts,displaces:true})];
}
function vat(_,j){
  return [copperCan(4,100,362,j.wasm.supper_read(41),true),copperCan(5,217,365,j.wasm.supper_read(42),false)];
}
function wagon(_,j,scene){
  const s=j.supper.snapshot(scene);
  if(!s?.rig)return [];
  const [a,b]=s.people;
  const can=(u,slot,amount,wide)=>copperCan(slot,a.handX+(b.handX-a.handX)*u,
    a.handY+(b.handY-a.handY)*u+(s.rig===2?28:19),amount,wide);
  if(scene===32)return s.served===1?[copperCan(4,(a.x+b.x)/2,(a.handY+b.handY)/2+11,.58,true)]:[];
  return [can(.25,4,s.copper,true),can(.74,5,s.jar,false)];
}
function vatBed(_,j,scene){
  const who=scene===44?1:2,x=who===1?169:795;
  const f=j.wasm.ashwood_read,level=f(who+4);
  const surface=409-level*32;
  const punt=immersed(x,surface+4, f(9)===who?0:58,5);
  return [vessel(4,x-44,x+44,surface,409,{inlet:.17,rate:f(who+14),contacts:[punt]})];
}
export const outbuildings=new Map([[17,hearth],[19,vat],[21,wagon],[32,wagon],[44,vatBed],[45,vatBed]]);
