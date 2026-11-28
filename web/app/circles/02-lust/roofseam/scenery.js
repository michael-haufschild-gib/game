import { oval,stroke } from "../../../cast/company/drawing.js";
import { practical } from "../../../engine/wicks.js";
import { lampGlow,linear } from "../../../scenery/kit/material.js";
import { rope } from "../../../scenery/kit/workshop.js";
import { polygon } from "../../../cast/upstage-company/hands.js";
import { patchedGutter } from "./tin-gutter.js";
import { wetWeave } from "./woven.js";
import { grateGas } from "../../../effects/hearth/paint.js";

function sheet(c,s){
  const low=s.sill(-31)-90+42*s.load,lip=282-9*s.angle;
  const profile=[[-138,266],[-105,256],[-70,263],[-20,252],[20,258],[71,250],
    [66,lip],[38,lip+6],[11,lip+13],[-11,low-20],[-36,low],[-52,low-4],[-74,low-24],[-108,305],[-134,292]];
  polygon(c,profile,linear(c,[-80,248],[-27,low],[[0,"#8f7765"],[.26,"#615951"],[.73,"#565455"],[1,"#363e42"]]),"#978370");
  wetWeave(c,profile);
  for(let i=0;i<8;i++){
    const start=-130+i*25,x=-41+i*5,y=low-6-Math.abs(i-2)*2.8;
    stroke(c,[[start,264-i*.9],[(start+x)/2,286+i],[x,y]],i%2?"rgba(169,152,127,.36)":"rgba(51,45,44,.4)",.82);
  }
  polygon(c,[[-61,low-27],[-48,low-31],[-35,low-17],[-47,low-11]],"#8e7e68","#ad9a79");
  stroke(c,[[-109,305],[-76,low-24],[-53,low-6],[-36,low-1],[-10,low-20],[11,lip+13],[69,lip]],"#bbb2a0",1.3);
  for(let i=0;i<6;i++)stroke(c,[[-57+i*3,low-25+i*.8],[-58+i*3,low-22+i*.8]],"#443c36",.8);
}
function rig(c,s){
  for(const [x,y,rail] of [[-126,331+36*s.haul,269],[112,376-31*s.haul,280]]){
    stroke(c,[[x-3,rail-7],[x+4,rail+2],[x+5,rail+10]],"#ac8a64",3.4);
    rope(c,[[x,rail],[x+1,rail+19],[x,y-6]],1.55);
    rope(c,[[x,y-6],[x-3,y+1],[x-2,y+5],[x+2,y+5],[x+4,y+1],[x,y-6]],1.8);
    stroke(c,[[x-4,y+5],[x+4,y+4]],"#c9a06e",2.5);
  }
  rope(c,[[-128,269],[-134,266],[-107,258]],1.7);
  rope(c,[[71,250],[112,278],[112,297]],1.7);
}
function runnel(c,s,time){
  const y=x=>292+x*.23;
  const lip=295-9*s.angle;
  polygon(c,[[2,lip+2],[13,lip-1],[17,294],[7,298]],"#635f58","#9b9382");
  if(s.cells[0]>.007)stroke(c,[[6,lip+2],[8,294],[15,y(15)-2]],"#babeb1",1.25);
  patchedGutter(c);
  for(const [i,quantity] of s.cells.entries()){
    const x=8+i*20,rate=Math.min(1,quantity*11);
    c.save();c.globalAlpha=rate;
    stroke(c,[[x,y(x)-2],[x+9,y(x+9)-3],[x+19,y(x+19)-2]],"#b9c0b7",1.3);
    c.restore();
  }
  for(const [x,top,last,rate] of [[12,297,422,s.spill],[152,341,432,s.landing]]){
    if(rate<=.006)continue;
    const density=Math.min(1,rate*3.6);
    c.save();c.globalAlpha=.24+density*.58;
    for(let i=0;i<6;i++){
      const t=(i/6+time*1.2)%1,fall=top+(last-top)*t*t,dx=(i%3-1)*1.8*density;
      stroke(c,[[x+dx,fall],[x+dx+.2,Math.min(last,fall+2+density*3.2)]],"#becbc6",.85+density*.45);
    }
    c.restore();
  }
}
export function canvasRoof(c,s,room){
  const time=room.reducedMotion?0:room.time??0;
  for(let i=0;i<5;i++){
    const d=(i*.2+time*.81)%1,x=35-25*d+(i%2)*2,y=204+52*d*d;
    stroke(c,[[x,y],[x-1.5,y+3.4]],"rgba(184,193,183,.55)",1);
  }
  sheet(c,s);rig(c,s);runnel(c,s,time);
}
function coal(c,x,y,power,left){
  if(power<=.02)return;
  lampGlow(c,x,y,13+power*9,.12+power*.30);
  oval(c,x,y,2.7+power*2.1,1.7+power*.7,"#8a331c");
  stroke(c,[[x-3,y+.7],[x-1,y-1],[x+1,y-.4],[x+2,y-1]],"#ffc081",1.55);
  if(x>=left&&x<left+960)practical(c,x,y,{radius:39+power*22,power:.66*power,tint:.96,
    heat:power*.38,width:2.7+power*2.1,height:1.7+power*.7});
}
function grate(c,x,y){
  polygon(c,[[x-15,y-2],[x+16,y-3],[x+12,y+4],[x+9,y+10],[x-9,y+11],[x-11,y+4]],
    "#493e34","#b18a60");
  for(let i=0;i<4;i++)stroke(c,[[x-8+i*4,y+1],[x-7+i*4,y+6]],"#241e1c",1.6);
  stroke(c,[[x-8,y+11],[x-11,y+20]],"#806c54",2.6);
  stroke(c,[[x+8,y+11],[x+11,y+20]],"#806c54",2.6);
}
export function hearths(c,s,left,room){
  const west=s.sill(-124)-38;
  grate(c,-124,west);coal(c,-124,west-4,.97,left);
  stroke(c,[[-74,346],[-73,355],[-65,355],[-65,349]],"#a48c69",1.8);
  if(s.phase===7 && left===0)grateGas(c,room);
  grate(c,84,386);
  if(s.phase!==7 || left!==0)return;
  if(room.grateFire===undefined)coal(c,...s.ember,s.heat,left);
  else{
    const [x,y]=s.ember;
    oval(c,x,y+.6,4.1,1.9,"#402b21");
    const bed=room.grateFire?.bedPower??0;
    if(bed>0)stroke(c,[[x-2,y+.3],[x-.6,y-.7],[x+.4,y-.15],[x+2,y-.65]],
      `rgba(255,164,86,${1-Math.exp(-34*bed)})`,1.2);
  }
}
export function iron(c,s,left){
  const [x,y]=s.scoop,tilt=s.phase===6?s.effort:0;
  c.save();c.translate(x,y);c.scale(s.bearing,1);c.rotate(tilt*.43);
  stroke(c,[[0,0],[8,1.3],[18,.1]],"#302b2a",4.2);
  stroke(c,[[0,-.7],[7,.1],[16,-.6]],"#c29a6e",2.2);
  polygon(c,[[12,1],[16,-1],[23,-2],[27,-.3],[25,2.7],[18,4.1],[13,3.5]],"#695951","#c49e75");
  for(let i=0;i<3;i++)stroke(c,[[17+i*2.6,.2],[17+i*2.6,.95]],"#2d2623",.85);
  c.restore();
  if(s.phase>=3&&s.phase<=6)coal(c,...s.ember,s.heat,left);
}
