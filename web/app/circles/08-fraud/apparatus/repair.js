import { slug, roller } from "./outlines.js";
import { grain, linear, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { warm } from "../../07-violence/apparatus/iron.js";
import { desk, pin, sheet, strokes, textLine } from "./pressroom.js";

const SLUG=new Path2D(slug.svg);
const ROLLER=new Path2D(roller.svg);

function proofMark(ctx,p,side,texture){
  sheet(ctx,p,texture,.84);
  strokes(ctx,p.x,p.y-5,.88);
  const offset=side===1?-1.65:1.65;
  stroke(ctx,[[p.x+offset,p.y-9],[p.x+offset-1,p.y+8]],"#d6c6a4",1.65);
  stroke(ctx,[[p.x+offset+1.6,p.y-8],[p.x+offset+.8,p.y+8]],"#6f6251",.82);
}

function chase(ctx,texture) {
  timber(ctx,[419,373],[426,354],5.6,texture);
  timber(ctx,[548,373],[540,354],5.6,texture);
  timber(ctx,[416,357],[551,357],6.8,texture);
  for(let row=0;row<2;row++){
    for(let col=0;col<14;col++){
      const x=425+col*8.25,y=345+row*5;
      stroke(ctx,[[x,y],[x+4.5,y-1],[x+4.6,y+1]],"#82775e",2.6);
      stroke(ctx,[[x+1,y-1.2],[x+3.5,y-1.4]],"#b3a482",.76);
    }
  }
  stroke(ctx,[[485,343],[484,349],[487,354]],"#c6b89b",1.05);
  timber(ctx,[570,343],[570,376],5.5,texture);
  timber(ctx,[570,341],[617,344],4.6,texture);
}
export function repair(ctx,state,texture){
  const [roller,a,b,feeler,slug,reg,...plates]=state.props;
  desk(ctx,338,658,379,texture);chase(ctx,texture);
  for(const piece of plates)placement(ctx,piece,()=>{
    path(ctx,SLUG,linear(ctx,[0,-8],[0,8],[[0,"#b29a6f"],[.45,"#97845e"],[1,"#625846"]]),"#c0ab85");
    grain(ctx,SLUG,texture);textLine(ctx,"AVIS",0,1,7,true);
  });
  timber(ctx,[349,365],[573,365],4.2,texture);
  placement(ctx,roller,()=>{
    path(ctx,ROLLER,"#504b43",rubbedEdge(state,roller));grain(ctx,ROLLER,texture);
    stroke(ctx,[[0,-13],[6,-17],[16,-10],[19,-1]],"#a59376",2.2);
    oval(ctx,19,1,3,6,"#785e49");
  });
  pin(ctx,reg);
  for(const p of [a,b].filter((v)=>v.visible))proofMark(ctx,p,p.id,texture);
  stroke(ctx,[[feeler.x-15,feeler.y+3],[feeler.x+5,feeler.y],[feeler.x+13,feeler.y-2]],rubbedEdge(state,feeler),1.6);
  stroke(ctx,[[feeler.x-13,feeler.y+4],[feeler.x-4,feeler.y+1]],"#866448",4.4);
  placement(ctx,slug,()=>{
    const shift=state.complete?-13:slug.interactive?-5:0;
    ctx.translate(shift,shift);
    path(ctx,SLUG,"#998365","#bda887");textLine(ctx,"IX",0,1,6,true);rivet(ctx,10,3,1.1);
  });
  warm(ctx,slug);
}
