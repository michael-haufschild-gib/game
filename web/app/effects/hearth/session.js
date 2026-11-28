import { localWind } from "../airborne/sources.js";
import { GasField } from "./field.js";
import { loadMouthMaterials } from "./materials.js";
import { mouthFor } from "./mouths.js";
import { eastGrate,mouthBounds } from "./paint.js";

// Copper range, bakehouse, grill, assay furnace and ash-wood hearth.
const charge=[.84,.72,.90,.96,.77];
function near(m,origin,view,pad){
  const w=view.w??960,x=view.x??view.center-w/2;
  const y=view.y??0,h=view.h??540;
  const [bx,by,bw,bh]=mouthBounds(m);
  return origin+bx+bw>=x-pad && origin+bx<=x+w+pad && by+bh>=y-pad && by<=y+h+pad;
}
function supplied(room){return room.roofseam?.phase===7?room.roofseam.heat:0;}
function project(room,field,grate,visible){
  if(grate){
    room.grateFire=field.heat;
    if(visible && supplied(room)>0)room.grateGas=field.image();
  }else{
    room.firebox=field.heat;
    if(visible)room.fireboxGas=field.image();
  }
}

export class HearthSession{
  constructor(w){this.w=w;this.fields=[];this.ready=false;this.retry=0;}
  lining(time){
    if(this.ready || this.stock || time<this.retry)return this.ready;
    this.retry=time+3;
    this.stock=loadMouthMaterials().then(ok=>{this.ready=ok;},()=>{}).finally(()=>{this.stock=null;});
    return this.ready;
  }
  fire(room,m,state,view,grate){
    const feed=grate?supplied(room):charge[m.slot];
    const extent=grate?66:254,origin=room.origin??room.scene*960;
    if(!near(m,origin,view,extent))return;
    const draft=localWind(room,origin+m.x)/36;
    const field=this.fields[m.slot]??=new GasField(this.w,m.slot,feed,draft);
    field.step(feed,draft,state.dt??0,state.reducedMotion);
    const mounted=grate || this.lining(state.time??0);
    project(room,field,grate,mounted && near(m,origin,view,4));
  }
  prepare(state,view){
    if(!this.w.hearth_install)return;
    for(const room of state.locations??[state]){
      // A reused snapshot can be panned out of range or lose its fire.
      room.firebox=null;room.grateFire=null;room.fireboxGas=null;room.grateGas=null;
      const mouth=mouthFor(room.scene);
      if(mouth)this.fire(room,mouth,state,view,false);
      if(room.scene===14 && room.roofseam)this.fire(room,eastGrate,state,view,true);
      if(room.scene===state.scene){
        state.firebox=room.firebox;state.grateFire=room.grateFire;
      }
    }
  }
}
