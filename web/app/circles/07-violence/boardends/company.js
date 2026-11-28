import { beatAt,carried,gesture,remark,sourceRests,SILL,PRESS,WIDTH } from "./score.js";
import { inArms,pieces,transported } from "./load.js";
import { easternPalm,girlAt } from "./girl.js";
import { BoardTurn } from "./turn.js";
import { reopenEnds } from "./checkpoint.js";

function recovery(from,rests,girl){
  const to={1:0,3:2,6:5}[from],m=gesture(to,rests,girl);
  return {...m,id:"boardends.return."+from,boardFrom:from,boardTo:to,
    label:from===6?"Give the two ends back to the girl":"Set the board back on its original cradle"};
}
function plain(stage){
  stage.objects=stage.objects.filter(o=>o.kind!=="board");
  if(stage.extra==="paired")stage.extra=null;
}
function needsSupport(n,x){
  if(n===1 || n===3)return x<588 || x>751;
  return n===6 && (x<799 || x>930);
}
export class BoardEnds {
  constructor(w,raw){
    this.w=w;this.raw=raw;this.bound=false;this.girl=809;this.travelling=false;
  }
  bind(j){
    if(this.bound || !this.w.boardends_restore)return;
    Object.assign(this,reopenEnds(j,this.raw));
    this.placeGirl();this.bound=true;
  }
  placeGirl(){
    this.girl=this.phase>=6?845:809;
    if(this.phase===5 && this.raw?.phase===5 && Number.isFinite(this.raw.girl))
      this.girl=Math.min(845,Math.max(809,this.raw.girl));
  }
  save(){
    if(!this.bound)return this.raw;
    return this.phase>0 || this.witness?{version:1,phase:this.phase,girl:this.girl}:undefined;
  }
  get phase(){return this.w.boardends_state?.()??0;}
  rests(j){
    if(!this.restPair && j.rooms.retainedMeter(SILL,3))this.restPair=sourceRests(j);
    return this.restPair??sourceRests(j);
  }
  tick(j,dt){
    this.bind(j);
    this.secureDeparture(j);
    if(this.undo){
      this.undo.progress=Math.max(0,this.undo.progress-2.8*dt);
      if(!this.undo.progress)this.undo=null;
    }
    if(!this.witness && !this.unknown && j.scene===SILL)this.witness=j.rooms.retainedMeter(SILL,3)>0;
    const n=this.phase,target=n<5?809:845;
    const distance=target-this.girl;
    this.travelling=Math.abs(distance)>.04 && j.scene===SILL;
    if(this.travelling)this.girl+=Math.sign(distance)*Math.min(Math.abs(distance),dt*(n===5?21:32));
  }
  secureDeparture(j){
    if(j.scene!==SILL || j.drama.exchange instanceof BoardTurn)return;
    const x=j.trail.target,local=x-SILL*WIDTH;
    if(!needsSupport(this.phase,local) && !(this.phase===7 && Math.abs(local-891)>43))return;
    j.input.cancel();
    this.depart(j,x,423);
  }
  loadedPose(j){
    if(!this.bound || this.w.actor_get(4)>2)return null;
    if(this.undo?.scene===j.scene)return this.undo.pose(j.trail);
    if(!carried(this.phase))return null;
    return transported(this.phase,j.trail,j.scene*WIDTH);
  }
  interrupt(turn){
    if(turn instanceof BoardTurn && turn.phase==="reach" && turn.progress>.02)this.undo=turn;
  }
  exchange(j,scene,mark){
    if(mark.boardTo===undefined)return null;
    this.undo=null;return new BoardTurn(j,scene,mark,this);
  }
  commit(j,turn){
    if(!(turn instanceof BoardTurn))return false;
    const m=turn.mark,f=this.girl,hand=easternPalm(m.boardTo===5 && m.boardFrom===6?5:this.phase,f);
    this.w.actor_posture(0,m.face);
    this.w.boardends_girl(f,423,hand.x,hand.y);
    j.rooms.select(turn.scene);
    const valid=this.phase===m.boardFrom && this.w.boardends_move(m.boardTo,m.x,m.y);
    if(!valid){j.line("The end still bears against its old support.");return true;}
    if([2,4,7,8,9].includes(m.boardTo))
      j.notify({type:"place",propKind:626,mode:"carry",load:.31,worldX:turn.origin+m.x,area:turn.scene});
    const beat=beatAt(m.boardTo),count=j.drama.book.get(SILL)?.length??0;
    if(beat===count && m.boardTo>m.boardFrom)return false;
    const line=m.boardTo>m.boardFrom?remark(m.boardFrom):"The weight is back on its support.";
    j.line(line);j.input.focus=-1;j.store();return true;
  }
  depart(j,x,y){
    if(!this.bound || j.scene!==SILL)return false;
    const local=x-SILL*WIDTH,phase=this.phase;
    if(phase===7 && Math.abs(local-891)>43)return this.resumeWalk(j,gesture(7,this.rests(j),this.girl),x,y);
    if(needsSupport(phase,local))
      return this.resumeWalk(j,recovery(phase,this.rests(j),this.girl),x,y);
    return false;
  }
  resumeWalk(j,mark,x,y){
    j.drama.begin(j,{scene:SILL,mark});
    j.drama.exchange.destinationWalk=[x,y];
    return true;
  }
  finish(j,turn){
    if(!turn.destinationWalk || this.phase!==turn.mark.boardTo)return;
    j.walk(...turn.destinationWalk);
  }
  dress(j,scene,s){
    if(!this.bound)return s;
    const phase=this.phase;
    if(phase>0 || scene===SILL)plain(s);
    if(scene===SILL){
      if(j.rooms.retainedMeter(SILL,3))return this.sill(j,s);
      girlAt(s,this,j,SILL);
      s.players.find(p=>p.role==="sill").fitting=true;
    }
    if(phase===8 && scene===PRESS)this.front(j,s);
    if(scene===j.scene && carried(phase))this.costume(j,scene,s);
    return s;
  }
  costume(j,scene,s){
    const arms=inArms(j.trail,scene*WIDTH);
    const n=this.phase;
    const turn=j.drama.exchange;
    if(turn instanceof BoardTurn && turn.scene===scene)return;
    s.boardLoad=pieces(n,this.rests(j),arms,this.girl).map((p,i)=>({...p,written:i===0})).filter((p,i)=>n>=6 || i===Number(n===3));
  }
  front(j,s){
    const m=gesture(8,this.rests(j),this.girl),turn=j.drama.exchange;
    s.marks.unshift(m);s.frontTrestles=true;
    if(turn instanceof BoardTurn && turn.scene===PRESS)s.boardLoad=turn.pages(j.trail).map((p,i)=>({...p,written:i===0}));
  }
  sill(j,s){
    const n=this.phase,turn=j.drama.exchange;
    const current=turn instanceof BoardTurn && turn.scene===SILL?turn:this.undo;
    const rests=this.rests(j),arms=inArms(j.trail,SILL*WIDTH);
    const pair=current?current.pages(j.trail):pieces(n,rests,arms,this.girl);
    const installed=n===7 && (!current || (current.mark.boardTo===7 && current.phase==="withdraw"));
    s.boardWorks={phase:n,girl:this.girl,rests,seat:installed,items:this.localPages(j,pair,current)};
    const sill=s.players.find(p=>p.role==="sill");sill.fitting=true;sill.x=891;
    girlAt(s,this,j,SILL);
    s.boardSeat=installed && Math.abs(j.trail.x-SILL*WIDTH-891)<8;
    this.sillMarks(j,s,rests,current);
    return s;
  }
  localPages(j,pair,current){
    const n=this.phase;
    if(j.scene!==SILL && carried(n))return pair.map((p,i)=>(n===1&&i===1)||(n===3&&i===0)?p:null);
    return n<=7||current?pair:[];
  }
  sillMarks(j,s,rests,turn){
    const n=this.phase;
    s.marks=n<8?[gesture(n,rests,this.girl)]:[];
    if(n===5){
      const p=easternPalm(n,this.girl);
      Object.assign(s.marks[0],p);Object.assign(s.marks[0].outline,p);
    }
    if(n!==8 || j.scene!==SILL || turn)return;
    const m=gesture(7,rests,this.girl);
    s.marks=[{...m,boardFrom:8,boardTo:7,label:"Rest the boards on their old berths"}];
    this.costume(j,SILL,s);
  }
}
