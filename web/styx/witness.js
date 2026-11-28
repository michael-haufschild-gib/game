import { hull } from "../rigging/wrath/outlines.js";

const hoodX=463,hoodY=379,restWater=396;
const unit=n=>Math.max(0,Math.min(1,n));
export const blend=(a,b,t)=>a+(b-a)*t;
export function ease(n){const u=unit(n);return u*u*(3-2*u);}

// Intersect a vertical column with the same rotated section the player sees.
// Both the passenger load and current-induced drift are in the native prop.
export function underside(boat,x){
  if(Math.abs(x-boat.x)>54)return -Infinity;
  const cs=Math.cos(boat.angle),sn=Math.sin(boat.angle);
  let bottom=-Infinity;
  const [px,py]=hull.points.at(-1);
  let lastX=boat.x+px*cs-py*sn,lastY=boat.y+px*sn+py*cs;
  for(const [lx,ly] of hull.points){
    const nextX=boat.x+lx*cs-ly*sn,nextY=boat.y+lx*sn+ly*cs;
    if((lastX<=x)!==(nextX<=x)){
      bottom=Math.max(bottom,blend(lastY,nextY,(x-lastX)/(nextX-lastX)));
    }
    lastX=nextX;lastY=nextY;
  }
  return bottom;
}
function heard(j){
  const evidence=j.drama.memory.flags;
  if(evidence.has("heard-address"))return "address";
  return evidence.has("felt-stitch")?"sleeve":"";
}
function pocket(boat,levels){
  const water=levels[2];
  const roof=Math.max(hoodY,underside(boat,hoodX));
  return {roof,water,levels,clearance:water-roof,transfer:ease((boat.x-433)/59)};
}
export function styxWitness(j,room){
  if(room.scene===28){
    const boat=room.props[3];
    if(!boat)return null;
    const levels=[423,443,463,483,503].map(x=>j.wet.heightAt(room.origin+x,restWater));
    return {...pocket(boat,levels),memory:heard(j)};
  }
  if(room.scene!==34||!room.props[6])return null;
  const witness=room.props[6];
  // The later sightline is across the channel, through the existing brick arch.
  const water=restWater+(witness.y-377)*.10;
  return {roof:hoodY,water,levels:null,clearance:water-hoodY,transfer:ease(.74-witness.angle*2.4),memory:heard(j)};
}
export function waterAt(s,x){
  if(!s.levels)return s.water;
  const u=unit((x-423)/80)*4,i=Math.min(3,Math.floor(u));
  return blend(s.levels[i],s.levels[i+1],u-i);
}
export function livingPose(s,time){
  const slack=ease((s.clearance-3)/12);
  const old=slack*(1-ease((s.transfer-.13)/.37));
  const next=slack*ease((s.transfer-.49)/.36);
  const shiver=Math.sin(time*6.2)*.47*(1-slack);
  const mx=blend(449,460,old),wx=blend(481,466,next);
  const man=[mx,waterAt(s,mx)+7-11*old+shiver];
  const woman=[wx,waterAt(s,wx)+7-11*next-shiver];
  const open=ease((s.transfer-.21)/.54)*slack;
  return {man,woman,open,old,next,slack,water:s.water,levels:s.levels,roof:s.roof,memory:s.memory};
}
