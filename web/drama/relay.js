// A gift that starts with one resident and ends with another has two people
// to meet. The pending walk is part of Mara's inventory until the second hand.
import { REPERTORY } from "./repertory.js";

const routes={
  fiddle:["The usher lowers the little fiddle into Mara’s hand. The girl cups a hand beneath its bow.",
    "Carry the paper fiddle to the girl's hand"],
  lamp:["The wire handle lifts out of Silvio’s fingers. Mara can see a clean circle on the charred book.",
    "Set the prompt light on the clean circle of the book"],
};

function parcel(play, count, option) {
  const cue=play?.beats[count]?.[option];
  if(!cue?.give||cue.give===cue.role||!Object.hasOwn(play.cast,cue.give))return null;
  return {scene:play.scene,count,option,item:cue.object,from:cue.role,to:cue.give};
}
export function recoverParcel(data,book,frontier){
  const scene=data?.scene;
  if(!Number.isInteger(scene)||scene>frontier||!Number.isInteger(data.option))return null;
  const count=book.get(scene)?.length??0;
  if(data.count!==count)return null;
  return parcel(REPERTORY.get(scene),count,data.option);
}
export function collectParcel(drama,j,active) {
  if(active.mark.relay||active.mark.encore||active.mark.cold||active.mark.observation)return false;
  const count=drama.book.get(active.scene)?.length??0;
  const found=parcel(REPERTORY.get(active.scene),count,active.mark.option);
  if(!found)return false;
  drama.parcel=found;
  active.collected=true;
  j.evidence.record(active.scene,"storyActions");
  j.line(routes[found.item][0]);
  j.store();
  return true;
}
export function awaitingParcel(drama,state,scene){
  const pkg=drama.parcel;
  if(pkg?.scene!==scene)return;
  const recipient=state.players.find(p=>p.role===pkg.to);
  state.objects=state.objects.filter(o=>o.kind!==pkg.item);
  state.marks=[{id:"relay."+scene,role:pkg.to,x:recipient.touchX,y:recipient.reachY,
    option:pkg.option,relay:true,label:routes[pkg.item][1]}];
}
export function nextRecipient(drama,j){
  const pkg=drama.parcel;
  if(!pkg)return;
  const mark=drama.stage(j,pkg.scene).marks.find(m=>m.relay);
  if(mark)drama.begin(j,{scene:pkg.scene,mark});
}
