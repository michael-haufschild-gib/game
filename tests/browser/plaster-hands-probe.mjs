import { loadPropPicture } from "../../web/app/scenery/plates/prop-picture.js";
import { engraving } from "../../web/app/scenery/kit/material.js";
import { hangingShadows } from "../../web/app/circles/07-violence/plaster-hands/muslin.js";
import { stagePoint } from "../../web/app/circles/07-violence/plaster-hands/registration.js";
import { castStock } from "../../web/app/circles/07-violence/plaster-hands/stock.js";

const left=414,top=242,scale=2;
function projected(light,[x,y]){
  return [light.x+1.38*(x-light.x),374+1.38*(y-374)];
}
function plate(tree,light,hands,stock){
  const box=document.createElement("canvas");box.width=550;box.height=300;
  const c=box.getContext("2d",{willReadFrequently:true});
  c.scale(scale,scale);c.translate(-left,-top);
  hangingShadows(c,tree,light,hands,stock,engraving(c));
  const rgba=c.getImageData(0,0,box.width,box.height).data;
  return (x,y)=>{
    const at=4*(Math.floor((y-top)*scale)*box.width+Math.floor((x-left)*scale));
    return rgba[at]+rgba[at+1]+rgba[at+2];
  };
}
function alphaMap(stock,id){
  const page=document.createElement("canvas");page.width=page.height=256;
  const c=page.getContext("2d");c.drawImage(stock.image,(id-6)*256,0,256,256,0,0,256,256);
  const rgba=c.getImageData(0,0,256,256).data;
  return (x,y)=>rgba[4*(256*y+x)+3];
}
function dryCloth([x,y]){return x>=428 && x<=675 && y>=255 && y<=375;}
function registerSample(result,alpha,x,y,loss){
  const samples=[alpha(x,y),alpha(x-6,y),alpha(x+6,y),alpha(x,y-6),alpha(x,y+6)];
  if(samples.every(a=>a>232)){result.body++;result.ink+=Number(loss>65);}
  if(y<150 && samples.every(a=>a<12)){result.holes++;result.clear+=Number(loss<18);}
}
function counters(hand,light,clean,printed,alpha){
  const result={body:0,ink:0,holes:0,clear:0};
  for(let y=12;y<240;y+=6)for(let x=12;x<247;x+=6){
    const pos=projected(light,stagePoint(hand,[x,y]));
    if(!dryCloth(pos))continue;
    const base=clean(...pos);if(base<342)continue; // the wooden bole already occludes this ray
    registerSample(result,alpha,x,y,base-printed(...pos));
  }
  return result;
}
function edge(hand,light,clean,printed,ray){
  const [x,y]=projected(light,stagePoint(hand,[252,36]));
  let near=Infinity;
  for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){
    const dx=i/2,dy=j/2;
    if(clean(x+dx,y+dy)-printed(x+dx,y+dy)>60)near=Math.min(near,Math.hypot(dx,dy));
  }
  return {miss:Math.hypot(ray[0]-x,ray[1]-y),near,outside:clean(x+3,y)-printed(x+3,y)};
}
export async function handsOnMuslin(states){
  await loadPropPicture("the-three-plaster-hands");
  const stock=castStock();
  if(!stock)throw new Error("The three original plaster photographs did not decode");
  return states.map(({props,ray})=>{
    const [tree,,light]=props,clean=plate(tree,light,[],stock);
    return props.slice(6,9).map(hand=>{
      const printed=plate(tree,light,[hand],stock);
      const result=counters(hand,light,clean,printed,alphaMap(stock,hand.id));
      if(hand.id===8)result.tip=edge(hand,light,clean,printed,ray);
      return result;
    });
  });
}
