import { windowFrame } from "./outlines.js";
import { grain, lampGlow, path, placement, rivet, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";
import { lamp, warm } from "../../07-violence/apparatus/iron.js";
import { bar, desk, sheet, strokes, textLine } from "./pressroom.js";

const WINDOW=new Path2D(windowFrame.svg);
const LITE=new Path2D("M-36 9 -36-41Q-31-65 3-63Q27-63 35-42L36 9Z");

function pane(ctx,p,texture){
  placement(ctx,p,()=>{
    path(ctx,WINDOW,"#655746","#a18d70");grain(ctx,WINDOW,texture);
    path(ctx,LITE,p.id===4?"#9a9689":"#a79e87","#b1a78e");grain(ctx,LITE,texture);
    stroke(ctx,[[-34,-36],[-19,-46],[-10,-56]],"rgba(227,218,190,.45)",2);
    textLine(ctx,"TRUE",0,-25,13,p.id!==4);
    textLine(ctx,"COPIES",0,-9,12,p.id!==4);
    stroke(ctx,[[-40,13],[-15,11],[39,11]],"#ad9472",2);
  });
}

export function windowGlass(ctx,state,texture){
  const [proof,light,back,...rest]=state.props;
  const views=rest.slice(0,3),drying=rest.slice(3);
  desk(ctx,354,685,371,texture);
  for(const v of views)pane(ctx,v,texture);
  rope(ctx,[[389,386],[514,389],[654,385]],1.35);
  for(const proofSheet of drying.filter((s)=>s.visible)){
    sheet(ctx,proofSheet,texture,.62);
    if(proofSheet.id===8)textLine(ctx,"TRUE COPIES",proofSheet.x,proofSheet.y+2,5);
    rivet(ctx,proofSheet.x,proofSheet.y-8,1.5);
  }
  timber(ctx,[307,399],[500,399],4.8,texture);lamp(ctx,state,light,texture,.69);
  const edge=state.shadowX;
  stroke(ctx,[[light.x+10,light.y-10],[edge,342]],"rgba(210,181,131,.39)",1.3);
  lampGlow(ctx,Math.min(662,Math.max(584,edge)),345,22,.09+state.feederDepth*.25);
  sheet(ctx,proof,texture,.82);
  if(state.complete){sheet(ctx,{x:624,y:345},texture,1.1,true);strokes(ctx,622,341,.87);}
  bar(ctx,back);warm(ctx,back);
}
