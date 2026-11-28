const unit=x=>Math.min(1,Math.max(0,x));

function carriedLoad(a){
  if(!a?.contacted || !a.hands)return 0;
  return unit(a.load??0)*(a.phase==="grasp"?unit(a.progress??0):1);
}

function work(legs,speed){
  switch(legs.mode){
    case 1:return .48*unit(speed/72);
    case 2:return unit(speed/146);
    case 3:return .78*unit(-legs.vy/160);
    case 5:return .23;
    case 6:return .28+.67*unit(Math.abs(legs.vy)/64);
    case 7:return .12+.88*unit(legs.swimEffort??0);
    case 8:return .66*unit(speed/40);
    default:return 0;
  }
}

function seesHer(room,s){
  const pinned=room.drama?.players?.find(person=>person.role==="silvio");
  const him=pinned??room.companion;
  if(!him || him.action || Math.abs(him.vx??0)>8)return false;
  const mark=room.origin+him.x;
  const distance=(s.actorWorldX-mark)*(him.facing??1);
  return distance>=-4 && distance<159;
}

function seesBreath(s,clouds){
  const close=clouds?.some(p=>p.depth>.07 && Math.abs(p.x-s.actorWorldX)<54);
  return close && (s.locations??[s]).some(room=>seesHer(room,s));
}

function rise(t){return .5-.5*Math.cos(Math.PI*t);}

function cycle(phase){
  const draw=.36,release=.50,vent=unit((phase-draw)/release);
  const level=phase<draw?rise(phase/draw):1-rise(vent);
  const out=phase>draw && phase<draw+release?Math.sin(Math.PI*vent):0;
  return {level,out};
}

function picture(s,score,dt,clouds){
  const {level,out}=cycle(score.phase),effort=score.effort;
  if(!s.started || s.reducedMotion || s.drama?.resting)return {lift:0,out:0,effort,copy:0};
  return {lift:level*(.58+1.66*effort),out,effort,copy:score.gesture(s,dt,clouds)};
}

export class Respiration{
  constructor(){
    this.phase=0;
    this.effort=0;
    this.copy=null;
    this.tried=false;
  }
  gesture(s,dt,clouds){
    if(s.scene<56 || s.scene>62){this.tried=false;this.copy=null;return 0;}
    if(!this.tried && seesBreath(s,clouds)){
      this.tried=true;this.copy=0;
    }
    if(this.copy===null)return 0;
    this.copy+=dt;
    // A prompter waits half a beat, swells his collar and loses his nerve.
    const t=this.copy-.28;
    if(t<0)return 0;
    if(t<.76)return 1.12*rise(t/.76);
    if(t<1.12)return 1.12;
    if(t<1.56)return 1.12*(1-rise((t-1.12)/.44));
    this.copy=null;
    return 0;
  }
  sample(s,clouds){
    const dt=Math.max(0,s.dt??0),legs=s.locomotion??{};
    const dx=(legs.walked??0)-(this.walked??legs.walked??0);
    const speed=dt>0?Math.abs(dx)/dt:0;
    this.walked=legs.walked;
    const demand=Math.max(work(legs,speed),carriedLoad(s.actorAction??s.action)*.82);
    const duration=demand>this.effort?1.45:5.8;
    this.effort+=(demand-this.effort)*(-Math.expm1(-dt/duration));
    this.phase=(this.phase+dt*(.205+.34*this.effort))%1;
    return picture(s,this,dt,clouds);
  }
}

export function breatheCostume(s,body,motion){
  const breath=s.respiration;
  if(!breath || s.readingSole || body.witness || body.peering>.02)return;
  const lift=s.witnessMara?breath.lift:breath.copy;
  if(!lift)return;
  const cross=Math.sin(body.lean+.27),up=Math.cos(body.lean+.27);
  body.chest=[body.shoulder[0]+cross*lift,body.shoulder[1]-up*lift];
  // The sewn collar can rise over a loaded sleeve. Leave support and hand IK
  // on their original pivots at the rope, ladder, rail and walking lantern.
  if(body.mode===0 && !s.action && !s.carriesLight && !motion.rising)body.shoulder=body.chest;
}
