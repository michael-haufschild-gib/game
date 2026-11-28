import { carried,ease,line,pin,west,seat,shelf } from "./score.js";

export function palm(trail,origin,facing=trail.facing){
  return pin(trail.x-origin+facing*14,trail.feet-35);
}
export function inArms(trail,origin,facing=trail.facing){
  const a=palm(trail,origin,facing);
  const held=[pin(a.x+facing*6,a.y+1,-.08*facing),pin(a.x+facing*7,a.y-4,-.08*facing)];
  const wrapped=held.map((p,i)=>pin(p.x-24*facing+i*2,p.y-3-i*2,-1.03*facing));
  return {held,wrapped};
}
export function girlsBoards(foot){
  const walk=ease((foot-809)/36);
  return [pin(foot-40+19*walk,389-3*walk),pin(foot-40+19*walk,384-3*walk)];
}
export function pieces(phase,rest,arms,girl){
  switch(phase){
    case 0:return rest;
    case 1:return [arms.held[0],rest[1]];
    case 2:return [west[0],rest[1]];
    case 3:return [west[0],arms.held[1]];
    case 4:return west;
    case 5:return girlsBoards(girl);
    case 6:return arms.held;
    case 8:return arms.wrapped;
    case 7:return seat;
    default:return shelf;
  }
}
export function transported(phase,trail,origin){
  if(!carried(phase)||phase===8)return null;
  const p=palm(trail,origin);
  return {room:trail.scene,phase:"operate",mode:"carry",propId:-1,tool:"hand",facing:trail.facing,
    load:phase<6?.28:.51,contacted:true,hands:2,handWorldX:origin+p.x,handY:p.y,otherWorldX:origin+p.x-8*trail.facing,otherY:p.y+2,
    contactWorldX:origin+p.x,contactY:p.y,pivotWorldX:origin+p.x,pivotY:p.y,targetWorldX:origin+p.x,targetY:p.y,progress:1};
}
export function movement(turn,trail,rest,girl,from){
  const origin=turn.scene*960,side=turn.phase==="approach"?trail.facing:turn.facing;
  const arms=inArms(trail,origin,side);
  const initial=pieces(from,rest,arms,girl);
  if(turn.phase==="approach")return initial;
  const target=pieces(turn.mark.boardTo,rest,arms,girl);
  const t=turn.phase==="withdraw"?1:ease((turn.progress-.30)/.70);
  return initial.map((p,i)=>{
    const end=target[i],now=line(p,end,t);
    if(p.x!==end.x || p.y!==end.y)now.y-=3*Math.sin(Math.PI*t);
    return now;
  });
}
export function contact(turn,trail,boards){
  const from=turn.mark.boardFrom,part=(from===2||from===3)?1:0;
  const p=boards[part],wrist=pin(turn.mark.x,turn.mark.y);
  if(turn.phase==="approach")return palm(trail,turn.scene*960,turn.facing);
  const t=ease(turn.progress/.30),isBack=turn.mark.boardTo<from;
  if(isBack || from===4 || from===5 || from>=6)return line(palm(trail,turn.scene*960,turn.facing),wrist,t);
  const edge=pin(p.x-6*turn.facing,p.y-1);
  return line(palm(trail,turn.scene*960,turn.facing),edge,t);
}
