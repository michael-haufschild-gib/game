import { playerAt,sections,shelfSpot,voice } from "./geometry.js";
const leaves=[
  "The bow is drawn on the back of a supper ticket. The girl turns the bent little wrist away from the draught.",
  "The viol has a strip of red printing down its back. The girl keeps a thumb on the cheap seat beside it.",
  "The girl has rolled the reed out of the narrowest piece. You can see straight through it when the player nods.",
  "Two flautists still share a printed sleeve. When one bows, the other goes down a little after him.",
  "Where a name would go the horn has a pencil line. The usher takes his finger off it.",
  "The drumhead is a round punched out of somebody else’s ticket. It nods twice after the girl lets go."
];
function available(stage,i){
  if(stage.performed>=3 && i===(stage.choices[2]?8:14))return false;
  if(stage.marks[0]?.relay&&i===8)return false;
  return stage.performed!==2 || stage.marks[0]?.relay || (i!==8&&i!==14);
}
function smallMark(i,data){
  const p=shelfSpot(i,data),position=i%9+1,row=i>=9?"near":"far";
  return {id:"player."+i,role:"child",x:p.x,y:p.y-9,option:-1,player:i,quiet:true,
    label:"Steady the paper "+sections[voice(i)]+" in the "+row+" row, place "+position};
}
export function seatsOnTape(state,data){
  if(data[3]<.77 || !state.marks.length)return;
  for(let i=0;i<18;i++)if(available(state,i))state.marks.push(smallMark(i,data));
}
export function littlePlayer(stage,x,y,r,data){
  const plotted=stage.marks.find(m=>!m.quiet&&Math.hypot(m.x-x,m.y-y)<=Math.max(12,r));
  if(plotted)return plotted;
  const i=playerAt(x,y,r,data);
  return i>=0&&available(stage,i)?smallMark(i,data):null;
}
export function lookAtPlayer(j,active){
  const i=active.mark.player;
  if(!Number.isInteger(i))return false;
  j.wasm.orchestra_touch(i,active.facing);
  const instrument=voice(i);
  j.line(leaves[instrument]);j.evidence.record(6,"storyActions");j.input.focus=-1;j.store();
  return true;
}
