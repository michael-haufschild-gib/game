import { field,fields,savedFields } from "./fields.js";
import { rowLine } from "./words.js";
const chase=60*960+857,street=54*960+941;
const locations=new Set([53,54,60,63]);
function load(w,row,frontier){
  if(row?.version!==1||!Array.isArray(row.fields))return false;
  if(![savedFields,savedFields+1].includes(row.fields.length))return false;
  w.door_load_begin();
  for(const [i,v] of row.fields.entries())if(!Number.isFinite(v)||!w.door_load_value(i,v))return false;
  return Boolean(w.door_load_end(frontier));
}
function earlier(mark,frontier,status){
  const scene=Math.floor(mark/960);
  return frontier>scene+1 || status?.legacyBefore>scene || (frontier>=scene && status?.position>mark);
}
function prior(save,row,valid,frontier,status){
  return [street,chase].map((x,i)=>Boolean(save)&&earlier(x,frontier,status)&&(!valid||row.prior?.[i]===true));
}
const customers=[
  "There is one address on the bill. Viola has her order at the oxblood door. Beyond it, Mino’s half-door stands open over an empty ticking.",
  "Viola has brought her cut end. An unbroken strand of straw still crosses the letter slot at the low blue door.",
  "Mino has brought his bale tie. At the red door Viola’s thumb is holding down the back of a customer end.",
];
function publication(read){
  if(read(field.route)===2)return "The torn bill hangs under two brass pins. On the apron the printer can give his correction its own date.";
  if(read(field.route)===1)return read(field.posts)?"There is one folded address under Mara’s belt. Only one door has opened its new sheet.":"Two new addresses came off the press in separate door sheets. Both letter slots are still empty.";
  return "The printer stands between the two narrow forms and the broad public apron. The people at the doors will keep the edition he puts out.";
}
export class TwoDoors{
  constructor(w,saved,frontier,status){
    this.w=w;if(!w.door_reset)return;
    w.door_reset();const row=saved?.twoDoors;const valid=load(w,row,frontier);
    this.prior=prior(saved,row,valid,frontier,status);this.revision=w.door_read(field.revision);
  }
  save(){
    if(!this.prior)return undefined;
    return {version:1,prior:this.prior.slice(),fields:Array.from({length:savedFields+1},(_,i)=>this.w.door_saved(i))};
  }
  gate(){
    if(!this.prior)return Infinity;
    if(!this.prior[0]&&!this.w.door_read(field.resolved))return street;
    return !this.prior[1]&&!this.w.door_read(field.sealed)?chase:Infinity;
  }
  snapshot(scene){
    if(!this.prior)return null;
    if(!locations.has(scene)&&!this.w.door_read(field.carried))return null;
    this.frame??=Object.fromEntries(fields.map((k,i)=>[k,this.w.door_read(i)]));
    return this.frame;
  }
  tick(j,dt){
    if(!this.prior||!j.started)return;
    const f=this.w.door_read;
    if(j.scene<53&&!f(field.marks))return;
    this.w.door_step(dt,Number(j.findings.has(54)),Number(j.findings.has(55)));
    this.frame=null;
    if(this.revision===f(field.revision))return;
    this.revision=f(field.revision);
    const what=f(field.event),x=j.trail.x;
    if(what===2)j.notify({type:"twodoors",voice:"seam",strength:.54,worldX:x});
    if(what===10||what===6)j.notify({type:"twodoors",voice:"straw",strength:.65,worldX:x});
    if(f(field.sealed))j.line(rowLine(f));
    j.drama.limit(j);j.store();
  }
  threshold(j){
    const f=this.w.door_read;
    if(j.trail.gate===chase)return "Two names are still loose in the small chase. The shop knows which doors received straw and who was last seen at the rail.";
    if(j.trail.gate!==street)return "";
    if(f(field.marks)<3)return customers[f(field.marks)];
    if(!f(field.paired))return "The two customer ends have come back to the printer. He still has the street and city impressions under the first press.";
    if(!f(field.joined))return "The two neighbours have a broken edge apiece. The press beds can print a perfect copy of a false address.";
    return publication(f);
  }
}
