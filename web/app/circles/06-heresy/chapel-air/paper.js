import { printPiece } from "../chapel-stock/pieces.js";
import { drawReadingLight } from "./canvas-light.js";
import { readingAperture } from "./lamp.js";
import { wick } from "./grid.js";

let tissue,band;
function smallSheet(){
  const canvas=document.createElement("canvas");canvas.width=228;canvas.height=186;
  return canvas.getContext("2d");
}
export function exposePaper(ctx,s,fit){
  if(s.renderer!=="Canvas 2D" || !s.chapelAir)return;
  const c=tissue??=smallSheet();
  const x=Math.floor(fit.x-fit.ax*fit.w)-4,y=Math.floor(fit.y-fit.ay*fit.h)-4;
  c.resetTransform();c.clearRect(0,0,c.canvas.width,c.canvas.height);
  c.setTransform(3,0,0,3,-3*x,-3*y);
  printPiece(c,fit);
  c.save();c.globalCompositeOperation="source-in";
  // Source-in applies to the entire isolated paper. Assemble the beam on
  // one transparent surface before multiplying it by the photographed cut.
  const film=band??=smallSheet();
  film.resetTransform();film.clearRect(0,0,film.canvas.width,film.canvas.height);
  film.setTransform(c.getTransform());
  drawReadingLight(film,{lamp:[...wick,490,2.9],shape:{shaft:readingAperture(s)}},"255,233,188",
    [x-wick[0],x+76-wick[0]]);
  c.resetTransform();c.drawImage(film.canvas,0,0);c.restore();
  ctx.save();ctx.globalCompositeOperation="screen";ctx.globalAlpha=.88;
  ctx.drawImage(c.canvas,x,y,76,62);ctx.restore();
}
