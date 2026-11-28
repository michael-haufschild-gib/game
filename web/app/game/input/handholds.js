import { hookGrip,pullsReturn,sumpGrip } from "../../circles/01-limbo/apparatus/sump-purchase.js";
import { turnArm,upperArmGrip } from "../../circles/01-limbo/apparatus/usher-arm.js";
import { matingHandhold } from "../../scenery/kit/mating.js";
import { braceGrip } from "../../circles/01-limbo/apparatus/carpenter-layout.js";
import { treacheryReach } from "../../circles/09-treachery/apparatus/handling.js";
import { heresyReach } from "../../circles/06-heresy/apparatus/handling.js";
import { lustReach } from "../../circles/02-lust/apparatus/anchors.js";
import { foregroundBelt } from "../../circles/02-lust/apparatus/drum-drive.js";
import { pickState } from "./pick-state.js";
import { propsOf } from "../journey/machine.js";
import { ROOM } from "../journey/trail.js";
import { paintedDistance } from "../journey/painted-fittings.js";
import { panEar,weighingFront } from "../../circles/04-greed/weighing/geometry.js";
import { inkFront } from "../../circles/08-fraud/forged-ink/geometry.js";
import { oilskinFront } from "../../circles/03-gluttony/mouths/catch.js";
import { plasterFront,plasterGrip } from "../../circles/07-violence/plaster-hands/contact.js";
import { witnessFront } from "../../circles/05-wrath/witness-lantern/reading.js";
import { balanceGrip,basketGrip,breadFront } from "../../circles/03-gluttony/breadrace/surfaces.js";

const handrail=p=>({x:p.x+25,y:p.y-20,rigged:false});
const pageTail=p=>({x:p.x-23,y:381-(p.y-298)*.55});
const foreground=new Map([[13,foregroundBelt],[15,breadFront],[18,oilskinFront],[21,weighingFront],[34,witnessFront],[43,plasterFront],[51,inkFront]]);
const grips={
  2:{6:handrail},3:{0:braceGrip,1:braceGrip},4:{0:hookGrip,2:sumpGrip,6:handrail},5:{0:upperArmGrip},
  15:{0:basketGrip,1:basketGrip,12:balanceGrip},21:{0:panEar,1:panEar},47:{3:p=>({x:p.x+13,y:p.y-9})},51:{0:pageTail,1:pageTail},
};
function houseGrip(scene,p) {
  if(scene>=35 && scene<=41)return heresyReach(scene,p);
  if(scene>=56 && scene<=62)return treacheryReach(scene,p);
  return lustReach(scene,p);
}
export function handhold(scene, p) {
  const grip=plasterGrip(scene,p)??matingHandhold(scene,p)??grips[scene]?.[p.id]?.(p)??houseGrip(scene,p);
  return { ...grip, rigged: grip.rigged ?? (Math.hypot(grip.x-p.x,grip.y-p.y)>.5) };
}

export function reachableGrip(trail,scene,prop) {
  return scene*ROOM+handhold(scene,prop).x-22<=trail.gate;
}

function nearerControl(hit, prior) {
  if (!prior || Math.abs(hit.distance - prior.distance) > 0.25) return !prior || hit.distance < prior.distance;
  const rank = [0, 2, 1, 3];
  return rank[hit.prop.handle] >= rank[prior.prop.handle];
}

export function hitProp(wasm, scene, x, y, radius, journey) {
  const props=propsOf(wasm);
  const state=pickState(wasm,scene,journey);
  const covered=foreground.get(scene)?.(state,props,x,y);
  if(covered)return surfaceHit(state,covered,props,x,y,radius);
  const hits=[];
  for (const prop of props) {
    if (!prop.visible) continue;
    const hit=surfaceHit(state,prop,props,x,y,radius);
    if(hit.distance>radius)continue;
    const rank=(hit.viaBody?0:2)+Number(prop.interactive);
    if(nearerControl(hit,hits[rank]))hits[rank]=hit;
  }
  return hits[3]??hits[2]??hits[1]??hits[0]??null;
}

function surfaceHit(state,prop,props,x,y,radius) {
  const grip=handhold(state.scene,prop);
  const end=prop.kind===300?Infinity:Math.hypot(prop.x-x,prop.y-y),hand=Math.hypot(grip.x-x,grip.y-y);
  const viaTail=grip.rigged && (hand<end || pullsReturn(state.scene,prop,x,y));
  const near=Math.min(end,hand),viaBody=near>radius;
  const distance=viaBody?Math.max(0,paintedDistance(state,prop,props,grip,x,y)):near;
  return {prop,distance,viaTail,viaBody};
}

export function cursorTarget(scene, p, x, y) {
  if(scene===5 && p.base.kind===24)return turnArm(p,x,y);
  const dx = x - p.x;
  const dy = y - p.y;
  if (!p.viaTail) return { x: p.base.x + dx, y: p.base.y + dy };
  const home = handhold(scene, p.base);
  const gain = handhold(scene, { ...p.base, y: p.base.y + 0.1 });
  const cross = (gain.y - home.y) / 0.1;
  return { x: p.base.x + dx, y: p.base.y + (Math.abs(cross) > 0.08 ? dy / cross : dy) };
}
