import { breadlineBurlap, breadlineWire } from "./outlines.js";
import { grain, oval, path, placement, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";
import { board, paper, pipe, stud } from "./kitchen.js";
import { raceway,husk,surface } from "../breadrace/channel.js";
import { sampleCup } from "../breadrace/sample.js";
import { sackLabel,sackMouth,tradeCut,woodenFeed } from "../breadrace/labels.js";
import { telltale } from "../breadrace/miller.js";
import { deliveryWire,receiptStand } from "../breadrace/skep.js";

const BURLAP = new Path2D(breadlineBurlap.svg);
const WIRE = new Path2D(breadlineWire.svg);

function sack(ctx,s,p,texture,index) {
  placement(ctx,p,() => {
    path(ctx,BURLAP,["#8b7b5e","#a48e68","#71644f"][index],rubbedEdge(s,p));
    grain(ctx,BURLAP,texture);
    stroke(ctx,[[-8,-15],[-2,-13],[7,-15]],"#c7ab78",2);
    for (let k=0;k<=index;k++) stroke(ctx,[[-7+k*6,7],[-5+k*6,0]],"#4b372b",1.7);
  });
  const r=s.breadrace;
  sackMouth(ctx,p,index,r?.pocket===index+1 || r?.feeding && index===1 || r?.stamped && index===0);
}

function basket(ctx,s,p,texture,coarse) {
  placement(ctx,p,() => {
    path(ctx,WIRE,"#635544",rubbedEdge(s,p)); grain(ctx,WIRE,texture);
    ctx.save(); ctx.clip(WIRE);
    for (let i=-35;i<28;i+=coarse?7:4) {
      stroke(ctx,[[i,-7],[i+6,17]],"#b2a184",.85);
      stroke(ctx,[[i+9,-7],[i,14]],"#8a7b60",.85);
    }
    ctx.restore();
    rope(ctx,[[-21,-6],[0,-27],[20,-6]],1.4);
    oval(ctx,0,-6,23,3.1,"#9c896a");
    oval(ctx,0,-6,20.2,1.8,"#3d3429");
  });
}

function balanceFloat(ctx,s,basket) {
  if(Math.abs(basket.x-559)>1)return;
  const heel=basket.y+18;
  rope(ctx,[[559,heel-1],[559,heel+12]],1.1);
  stroke(ctx,[[554,heel+13],[558,heel+15],[565,heel+14]],"#a28f67",4.5);
  if(s.breadrace?.sections[3].depth>.02 && heel+16>=surface(s.breadrace,559))
    stroke(ctx,[[555,heel+15],[563,heel+16]],"#798673",1.1);
}

export function breadline(ctx,s,texture) {
  const [coarse,fine,flour,chaff,salt,gate,k0,k1,k2,tag,cup,peg,scale,feeder]=s.props;
  if (!feeder) return;
  board(ctx,254,710,423,texture); timber(ctx,[399,270],[599,270],8,texture);
  deliveryWire(ctx,s);telltale(ctx,s);
  for (const hook of [peg,scale]) { rope(ctx,[[hook.x,273],[hook.x,hook.y]],1.6); stud(ctx,hook); }
  raceway(ctx,s,texture);woodenFeed(ctx,s);
  pipe(ctx,[[gate.x,343],[gate.x,405]],3); stud(ctx,gate);
  balanceFloat(ctx,s,coarse);balanceFloat(ctx,s,fine);
  basket(ctx,s,coarse,texture,true); basket(ctx,s,fine,texture,false);
  for(let i=0;i<Math.round(s.water*12);i++)husk(ctx,coarse.x-14+(i*7)%26,coarse.y-5-(i%3)*1.1,i*.6,.83);
  [flour,chaff,salt].forEach((p,i)=>sack(ctx,s,p,texture,i));
  [k0,k1,k2].forEach((p,i)=>sackLabel(ctx,p,i,s.breadrace?.stamped && i===0));
  sampleCup(ctx,s,cup,texture);
  receiptStand(ctx,tag,s.breadrace);
  paper(ctx,s,tag,texture,true);
  if(tag.visible)tradeCut(ctx,tag.x-3,tag.y+7,1.5);
}
