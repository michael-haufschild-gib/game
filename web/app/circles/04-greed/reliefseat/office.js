const gate=25*960+55;
const fields=["chain","axle","velocity","credit","falling","blank","shoe","turn","tag","left","right",
  "slide","stud","trial","angle","rate","slip","slideSpeed","peak","missed","ending",
  "sit","walk","seatX","seatY","lenaX","lenaY","ireneX","ireneY","palmX","palmY","fit","broadside","returned","laundry","stool"];
const width=23;
export function inReliefSeat(x){return x>24*960+813 && x<25*960+54;}
function priorRight(s,f,status){
  if(!s || f<25)return false;
  if(f>25 || status?.legacyBefore>=25 || status?.position>gate)return true;
  const ticket=s.locations?.find(row=>row.scene===25)?.machine;
  const unworked=[.15,.24,.76,0,0,0,0];
  return Array.isArray(ticket) && ticket.length===unworked.length && ticket.some((n,i)=>Math.abs(n-unworked[i])>.0001);
}
function restored(w,row,frontier){
  if(row?.version!==1 || !Array.isArray(row.fields) || row.fields.length!==width)return false;
  w.seat_load_begin();
  for(const [i,v] of row.fields.entries())if(!Number.isFinite(v)||!w.seat_load_value(i,v))return false;
  return Boolean(w.seat_load_end(frontier));
}
export class ReliefSeat {
  constructor(w,saved,frontier,status){
    this.w=w;
    if(!w.seat_reset)return;
    w.seat_reset();
    const ok=restored(w,saved?.reliefseat,frontier);
    this.prior=Boolean(priorRight(saved,frontier,status) && (!ok||saved.reliefseat.prior===true));
    this.last=this.signals();
  }
  signals(){
    const f=this.w.seat_saved;
    return [f(3),Number(f(4)===1),f(5),f(6),f(8),f(12),f(18),f(19),f(20)];
  }
  save(){
    if(!this.w.seat_saved)return undefined;
    return {version:1,fields:fields.slice(0,width).map((_,i)=>this.w.seat_saved(i)),prior:this.prior};
  }
  gate(){return !this.w.seat_get || this.prior || this.w.seat_saved(20)?Infinity:gate;}
  snapshot(scene){
    if(!this.w.seat_get || scene<24 || scene>26)return null;
    return Object.fromEntries(fields.map((k,i)=>[k,this.w.seat_get(i)]));
  }
  threshold(j){
    if(j.trail.gate!==gate || j.scene!==25)return "";
    if(!this.w.seat_get(3))return "Irene has a clipped ticket. The fare hook on the relief counter is empty. Behind her Lena tests the standing rail with her good leg.";
    if(this.w.seat_get(4)<1)return "The drawer under the brass is empty. The patrician's chain crosses the little mouth above it on the other side of the wall.";
    if(!this.w.seat_get(5))return "Something white has caught in the drawer. On the other side of the grille the relief clerk is still asking for a number.";
    if(!this.w.seat_get(8))return "The slip has no number on it. Lena points back to the patch on the bench. “When that board went upstairs, so did my place.”";
    return "Irene waits at the heel of the plank, one hand out for her stick. Lena wants to see if the seat will hold for a whole stroke.";
  }
  tick(j,dt){
    if(!j.started || !this.last || j.scene<24 || j.scene>26)return;
    this.w.seat_step(dt);
    const next=this.signals(),last=this.last;
    if(next.every((x,i)=>x===last[i]))return;
    if(next[6]!==last[6] && next[6]){
      j.notify({type:"reliefseat",voice:"loaded-oak",worldX:24*960+this.w.seat_get(23),strength:.64});
    }
    if(next[8]!==last[8]){j.drama.limit(j);j.line(seatOutcome(next[8]));}
    this.last=next;j.store();
  }
}
export function seatOutcome(route){
  return route===1?"Lena straightens her bad leg under the common rail and gives Irene back her stick. The gentleman beside her holds his glove over a loose end of cane.":
    "The lower seat rolls with the deck. Lena sits beside Irene, gives the stick back, and pushes a loose strand into Irene’s washing basket. The clerk hangs up both charges.";
}
