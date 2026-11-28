import { frameLens } from "./outlines.js";
import { grain, oval, path, placement, rivet, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { beam, peg, witness } from "../../06-heresy/apparatus/archive.js";
import { bench, iceSlab, tail } from "./dock.js";
import { meltwaterHeader,quietFall,returnGutter,spreader,wetGlass } from "./meltwater.js";

const LENS=new Path2D(frameLens.svg);

function tank(ctx,c,t,field) {
  iceSlab(ctx,[c.x-23,349,45,57],t);
  wetGlass(ctx,c,field);
}

export function backwardsFrame(ctx,s,t) {
  const [window,batten,spout,gate,frame,left,right,a,b,mirage]=s.props;
  if(!mirage)return;
  bench(ctx,272,730,417,t);returnGutter(ctx);meltwaterHeader(ctx,spout,s.seatShadowX);
  tank(ctx,a,t,s.basins?.[0]);tank(ctx,b,t,s.basins?.[1]);
  timber(ctx,[441,417],[455,358],8,t);
  timber(ctx,[471,417],[453,383],5,t);
  stroke(ctx,[[582,252],[582,274],[frame.x,frame.y-4]],"#756d64",2.3);
  timber(ctx,[455,357],[frame.x,frame.y],10,t);
  const angle=frame.angle;
  const top=[455+34*Math.sin(angle),357-34*Math.cos(angle)];
  const corner=[frame.x+34*Math.sin(angle),frame.y-34*Math.cos(angle)];
  timber(ctx,[455,357],top,5,t);timber(ctx,top,corner,6,t);timber(ctx,corner,[frame.x,frame.y],6,t);
  beam(ctx,[window.x,window.y],[mirage.x,mirage.y],.40);
  oval(ctx,mirage.x,mirage.y,4.6,4.1,"rgba(203,214,205,.67)");peg(ctx,left);peg(ctx,right);
  timber(ctx,[batten.x-13,batten.y+12],[batten.x+13,batten.y-7],5.6,t);
  timber(ctx,[326,243],[626,243],5,t);
  placement(ctx,window,()=>{path(ctx,LENS,"rgba(169,193,192,.39)","#c0cec3");grain(ctx,LENS,t);});
  tail(ctx,s,window);tail(ctx,s,spout);
  spreader(ctx,spout);quietFall(ctx,s,spout,[a,b]);
  rivet(ctx,gate.x,gate.y,5.6);witness(ctx,frame);
}
