import { dryInFrame,wetRects } from "../../scenery/terrain/dry-passage.js";
import { frontElevation } from "../../scenery/terrain/terrain.js";
import { wetStage } from "../../scenery/plates/places.js";
import { drawPlatePair } from "../../scenery/plates/registration-pair.js";
import { lightsInView } from "../../lighting/incident.js";
import { drawPieces, nearbyPieces } from "../../scenery/fittings/flypieces.js";
import { paintRearWater } from "../../scenery/upstage/fallback-water.js";
import { projectCourtWater } from "../../circles/03-gluttony/rain-gallery/water.js";
import { paintBasins } from "./basin-projection.js";
import { backlight } from "../../lighting/canvas.js";
import { drawMist } from "../../effects/breath/optics.js";
import { chapelAtmosphere } from "../../circles/06-heresy/chapel-air/canvas-haze.js";

function pool(ctx, source, state, base) {
  const level=465-state.water*2;
  ctx.fillStyle = "#161611";
  for (let col = 0; col < 128; col++) {
    const x = col * 7.5,world=base+x+3.75;
    const slope = (frontElevation(state,world+4)-frontElevation(state,world-4))*.125;
    const line = level - frontElevation(state,world);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, line, 8, 540 - line);
    ctx.clip();
    ctx.fillRect(x, line, 8, 540 - line);
    ctx.globalAlpha = 0.52;
    ctx.translate(-slope*110, line * 1.66);
    ctx.scale(1, -0.66);
    ctx.drawImage(source, 0, 0);
    ctx.restore();
  }
}

function canvasLayer(width,height){
  const layer=document.createElement("canvas");
  layer.width=width;
  layer.height=height;
  return layer;
}
function foregroundPool(ctx,scene,state,setting,base,waves){
  const dry=dryInFrame(base),left=setting.index*960-base;
  ctx.save();ctx.beginPath();
  if(wetStage(setting.index))wetRects(ctx,left,dry);
  if(wetStage(setting.index+1))wetRects(ctx,left+960,dry);
  ctx.clip();
  pool(ctx,scene,state.surface?state:{...state,surface:waves},base);
  ctx.restore();
}
// The Canvas 2D projector for browsers without WebGPU: the same plates,
// cutouts and practicals, lit by 2D compositing.
export function canvasRenderer(canvas, image, {plane,flies,upstage,recess,firelight}) {
  const ctx = canvas.getContext("2d", { alpha: false });
  const scene=canvasLayer(960,540);
  const paint = scene.getContext("2d", { alpha: false });
  const illuminate=backlight(),chapel=chapelAtmosphere();
  const pair=drawPlatePair(canvasLayer);
  paint.drawImage(image, 0, 0, 960, 540);
  return {
    mode: "Canvas 2D",
    draw(view, state, setting) {
      const waves = state.surface;
      const base = view.center - 480;
      const left = setting.index * 960 - base;
      paint.fillStyle = "#18120f";
      paint.fillRect(0, 0, 960, 540);
      pair(paint, setting.plates, left);
      if(recess?.active)paint.drawImage(recess.image,0,0);
      paintRearWater(paint,state,setting,left);
      projectCourtWater(paint,state,base);
      if(upstage.active)paint.drawImage(upstage.image,0,0);
      const sources=lightsInView(state,base);
      illuminate(paint,plane,sources);
      firelight?.draw(paint,upstage);
      chapel(paint,plane,state,base,sources);
      ctx.setTransform(canvas.width / view.w, 0, 0, canvas.height / view.h, 0, 0);
      ctx.translate(view.w / 2 - 480, -view.y);
      ctx.drawImage(scene, 0, 0);
      // Put the moving bodies into the reflection source after presenting the
      // scenery. Their translucent edges appear just once in front of the water.
      paint.drawImage(plane, 0, 0, 960, 540);
      foregroundPool(ctx,scene,state,setting,base,waves);
      ctx.drawImage(plane, 0, 0, 960, 540);
      paintBasins(ctx,scene,state,base);
      drawMist(ctx,state.mist,base,sources);
      drawPieces(ctx,flies,nearbyPieces(view.center));
    },
    close() {},
  };
}
