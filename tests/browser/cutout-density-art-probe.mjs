import { drawActor } from "../../web/app/cast/company/mara.js";
import { loadActor } from "../../web/app/cast/company/mara-parts.js";
import { prepareCutout } from "../../web/app/engine/cutout-surface.js";
import { performer, performerDamage, performerPlane } from "../../web/app/engine/performers.js";
import { collectWicks, finishWicks } from "../../web/app/engine/wicks.js";
import { promptLantern } from "../../web/app/scenery/practicals/prompt/lantern.js";
import { bronze, swingBell } from "../../web/app/game/compose/bronze.js";

const box = [322, 285, 236, 149];
const screen = [393, 248];
function paper(w,h,readback=false){
  const canvas=document.createElement("canvas");
  canvas.width=w;canvas.height=h;
  return canvas.getContext("2d",{willReadFrequently:readback});
}
async function artwork(){
  const bell=new Image();
  bell.src=new URL("../../web/assets/props/bell.webp",import.meta.url);
  const [actor]=await Promise.all([loadActor("mara"),bell.decode()]);
  return {actor,bell:bronze(bell)};
}
function scene(ctx,art,x=383.25){
  const s={scene:0,origin:0,actorWorldX:x,actorX:x,facing:1,floorY:423,carriesLight:true,
    time:2.25,dt:1/30,locomotion:{mode:1,vx:85}};
  const motion={moving:.84,distance:55.5,sitting:0};
  collectWicks(ctx,s,0);
  ctx.save();ctx.translate(505.37,306.26);swingBell(ctx,art.bell,.21,-.13);ctx.restore();
  drawActor(ctx,s,motion,art.actor);
  finishWicks(ctx);
  return s.practicals[0];
}
function crop(canvas){
  const ctx=paper(...screen),sx=canvas.width/960,sy=canvas.height/540;
  ctx.drawImage(canvas,box[0]*sx,box[1]*sy,box[2]*sx,box[3]*sy,0,0,...screen);
  return ctx;
}
function coverage(mask,dims){
  const probe=paper(1,1,true),x=Math.floor(382*dims[0]/960),y=Math.floor(355*dims[1]/540);
  probe.drawImage(mask,x,y,1,1,0,0,1,1);
  return probe.getImageData(0,0,1,1).data[3];
}
function paintedFlame(ctx,[x,y]){
  const {width,height}=ctx.canvas,sx=width/960,sy=height/540;
  const l=Math.floor((x-4)*sx),t=Math.floor((y-4)*sy),w=Math.ceil(8*sx),h=Math.ceil(8*sy);
  const probe=paper(w,h,true);
  probe.drawImage(ctx.canvas,l,t,w,h,0,0,w,h);
  const pixels=probe.getImageData(0,0,w,h).data;
  let mass=0,mx=0,my=0;
  for(let row=0;row<h;row++)for(let col=0;col<w;col++){
    const i=(row*w+col)*4;
    const heat=Math.max(0,Math.min(pixels[i]-170,pixels[i+1]-110))*pixels[i+3]/255;
    mass+=heat;mx+=heat*(l+col+.5);my+=heat*(t+row+.5);
  }
  return [mx/mass/sx,my/mass/sy];
}
function projected(art,scale,active){
  const ctx=paper(1,1),people=performerPlane(ctx);
  prepareCutout(ctx,scale);people.begin(active);
  const wick=scene(ctx,art),rendered=crop(ctx.canvas);
  const dims=[ctx.canvas.width,ctx.canvas.height],glass=paintedFlame(ctx,wick);
  const first=performerDamage(people.image);
  const oldAlpha=coverage(people.image,dims);
  people.begin(active);ctx.clearRect(0,0,960,540);
  const shifted=scene(ctx,art,481.75),damage=performerDamage(people.image),movedGlass=paintedFlame(ctx,shifted);
  const vacant=coverage(people.image,dims);
  people.begin(false);
  return {rendered,wick,shifted,dims,glass,movedGlass,oldAlpha,vacant,first,damage,released:[people.image.width,people.image.height]};
}
function direct(art){
  const ctx=paper(...screen),sx=screen[0]/box[2],sy=screen[1]/box[3];
  ctx.setTransform(sx,0,0,sy,-box[0]*sx,-box[1]*sy);
  scene(ctx,art);
  return ctx;
}
function nestedWick(scale,active){
  const ctx=paper(1,1),people=performerPlane(ctx),room={origin:960};
  prepareCutout(ctx,scale);people.begin(active);
  collectWicks(ctx,room,845);
  ctx.translate(115,0);
  performer(ctx,150,425,1,surface=>{
    surface.save();surface.translate(150,395);surface.scale(-.8,.8);
    promptLantern(surface,7,-36,.32);surface.restore();
  });
  finishWicks(ctx);
  return room.practicals[0];
}
function errors(a,b,start,end){
  const [width,height]=screen;
  let border=0,alpha=0,fill=0,colour=0;
  for(let y=1;y<height-1;y++){
    for(let x=start;x<end;x++){
      const i=4*(y*width+x),cover=a[i+3];
      if(Math.abs(a[i-1]-a[i+7])+Math.abs(a[i+3-width*4]-a[i+3+width*4])>45){
        alpha+=Math.abs(cover-b[i+3]);border++;
      }
      if(cover>250 && b[i+3]>250){
        colour+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);fill++;
      }
    }
  }
  return {alpha:alpha/border,colour:colour/(fill*3),border,fill};
}
function silhouette(image,start,end){
  const [width,height]=screen;
  let left=end,right=start,top=height,bottom=0,mass=0,firstX=0,firstY=0;
  for(let y=0;y<height;y++)for(let x=start;x<end;x++){
    const alpha=image[(y*width+x)*4+3];
    firstX+=(x+.5)*alpha;firstY+=(y+.5)*alpha;mass+=alpha;
    if(alpha>=128){
      left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
  }
  return {center:[firstX/mass,firstY/mass],bounds:[left,top,right,bottom]};
}
function comparison(images){
  const [w,h]=screen;
  const ctx=paper(w*3,h+38);
  ctx.fillStyle="#2e2926";ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);
  ctx.fillStyle="#e8d5b2";ctx.font="18px Georgia";
  for(const [i,[label,src]] of images.entries()){
    ctx.fillText(label,i*w+15,24);ctx.drawImage(src.canvas,i*w,36);
  }
  return ctx.canvas.toDataURL("image/png");
}
export async function cutoutArt(includeImage){
  const art=await artwork(),reference=direct(art);
  const old=projected(art,1,true),dense=projected(art,1.664,true),flat=projected(art,1.664,false);
  const pixels=ctx=>ctx.getImageData(0,0,...screen).data;
  const truth=pixels(reference);
  const readings=ctx=>{
    const image=pixels(ctx);
    const region=(start,end)=>({...errors(truth,image,start,end),...silhouette(image,start,end)});
    return {body:region(1,197),bell:region(198,screen[0]-1)};
  };
  return {old:readings(old.rendered),dense:readings(dense.rendered),fallback:readings(flat.rendered),
    dims:[old.dims,dense.dims],wick:[old.wick,dense.wick,dense.shifted],mask:[dense.oldAlpha,dense.vacant],
    damage:dense.damage,released:dense.released,flatMask:flat.released,
    nested:[nestedWick(1,false),nestedWick(1.664,true)],glass:[old.glass,dense.glass,dense.movedGlass],
    image:includeImage?comparison([["Original stage",old.rendered],["Live cutouts",dense.rendered],["Direct at display resolution",reference]]):null};
}
