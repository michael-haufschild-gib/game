import { bar,oval } from "../../../scenery/kit/contact-surfaces.js";
const text=[
  ["West hand-hole under the ice","A boot can go down under this post. In the slot below, two fingers have pressed a hollow in the frozen wool. The road continues above."],
  ["East hand-hole under the ice","The underside of the pin is polished by wet thumbs. Two blue fingertips move under the sill, out of sight of the woman in grey."],
  ["Bronze trim slide","Two falls cross at the pulley. When the bronze goes left the iron goes right. The black water marks are deep at just one end."],
  ["Wide bobbin in the double sleeve","Two oak cheeks hold the bobbin. Its broad end can come west when the two rows of grain run into each other. Blue winces when Mara steps on her end."],
  ["Basting end in the grey cuff","Grey tries to take the pale thread with the backs of two fingers. The weight on her elbow pulls the loop shut. There is a dry step beyond the float."],
  ["The blue woman's fist","She turns her fist over the little return trough. You can just see a dark crease between her fingers."],
  ["The grey woman's fist","She holds the fist up beside the other one. A walnut has polished a round hollow in this thumb."],
  ["End of the wooden return","The two rails come down through the ice to the grey woman's open cuff."],
];
export const sleeveWords=k=>text[k-4100];
function wearing(f,k){
  if(k===4103&&f(7)===1)return "The bobbin comes out whole. Grey opens her fingers first. A walnut. “I thought it was your knuckle.” She puts it in Blue’s hand and draws the good wool round both wrists.";
  if(k===4104&&f(7)===2)return "Grey picks the basting out herself. She pulls her own hand in against her breast. “I am staying here. Send that thing back down the run.” Blue takes the walnut.";
  if(k===4103&&f(6)===-1)return "The pin noses up against the top cheek. A white mark stays on the wood. Across the leaf the iron has pulled its water mark under.";
  if(k===4103&&f(6)===1)return "The pin has scored the bottom cheek. The board rises under Mara’s heel as she lets go. The iron trim can come back the other way.";
  if(k===4104&&f(6)===2)return "The loop draws a red line across Grey’s finger. She takes her thumb out. The iron needs to go west. The wet lip is still against her elbow.";
  return "";
}
function game(f,k){
  if(k===4107)return f(12)===2?"Grey holds the walnut to her ear. “Not empty yet.” She puts it back inside her open cuff.":text[7][1];
  if(f(7)===2)return "Blue lets the walnut roll over her thumb. It goes knocking along the old gutter towards the hand she has left open.";
  return f(16)===6?"She opens the empty hand and shows Mara both sides. The other woman makes a terrible effort to keep a straight face.":"The two wrists meet. The walnut bumps from one palm into the other. Grey starts the game again.";
}
export function sleeveLine(w,k){
  if(!w.icehands_read)return sleeveWords(k)?.[1];
  if(k>=4105)return game(w.icehands_read,k);
  if(k>=4102 && !w.icehands_read(0))return "Her hand meets the upper board. The cuffs and the bronze slide are below it. A thumb hole gives onto the lower tread at either end.";
  return wearing(w.icehands_read,k)||sleeveWords(k)?.[1];
}
export function sleeveDistance(p,_props,x,y){
  const q=[x-p.x,y-p.y];
  if(p.kind<=4101)return bar(q,[-3,4],[4,-5],5);
  if(p.kind===4102||p.kind===4103)return bar(q,[-6,1],[6,-1],5);
  return oval(q,0,0,p.kind===4104?4.3:6.1,4.2);
}
