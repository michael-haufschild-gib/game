import { drawMouth } from "./materials.js";
import { mouthFor } from "./mouths.js";
import { practical } from "../../engine/wicks.js";
import { lampGlow } from "../../scenery/kit/material.js";

// Tilde's shovel tips into this lip at (84,383), in the east room.
export const eastGrate={slot:5,x:71,y:365,width:26,height:21};

export function mouthBounds(mouth){
  const rise=mouth.width*(mouth.shear??0);
  return [mouth.x,mouth.y+Math.min(0,rise),mouth.width,mouth.height+Math.abs(rise)];
}
export function stovePatch(room){
  if(!room.fireboxGas)return null;
  const mouth=mouthFor(room.scene);
  return {key:room.scene+(room.emittingMouth?"-lining":"-oven"),revision:room.firebox.revision,
    box:mouthBounds(mouth),
    draw:ctx=>drawMouth(ctx,mouth,room.emittingMouth?null:room.fireboxGas,room.firebox)};
}

// The burning field is behind the lip. Its reflected light and apparent
// size come from the same gas that supplied the cutout's color.
export function grateGas(c,room){
  const heat=room.grateFire;
  if(!heat?.power)return;
  const {x,y,width,height}=eastGrate;
  const cx=x+heat.cx*width,cy=y+heat.cy*height;
  const brightness=Math.min(1.05,Math.sqrt(heat.power)*2.8);
  lampGlow(c,cx,cy,12+brightness*11,brightness*.29);
  practical(c,cx,cy,{radius:38+brightness*23,power:brightness*.68,tint:.96,
    heat:Math.min(1,heat.exhaust*.75+brightness*.3),
    width:width*heat.spreadX,height:height*heat.spreadY});
  if(room.grateGas)c.drawImage(room.grateGas,x,y,width,height);
}
