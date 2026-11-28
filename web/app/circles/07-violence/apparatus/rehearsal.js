import { frame } from "./outlines.js";
import { grain, lampGlow, oval, path, placement, rivet, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";
import { handle, lamp, mortise, pig, warm } from "./iron.js";
import { castHand, muslin, skiff, witnessShadow } from "./shadows.js";

const FRAME=new Path2D(frame.svg);
const MODEL=new Path2D("M495 341 495 273 524 254 574 254 586 269 586 340 579 341 578 275 569 265 526 264 504 278 504 341Z");

function model(ctx,state,board,texture){
  path(ctx,MODEL,"#715747","#ad8e73");grain(ctx,MODEL,texture);
  timber(ctx,[493,341],[588,342],5.9,texture);
  for(const x of [503,579])timber(ctx,[x,343],[x-3,413],6.2,texture);
  skiff(ctx,554,333,.74,"#887362");castHand(ctx,[529,324],.56,-.16,"#ad9880","#cdb598");
  const h=board.y-265;
  ctx.fillStyle="rgba(61,51,44,.90)";ctx.fillRect(board.x-16,265,34,h);
  for(const x of [board.x-13,board.x,board.x+13])stroke(ctx,[[x,265],[x+1,board.y]],"#8b7560",1.2);
  stroke(ctx,[[board.x-17,board.y],[board.x+17,board.y]],"#b69776",2.3);
  rope(ctx,[[board.x+16,board.y],[575,265],[582,266],[583,337]],1.05);
  witnessShadow(ctx,505,337,.61,state.seatShadowX,.95);
}

function witness(ctx,state,plate,texture){
  muslin(ctx,590,273,104,93,texture);
  const boat=state.targetX;
  const hand=state.shadowX;
  witnessShadow(ctx,603,344,.63,state.seatShadowX,.8);
  skiff(ctx,boat,341,.94,"#53473e");
  castHand(ctx,[hand,328],.84,-.25,"#584b40");
  const lip=285+state.seatShadowX*44;
  stroke(ctx,[[618,286],[618,lip],[643,lip],[643,286]],"rgba(56,46,40,.56)",2.3);
  placement(ctx,plate,()=>{
    path(ctx,FRAME,"#775c4a","#b69778");grain(ctx,FRAME,texture);
    ctx.fillStyle="#594f44";ctx.fillRect(-16,-11,32,20);
    if(state.progress>0)skiff(ctx,3,4,.50,"#958878");
    if(plate.interactive||state.complete)castHand(ctx,[-6,-2],.46,-.2,"#c5b7a0");
    rivet(ctx,-19,-12,1.2);
  });
  warm(ctx,plate);
}

export function rehearsal(ctx,state,texture){
  const [weight,light,rewind,plate,a,b,board]=state.props;
  witness(ctx,state,plate,texture);
  timber(ctx,[317,399],[485,399],6.4,texture);
  lamp(ctx,state,light,texture);
  lampGlow(ctx,light.x+10,light.y-13,32,.3);
  ctx.save();
  ctx.fillStyle="rgba(220,171,97,.10)";ctx.beginPath();ctx.moveTo(light.x+13,light.y-13);
  ctx.lineTo(686,285);ctx.lineTo(672,356);ctx.closePath();ctx.fill();ctx.restore();
  model(ctx,state,board,texture);
  timber(ctx,[422,366],[482,364],4.5,texture);
  for(const eye of [a,b])mortise(ctx,eye);
  pig(ctx,state,weight,texture);
  rope(ctx,[[486,395],[rewind.x,rewind.y],[574,395],[583,337]],1.6);
  handle(ctx,state,rewind);
  oval(ctx,485,396,3,3,"#aa9070");
}
