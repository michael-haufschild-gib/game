import { gasPosition,mouthFor } from "./mouths.js";
import { eastGrate } from "./paint.js";

// An occasional settling coal is heard from its physical bed. An iron bar
// blocks our view of a flame without silencing the coal on the far side.
export function hearCoals(rooms,listener){
  let best=null,weight=0;
  function listen(x,heat,size){
    if(!heat?.bedPower)return;
    const gain=size*Math.min(1,Math.sqrt(heat.bedPower)*3.4);
    const power=gain/(1+((x-listener)/165)**2);
    if(power<=.019 || power<=weight)return;
    best={x,gain};weight=power;
  }
  for(const room of rooms){
    const origin=room.origin??room.scene*960;
    const m=mouthFor(room.scene);
    if(m && room.firebox)listen(origin+gasPosition(m,.5,.92)[0],room.firebox,.29);
    if(room.grateFire)listen(origin+eastGrate.x+eastGrate.width/2,room.grateFire,.13);
  }
  return best;
}
