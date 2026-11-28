import { propPicture } from "../../../scenery/plates/prop-picture.js";
import { bar, line } from "../../../scenery/kit/contact-surfaces.js";
import { oval, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { rope } from "../../../scenery/kit/workshop.js";

const horn=[[-16,3],[-12,7],[-5,6],[3,-3],[11,-8],[16,-8],[17,-11]];
const shift=(points,x,y)=>points.map(([dx,dy])=>[x+dx,y+dy]);

// The becket travels with the car. Mara turns it around the fixed horns.
export function becket([,cleat,,,car]){
  const y=cleat.state===2?cleat.y:car.y;
  const x=cleat.x;
  return [[x-13,y-5],[x-8,y-8],[x+2,y-7],[x+9,y-2],[x+7,y+4],[x-2,y+5],[x-10,y+1],[x-13,y-5]];
}
export function hornDistance(prop,props,q){
  const at=[q[0]-prop.x,q[1]-prop.y];
  const fixed=Math.min(line(at,horn,5),bar(at,[-6,4],[2,11],6));
  return prop.interactive?Math.min(fixed,line(q,becket(props),3)):fixed;
}
export function weddingHorns(ctx,state){
  const [,cleat,,,car]=state.props;
  const {x,y}=cleat;
  const horns=shift(horn,x,y);
  const eye=becket(state.props);
  stroke(ctx,[[x-4,y+1],[x+3,y+10]],"#432d28",7);
  stroke(ctx,[[x-5,y+1],[x+2,y+9]],"#a78055",3.6);
  stroke(ctx,horns,"#332626",7.4);
  stroke(ctx,horns,rubbedEdge(state,cleat),4.1);
  rivet(ctx,x,y,2.3);
  const iron=propPicture("bronze-horns");
  if(iron){ctx.save();ctx.translate(x,y);ctx.rotate(-.37);ctx.drawImage(iron,-18,-7,35,17);ctx.restore();}
  const lead=[car.x+11,car.y-9];
  rope(ctx,[[car.x+3,car.y-13],lead,eye[0]],2.5);
  rope(ctx,eye,2.3);
  stroke(ctx,eye.slice(3,6),"#92b0ad",2.6);
  for(const ix of [0,3])oval(ctx,...eye[ix],1.5,1.4,"#e1bb88");
  if(cleat.state===2){
    rope(ctx,shift([[-12,4],[-6,8],[7,-7],[13,-9],[12,-5],[4,-2],[-10,6]],x,y),2.1);
  }
}
