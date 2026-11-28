import { shim } from "./outlines.js";
import { grain, linear, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, rope, timber } from "../../../scenery/kit/workshop.js";
import { warm } from "../../07-violence/apparatus/iron.js";
import { bar, desk, pin, sheet, witnesses } from "./pressroom.js";

const SHIM=new Path2D(shim.svg);

function screw(ctx,x,end,amount,texture){
  timber(ctx,[x-1,236],[x,end],7.4,texture);
  for(let y=242+amount%5;y<end;y+=5)stroke(ctx,[[x-4,y+2],[x+4,y-1]],"#b1a089",1.3);
}

function bed(ctx,p,packing,texture){
  const x=p.x,y=p.y;
  timber(ctx,[x-42,378],[x+40,378],7.4,texture);
  timber(ctx,[x-38,y],[x+38,y],9.6,texture);
  for(let j=0;j<3;j++)stroke(ctx,[[x-30,y+7+j*3.4],[x+27,y+5+j*3.4]],packing?"#b4a487":"#87765c",1.5);
  sheet(ctx,{x,y:y-5},texture,.67);
}

function telltale(ctx,strip,state,texture){
  sheet(ctx,strip,texture,.72,true);
  const ends=[state.feederDepth,state.seatShadowX];
  for(const [i,pressure] of ends.entries()){
    const x=strip.x-7+i*13;
    stroke(ctx,[[x,strip.y-5],[x+.8,strip.y+5]],`rgba(57,48,41,${.08+pressure*.9})`,.7+pressure*4.7);
  }
}
export function debt(ctx,state,texture){
  const [spacer,packing,strip,stop,haul,proof,a,b,c,left,right]=state.props;
  desk(ctx,352,685,399,texture);
  timber(ctx,[395,395],[395,245],10,texture);timber(ctx,[608,395],[607,245],10,texture);
  timber(ctx,[387,246],[614,246],12,texture);
  const turn=(haul.y-328)/77,tip=296+32*turn;
  screw(ctx,501,tip,turn*24,texture);ironWheel(ctx,501,257,turn*3.9);
  timber(ctx,[408,tip],[596,tip],9.5,texture);
  rope(ctx,[[503,253],[631,250],[haul.x,haul.y-5]],1.85);bar(ctx,haul);
  for(const g of [a,b,c])pin(ctx,g);
  bed(ctx,left,false,texture);bed(ctx,right,true,texture);
  placement(ctx,spacer,()=>{path(ctx,SHIM,linear(ctx,[-10,-5],[10,4],[[0,"#afa28a"],[1,"#6a6255"]]),rubbedEdge(state,spacer));grain(ctx,SHIM,texture);});
  timber(ctx,[508,394],[509,352],3.8,texture);bar(ctx,packing);
  timber(ctx,[376,329],[499,328],4.1,texture);bar(ctx,stop);
  telltale(ctx,strip,state,texture);rivet(ctx,haul.x,haul.y+3,2);
  if(proof.interactive||state.complete){
    sheet(ctx,{x:proof.x-6,y:proof.y+2},texture,.63);sheet(ctx,proof,texture,.65);
    witnesses(ctx,proof.x,proof.y,.48);warm(ctx,proof);
  }
  oval(ctx,501,tip,2.1,1.8,"#cbb498");
}
