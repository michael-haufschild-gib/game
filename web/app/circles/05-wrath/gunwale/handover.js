import { clamp,mix,pin } from "./pieces.js";
const blend=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
export function carryBasket(s){
  const receive=pin(s,110,-16),inWell=pin(s,78,4),out=pin(s,113,-15);
  if(s.route!==2)return receive;
  const a=s.after;
  if(a<.22)return blend(receive,inWell,clamp(a/.22));
  if(a<.40)return inWell;
  if(a<.62)return blend(inWell,out,clamp((a-.4)/.22));
  const raised=Math.sin(s.stroke*Math.PI/1.45)*6;
  return blend(out,[143,389-raised],clamp((a-.62)/.38));
}
export function bailing(s){
  const lift=clamp((s.after-.18)/.25),empty=clamp((s.after-.43)/.21);
  const down=pin(s,74,11),shoulder=pin(s,97,-18),lip=pin(s,119,2);
  const hand=empty?blend(shoulder,lip,empty):blend(down,shoulder,lift);
  return {hand,tilt:.1+1.4*empty,stream:empty*(1-empty)*4};
}
export function collect(s,pose,hands){
  const a=s.after;
  if(s.route===0){
    if(s.seen)pose[1].far=pin(s,110,-16);
    return;
  }
  if(s.route===1){
    const scoop=bailing(s),oar=clamp((a-.61)/.29);
    pose[1].hand=blend(scoop.hand,hands.starboard.grip,oar);
    return;
  }
  const double=clamp((a-.63)/.28),basket=hands.basketHand;
  pose[1].hand=blend(pin(s,74,10),[basket[0]+11,basket[1]+3],double);
  pose[1].far=blend(basket,[pose[1].x-9,pose[1].feet-40],double);
  const cork=pin(s,74,10);
  const from=pin(s,30,-12),seat=clamp((a-.17)/.27);
  pose[0].hand=blend(blend(from,cork,seat),[basket[0]-12,basket[1]+2],double);
}
