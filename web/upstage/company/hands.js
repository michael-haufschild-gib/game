import { fade,mix } from "./cues.js";
import { oval,stroke } from "../../company/drawing.js";

export function person(x,y,style,size=1,facing=1) {
  return {x,y,style,size,facing,dip:0,lean:0,tilt:0,nod:0,jaw:0,
    feet:[[-7,0],[6,0]],hands:[[-7,-32],[9,-34]]};
}

export function at(p,[x,y]) {
  return [p.x+x*p.size*p.facing,p.y+y*p.size];
}
export function place(p,which,point) {
  p.hands[which]=[(point[0]-p.x)/(p.size*p.facing),(point[1]-p.y)/p.size];
}
export function hand(p,which=1) {return at(p,p.hands[which]);}

export function polygon(ctx, points, color, edge) {
  ctx.beginPath(); ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath(); ctx.fillStyle=color; ctx.fill();
  if (edge) {ctx.strokeStyle=edge;ctx.lineWidth=.7;ctx.stroke();}
}

export function sheet(ctx,corners,marked=false) {
  polygon(ctx,corners,"#d4bda0","#8c7055");
  if (!marked) return;
  const [[x,y],[end,height]]=corners;
  stroke(ctx,[[x+3,y+2],[end-4,height+2]],"#83664d",.7);
  stroke(ctx,[[x+3,y+4.3],[(x+end)/2,height+4.3]],"#8e755f",.6);
}

export function post(ctx, x,y,height) {
  polygon(ctx,[[x-1.6,y],[x+2.3,y],[x+1.7,y+height],[x-1.4,y+height]],"#493a30","#897361");
}

export function landing(ctx,left,right,y,depth=5) {
  polygon(ctx,[[left-2,y],[right,y-1],[right+2,y+depth-1],[left,y+depth]],"#514436","#9b856a");
  stroke(ctx,[[left,y],[right,y-1]],"#b89b74",1.4);
}

export function brim(ctx,x,y,turn=0) {
  ctx.save();ctx.translate(x,y);ctx.rotate(turn);
  oval(ctx,0,0,7,1.8,"#3c3930");
  polygon(ctx,[[-4,-.2],[-3.2,-5.7],[2.3,-6.3],[4,0]],"#605341","#a08b6c");
  ctx.restore();
}

export function cup(ctx,x,y) {
  polygon(ctx,[[x-3.5,y-6],[x+3.4,y-6],[x+2.2,y],[x-2,y]],"#71766b","#c4ba9c");
  oval(ctx,x,y-6,3.4,.8,"#46483d");
  stroke(ctx,[[x+3.4,y-5],[x+5,y-5],[x+5,y-2.8],[x+2.6,y-2]],"#a19d88",.8);
}


// Each alternate shoe holds its planted world position while the pelvis
// passes it. At the last step both soles take the actual landing height.
export function tread(p, home, fraction, footing) {
  const direction=Math.sign(p.x-home)||p.facing, stride=16*p.size;
  const distance=Math.abs(p.x-home)/stride;
  p.feet=p.feet.map(([rest],i)=>{
    const offset=i*.5, scaled=distance+offset, t=scaled%1;
    const swing=fade(t,.28,1), cycle=Math.floor(scaled)+swing-offset;
    const world=home+rest*p.size*p.facing+direction*cycle*stride;
    const untouched=(world-p.x)/(p.size*p.facing);
    const x=mix(rest,mix(untouched,rest,fade(fraction,.84,1)),fade(fraction,0,.12));
    const wx=p.x+x*p.size*p.facing;
    const lift=Math.sin(Math.PI*swing)*4*fade(fraction,0,.1)*(1-fade(fraction,.86,1));
    return [x,(footing(wx)-p.y)/p.size-lift];
  });
}
