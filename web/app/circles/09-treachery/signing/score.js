// Local coordinates on the sloping keeper deck. Each stroke starts at its
// own margin. The untouched lower margin belongs to the people without names.
export const bench={x:877,y:347};
export const roller={x:279,y:310};
const start=[[-22,-4],[2,-4]];
export const clamp=x=>Math.max(0,Math.min(1,x));
export const mix=(a,b,t)=>a+(b-a)*clamp(t);
export const between=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)});
export const pin=(dx,dy)=>({x:bench.x+dx,y:bench.y+dy});
const strokes=[
  [[0,2],[1,-1],[3,-4],[4,-2],[1,2],[5,1],[7,-2],[6,1],[9,-1],[8,1],[11,0],[13,-2],[14,0],[16,-1],[17,-3],[19,-4],[21,-2],[20,0],[18,0],[17,-2],[20,-3],[21,-5]],
  [[0,2],[2,-3],[3,-4],[2,1],[5,-3],[5,0],[7,-2],[8,0],[10,-2],[9,0],[12,-1],[13,-2],[13,0],[16,-1]],
];
export function traced(who,progress){
  const path=strokes[who],len=clamp(progress)*(path.length-1),i=Math.floor(len);
  const [x,y]=start[who];
  const points=path.slice(0,i+1).map(([a,b])=>[a+x,b+y]);
  if(i<path.length-1){
    const [a,b]=path[i],[c,d]=path[i+1];
    points.push([mix(a,c,len-i)+x,mix(b,d,len-i)+y]);
  }
  return points;
}
export function nib(who,progress){
  const [x,y]=traced(who,progress).at(-1);return pin(x,y);
}
export function playerNumber(choices){
  if(choices?.[2]===0)return 14;
  if(choices?.[2]===1)return 8;
  return null;
}
export const playerHome=pin(26,9);
export function cable(t){
  const p=between(bench,{x:960+roller.x,y:roller.y},t);
  p.y+=12*Math.sin(Math.PI*t);return p;
}
export function printedFacts(j){
  const done=j.drama.book.get(61)?.length??0;
  const legacy=j.drama.cutover>61;
  return {done,issued:done===3||legacy,player:playerNumber(j.drama.book.get(6))};
}
