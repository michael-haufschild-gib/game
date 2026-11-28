export const SILL=48, PRESS=55, WIDTH=960;
export const clamp=t=>Math.max(0,Math.min(1,t));
export const ease=t=>{const n=clamp(t);return n*n*(3-2*n);};
export const blend=(a,b,t)=>a+(b-a)*clamp(t);
export const pin=(x,y,angle=0)=>({x,y,angle});
export const line=(a,b,t)=>pin(blend(a.x,b.x,t),blend(a.y,b.y,t),blend(a.angle??0,b.angle??0,t));
export const west=[pin(743,392),pin(743,387)],seat=[pin(859,391),pin(901,391)];
export const shelf=[pin(366,404),pin(418,404)];
export const boardEdge=[[-23,-5],[-17,-8],[21,-8],[25,-3],[23,5],[-20,6],[-24,3]];
const oral=new Map([[4,0],[6,1],[7,2]]);
export const beatAt=phase=>oral.get(phase);
export const carried=n=>n===1||n===3||n===6||n===8;
const labels=[
  "Lift the nicked copyist’s board from its cradle","Rest the written edge on the iron roller",
  "Lift the bare board from the other cradle","Lay its edge in the second groove",
  "Feed the two ends across to the girl","Take the weight back on her side of the cut",
  "Set the boards across the two low berths","Get up with Lucia’s two boards",
  "Lay the written and bare boards on the printer’s front trestles",
];
const statements=[
  "The nick where Lucia cleaned her pen catches in Mara’s sleeve.",
  "The roller holds the written face clear of the wet stone. The other cradle still has a weight in it.",
  "The bare board has the same peg hole. Mara can feel something rough beneath her thumb.",
  "", "The girl steps back on the dry stone with one end under each arm. She waits for Mara to come round.",
  "", "", "The girl holds the berth steady while Mara lifts the two pieces of wood. One taps the other.",
  "Mara sets them down in reach of the raking lamp. The nearer board has a line on it. From here the other looks bare.",
];
export const remark=phase=>statements[phase]??"The iron takes the weight again.";
function at(phase,rests,girl){
  return [rests[0],west[0],rests[1],west[1],pin(747,389),pin(girl-16,386),pin(880,391),pin(880,391),pin(392,404)][phase];
}
export function gesture(phase,rests,girl){
  const p=at(phase,rests,girl);
  if(!p)return null;
  const boots=[p.x-15,728,p.x-15,728,732,850,891,891,391];
  const side=[1,1,1,1,1,-1,-1,-1,1];
  const role=phase===4 || phase===5?"child":"sill";
  return {...p,id:"boardends."+phase,boardFrom:phase,boardTo:phase+1,foot:boots[phase],face:side[phase],
    role,option:0,label:labels[phase],outline:{...p,points:phase===4||phase===5?[[-12,-7],[10,-6],[10,6],[-12,6]]:boardEdge}};
}
export function sourceRests(j){
  if(!j.rooms.known.has(SILL))return [pin(652,392),pin(708,392)];
  const previous=j.rooms.active;
  j.rooms.select(SILL);
  const result=[4,5].map(i=>pin(j.wasm.prop(i,1),j.wasm.prop(i,2)));
  j.rooms.select(previous);
  return result;
}
