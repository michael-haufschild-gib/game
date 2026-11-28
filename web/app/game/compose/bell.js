import { returnLine } from "../journey/house-call.js";
import { swingBell } from "./bronze.js";
import { oval,stroke } from "../../cast/company/drawing.js";

export const bellPosition = { x: 701, y: 139 };

export function touchesCord(x, y) {
  const bell=Math.abs(x-bellPosition.x)<54 && y>bellPosition.y-9 && y<413;
  return bell || Math.hypot(x-returnLine.x,y-returnLine.y)<28;
}

function hemp(ctx, from, to) {
  ctx.strokeStyle = "#2a1a10";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(0, from);
  ctx.lineTo(0, to);
  ctx.stroke();
  ctx.strokeStyle = "#b69a65";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.strokeStyle = "#322519";
  ctx.setLineDash([2, 4]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function returnCord(ctx,y,turn) {
  const x=returnLine.x;
  const end=[bellPosition.x+18*Math.cos(turn),bellPosition.y+18*Math.sin(turn)];
  const path=[[x,y-8],[x,112],[x+5,107],[625,116],[632,119],end];
  stroke(ctx,path,"#30251c",2.7);stroke(ctx,path,"#a58a61",1);
  for(const [cx,cy] of [[x+4,112],[626,122]]){
    oval(ctx,cx,cy,5.4,5.4,"#423829");
    oval(ctx,cx,cy,2.5,2.5,"#aa906a");
  }
  ctx.strokeStyle="#b49971";ctx.lineWidth=2.2;
  ctx.beginPath();ctx.ellipse(x,y-2,3.4,7,0,0,2*Math.PI);ctx.stroke();
}

export function drawBell(ctx, metal, state) {
  const picture=state.houseCall;
  const turn=picture?.shell ?? 0;
  returnCord(ctx,picture?.lineY ?? returnLine.y,turn);
  ctx.save();
  ctx.translate(bellPosition.x, bellPosition.y);
  hemp(ctx, -300, 9);
  swingBell(ctx,metal,turn,picture?.tongue ?? 0);
  ctx.rotate(turn);
  hemp(ctx, 99, 203);
  ctx.strokeStyle = "#c2a477";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 213, 6, 13, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
