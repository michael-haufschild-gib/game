import { smooth } from "../../../cast/company/drawing.js";
import { service } from "./service.js";
import { clamp,mix,rail } from "./pieces.js";
import { tenderFeet,tenderMark,transferFeet } from "./footing.js";

function rocco(s){
  const down=clamp((s.step-.33)/.65),rest=s.rest;
  const moving=mix(-106,s.x-34,down);
  const collecting=clamp(rest/.34),walking=clamp((rest-.34)/.48);
  const quiet=mix(mix(moving,s.x-13,collecting),-35,walking);
  const x=s.route===2?quiet:mix(moving,-57,rest);
  const ground=s.floor(x),call=Math.sin(Math.PI*s.answer);
  const climb=s.route===2?clamp((rest-.82)/.18)*(1-call):0;
  const {good,stiff}=transferFeet(s,x);
  const caneX=caneSite(s,x);
  const cane=[caneX,s.floor(caneX)];
  const crouch=s.step<1?5+6*Math.sin(s.step*Math.PI)+8*s.spill:0;
  const high=s.floor(-40)-27;
  const settle=mix(ground-35,high,rest);
  const seat=settle-(ground-35)+3*rest-4*climb+9*Math.sin(climb*Math.PI);
  const lean=2.7*Math.sin(s.step*Math.PI)+7*call;
  const top=[x-1+lean,ground-62+crouch+seat],hip=[x-4,ground-35+crouch+seat];
  const offered=s.invited?[s.x-25,rail(s,s.x-25)-1]:[-99,s.floor(-99)-39];
  const near=roccoHand(s,x,ground,offered,{call,collecting,walking,climb});
  return {x,ground,top,hip,good,stiff,cane,near,far:[mix(x+7,caneX,.28),cane[1]-41],
    turn:.11*s.spill+.12*climb,face:1,name:0};
}
function caneSite(s,x){
  const plant=mix(-71,-44,smooth(s.step/.48));
  const follow=smooth((s.x+46)/20)*s.step;
  const walking=mix(plant,x+24,follow);
  const planted=mix(walking,x+24,smooth(s.rest));
  if(s.route!==2)return planted;
  const boots=smooth((s.rest-.08)/.16)*(1-smooth((s.rest-.29)/.19));
  return mix(planted,63,boots);
}
function roccoHand(s,x,ground,offered,motion){
  const {call,collecting,walking,climb}=motion;
  if(!s.route)return offered;
  if(s.route===1)return [mix(x+17,-13,call),mix(ground-36,377,call)];
  if(s.rest<.34)return [mix(offered[0],s.x+1,collecting),mix(offered[1],380,collecting)];
  if(s.rest<.85)return [mix(s.x+1,-13,walking),mix(380,377,walking)];
  return [mix(-13-10*climb,-13,call),mix(377-9*climb,377,call)];
}
function agnese(s){
  const x=tenderMark(s),ground=s.floor(x);
  const r=s.route===2?clamp((s.rest-.34)/.66):s.rest;
  const a=Math.sin(s.answer*Math.PI),wake=s.route===1?a:0;
  const hx=mix(x-1,s.x-30,r),tx=mix(x-1,s.x-6-4*wake,r);
  const hip=[hx,mix(ground-36,rail(s,hx)-2,r)-3*wake];
  const top=[tx,mix(ground-65,rail(s,tx)-13,r)-21*wake];
  const restHand=[top[0]-8,top[1]-2];
  const far=s.route===1?[mix(restHand[0],hx-2,wake),mix(restHand[1],rail(s,hx)-5,wake)]:restHand;
  const offered=[s.x+16,s.floor(s.x+20)-43];
  const line=[x-12,ground-39+5*s.spill];
  const given=s.route===2?[mix(offered[0],s.x+1,clamp(s.rest/.34)),380]:offered;
  const leaving=s.route===1?[-13,377]:far;
  const arm=s.route===1?clamp(r*3):r;
  const near=s.route?[mix(given[0],leaving[0],arm),mix(given[1],leaving[1],arm)]:s.dock?offered:line;
  const [good,stiff]=tenderFeet(s,x,r);
  return {x,ground,top,hip,good,stiff,near,far:s.route?far:[x+5,ground-32],
    turn:-.23*r+.13*wake,face:-1,name:1};
}
export function castWard(s,contact){
  const pair={rocco:rocco(s),agnese:agnese(s),service:service(s)};
  if(contact)pair.rocco.near=contact;
  if(pair.service?.rocco)pair.rocco.near=pair.service.rocco;
  if(pair.service?.agnese)pair.agnese.near=pair.service.agnese;
  return pair;
}
