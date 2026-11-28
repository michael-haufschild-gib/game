const limit=n=>Math.max(0,Math.min(1,n));
export const ease=n=>{const v=limit(n);return v*v*(3-2*v);};
const reach=(time,a,b)=>ease((time-a)/(b-a));
const mix=(x,y,t)=>x+(y-x)*t;
export const servingAge=(stamped,filled,travel)=>stamped?1.4*filled+4.9*Math.sqrt(travel):0;

export function serveAt(age){
  const take=reach(age,.15,1.4),offer=reach(age,1.5,3.2),lower=reach(age,3.55,5.1);
  const letGo=reach(age,3.4,5.3),home=reach(age,5.25,6.3);
  const meal=[mix(mix(455.3,448.8,take),435.8,offer),mix(mix(274,269.2,take),263,offer)];
  const received=[mix(435.8,423.5,lower),mix(263,272.8,lower)];
  const crumb=age<=3.45?meal:received;
  const give=[mix(meal[0],453.5,letGo),mix(meal[1],273.5,letGo)];
  const accept=[mix(mix(420.9,435.8,offer),received[0],lower),mix(mix(275.6,263,offer),received[1],lower)];
  return {give,crumb,accept:[mix(accept[0],419,home),mix(accept[1],274.7,home)],lower,offer,take};
}
export function breadHands(){
  let look;
  return (room,dt)=>{
    if(room.scene!==15 || !room.breadrace)return;
    const s=room.breadrace;
    // Livia tears the corner as the measure fills. Its loaded journey gives
    // the women time to pass it across. A cold return has the same hands.
    const age=servingAge(s.stamped,s.filled,s.travel);
    const target=s.sample?1:0;
    look=look===undefined?target:look+(target-look)*(1-Math.exp(-dt*6));
    room.breadHands={...serveAt(age),offered:s.stamped,look,meal:s,time:room.reducedMotion?0:room.time};
  };
}
