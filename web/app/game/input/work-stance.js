import { floorHeight,supportAt } from "../journey/ground.js";
import { movingFloor } from "../journey/rides.js";
import { ROOM } from "../journey/trail.js";

const offsets = [22,-22,16,-16,30,-30,10,-10];
export const bodyMode = action => action.io.wasm.actor_get(4);
export const bearing = mode => mode<=2 || mode===8;
export const needsBrace = action => action.mode!=="inspect" && action.load>.45;

function atBank(trail, x) {
  const span = supportAt(trail,x);
  if(!span)return null;
  const staticY=floorHeight(span,x);
  const native=trail.soleHeight?.(x)??staticY;
  if(span.kind===4)return native<span.waterline && native<staticY-2?native:null;
  if(span.kind===1)return native<staticY-2?native:null;
  return native;
}

function deckHeight(deck, x) {
  if(!deck || x<deck.left+2 || x>deck.right-2)return null;
  return deck.y0+(deck.y1-deck.y0)*(x-deck.left)/(deck.right-deck.left);
}

function upperQuay(action,x,y,deck,ride,bank) {
  if(ride===null || deck.type!==5 || bank===null || ![2202,2203].includes(action.kind))return null;
  const trail=action.io.stage.trail;
  const upper=floorHeight(supportAt(trail,x),x);
  return upper+10<ride && y<upper ? {x,y:upper,quay:deck}:null;
}

function where(action, x, gripY, deck) {
  const trail=action.io.stage.trail;
  if(x>trail.gate+.05 || x<42)return null;
  const bank=atBank(trail,x),ride=deckHeight(deck,x);
  const upper=upperQuay(action,x,gripY,deck,ride,bank);
  if(upper)return upper;
  if(ride!==null && (trail.supportScene>=0 || bank===null))return {x,y:ride,deck:true};
  if(bank!==null)return {x,y:bank,deck:false};
  return null;
}

function sidePlan(action,gripX,gripY) {
  const deck=movingFloor(action.io.wasm,action.room);
  const aboard=action.kind===401 && action.io.stage.trail.supportScene===action.room;
  let first;
  for(const offset of offsets){
    const place=where(action,gripX-offset*action.facing,gripY,deck);
    if(!place)continue;
    first??=place;
    if(!aboard || place.deck)return place;
  }
  return first;
}

export function possibleStance(action,localX,gripY) {
  const grip=action.room*ROOM+localX;
  const trail=action.io.stage.trail;
  if(action.room===11 && action.id===3){
    const deck=movingFloor(action.io.wasm,11),x=grip-action.facing*18;
    return {x,y:deckHeight(deck,x),deck:true};
  }
  if(!needsBrace(action))return {x:grip-action.facing*22,y:gripY+58,deck:false};
  const place=sidePlan(action,grip,gripY);
  if(place)return place;
  // A working pit can carry weight on its dry catch floor. The open river
  // cannot. Its submerged bed never becomes a standing operating point.
  const usual=grip-action.facing*22;
  const pit=supportAt(trail,usual);
  if(pit?.kind===1 && floorHeight(pit,usual)-gripY<95)return {x:usual,y:floorHeight(pit,usual),deck:false};
  return null;
}

export function walkToWork(action,x,y,loaded) {
  const stage=action.io.stage,trail=stage.trail;
  const place=possibleStance(action,x,y);
  action.noFooting=!place;
  if(!place)return false;
  if(place.quay && trail.supportScene===30){
    // The ink and chair are bolted to the upper pavement. First step off
    // the lower skiff at its shallower end before going up to their rail.
    const deck=place.quay,ends=[deck.left-4,deck.right+4];
    const gap=wx=>Math.abs(floorHeight(supportAt(trail,wx),wx)-trail.feet);
    const shore=gap(ends[0])<gap(ends[1])?ends[0]:ends[1];
    trail.walk(shore,trail.feet,0,false);
    return false;
  }
  const reach=action.room*ROOM+x-place.x;
  action.facing=Math.sign(reach)||action.facing;
  action.handOffset=reach;
  trail.walk(place.x,place.y,loaded?2:0,false);
  if(place.deck && trail.supportScene<0)stage.wasm.actor_board(action.room,place.x);
  const sameHeight=(!needsBrace(action) && !place.deck) || Math.abs(trail.feet-place.y)<8;
  return Math.abs(trail.x-place.x)<2.4 && sameHeight;
}

export function canWork(action) {
  const mode=bodyMode(action);
  if(mode===8 && needsBrace(action))return Math.abs(action.io.wasm.actor_get(2))<2;
  if(bearing(mode))return true;
  return !needsBrace(action) && [5,6,7].includes(mode);
}

export function noPurchase(action) {
  const stage=action.io.stage;
  stage.line("She needs a place for both boots before she can put her weight on it.");
  if(action.held){action.hasAim=false;action.placing=false;}
  else action.change("withdraw");
}
