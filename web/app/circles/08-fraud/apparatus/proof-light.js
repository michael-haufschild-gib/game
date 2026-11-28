import { linear,stroke } from "../../../scenery/kit/material.js";
import { lamp } from "../../07-violence/apparatus/iron.js";
import { leaf } from "./outlines.js";
import { proofScale,reflectedPath,upperWick } from "./projection.js";

const PAPER=new Path2D(leaf.svg);
export function lightAt(c,s,prop,texture,scale){
  c.save();c.translate(-15*scale,15*scale);lamp(c,s,prop,texture,scale);c.restore();
}
export function upperPath(c,s,cover,texture){
  const p=upperWick;
  stroke(c,[[p.x,p.y],[cover.x,cover.y-8],[s.targetX,320]],"rgba(211,183,132,.32)",1.15);
  lightAt(c,s,p,texture,.59);
}
function edgeOnPaper(ctx,card,x){
  ctx.save();ctx.translate(card.x,card.y);ctx.scale(proofScale,proofScale);ctx.clip(PAPER);
  const u=(x-card.x)/proofScale;
  const light=linear(ctx,[u-4.1,0],[u+6.3,0],[[0,"rgba(255,225,153,0)"],
    [.35,"rgba(255,222,151,.79)"],[.52,"rgba(246,204,111,.89)"],[.59,"rgba(57,42,32,.70)"],
    [.71,"rgba(88,68,43,.35)"],[1,"rgba(155,124,81,0)"]]);
  ctx.fillStyle=light;ctx.fillRect(u-4.1,-10,10.4,20);
  ctx.restore();
}
export function evidenceLight(c,s,card,mirror,source){
  // Native meter 7 is twice the mirror tangent minus the incident bearing.
  const ray=reflectedPath(mirror,card,s.feederDepth);
  const hit=[mirror.x,mirror.y];
  stroke(c,[[source.x,source.y],hit],"rgba(222,191,126,.56)",1.2);
  const scatter=linear(c,hit,ray.end,[[0,"rgba(232,199,131,.72)"],[1,ray.lands?"rgba(234,208,149,.58)":"rgba(220,188,118,.20)"]]);
  stroke(c,[hit,ray.end],scatter,1.3);
  if(ray.lands)edgeOnPaper(c,card,ray.end[0]);
}
