import { foldCorners } from "./hit-shapes.js";
import { bob } from "./outlines.js";
import { grain, linear, oval, path, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";
import { warm } from "../../07-violence/apparatus/iron.js";
import { bar, desk, ring, witnesses } from "./pressroom.js";

const BOB=new Path2D(bob.svg);

function fold(ctx,a,b,shade,texture) {
  const sheet=new Path2D();
  const [start,...edges]=foldCorners(a,b);
  sheet.moveTo(...start);for(const edge of edges)sheet.lineTo(...edge);sheet.closePath();
  path(ctx,sheet,linear(ctx,a,b,[[0,"#bcab8d"],[1,shade]]),"#cabb9f");grain(ctx,sheet,texture);
  stroke(ctx,[[a[0],a[1]-9],[a[0]-.5,a[1]+9]],"#8b7d65",1.3);
  for(const f of [.28,.37,.73]){
    const x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;
    stroke(ctx,[[x,y-4],[x+3,y-5],[x+5,y-3],[x+9,y-4]],"#877b68",.8);
  }
}
function cords(ctx,weights,holes,texture){
  for(const [n,p] of weights.entries()){
    const goal=[454,526,596][n],h=holes[n];
    stroke(ctx,[[goal-3,276],[goal,281],[goal+3,276]],"#dac4a0",1.6);
    rope(ctx,[[p.x,281],[p.x,p.y-7]],1.25);
    ctx.save();ctx.translate(p.x,p.y);path(ctx,BOB,"#8e7963","#c8af8b");grain(ctx,BOB,texture);ctx.restore();
    ring(ctx,h,3.8);
  }
}

export function folds(ctx,state,texture){
  const [first,second,tail,u,v,w,stick,h1,h2,h3,record]=state.props;
  desk(ctx,404,686,399,texture);
  timber(ctx,[403,399],[407,276],7,texture);timber(ctx,[405,279],[630,279],5.6,texture);
  const a=[425,369],b=[first.x,first.y],c=[second.x,second.y],d=[tail.x,tail.y-15];
  fold(ctx,a,b,"#ab9a7f",texture);fold(ctx,b,c,"#938572",texture);fold(ctx,c,d,"#c8bca1",texture);
  for(const p of [first,second,tail])bar(ctx,p,rubbedEdge(state,p));
  cords(ctx,[u,v,w],[h1,h2,h3],texture);
  timber(ctx,[646,398],[stick.x,stick.y],6,texture);rivet(ctx,stick.x,stick.y,3);
  if(state.complete){
    fold(ctx,[421,393],[641,393],"#c7b796",texture);
    witnesses(ctx,record.x,392,1.4);
  }
  oval(ctx,stick.x,stick.y,2,2,"#d0b696");warm(ctx,stick);
}
