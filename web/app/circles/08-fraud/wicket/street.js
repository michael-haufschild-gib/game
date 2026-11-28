import { lampGlow,rivet,rubbedEdge,stroke } from "../../../scenery/kit/material.js";
import { ironWheel,rope,timber } from "../../../scenery/kit/workshop.js";
import { child,seated } from "./actors.js";
import { blank,board,step,track,sheetOnTray } from "./layout.js";
import { cut,oldShoes,pane,rails,salt,tally } from "./wood.js";

function boardFace(ctx,d,p,texture){
  const lifted=d.tilt>.62,green=lifted?"#778554":"#786a59";
  const tilt=(d.tilt-.5)*.34;
  cut(ctx,board,[p.x,p.y,tilt],[green,"#c6b18c"],texture);
  if(lifted){
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(tilt);
    stroke(ctx,[[-9,-2],[-5,3],[4,-5],[9,-5]],"#d6d5a7",2.1);ctx.restore();
  }else stroke(ctx,[[p.x-7,p.y],[p.x+7,p.y]],"#9e8e75",1.6);
}
function shutters(ctx,d,texture) {
  pane(ctx,161,285,89,68);
  timber(ctx,[160,351],[249,350],9,texture);
  for(const x of [162,187,211,233])timber(ctx,[x,336],[x+15,336],7.8,texture);
  for(const x of [159,248])timber(ctx,[x,425],[x,282],7,texture);
  rails(ctx,160,284,89,69,texture);
  timber(ctx,[164,358],[198,357],6,texture);
  salt(ctx,{x:172,y:356});salt(ctx,{x:185,y:356});
  const tip=[174,355],r=track(d);
  timber(ctx,r[0],r[2],5.2,texture);
  rope(ctx,[[r[2][0],r[2][1]],[236,310],[210,310]],1.3);
  rivet(ctx,...tip,3.5);
}
function blotter(ctx,r,e,texture){
  const p=e(1401),d=r.wicket;
  if(d.paper===0&&p.visible)cut(ctx,blank,[p.x,p.y,p.state===1?-.13:.06],["#cabd9c",rubbedEdge(r,p)],texture);
  if(d.paper===1){
    const q=sheetOnTray(d);cut(ctx,blank,[q.x,q.y,q.angle],["#cabb9a","#e1d1a8"],texture);
  }
}
export function street(ctx,r,e,texture){
  const d=r.wicket,foot=e(1400),crank=e(1402),token=e(1404),top=e(1405);
  oldShoes(ctx,232,411,texture);seated(ctx,"clerk",[230,416,-1,1.03],{x:215,y:363});
  const canReach=d.step>=137&&d.step<=153;
  child(ctx,r,canReach?123:109,{x:134,y:canReach?352:373},canReach);
  shutters(ctx,d,texture);
  cut(ctx,step,[foot.x,foot.y],["#81694e",rubbedEdge(r,foot)],texture);
  for(const x of [141,149])stroke(ctx,[[x-2,413],[x+1,412],[x+2,409]],"#c6b99a",1.5);
  boardFace(ctx,d,top,texture);lampGlow(ctx,203,303,24,.16);
  timber(ctx,[169,381],[238,381],5,texture);
  stroke(ctx,[[174,355],[crank.x,crank.y]],"#98876a",3.5);rivet(ctx,crank.x,crank.y,3.4);
  ironWheel(ctx,229,383,d.travel*2.5);
  stroke(ctx,[[229,383],[223,394],[209,397],[199,399]],"#ab8a60",3.2);
  blotter(ctx,r,e,texture);if(token.visible)tally(ctx,token,texture);
}
