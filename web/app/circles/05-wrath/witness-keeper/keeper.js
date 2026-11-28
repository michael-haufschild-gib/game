import { floorAt } from "../../../cast/ensemble/floor.js";
import { atWork } from "./body.js";
import { openedPrint,quay,smooth,start } from "./print.js";

const origin=34*960;
const elsewhere="Ada lifts the oilskin edge. The blue underneath buckles towards the four fingers. She holds it open for Neri’s answer.";
const unit=v=>Number.isFinite(v) && v>=0 && v<=1;
function pastFooting(saved,beat){
  if(!beat)return start;
  const x=saved?.version===1?saved.quayX:null;
  return Number.isFinite(x) && x>=start && x<=quay?x:quay;
}
function filedPrint(j){
  return j.findings.has(34) && j.wasm.deposition_value(0)===3;
}
function keptRemoval(p){
  if(!p || !unit(p.progress) || !Number.isFinite(p.x) || !Number.isFinite(p.y))return null;
  return Math.abs(p.x-649)<=55 && Math.abs(p.y-365)<=50?{progress:p.progress,x:p.x,y:p.y}:null;
}
function readContact(j){
  const a=j.input.action;
  if(a?.room!==34 || a.id!==4 || a.phase!=="withdraw")return null;
  const prior=j.rooms.active;
  j.rooms.select(34);
  const p=a.pose();
  j.rooms.select(prior);
  return {progress:a.progress,x:p.handWorldX-origin,y:p.handY};
}
function foldAt(beat,turn){
  const reaching=turn?.scene===34 && turn.mark.role==="ada" && turn.phase==="reach" && !turn.mark.observation;
  const work=reaching?smooth(turn.progress):0;
  if(beat===0)return -.62*work;
  if(beat===2)return -.62+1.6*work;
  return beat>=3 ? .98 : -.62;
}
function waiting(turn){
  const reach=turn?.room===34 && turn.id===4 && turn.phase==="reach"?smooth(turn.progress):0;
  return {near:{x:677-21*reach,y:378-13*reach},far:{x:693-23*reach,y:364-9*reach}};
}
function offer(stage,hem){
  const spot={x:hem.near.x,y:hem.near.y,palmSide:-1,outline:hem.outline};
  for(const m of stage.marks)if(m.role==="ada")Object.assign(m,spot);
  if(stage.performed===1)stage.marks.push({...spot,id:"tune.held-print",role:"ada",option:-1,
    label:"Trace the crease while Neri holds the spoon",observation:elsewhere,quiet:true});
}

export class WitnessKeeper{
  constructor(record,beat){
    const s=record?.jettyvoices;
    this.x=pastFooting(s,beat);
    this.filed=record?.deposition?.[0]===3 || beat>0;
    this.removal=!beat && this.filed && s?.version===1?keptRemoval(s.unclip):null;
    this.travel=0;
  }
  save(){
    if(!this.filed)return {};
    return this.removal?{quayX:this.x,unclip:{...this.removal}}:{quayX:this.x};
  }
  unclip(j,dt){
    const live=readContact(j);
    if(live)this.removal=live;
    else if(this.removal)this.removal.progress+=dt/.25;
    if(this.removal?.progress>=1)this.removal=null;
  }
  tick(j,dt,beat){
    if(j.scene!==34 && Math.abs(j.trail.camera-origin-480)>560+j.trail.width/2)return;
    this.filed=filedPrint(j);
    if(!this.filed)return;
    this.unclip(j,dt);
    const turn=j.drama.exchange??j.drama.pointer?.target;
    const held=turn?.scene===34 && turn.mark.role==="ada";
    const taking=held || !beat || this.x>=quay;
    this.x=Math.min(quay,this.x+(taking?0:dt*47));
    this.travel+=(Number(!taking)-this.travel)*Math.min(1,dt*15);
  }
  block(j,stage){
    const ada=stage.players.find(p=>p.role==="ada");
    if(!ada)return;
    stage.objects=stage.objects.filter(o=>o.kind!=="towel");
    const floor=j.trail.terrain(34),feet=floorAt(floor,origin+this.x);
    const beat=stage.performed,fold=foldAt(beat,j.drama.exchange);
    const hem=filedPrint(j)?openedPrint(this.x,feet,fold,readContact(j)??this.removal):null;
    atWork(ada,floor,this.x,hem??waiting(j.input.action),this.travel,!hem);
    if(!hem)return;
    stage.witnessPrint=hem;
    offer(stage,hem);
  }
}
