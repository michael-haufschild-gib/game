import { restoreBook } from "../../../game/drama/repertory.js";
import { boardHit,clamp,fields } from "./geometry.js";
import { littlePlayer,lookAtPlayer,seatsOnTape } from "./visiting.js";
import { dressPit } from "./blocking.js";
import { refold,seatFolds } from "./seat.js";
import { PaperReach,TreadTurn } from "./turn.js";

function acted(saved,frontier){
  if(frontier<6)return 0;
  return restoreBook(saved?.drama).get(6)?.length??0;
}
function recover(w,saved,frontier){
  const beat=acted(saved,frontier);
  const prior=saved?.paperorchestra;
  const valid=prior?.version===1 && prior.beat===beat && frontier>=6;
  const {lift=-1,speed=0,shelf=0,fold=null}=valid?prior:{};
  w.orchestra_restore(beat,lift,speed,shelf);
  return {beat,fold:[0,1].includes(fold)?fold:null};
}
function inHand(turn){return turn instanceof TreadTurn&&turn.phase==="work"?turn:null;}
export class PaperOrchestra{
  constructor(w,saved,frontier){
    this.w=w;
    Object.assign(this,recover(w,saved,frontier));
    this.data=fields(w);this.clock=0;this.downbeat=2;this.arrival=this.beat>0?1:0;
  }
  save(){
    const [lift,speed,,shelf]=this.data;
    return {version:1,beat:this.beat,lift,speed,shelf,fold:this.fold};
  }
  tick(j,dt){
    this.notify=j.notify;this.clock+=dt;
    if(j.scene===6 && j.findings.has(6))this.arrival=Math.min(1,this.arrival+dt*1.5);
    const beat=j.drama.book.get(6)?.length??0;
    if(beat===2&&this.beat===1)this.downbeat=0;
    this.beat=beat;this.downbeat=Math.min(2,this.downbeat+dt);
    this.swing(j.scene,dt,inHand(j.drama.exchange));
  }
  swing(scene,dt,work){
    if(!work && scene!==6 && this.data[1]===0)return;
    const brace=work && !work.closing && !work.mark.peek;
    this.w.orchestra_step(dt,work?.target??-1,Number(Boolean(brace)));
    this.data=fields(this.w);
  }
  sound(voice,worldX){this.notify?.({type:"paperorchestra",voice,strength:.65,worldX});}
  dress(j,scene,state){
    if(scene===2)seatFolds(state,this,j);
    if(scene===6){dressPit(state,this);seatsOnTape(state,this.data);state.orchestra=this.data;state.downbeat=this.downbeat;}
  }
  hit(j,scene,state,x,y,r){
    if(scene!==6 || !state.marks.length)return undefined;
    const first=state.marks[0];
    if(first.tread){
      const mark=boardHit(first,x,y,r,this.data);
      if(mark)return {scene,mark};
    }
    const player=littlePlayer(state,x,y,r,this.data);
    if(player)return {scene,mark:player};
    return undefined;
  }
  exchange(j,scene,mark){
    if(scene!==6)return null;
    if(mark.tread)return new TreadTurn(j.trail,mark,this);
    return new PaperReach(j.trail,scene,mark);
  }
  press(j,p){
    if(!p.target.mark.tread)return;
    j.drama.begin(j,p.target);
    p.tread=j.drama.exchange;p.initial=this.data[0];j.drama.pointer=p;
  }
  drag(j,x,y){
    const p=j.drama.pointer;
    if(!p?.tread)return false;
    const sign=p.target.mark.side==="line"?1:-1;
    const delta=(y-p.y)*sign;
    if(Math.abs(delta)>7)p.guiding=true;
    if(p.guiding&&!p.tread.mark.peek)p.tread.target=clamp(p.initial+delta/64);
    return true;
  }
  release(j,p,x,y){
    if(!p.tread)return false;
    if(p.tread!==j.drama.exchange||p.tread.applied||p.tread.mark.peek)return true;
    this.dragPosition(j,p,x,y);
    if(p.guiding&&Math.abs(p.tread.target-Number(!p.tread.closing))>.045){
      j.drama.cancel(j);
      j.line("The loose end settles under its own weight. The girl draws her fingers clear of the rebate.");
    }
    return true;
  }
  dragPosition(j,p,x,y){
    j.drama.pointer=p;
    this.drag(j,x,y);
    j.drama.pointer=null;
  }
  refold(j,active){
    if(active.mark.peek){
      j.line("A pale knee shows through the crack. The girl still has the card that props it open. “Wait. He hasn’t counted my seat.”");
      j.input.focus=-1;return true;
    }
    return lookAtPlayer(j,active)||refold(this,j,active);
  }
}
