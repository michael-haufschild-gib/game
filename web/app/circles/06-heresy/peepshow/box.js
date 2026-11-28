const origin=40*960,edge=origin+956;
function inherited(saved,frontier,status) {
  return Boolean(saved && (frontier>40 || status?.position>edge || status?.legacyBefore>40));
}
function restore(w,saved,frontier,status) {
  if(!w.peep_reset)return true;
  w.peep_reset();
  const past=inherited(saved,frontier,status),record=saved?.peepshow;
  if(record?.version!==1 || !Array.isArray(record.fields) || record.fields.length!==4)return past;
  if(!record.fields.every(Number.isFinite) || !w.peep_restore(...record.fields,frontier))return past;
  return past && record.prior===true;
}
function spoken(j,seen,trial,old) {
  if(old[1]!==trial && trial===4) {
    const touch=j.drama.memory.gifts.get("hat");
    const hand=touch && touch!=="silvio"?"His fingers find the dent in his hair where the brim used to be.":"His fingers close on the brim.";
    j.line("The glass sounds against the stand. Silvio stops. "+hand+" “That was all the room I wanted.” Through the opening one hand is trying to turn the other palm up.");
  } else if(old[0]!==seen && seen===2) {
    j.line("Two hands show under the crossing. The smaller one keeps closing. Mara holds the leather just there. The councillor has put away his handkerchief again.");
  } else if(old[0]!==seen && seen===1) {
    j.line("From the worn place Mara can see the councillor and the boat. The lower planks look empty. The leather will travel a little farther along the brass.");
  }
}
export class PromptBox {
  constructor(w,saved,frontier,status) {
    this.w=w;
    this.prior=restore(w,saved,frontier,status);
    this.last=w.peep_get?[w.peep_get(2),w.peep_get(3),w.peep_get(6)]:null;
  }
  save() {
    if(!this.w.peep_saved)return undefined;
    return {version:1,prior:this.prior,fields:[0,1,2,3].map(this.w.peep_saved)};
  }
  gate(){return this.prior || !this.last || this.w.peep_get(3)===4?Infinity:edge;}
  guide(j) {
    if(!this.last || j.drama.finished(41) || j.drama.cutover>41 || j.trail.x<origin+723 || j.trail.x>edge+170)return null;
    return [origin+774,origin+838,origin+866,origin+866,null][this.w.peep_get(3)];
  }
  tick(j,dt) {
    if(!j.started || !this.last || j.trail.x<origin+691 || j.trail.x>edge+175)return;
    this.w.peep_step(dt);
    const f=this.w.peep_get,next=[f(2),f(3),f(6)];
    if(next[2]!==this.last[2])j.notify({type:"peepshow",voice:"goblet",worldX:origin+808,strength:f(7)});
    if(next[0]!==this.last[0] || next[1]!==this.last[1]) {
      spoken(j,next[0],next[1],this.last);
      j.drama.limit(j);j.store();
    }
    this.last=next;
  }
  snapshot(scene) {
    if(scene!==40 || !this.last)return null;
    const f=this.w.peep_get;
    return {rest:f(0),free:Boolean(f(1)),seen:f(2),trial:f(3),angle:f(4),glass:f(5),
      eye:f(8),hands:[f(9),f(10)],count:f(11),passenger:f(12),boat:f(13)};
  }
  threshold(j) {
    if(this.gate()!==j.trail.gate || j.scene!==40 || !Number.isFinite(this.gate()))return "";
    const s=this.snapshot(40);
    if(s.seen<2)return "The clerk has marked one heel inside the box. From the dark place on the brass cheek rest he has drawn an empty walk under the boat.";
    if(!s.free)return "Mara heard the board turn under her. The glass on the stand stayed quiet. A bit of green baize lies between the two.";
    return "Mara makes room on the loose board. Silvio feels for the old mark with the heel of one shoe.";
  }
}
