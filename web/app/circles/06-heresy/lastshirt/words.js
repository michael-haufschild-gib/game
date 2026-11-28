import { oval,bar } from "../../../scenery/kit/contact-surfaces.js";
const pieces=[
  ["Blue-darned shirt cuff","Three indigo ribs run from the neck. The right cuff has a great square of blue darning. Lena has the wet middle over her arm."],
  ["Loose shirt collar","The collar is worn soft on one side. Irene holds her shoulders still. Lena has a piece of curved cane under her thumb."],
  ["Irene's shoulder","Irene puts her walking stick in the crook of her elbow. One hand draws back her collar."],
  ["Lena's bent cane","Lena slips a thumb through the loop in the cuff. Her other hand holds a bow of seat cane."],
  ["Melt on the worn sill","Three indigo ribs show where Irene's coat falls open. She has rolled the blue patch up to her elbow."],
  ["Wet bundle in the old sling","The old work shirt carries two wet parcels. Each cuff is threaded on Lena's cane bow."],
];
export const shirtWords=k=>pieces[k-3500];
export function shirtLine(w,k,_s,_j,placed){
  if(k===3500)return w.shirt_read(0)?"Mara has the patched wrist. Irene takes the other. The weight hangs on Lena’s bent arm.":"Lena gathers the wet wrist against her apron.";
  if(k===3501 && placed){
    return ["The collar slips back over the rail.","Irene finds the second sleeve by touch. She turns the blue cuff up twice.","Lena passes the cane through the cuffs. Irene takes the sagging middle until the handle bears."][w.shirt_read(2)];
  }
  return shirtWords(k)?.[1];
}
export function shirtDistance(p,_props,x,y){
  const q=[x-p.x,y-p.y];
  if(p.kind===3500)return bar(q,[-8,2],[5,-1],5);
  if(p.kind===3501)return oval(q,0,1,9,6);
  if(p.kind===3503)return bar(q,[-5,8],[3,-5],3.5);
  return oval(q,0,0,7,7);
}
