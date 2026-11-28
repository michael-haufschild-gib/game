import { engraving,oval,rivet,stroke } from "../../../scenery/kit/material.js";
import { timber,ironWheel } from "../../../scenery/kit/workshop.js";
import { copyistsBoard } from "./paper.js";
let grain;
function stock(c){return grain??=engraving(c);}
function support(c,x,edge){
  const t=stock(c);
  timber(c,[x-edge+5,420],[x-edge,396],4.1,t);
  timber(c,[x+edge-3,421],[x+edge,396],3.8,t);
  timber(c,[x-edge-3,397],[x+edge+3,397],4.8,t);
  for(const d of [-edge,edge])rivet(c,x+d,397,1.23);
  stroke(c,[[x-edge-1,395],[x+edge,395]],"#ae9874",1.1);
}
function westBearing(c){
  timber(c,[716,405],[744,398],5,stock(c));
  timber(c,[723,418],[735,398],3.8,stock(c));
  c.save();c.translate(742,398);c.scale(.51,.51);ironWheel(c,0,0,.5);c.restore();
  stroke(c,[[730,392],[744,391],[751,389]],"#695e4e",3);
  stroke(c,[[730,390],[744,389],[751,387]],"#c2ab85",1);
}
export function bearings(c,room){
  if(room.drama?.frontTrestles){
    for(const x of [366,418]){
      timber(c,[x-18,410],[x+18,411],4,stock(c));
      stroke(c,[[x-14,406],[x-14,412],[x-18,412]],"#bda98b",1.4);
    }
  }
  if(room.scene!==48)return;
  westBearing(c);support(c,859,17);support(c,901,18);
  for(const x of [854,898])oval(c,x,392,2.3,.7,"#d0b288");
}
export function loadAtSill(c,room){
  const s=room.drama.boardWorks;
  if(!s)return;
  s.items.forEach((p,i)=>{if(p)copyistsBoard(c,p,i===0,stock(c));});
}
export function onCoat(c,room){
  const load=room.drama?.boardLoad;
  if(!load?.length)return;
  for(const p of load)copyistsBoard(c,p,p.written,stock(c));
  const p=load[load.length-1];
  if(Math.abs(p.angle)<.8)return;
  c.save();c.translate(p.x,p.y);c.rotate(p.angle);
  stroke(c,[[-3,-8],[-.8,6],[2.3,6]],"#493827",2.1);
  stroke(c,[[-3.5,-8],[-1.5,6]],"#b39a73",.7);c.restore();
}
