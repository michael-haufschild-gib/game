import { base } from "./geometry.js";
const cast=[["remi",1],["ilda",2],["ada",0]];
export class Calls{
  constructor(w){
    this.zones=[false,false,false];this.mask=[-1,-1];
    this.seed=Boolean(w.hearing_read?.(0));this.inside=false;
  }
  leave(){this.inside=false;this.seed=false;}
  arrival(w,x){
    let voice=null;
    for(const [role,i] of cast){
      if(i===0&&w.hearing_read(19))continue;
      const source=w.hearing_person(i,0)-base;
      const distance=Math.abs(source-x);
      if(distance>119)this.zones[i]=false;
      if(distance<72&&!this.zones[i]){
        this.zones[i]=true;voice??=role;
      }
    }
    return voice;
  }
  canvas(w,near){
    const cover=[w.hearing_read(12),w.hearing_read(13)],next=cover.map(v=>v>.78?1:v<.20?0:-1);
    let voice=null;
    for(let i=0;i<2;i++){
      if(next[i]<0||next[i]===this.mask[i])continue;
      if(this.mask[i]>=0&&near)voice=i?"ilda":"remi";
      this.mask[i]=next[i];
    }
    return voice;
  }
  walking(w,x){
    const phase=w.hearing_read(0);
    if(!phase||x<390||x>1280){this.leave();return null;}
    const entering=!this.inside;this.inside=true;
    const arriving=this.arrival(w,x);
    const changed=this.canvas(w,Math.abs(x-w.hearing_read(7))<230);
    if(this.seed){this.seed=false;return null;}
    if(phase===5)return null;
    if(entering)return phase>=3?"ada":x<866?"remi":"ilda";
    return arriving??changed;
  }
}
export function who(w,kind,room){
  if(!w.hearing_read(0))return [];
  if(kind===2206&&w.hearing_read(0)<5)return ["officer",room===30?"remi":"ilda"];
  if(w.hearing_read(0)>=3&&!w.hearing_read(19))return ["ada",kind===2206?"officer":room===30?"remi":"ilda"];
  if(kind===2205)return [room===30?"remi":"ilda","officer"];
  return ["ilda","officer"];
}
