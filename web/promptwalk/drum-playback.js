const world=13*960;
const voices=["knock","knock","stroke","stroke","hinge"];
const horn=[464,441,441,441,464];

function cues(w){
  const at=voices.map((_,i)=>w.meter(10+i));
  if(at[0]>=0&&at[1]>=0&&Math.abs(at[0]-at[1])<.025)at[0]=-1;
  return at.map((phase,i)=>({
    phase,type:"promptwalk",voice:voices[i],worldX:world+horn[i],
    strength:Math.min(.92,w.meter(15+i)),
  })).sort((a,b)=>a.phase-b.phase);
}

export class DrumPlayback {
  last=null;
  events=[];
  tick(j){
    if(j.scene!==13||!j.started){this.last=null;return;}
    const w=j.wasm;
    if(!w.promptwalk_spool)return;
    const previous=j.rooms.active;
    j.rooms.select(13);
    const now=w.meter(0);
    if(now>0&&(this.last===null||now<this.last||this.last===0))this.events=cues(w);
    const from=this.last??now;
    for(const e of this.events)if(e.phase>from&&e.phase<=now)j.notify(e);
    this.last=now;
    j.rooms.select(previous);
  }
}
