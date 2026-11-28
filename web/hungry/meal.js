const fields=["cupX","forkX","cupOnRail","forkOnRail","cup","soak","spoon","film","drop","age","drawn","measured","returned","waste","eaten","choice","handover","sharing","served","splash","spoonBay"];
function reopen(w,data,frontier){
  if(data?.version!==1 || data.fields?.length!==fields.length)return;
  w.hungry_load_begin();
  for(const [i,v] of data.fields.entries())if(!Number.isFinite(v)||!w.hungry_load_value(i,v))return;
  w.hungry_load_end(frontier);
}
export class Hungry{
  constructor(w,saved,frontier){
    this.w=w;
    if(!w.hungry_reset)return;
    w.hungry_reset();reopen(w,saved?.hungry,frontier);
    this.choice=w.hungry_read(15);
  }
  save(){
    if(!this.w.hungry_read)return;
    return {version:1,fields:fields.map((_,i)=>this.w.hungry_read(i))};
  }
  snapshot(scene){
    if(!this.w.hungry_read||![16,18].includes(scene))return null;
    const read=this.w.hungry_read;
    const data=Object.fromEntries(fields.map((key,i)=>[key,read(i)]));
    return {...data,dropX:read(21),dropY:read(22)};
  }
  tick(j,dt){
    const read=this.w.hungry_read;
    if(!read||!j.started)return;
    const at=j.trail.x-18*960;
    const window=j.scene===18&&at>-50&&at<305;
    const nearby=j.scene>=15&&j.scene<=18;
    if(!nearby && read(7)+read(8)===0)return;
    const before=read(17);
    this.w.hungry_step(dt,Number(j.findings.has(16)),Number(window));
    if(window&&before<.22&&read(17)>=.22){
      j.notify({type:"hungry",voice:"lid",strength:.53,worldX:18*960+98});
    }
    const choice=read(15);
    if(this.choice===choice)return;
    this.choice=choice;j.store();
  }
}
