import { custodian } from "../../../scenery/practicals/prompt/custody.js";
const keys=["side","wet","bend","exposure","kitchen","caught","cold","visits","bears","fall","held","comb","morning","parallax","handLight"];
const fields=6;
function savedSheet(r) {
  const data=r?.daylight;
  if(data?.version!==1||!Array.isArray(data.fields)||data.fields.length!==fields)return;
  if(!data.fields.every(Number.isFinite)||![0,61,62].includes(data.fields[0]))return;
  return data.fields;
}
function restore(w,r,frontier,position) {
  const data=savedSheet(r);
  if(!data)return;
  const [side,...sheet]=data;
  const x=position-side*960;
  const occupied=side&&x>=185&&x<=793?side:0;
  w.daylight_load_begin();
  for(const [i,n] of [occupied,...sheet].entries())if(!w.daylight_load_value(i,n))return;
  w.daylight_load_end(frontier);
}
export class Daylight {
  constructor(w,r,frontier,status) {
    this.w=w;
    if(!w.daylight_reset)return;
    w.daylight_reset();restore(w,r,frontier,status.position);w.daylight_recover(frontier);
    this.bearing=false;this.hadHand=false;this.lastVisits=w.daylight_get(7);
    this.resumeSide=w.daylight_get(0)||null;
  }
  save() {
    if(!this.w.daylight_saved)return undefined;
    return {version:1,fields:Array.from({length:fields},(_,i)=>this.w.daylight_saved(i))};
  }
  tick(j) {
    const w=this.w;
    if(!w.daylight_sync)return;
    w.daylight_sync(j.scene,Number(j.kitchenExtinguished));
    w.daylight_hand_light(heldLight(j));
    if(this.resumeSide===j.scene){j.line(resumed(w));this.resumeSide=null;}
    const held=Boolean(w.daylight_get(10)),bearing=Boolean(w.daylight_get(8)),visits=w.daylight_get(7);
    if(w.daylight_get(0)===61&&((this.hadHand&&!held)||(bearing&&!this.bearing))){
      j.notify({type:"daylight",voice:"proof",area:61,worldX:61*960+581,strength:.40});
    }
    if((visits&4)&&!(this.lastVisits&4)){
      j.line("Grey light lies in the dent. Mara moves her head. The little nail and the empty hook come apart again.");
      j.store();
    }
    this.hadHand=held;this.bearing=bearing;this.lastVisits=visits;
  }
  snapshot(scene) {
    const w=this.w;
    if(!w.daylight_get||!(scene===61||scene===62))return null;
    const s=Object.fromEntries(keys.map((key,i)=>[key,w.daylight_get(i)]));
    s.inside=s.side===scene;
    if(s.inside&&scene===61)s.points=Array.from({length:9},(_,i)=>[w.daylight_point(i,0),w.daylight_point(i,1)]);
    return s;
  }
}
function resumed(w){
  if(w.daylight_get(6))return "The spoon is where it fell. Grey light reaches the worn boards beneath the little table.";
  return w.daylight_get(5)?"The proof is resting on the bent hook. The rest of the line runs up to the wax.":
    "The felt is cold against the back of the comb. The kitchen glass stands above the service boards.";
}
function heldLight(j){
  if(j.scene!==61||j.promptDocked||!j.started)return 0;
  const who=custodian(j.drama);
  const x=who==="mara"?j.trail.x:who==="silvio"?j.guide.x:Infinity;
  return .36*Math.max(0,1-Math.abs(x-61*960-333)/126);
}
