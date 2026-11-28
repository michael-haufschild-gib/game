import { linear,oval,rivet,stroke } from "../../../scenery/kit/material.js";
import { ironWheel,rope,timber } from "../../../scenery/kit/workshop.js";
import { shape } from "../../02-lust/promptwalk/hardware.js";
function sill(c,x,y,w,ink){
  timber(c,[x,y],[x+w,y],7,ink);
  for(const edge of [x+3,x+w-5])timber(c,[edge,y+2],[edge-1,y+22],4,ink);
}
export function shore(c,ink){
  const contour=[[688,423],[698,423],[750,377],[835,377],[909,448],[1038,448]];
  for(let i=1;i<contour.length;i++)timber(c,contour[i-1],contour[i],5.5,ink);
  for(const [x,y] of [[698,424],[752,378],[820,378],[884,426],[962,449],[1037,449]]){
    timber(c,[x,y+1],[x-2,480],6.5,ink);
    stroke(c,[[x-3,y+12],[x+2,y+13]],"#ad8b62",1);
  }
  sill(c,746,361,69,ink);sill(c,1016,426,30,ink);
  sill(c,932,427,25,ink);sill(c,751,359,21,ink);
  for(const x of [750,808])stroke(c,[[x,358],[x+1,353],[x+3,352]],"#d0b28a",2);
}
function chest(c,x,y,ink){
  c.save();c.translate(x,y);
  shape(c,"M-15 -6 -11 -10 11 -10 16 -6 14 7 -13 8Z","#6d5040","#b59870",ink);
  shape(c,"M-15 -6 -11 -10 11 -10 16 -6 4 -4Z","#917457","#b39a78",ink);
  stroke(c,[[-8,-7],[-8,6]],"#554236",2.3);stroke(c,[[8,-7],[8,5]],"#554236",2.3);
  oval(c,1,-1,3.1,2.5,"#be9b64");rivet(c,1,-1,1.1);c.restore();
}
function handpiece(c,x,y){
  stroke(c,[[x-6,y+1],[x+6,y-1]],"#4a392d",7.6);
  stroke(c,[[x-6,y],[x+6,y-2]],"#c1a379",4.6);
  for(const a of [-3,0,3])stroke(c,[[x+a,y-2],[x+a+.8,y+1]],"#66523e",.9);
}
export function tackle(c,s,ink){
  const x=667+70*s.warp,low=979+44*s.warp,cradle=750+60*s.tray,board=381+52*s.board;
  rope(c,[[665,380],[707,382],[740,380]],1.6);handpiece(c,x,378);
  rope(c,[[978,406],[1000,408],[1025,406]],1.6);handpiece(c,low,404);
  ironWheel(c,742,373,s.warp*6);
  rope(c,[[742,378],[.55*742+.45*s.x,(378+s.keel)/2+8],[s.x-32,s.keel-9]],1.55);
  rope(c,[[1025,405],[1035,410],[s.x+35,s.keel-10]],1.1);
  timber(c,[1039,446],[1039-19*s.board,405+35*s.board],4.3,ink);
  rope(c,[[1003,board],[1000,380],[1036,392],[1039-19*s.board,405+35*s.board]],1.45);
  handpiece(c,1003,board);
  if(s.cargo===2){
    chest(c,s.x+22,s.keel-17+s.roll*22,ink);
    stroke(c,[[cradle-11,350],[cradle+10,349]],"#af9672",3.1);
  }else chest(c,cradle,349+(s.caught?2:0),ink);
  if(s.caught)stroke(c,[[cradle-10,360],[cradle+11,357],[cradle+12,351]],"#d2a172",2);
}
export function river(c,s){
  const wave=s.water.map((y,i)=>[480+i*9,y+1]);
  c.save();c.beginPath();c.moveTo(...wave[0]);
  for(const p of wave)c.lineTo(...p);
  c.lineTo(wave.at(-1)[0],471);c.lineTo(480,459);c.closePath();
  c.fillStyle=linear(c,[0,395],[10,473],[[0,"rgba(65,78,69,.79)"],[.62,"rgba(78,86,77,.69)"],[1,"rgba(38,45,41,.31)"]]);
  c.fill();stroke(c,wave,"rgba(183,184,156,.62)",1.35);
  for(let i=1;i<wave.length-1;i+=3){
    const part=s.water[i]-s.levels[i];
    if(Math.abs(part)>.09)stroke(c,[[wave[i][0]-7,wave[i][1]+3],[wave[i][0]+3,wave[i][1]+3+part*.35]],"#a39f87",.8);
  }
  c.restore();
}
export function wash(c,s){
  const line=s.water[Math.round((s.x-480)/9)];
  c.save();c.translate(s.x,line);
  const spread=Math.min(1,Math.abs(s.speed)/132);
  const low=15+s.keel-line;
  shape(c,`M-42 4 Q-21 ${low+1} 6 ${low-3} Q29 ${low-6} 41 0 L39 5 Q19 ${low+6} -5 ${low+5} Q-28 ${low+5} -42 7Z`,
    "rgba(63,74,66,.73)");
  for(const side of [-1,1]){
    const x=side*37,dx=side*(9+spread*14);
    stroke(c,[[x,3],[x+dx*.44,4.1],[x+dx,3.2],[x+dx*1.5,4.3]],"rgba(199,193,157,.72)",1.1);
    stroke(c,[[x+dx*.8,7.3],[x+dx*1.8,8],[x+dx*2.3,7.2]],"rgba(161,165,142,.68)",.8);
  }
  c.restore();
}
export function hood(c,s,ink){
  c.save();c.translate(s.x+4+s.roll*21,s.keel-8);c.rotate(s.roll);
  const w=19*Math.abs(Math.cos(s.yaw))+5,h=65;
  for(const x of [-w,w])timber(c,[x,0],[x*.67,-h+7],2.7,ink);
  for(const seat of [-19,15])timber(c,[seat-9,-18],[seat+9,-18],3.5,ink);
  shape(c,`M${-w} -18 L${-w+4} -57 Q0 -75 ${w-4} -61 L${w} -21 Q6 -16 -2 -20Z`,
    "#49483e","#ac9674",ink);
  for(const u of [-.55,.12,.65])stroke(c,[[w*u,-60],[w*u-1,-46],[w*u+2,-21]],"#706c59",.85);
  c.restore();
}
