import { kitchenDish, kitchenParchment } from "./outlines.js";
import { basinLine,paintSurface } from "../../../effects/water/vessel.js";
import { grain, linear, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";

const DISH = new Path2D(kitchenDish.svg);
const PARCHMENT = new Path2D(kitchenParchment.svg);
const RIM = [[0,"#413126"],[0.15,"#b18b59"],[0.45,"#71553f"],[0.8,"#4b3930"],[1,"#a78c61"]];

export function dish(ctx,state,item,texture,level=0) {
  placement(ctx,item,() => {
    path(ctx,DISH,linear(ctx,[-27,-4],[25,17],RIM),rubbedEdge(state,item));
    grain(ctx,DISH,texture);
    oval(ctx,0,-4,29,5.3,"#af9270");
    oval(ctx,0,-4,26.4,3.9,"#443b30");
    if (level>0) {
      const field=state.basins?.find(b=>b?.label===item.id),half=2+23*Math.min(1,level);
      ctx.save();ctx.beginPath();ctx.ellipse(0,-3.8,half,3.5,0,0,2*Math.PI);ctx.clip();
      paintSurface(ctx,basinLine(-half,half,-2.9-2*level,field,.52),1,"#a7a486","#cec5a0");
      ctx.restore();
    }
    stroke(ctx,[[-20,7],[-13,14],[-8,15]],"#b7976f",1);
    stroke(ctx,[[9,17],[17,13],[21,7]],"#32281f",1.1);
  });
}

export function paper(ctx,state,item,texture,stamp=false) {
  placement(ctx,item,() => {
    path(ctx,PARCHMENT,"#c2b28d",rubbedEdge(state,item));
    grain(ctx,PARCHMENT,texture);
    stroke(ctx,[[-10,-6],[-4,-7],[1,-6],[6,-8]],"#5c4a37",1.2);
    stroke(ctx,[[-8,-1],[-4,-3],[-1,-1],[5,-3]],"#776247",1.1);
    stroke(ctx,[[4,-13],[3,0],[6,10]],"#a08a68",1);
    if (stamp) {
      ctx.strokeStyle="#884e37"; ctx.lineWidth=1.1;
      ctx.strokeRect(4,2,6,5);
    }
  });
}

export function board(ctx,x1,x2,y,texture) {
  timber(ctx,[x1+9,y+4],[x1+5,426],8,texture);
  timber(ctx,[x2-13,y+4],[x2-7,425],9,texture);
  timber(ctx,[x1+11,y+7],[x1+39,Math.min(421,y+36)],5,texture);
  timber(ctx,[x1,y],[x2,y+1],10,texture);
}

export function pipe(ctx,points,width=5) {
  stroke(ctx,points,"#322920",width+2.3);
  stroke(ctx,points,"#8f7052",width);
  stroke(ctx,points,"#c29f71",.9);
}

export function spigot(ctx,item) {
  pipe(ctx,[[item.x-19,item.y-14],[item.x-19,item.y-2],[item.x-1,item.y-2],[item.x+2,item.y+8]],6);
  rivet(ctx,item.x-17,item.y-5,4);
}

export function waterArc(ctx,start,end,strength) {
  if (strength<0.015) return;
  ctx.strokeStyle=`rgba(205,206,172,${0.25+0.48*strength})`;
  ctx.lineWidth=1+strength*2.3; ctx.lineCap="round"; ctx.beginPath();
  ctx.moveTo(...start); ctx.quadraticCurveTo(end[0]-2,start[1]+9,...end);
  ctx.stroke();
}

export function stud(ctx,item) {
  if (!item.visible) return;
  rivet(ctx,item.x,item.y,5.5);
  rivet(ctx,item.x,item.y,2.4);
}
