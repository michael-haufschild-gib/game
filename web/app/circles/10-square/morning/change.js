const join=63*960;
const fields=[0,1,2];

function stateFields(row,length){
  return Array.isArray(row) && row.length===length && row.every(Number.isFinite) && Number.isInteger(row[0]);
}

function reopen(w,record,frontier,position){
  w.morning_restore(0,0,0);
  w.morning_yard_restore(0,0,0,0);
  if(frontier<63)return;
  if(record?.version===1 && stateFields(record.drum,3) && w.morning_restore(...record.drum)){
    if(stateFields(record.yard,4))w.morning_yard_restore(...record.yard);
    return;
  }
  // Older printings already on the kerb must retain the street they reached.
  if(position>=join){
    w.morning_restore(3,Math.fround(Math.PI),0);
    w.morning_yard_restore(11,0,Math.fround(.89),0);
  }
}

export class Morning {
  constructor(w,record,frontier,status){
    this.w=w;
    if(!w.morning_restore)return;
    this.printed=frontier>=63;
    reopen(w,record?.morning,frontier,status.position);
    this.treads=fields.map(i=>w.morning_get(3+i));
    this.radius=w.morning_get(6);
  }
  tick(j,dt){
    if(!this.treads || !j.started || !j.findings.has(62))return;
    this.printed=true;
    const w=this.w,before=w.morning_get(0);
    if(j.scene<62 && !w.morning_get(2))return;
    w.morning_step(dt,1);
    const released=w.morning_get(0);
    if(released!==before)j.notify({type:"morning",voice:"drum",worldX:join+this.treads[before],strength:.37});
  }
  save(){
    if(!this.printed || !this.treads)return undefined;
    return {version:1,drum:fields.map(i=>this.w.morning_get(i)),yard:[0,1,2,3].map(i=>this.w.morning_yard(i))};
  }
  snapshot(scene){
    if((scene!==62 && scene!==63)||!this.treads)return null;
    return {seam:join-scene*960,yard:Array.from({length:13},(_,i)=>this.w.morning_yard(i)),
      notch:this.w.morning_get(0),angle:this.w.morning_get(1),
      speed:this.w.morning_get(2),treads:this.treads,radius:this.radius};
  }
}
