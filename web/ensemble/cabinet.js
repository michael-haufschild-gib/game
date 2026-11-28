import { floorAt } from "./floor.js";

// The carter keeps his palm for his wages. His other arm and shoulder have
// the cabinet until the shoe or counterpoise does the work for him.
export function cabinetBearer(area,size,regular){
  const {lift,load}=area.cabinet,x=717,y=floorAt(area.terrain,area.origin+x);
  const pad=394.5-48*lift;
  const dip=Math.max(0,(pad-y)/size+49);
  const lean=-2.3-2.2*load;
  const farX=(713-x)/size-lean;
  const farY=(pad-y)/size-dip;
  const free=Math.max(0,Math.min(1,(lift-.39)*3.1));
  const hand=[13,-35+2.5*load],far=[farX+(1.4-farX)*free,farY+(-51-farY)*free];
  const soles=[-11,9].map(dx=>[dx,(floorAt(area.terrain,area.origin+x+dx*size)-y)/size-.8]);
  return {...regular,x,y,size,facing:1,profile:1,dip,lean,hand,far,
    head:-.16-.24*load+.15*free,soles,stance:0};
}
