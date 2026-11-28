import { paintSurface } from "../../../effects/water/vessel.js";
import { linear,oval,stroke } from "../../../scenery/kit/material.js";
import { cupLine,floorOfCup,mouthHalf,returnY } from "./cradles.js";

export function wetGlass(c,p,field){
  const left=p.x-mouthHalf;
  c.fillStyle="#37474f";c.fillRect(left,348,36,56);
  const water=linear(c,[left,p.y],[left,Math.max(p.y+1,floorOfCup)],[[0,"#9faeac"],[1,"#51676b"]]);
  c.save();c.beginPath();c.rect(left,346,36,58);c.clip();
  if(p.y<floorOfCup-.03)paintSurface(c,cupLine(p,field),floorOfCup,water,"#c5cfbf");
  c.restore();
  stroke(c,[[left-1,347],[left,403],[p.x+18,404],[p.x+19,347]],"#969d99",1.2);
  stroke(c,[[left+3,352],[left+2,373],[left+2,385]],"rgba(213,226,211,.38)",1);
  stroke(c,[[p.x+13,402],[p.x+13,406],[p.x+10,returnY]],"#7a827d",3);
}
export function returnGutter(c){
  stroke(c,[[351,returnY],[703,returnY]],"#474e50",5.8);
  stroke(c,[[351,returnY+2],[689,returnY+2],[703,returnY]],"#adb2a1",1.3);
  for(const x of [690,694,698,702])stroke(c,[[x,408],[x-.5,412]],"#525756",1);
  stroke(c,[[698,414],[698,420],[690,425],[678,425]],"#687672",3.6);
}
export function meltwaterHeader(c,p,head){
  stroke(c,[[700,264],[700,279],[365,279]],"#697774",4.6);
  stroke(c,[[700,263],[700,277.8],[365,277.8]],"#aeb8ab",1);
  c.fillStyle="#3e4749";c.fillRect(692,235,16,31);
  c.fillStyle="#94a6a1";c.fillRect(693,265-28*head,14,28*head);
  stroke(c,[[692,235],[692,266],[708,266],[708,235]],"#a6aba0",1);
  stroke(c,[[p.x,279],[p.x,285],[p.x-11,287]],"#828e88",3.1);
  stroke(c,[[p.x-5,277],[p.x+5,277]],"#a5afa4",2.8);
}
export function spreader(c,p){
  stroke(c,[[p.x-11,p.y-5],[p.x,p.y-5],[p.x,p.y+2]],"#a5a58d",4.7);
  stroke(c,[[p.x-mouthHalf,p.y+3],[p.x+mouthHalf,p.y+3]],"#6d786f",4.1);
  stroke(c,[[p.x-mouthHalf,p.y+1.5],[p.x+mouthHalf,p.y+1.5]],"#c5c0a9",1.05);
  for(let x=-15;x<=15;x+=5)oval(c,p.x+x,p.y+5,.85,.6,"#414749");
}
function surfaceAt(x,points){
  const step=(points.at(-1)[0]-points[0][0])/(points.length-1);
  const where=Math.max(0,Math.min(points.length-1,(x-points[0][0])/step));
  const i=Math.floor(where),n=Math.min(i+1,points.length-1);
  return points[i][1]+(points[n][1]-points[i][1])*(where-i);
}
export function quietFall(c,s,p,cups){
  if(!s.reducedMotion||s.complete||!(s.flow>.008))return;
  const surfaces=cups.map((cup,i)=>cupLine(cup,s.basins?.[i]));
  for(let dx=-15;dx<=15;dx+=5){
    const x=p.x+dx,i=cups.findIndex(cup=>Math.abs(x-cup.x)<=mouthHalf);
    const foot=i<0?returnY:surfaceAt(x,surfaces[i]),top=p.y+5;
    stroke(c,[[x,top],[x,foot]],`rgba(176,201,202,${.17+.29*s.flow})`,.7+.36*s.flow);
    stroke(c,[[x,foot-.8],[x+1.7,foot]],"#bac4b9",.85);
  }
}
