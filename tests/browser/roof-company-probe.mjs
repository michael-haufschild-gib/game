import { sleevePieces } from "../../web/app/cast/company/working-sleeves.js";
import { garments,loadRoofCompany } from "../../web/app/circles/02-lust/roofseam/people.js";

const left=-152,top=267,scale=2;
function garment(image,sx){
  const sheet=image.src??"";
  if(sheet.endsWith("/roof-company.webp"))return null;
  const leg=sheet.endsWith("/working-shoes.webp");
  if(!leg&&sheet&&!sheet.endsWith("/working-sleeves.webp"))return null;
  const dye=Math.floor(sx/(image.width/4));
  return {leg,dye,key:(dye===0?"tilde":"mina")+(leg?"Boots":"Sleeves")};
}
function stagePoint(m,x,y){
  return [left+(m.a*x+m.c*y+m.e)/scale,top+(m.b*x+m.d*y+m.f)/scale];
}
function registration(ctx,args,piece,seen){
  const [image,,sy]=args,units=sy*1536/image.width;
  if(piece.leg){
    if(units>810)seen.heels[piece.dye].push(stagePoint(ctx.getTransform(),0,0));
    return;
  }
  const palm=sleevePieces[piece.dye][2];
  if(Math.abs(units-palm[1])<.12)
    seen.palms[piece.dye].push(stagePoint(ctx.getTransform(),palm[6]-palm[4],palm[7]-palm[5]));
}
function print(s,exclude){
  const canvas=document.createElement("canvas");canvas.width=560;canvas.height=358;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  const draw=ctx.drawImage.bind(ctx),seen={palms:[[],[]],heels:[[],[]]};
  ctx.setTransform(scale,0,0,scale,-left*scale,-top*scale);
  ctx.drawImage=(...args)=>{
    const piece=garment(args[0],args[1]);
    if(piece?.key===exclude&&exclude)return;
    if(piece)registration(ctx,args,piece,seen);
    draw(...args);
  };
  garments(ctx,s,-275);
  return {pixels:ctx.getImageData(0,0,canvas.width,canvas.height).data,seen};
}
function visible(before,after){
  let count=0;
  for(let i=0;i<before.length;i+=4){
    const alpha=Math.abs(before[i+3]-after[i+3]);
    const light=Math.abs(before[i]-after[i])+Math.abs(before[i+1]-after[i+1])+Math.abs(before[i+2]-after[i+2]);
    if(alpha>28||light>48)count++;
  }
  return count;
}
function floorFor(floors){
  return x=>{
    const i=Math.max(0,Math.min(floors.length-1,x+160)),j=Math.floor(i);
    return floors[j]+(floors[Math.ceil(i)]-floors[j])*(i-j);
  };
}
export async function printedRoofCompany(waiting,warm,floors){
  await loadRoofCompany();
  const sill=floorFor(floors),before=print({...waiting,sill}),after=print({...warm,sill});
  const printed={};
  for(const key of ["tildeBoots","tildeSleeves","minaBoots","minaSleeves"])
    printed[key]=visible(after.pixels,print({...warm,sill},key).pixels);
  const soles=after.seen.heels.flat();
  const [tilde,mina]=after.seen.palms,[t0,m0]=before.seen.palms;
  return {printed,soles:soles.length,heelError:Math.max(...soles.map(([x,y])=>Math.abs(y-sill(x)))),
    shovel:Math.hypot(tilde[1][0]-warm.scoop[0],tilde[1][1]-warm.scoop[1]),
    warmth:Math.hypot(tilde[0][0]-mina[1][0],tilde[0][1]-mina[1][1]),
    rain:Math.hypot(t0[0][0]+52,t0[0][1]-sill(-31)+94-42*waiting.load),
    pan:Math.hypot(m0[1][0]-84,m0[1][1]-386)};
}
