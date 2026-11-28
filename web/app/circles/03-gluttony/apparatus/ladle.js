import { lowerService } from "./lower-hatch.js";
import { oval, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";
import { board, dish, pipe, spigot, stud, waterArc } from "./kitchen.js";

function cup(ctx,s,p,texture) {
  dish(ctx,s,p,texture,s.water);
  for (let i=0;i<4;i++) oval(ctx,p.x-9+i*6,p.y+10+(i%2)*2,1.1,1.1,"#201e19");
  if (s.water>.04) waterArc(ctx,[p.x,p.y+14],[p.x-3,415],s.gate>.86?.85:.16);
}

export function standingLadle(ctx,s,texture) {
  const [cupProp,feed,pin,ladle,,eye,p0,p1,p2,pot]=s.props;
  if (!pot) return;
  board(ctx,274,720,419,texture); pipe(ctx,[[337,219],[500,218]],4);
  spigot(ctx,feed); waterArc(ctx,[feed.x+2,feed.y+8],[feed.x,eye.y-8],.55);
  timber(ctx,[513,425],[p1.x,p1.y],10,texture);
  timber(ctx,[eye.x,eye.y],[pin.x,pin.y],9,texture);
  timber(ctx,[pin.x,pin.y],[ladle.x,ladle.y-10],10,texture);
  [p0,p1,p2].forEach(p=>stud(ctx,p));
  rivet(ctx,pin.x,pin.y,6.1); rope(ctx,[[eye.x-4,eye.y],[cupProp.x,cupProp.y-7]],1.2);
  dish(ctx,s,pot,texture,.9); cup(ctx,s,cupProp,texture);
  placement(ctx,ladle,() => {
    ctx.rotate(ladle.angle); oval(ctx,0,0,15.5,5.2,rubbedEdge(s,ladle));
    oval(ctx,0,-1.4,13.6,3.2,ladle.state===2?"#b29a68":"#5c5141");
    stroke(ctx,[[-10,-1],[-21,-8],[-32,-7]],"#a88b5d",3.8);
  });
  lowerService(ctx,s);
}
