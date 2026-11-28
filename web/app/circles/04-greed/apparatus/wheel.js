import { wheelRoof, wheelSpool } from "./outlines.js";
import { grain, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, rope, timber } from "../../../scenery/kit/workshop.js";
import { board } from "../../03-gluttony/apparatus/kitchen.js";
import { alloy, graduations, receipt } from "./foundry.js";

const roof=new Path2D(wheelRoof.svg);
const spool=new Path2D(wheelSpool.svg);
function drumAt(ctx,texture,turn) {
  ctx.save();ctx.translate(485,344);
  alloy(ctx,spool,texture,"#ba9b6c",true);
  for(let x=-25;x<=25;x+=4.2){
    const d=Math.abs(x)<15?9:14;
    stroke(ctx,[[x,-d],[x+2*Math.sin(turn),0],[x+3,d]],"#3f3227",1.2);
  }
  ctx.restore();
}
function birdcage(ctx,p,texture){
  placement(ctx,p,()=>{
    path(ctx,roof,"#5e5849","#ba9d70"); grain(ctx,roof,texture);
    for(let x=-22;x<24;x+=7) stroke(ctx,[[x,-16],[x,16]],"#a68f6e",1.45);
    stroke(ctx,[[-24,16],[25,16]],"#665744",4);
    rivet(ctx,0,-29,2.1);
  });
}
export function rentWheel(ctx,s,texture){
  const [lift,spoolRope,tail,crank,cage,paper]=s.props;
  board(ctx,287,551,399,texture);
  timber(ctx,[621,419],[622,259],8,texture);
  timber(ctx,[621,262],[676,260],8,texture);
  ironWheel(ctx,660,264,s.gate*4.5);
  rope(ctx,[[lift.x,lift.y],[469,300],[654,265],[661,268],[cage.x,cage.y-29]],2);
  drumAt(ctx,texture,crank.angle);
  rope(ctx,[[spoolRope.x,spoolRope.y],[540,345],[577,350],[580,356+s.targetX*.31]],2);
  for(let n=0;n<Math.floor(s.targetX/10);n++){
    const y=353+n*3;
    stroke(ctx,[[574,y],[584,y+1]],n%3===0?"#885740":"#c2b18d",2.7);
  }
  rope(ctx,[[485,356],[470,373],[tail.x,tail.y]],2.5);
  const points=[[467,332],[506,354],[522,390]];
  for(const [x,y] of points)oval(ctx,x,y,5.5,3,"#221e19");
  for(const p of [lift,spoolRope,tail])oval(ctx,p.x,p.y,4.8,3.5,rubbedEdge(s,p));
  graduations(ctx,304,377,11,10,0);ironWheel(ctx,crank.x,crank.y,crank.angle);
  birdcage(ctx,cage,texture);
  stroke(ctx,[[683,346],[704,346]],"#d2be92",2);
  receipt(ctx,s,paper,texture,paper.interactive || paper.state===2);
}
