import { costumeTile } from "./atlas.js";
import { residentTile } from "./residents.js";
import { illuminateStamp } from "./canvas.js";
import { paintCurtainMask } from "../../circles/07-violence/apparatus/fire-matte.js";
import { printedInFerryLight } from "../../scenery/practicals/ferry-cloth.js";

const drawing=new WeakMap(),buffers=new WeakMap();

export function beginCostume(ctx,width,height){
  const material={width,height,stamps:[]};
  drawing.set(ctx,material);
  return material;
}
function register(ctx,material,tile,destination){
  if(!tile)return;
  const matrix=ctx.getTransform();
  if(Math.abs(matrix.a*matrix.d-matrix.b*matrix.c)<1e-10)return;
  material.stamps.push({tile,dest:destination,matrix});
}
export function stampCostume(ctx,role,key,destination){
  const material=drawing.get(ctx);
  if(material)register(ctx,material,costumeTile(role,key),destination);
}
export function stampResident(ctx,role,key,destination,rows){
  const material=drawing.get(ctx);
  if(material)register(ctx,material,residentTile(role,key,rows),destination);
}
function pad(ctx,key,w,h){
  let sheet=buffers.get(ctx);
  if(!sheet){sheet={};buffers.set(ctx,sheet);}
  if(!sheet[key])sheet[key]=document.createElement("canvas").getContext("2d");
  const target=sheet[key];
  if(target.canvas.width<w)target.canvas.width=Math.ceil(w/32)*32;
  if(target.canvas.height<h)target.canvas.height=Math.ceil(h/32)*32;
  target.resetTransform();target.globalAlpha=1;target.globalCompositeOperation="source-over";
  target.clearRect(0,0,w,h);
  return target;
}
function copy(ctx,sheet,w,h,operation){
  ctx.globalCompositeOperation=operation;
  ctx.drawImage(sheet.canvas,0,0,w,h,0,0,w,h);
}

// Call after compositing the original albedo. The GPU still receives exactly
// the existing performer coverage for every resident, tool and translucent rim.
export function packPerformer(ctx,width,height,material){
  drawing.delete(ctx);
  ctx.save();ctx.resetTransform();ctx.globalAlpha=1;
  ctx.globalCompositeOperation="source-in";ctx.fillStyle="#000";
  ctx.fillRect(0,0,width,height);
  if(material?.stamps.length){
    // Source-atop preserves the original crop's alpha after each piece.
    // Its RGB accumulates in the same order as the overlaid paper costume.
    ctx.globalCompositeOperation="source-atop";
    for(const {tile,dest,matrix} of material.stamps){
      ctx.setTransform(matrix);ctx.drawImage(tile.image,...tile.crop,...dest);
    }
  }
  ctx.restore();
}

// The actor crop remains at its original alpha. Both temporary canvases fit
// that envelope. The projector makes no per-frame pixel reads.
export function lightCostume(ctx,material,area,scale,lights){
  drawing.delete(ctx);
  if(!material||!lights?.length)return;
  const iron=lights.some(source=>source.castFraction&&source.curtains?.length);
  if(!material.stamps.length&&!iron)return;
  const {width:w,height:h}=material;
  const tinted=pad(ctx,"tinted",w,h);
  copy(tinted,ctx,w,h,"source-over");
  if(material.stamps.length){
    const response=pad(ctx,"field",w,h),frame={area,scale,lights};
    const sheet=key=>pad(ctx,key,w,h);
    printedInFerryLight(response,frame,sheet,(surface,light)=>{
      for(const stamp of material.stamps)illuminateStamp(surface,stamp,light);
    });
    copy(tinted,response,w,h,"overlay");
  }
  if(iron){
    const shade=pad(ctx,"shadow",w,h);
    paintCurtainMask(shade,area,scale,lights);copy(tinted,shade,w,h,"source-atop");
  }
  ctx.save();ctx.resetTransform();ctx.globalAlpha=1;
  copy(ctx,tinted,w,h,"source-atop");
  ctx.restore();
}
