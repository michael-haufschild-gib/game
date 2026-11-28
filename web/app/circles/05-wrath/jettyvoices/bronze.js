export const gate=[35*960+58,249];
export function ironAt(s){
  if(s.beat===2)return [0,-.38*(s.pull??0)];
  if(s.beat!==3||s.age>=4.7)return [0,0];
  const t=s.age,a=.24*Math.exp(-t*1.18);
  return [a*Math.sin(t*5.65),-.38*Math.exp(-t*1.6)*Math.cos(t*6.3)];
}
export function lip(s){
  const [swing,tongue]=ironAt(s);
  return [gate[0]-.46*(49*Math.sin(swing)+47*Math.sin(tongue)),
    gate[1]-40+.46*(49*Math.cos(swing)+47*Math.cos(tongue))];
}
