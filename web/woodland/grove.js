export { woodlandKind,woodlandWords,woodlandLine } from "./voices.js";
const SITES=new Set([42,43,45,48]);
const key=["snare","hold","hem","sight","pivot","landed","roll","speed","age","shadow","band","ready","boards","choice","registered","light"];
const index=(choices)=>choices?.length===3?1+choices[2]:0;
function restingDoor(r){
  const door=r.locations?.find(room=>room.scene===48)?.machine;
  return Boolean(door?.[6]&&door[7]&&door[6]!==door[7]);
}
function remembered(data){
  return data?.version===1&&Array.isArray(data.fields)&&data.fields.length===9&&data.fields.every(Number.isFinite);
}
function remember(w,r,frontier){
  const data=r?.woodland;
  if(!remembered(data))return;
  if(data.fields[5]&&frontier===48&&!restingDoor(r))return;
  w.woodland_load_begin();
  for(const [i,n] of data.fields.entries())if(!w.woodland_load_value(i,n))return;
  const book=r.drama?.scenes?.find(row=>row.scene===45);
  w.woodland_load_end(frontier,index(book?.choices));
}
function perch(p,stage,angle){
  p.x=250;p.y=376+32*angle;
  for(const m of stage.marks)if(m.role==="child"){m.x=p.x;m.y=p.y;}
}
function boards(w){
  let mask=0;
  for(const id of [4,5])if(w.prop(id,4)===2)mask|=w.prop(id,1)<680?1:2;
  return mask;
}
function handWing(motion){
  if(motion?.scene!==45 || motion.item!=="bird" || motion.phase==="approach")return 0;
  const phase=motion.phase==="withdraw"?1-motion.progress:motion.progress;
  return Math.sin(phase*Math.PI)*.66;
}
function aftermath(j,age,at,road){
  const x=48*960+(road===1?807:898);
  if(age<.48 && at>=.48)j.notify({type:"woodland",voice:"feathers",worldX:x,strength:.72});
  if(age<1.87 && at>=1.87)j.notify({type:"woodland",voice:"murmur",worldX:x,strength:.59});
  if(age<2.15&&at>=2.15){
    const gutter=48*960+779;
    j.wet.touch(gutter,j.wet.heightAt(gutter,j.wet.surfaceY)+2,6);
  }
}
export class Woodland {
  constructor(w,saved,frontier){
    this.w=w;
    if(!w.woodland_reset)return;
    w.woodland_reset();remember(w,saved,frontier);
  }
  save(){
    if(!this.w.woodland_saved)return undefined;
    return {version:1,fields:key.slice(0,9).map((_,i)=>this.w.woodland_saved(i))};
  }
  sample(j,scene){
    const w=this.w;
    if(!w.woodland_read)return;
    if(scene===43)w.woodland_lamp(w.prop(2,1));
    if(scene===48)w.woodland_boards(boards(w),index(j.drama.book.get(45)));
  }
  tick(j,dt){
    const w=this.w;
    if(!j.started||!w.woodland_step||j.scene<41||j.scene>49)return;
    const road=index(j.drama.book.get(45));
    this.workWing=handWing(j.drama.exchange);
    if(w.woodland_read(13)!==road)w.woodland_boards(w.woodland_read(12),road);
    const age=w.woodland_read(8),caught=w.woodland_read(1);
    w.woodland_step(dt);
    if(!caught&&w.woodland_read(1))j.store();
    if(w.woodland_read(5))aftermath(j,age,w.woodland_read(8),road);
  }
  snapshot(scene){
    if(!SITES.has(scene)||!this.w.woodland_read)return null;
    const s=Object.fromEntries(key.map((name,i)=>[name,this.w.woodland_read(i)]));
    s.angles=[0,1,2].map(i=>this.w.woodland_branch(scene,i,0));
    s.velocity=[0,1,2].map(i=>this.w.woodland_branch(scene,i,1));
    return s;
  }
  dress(scene,stage){
    if(scene!==45||!this.w.woodland_read)return stage;
    const shake=this.w.woodland_branch(45,0,1),choice=index(stage.choices);
    for(const p of stage.objects){
      if(p.kind==="blanket")p.regiment=true;
      if(p.kind!=="bird")continue;
      if(choice===2)perch(p,stage,this.w.woodland_branch(45,0,0));
      const effort=this.workWing??0;
      p.parrot={wood:true,turn:(choice===1?-.16:.08)-effort*.18,beak:effort,
        spread:Math.min(.8,effort+Math.abs(shake)),grip:choice===2?1:.5};
    }
    return stage;
  }
}
