import assert from "node:assert/strict";
import { worldPoint } from "./mobile.mjs";

async function readSheet({png,spots}){
  const bytes=Uint8Array.from(atob(png),c=>c.charCodeAt(0));
  const image=await globalThis.createImageBitmap(new Blob([bytes],{type:"image/png"}));
  const canvas=globalThis.document.createElement("canvas");
  canvas.width=image.width;canvas.height=image.height;
  const ctx=canvas.getContext("2d",{willReadFrequently:true});
  ctx.drawImage(image,0,0);image.close();
  return spots.map(([u,v])=>Array.from(ctx.getImageData(Math.floor(u*canvas.width),Math.floor(v*canvas.height),1,1).data).slice(0,3));
}

export async function visibleCounterproof(page) {
  const scene=53*960;
  const left=await worldPoint(page,scene+207,315),right=await worldPoint(page,scene+243,329);
  const x=Math.floor(left[0]),y=Math.floor(left[1]),width=Math.ceil(right[0])-x,height=Math.ceil(right[1])-y;
  const shot=await page.screenshot({type:"png",clip:{x,y,width,height}});
  const fx=(right[0]-left[0])/36,fy=(right[1]-left[1])/14;
  const spots=[24,12,10,18].map(grain=>[
    (left[0]-x+fx*(2+grain+.5))/width,
    (left[1]-y+fy*(.5+5.5/12*12.3))/height,
  ]);
  const colours=await page.evaluate(readSheet,{png:shot.toString("base64"),spots});
  const unused=colours[3][1];
  assert.ok(colours.slice(0,3).every(c=>unused-c[1]>13),
    "Both dark corners and the independent thumb should be visible against the blank paper on the phone: "+JSON.stringify(colours));
  return colours;
}
