import { grain,linear,oval,path,rivet,stroke } from "../../../scenery/kit/material.js";
import { coverPoint,folio,masterPoint,outline,padOutline } from "./geometry.js";
import { cityHand,neighbours } from "./printing.js";
import { boardShadow } from "./shadow.js";

function polygon(points){
  const p=new Path2D();
  p.moveTo(...points[0]);for(const pt of points.slice(1))p.lineTo(...pt);
  p.closePath();return p;
}
const BOARD=[[617,351],[673,349],[681,357],[683,386],[619,386],[614,381]];
export const writingBoard=polygon(BOARD);
function board(ctx,texture){
  const shape=writingBoard;
  path(ctx,shape,linear(ctx,[617,351],[681,386],[[0,"#5c4736"],[.6,"#4c382c"],[1,"#302720"]]),"#91734f");
  grain(ctx,shape,texture);
  stroke(ctx,[[620,385],[677,385],[682,383]],"#ab8963",1);
  for(const [x,y] of [[618,354],[677,383]])rivet(ctx,x,y,1.5);
}
function dampArea(ctx,s){
  if(s.wet<=.015)return;
  const k=Math.sqrt(s.wet);
  const patch=[[1,1],[1,1-.69*k],[1-.05*k,1-.62*k],[1-.15*k,1-.57*k],
    [1-.17*k,1-.44*k],[1-.24*k,1-.35*k],[1-.23*k,1-.2*k],[1-.3*k,1]];
  const points=patch.map(([u,v])=>coverPoint(s,u,v));
  path(ctx,polygon(points),"rgba(91,87,78,.33)");
  stroke(ctx,points.slice(1,-1),"rgba(112,94,91,.49)",.65);
}
function skin(ctx,s,texture){
  const edge=outline(s,coverPoint),p=polygon(edge),lo=coverPoint(s,.08,.7),hi=coverPoint(s,.84,.3);
  path(ctx,p,linear(ctx,lo,hi,[[0,"#b7aa94"],[.39,"#bfb4a1"],[1,"#a99d8b"]]),"#d3c5ab");
  grain(ctx,p,texture);
  dampArea(ctx,s);cityHand(ctx,s);
  for(const [u,a,b] of [[.07,.1,.18],[.09,.11,.21],[.94,.73,.79],[.95,.72,.84]]){
    stroke(ctx,[coverPoint(s,u,a),coverPoint(s,u+.005,b)],"#cbbda9",.6);
  }
  if(s.peel>0 && s.peel<.99){
    const u=s.seam+(1-s.seam)*.46;
    stroke(ctx,[coverPoint(s,u,.05),coverPoint(s,u,.49),coverPoint(s,u,.92)],"rgba(226,214,186,.69)",1);
  }
  stroke(ctx,[coverPoint(s,.91,1),coverPoint(s,1,1),coverPoint(s,.99,.75)],"#e6d4b3",1.2);
}
function pad(ctx,p,water,texture){
  if(!p || p.kind!==732)return;
  ctx.save();ctx.translate(p.x,p.y);const shape=polygon(padOutline);
  path(ctx,shape,"#a58d79","#cdb69b");grain(ctx,shape,texture);
  ctx.globalAlpha=water;path(ctx,shape,"rgba(79,69,65,.69)");ctx.globalAlpha=1;
  for(const [x,y] of [[-4,-1],[1,-2],[4,0],[-2,2]]){
    stroke(ctx,[[x-1,y+1],[x+.1,y-1],[x+2,y]],"#b29d89",.8);
  }
  stroke(ctx,[[-7,2],[-2,4],[4,3],[7,1]],"#6e6256",1.15);
  ctx.restore();
}
export function contestedSheet(ctx,state,texture){
  const s=folio(state,state.props);
  board(ctx,texture);
  if(s.tent>.01)boardShadow(ctx,state,s,writingBoard,true);
  const body=polygon(outline(s,masterPoint));
  path(ctx,body,"#d8c39c","#ead4ae");grain(ctx,body,texture);
  neighbours(ctx,s);
  if(s.peel>.002)boardShadow(ctx,state,s,writingBoard,false);
  skin(ctx,s,texture);
  if(state.forgedInk?.pinned){
    const peg=state.props[4];
    oval(ctx,peg.x,peg.y,2.35,1.9,"#9f8156");rivet(ctx,peg.x,peg.y,1.35);
  }
  pad(ctx,state.props[6],state.forgedInk?.padWater??0,texture);
}
