import { ribbonEdges } from "./ribbons.js";
import { rag, stopper, mouth } from "./outlines.js";
import { clothEdges } from "./cloth-layout.js";
import { controlLine } from "../../../scenery/kit/control-lines.js";
import { grain, linear, oval, path, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, rope } from "../../../scenery/kit/workshop.js";
import { lustReach } from "./anchors.js";
import { propPicture } from "../../../scenery/plates/prop-picture.js";

const RAG=new Path2D(rag.svg);
const CAP=new Path2D(stopper.svg);
const MOUTH=new Path2D(mouth.svg);

export function scarf(ctx,state,prop,texture) {
  const edge=rubbedEdge(state,prop);
  const cloth=propPicture("lucias-kerchief");
  if(cloth && [9,12,13].includes(state.scene)){
    ctx.save();ctx.clip(RAG);ctx.drawImage(cloth,-19,-14,43,27);ctx.restore();return;
  }
  path(ctx,RAG,linear(ctx,[-16,-12],[13,10],[[0,"#e1ceb1"],[.42,"#b5a299"],[.6,"#e3caab"],[1,"#9f807a"]]),edge);
  grain(ctx,RAG,texture);
  stroke(ctx,[[-12,-5],[-4,-4],[1,-7],[9,-8]],"#a78a7f",1.1);
  stroke(ctx,[[-8,6],[-2,4],[4,7],[12,5]],"#ad7870",1);
}

export function cap(ctx,state,prop,texture) {
  path(ctx,CAP,"#976a59",rubbedEdge(state,prop));
  grain(ctx,CAP,texture);
  stroke(ctx,[[-11,0],[-5,3],[7,1],[13,0]],"#c7a57d",2);
  stroke(ctx,[[2,-9],[3,-1],[8,8]],"#6f4a40",1.2);
}

export function silk(ctx,points,texture,colours) {
  const [a,b,c,d]=points;
  const cloth=new Path2D();
  cloth.moveTo(...a);
  for(const [,mid,to] of clothEdges(points))cloth.quadraticCurveTo(...mid,...to);
  const dye=linear(ctx,a,b,[[0,colours[0]],[.24,colours[1]],[.47,colours[0]],[.71,colours[1]],[1,colours[0]]]);
  path(ctx,cloth,dye,colours[2]);
  grain(ctx,cloth,texture);
  for(const t of [.16,.45,.78]){
    const top=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    const foot=[d[0]+(c[0]-d[0])*t,d[1]+(c[1]-d[1])*t];
    stroke(ctx,[top,[(top[0]+foot[0])/2+3,(top[1]+foot[1])/2],foot],colours[2],.75);
  }
}

export function streamer(ctx,x,y,wind,phase) {
  const [upper,lower]=ribbonEdges(x,y,wind,phase);
  const cloth=new Path2D();
  cloth.moveTo(...upper[0]);
  cloth.bezierCurveTo(...upper[1],...upper[2],...upper[3]);
  cloth.lineTo(...lower[0]);
  cloth.bezierCurveTo(...lower[1],...lower[2],...lower[3]);
  cloth.closePath();
  path(ctx,cloth,"#c5a783","#e2c7a2");
}

export function tube(ctx,points,width=6) {
  stroke(ctx,points,"#49342f",width+2.6);
  stroke(ctx,points,"#9c7661",width);
  stroke(ctx,points,"#d1a984",width*.24);
}

export function horn(ctx,x,y,angle,scale=1) {
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  ctx.scale(scale,scale);
  path(ctx,MOUTH,linear(ctx,[0,-16],[0,16],[[0,"#cb9c76"],[.32,"#a1765b"],[.53,"#bf9071"],[1,"#59443b"]]),"#c6a27f");
  oval(ctx,13,0,4.3,16,"#4c3834");
  stroke(ctx,[[12,-15],[15,-11],[16,6],[14,14]],"#d5ab88",1.4);
  const metal=propPicture("listening-horn");
  if(metal){
    const socket=new Path2D(MOUTH);socket.ellipse(13,0,4.3,16,0,0,Math.PI*2);
    ctx.clip(socket);ctx.drawImage(metal,-24.5,-17.2,42.4,34.2);
  }
  ctx.restore();
}

export function tail(ctx,state,prop) {
  const hand=lustReach(state.scene,prop);
  if (Math.abs(hand.y-prop.y)<8) return;
  const wheelY=Math.min(prop.y,hand.y)-19;
  rope(ctx,controlLine(state.scene,prop,hand),1.5);
  ironWheel(ctx,(prop.x+hand.x)/2,wheelY+3.8,prop.y/10);
  stroke(ctx,[[hand.x-5,hand.y-3],[hand.x+5,hand.y+2]],"#694736",4.4);
  stroke(ctx,[[hand.x-5,hand.y-4],[hand.x+5,hand.y+1]],rubbedEdge(state,prop),1.2);
  rivet(ctx,hand.x,hand.y,1.7);
}
