import { pleat, flap } from "./outlines.js";
import { grain, lampGlow, linear, oval, path, placement, rivet, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";
import { ballast } from "../../../scenery/fittings/pulley.js";
import { cap, horn, scarf, streamer, tail, tube } from "./windshop.js";

const PLEAT=new Path2D(pleat.svg);
const FLAP=new Path2D(flap.svg);

function support(ctx,x,y,texture) {
  timber(ctx,[x,y],[x-2,421],6,texture);
  timber(ctx,[x-12,420],[x+11,420],5,texture);
}

function tissue(ctx,prop,length,time) {
  stroke(ctx,[[prop.x,prop.y-7],[prop.x,prop.y+4]],"#6d513f",1.8);
  streamer(ctx,prop.x,prop.y,7+length*32,time);
}

export function whisper(ctx,state,texture) {
  const [stopper,elbow,ribbon,listen,air,speech,membrane]=state.props;
  const t=state.reducedMotion ? 0 : state.time;
  support(ctx,413,324,texture);
  support(ctx,626,316,texture);
  tube(ctx,[[323,313],[368,313],[382,329],[428,329],[448,315],[529,315],[546,294],[577,294],[595,312],[613,312]],7);
  tube(ctx,[[air.x,air.y],[air.x,307],[444,315]],6);
  tube(ctx,[[speech.x,speech.y],[550,339],[552,315]],6);
  tube(ctx,[[613,312],[621,318],[622,elbow.y],[elbow.x,elbow.y]],6);
  horn(ctx,319,313,Math.PI,.86);
  horn(ctx,elbow.x,elbow.y,0,1);
  horn(ctx,listen.x,listen.y,Math.PI,.94);
  horn(ctx,air.x,air.y,-Math.PI/2,.65);
  horn(ctx,speech.x,speech.y,Math.PI*.61,.64);
  tissue(ctx,membrane,state.feederDepth,t*4);
  streamer(ctx,air.x-3,air.y-9,8+state.seatShadowX*24,t*6);
  tail(ctx,state,air);
  tail(ctx,state,elbow);
  placement(ctx,stopper,()=>cap(ctx,state,stopper,texture));
  if (ribbon.state===2) streamer(ctx,ribbon.x,ribbon.y+5,4+31*state.feederDepth+7*state.seatShadowX,t*6);
  else placement(ctx,ribbon,()=>scarf(ctx,state,ribbon,texture));
  if (listen.interactive) lampGlow(ctx,listen.x,listen.y,18,.28);
}

function leather(ctx,state,texture) {
  const c=state.feederDepth*Math.PI*2;
  const spread=.83+Math.sin(c)*.22;
  ctx.save();
  ctx.translate(481,370);
  ctx.scale(1,spread);
  path(ctx,PLEAT,linear(ctx,[0,-19],[0,15],[[0,"#b08a70"],[.30,"#7c5450"],[.63,"#b18a6e"],[1,"#513e37"]]),"#c9a084");
  grain(ctx,PLEAT,texture);
  for(const x of [-34,-17,0,17,34]){
    stroke(ctx,[[x-5,-12],[x,-3],[x-4,10]],"#59433a",2.1);
    stroke(ctx,[[x-4,-12],[x+1,-3]],"#c19a7d",.9);
  }
  ctx.restore();
}

export function bellows(ctx,state,texture) {
  const [patch,weight,flap,listener,tear,exhaust,call,answer]=state.props;
  const t=state.reducedMotion ? 0 : state.time;
  timber(ctx,[385,389],[570,389],13,texture);
  support(ctx,413,391,texture);
  support(ctx,557,391,texture);
  timber(ctx,[350,380],[463,380],6.6,texture);
  rivet(ctx,453,380,4.1);
  leather(ctx,state,texture);
  tube(ctx,[[530,368],[544,368],[549,357],[549,313]],6);
  tube(ctx,[[550,355],[571,355],[586,332],[616,332],[631,310],[673,310]],6.5);
  tube(ctx,[[634,310],[634,290]],4.5);
  tube(ctx,[[674,310],[674,290]],4.5);
  horn(ctx,listener.x,listener.y,0,.79);
  tail(ctx,state,exhaust);
  stroke(ctx,[[tear.x-5,tear.y-4],[tear.x+1,tear.y],[tear.x-2,tear.y+4],[tear.x+6,tear.y+7]],"#382d29",2);
  placement(ctx,patch,()=>scarf(ctx,state,patch,texture));
  placement(ctx,weight,()=>{ctx.scale(.61,.61);ballast(ctx,state,weight,texture);});
  tube(ctx,[[573,325],[573,389]],3);
  placement(ctx,flap,()=>{path(ctx,FLAP,"#956e59","#d5b18b");rivet(ctx,0,0,2.6);});
  rope(ctx,[[flap.x,flap.y],[583,349]],1.3);
  for(const p of [call,answer]){
    stroke(ctx,[[p.x,291],[p.x,p.y]],"#c1a187",1.5);
    oval(ctx,p.x,290,4.1,1.8,"#60483b");
    streamer(ctx,p.x,p.y,18+(290-p.y)*.18,t*4);
  }
  if(listener.interactive) lampGlow(ctx,listener.x,listener.y,20,.29);
}
