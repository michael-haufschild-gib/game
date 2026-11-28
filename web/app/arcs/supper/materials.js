import { linear, oval, rivet, stroke } from "../../scenery/kit/material.js";
import { basinLine,paintSurface } from "../../effects/water/vessel.js";
export { linear,oval,rivet,stroke };

export function slab(ctx,l,r,y,feet=423){
  for(const x of [l+8,r-9]){
    stroke(ctx,[[x-3,feet],[x,y+2]],"#46362b",5.5);
    stroke(ctx,[[x-1,feet],[x+1,y+1]],"#92775d",1.1);
  }
  stroke(ctx,[[l,y+2],[r,y+2]],"#443428",6);
  stroke(ctx,[[l+1,y],[r,y-.4]],"#b39672",1.8);
}
function sightGlass(ctx,w,h,fill,tilt,field){
  const side=w*.45,top=-h+4,bottom=-3;
  const surface=bottom-(bottom-top)*Math.min(1,fill);
  ctx.save();ctx.beginPath();ctx.rect(-side,top,2*side,bottom-top);ctx.clip();
  ctx.fillStyle="#4f493a";ctx.fillRect(-side,top,2*side,bottom-top);
  const points=basinLine(-side,side,surface,field).map(([x,y])=>[x,y-Math.tan(tilt)*x]);
  if(fill>0)paintSurface(ctx,points,bottom,"#9e7446","#e0bd85");
  ctx.restore();
}
export function can(ctx,x,y,fill,options={}){
  const {jar=false,cover=false,tilt=0,field}=options;
  const w=jar?10:15,h=jar?19:21;
  const shade=jar?["#695b51","#b8a38b","#554a40"]:["#67432f","#c8976b","#63412f"];
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
  ctx.beginPath();ctx.moveTo(-w,-h);ctx.bezierCurveTo(-w-2,-7,-w+3,0,-w+6,1);
  ctx.lineTo(w-5,1);ctx.bezierCurveTo(w+2,-3,w+1,-13,w,-h);ctx.closePath();
  ctx.fillStyle=linear(ctx,[-w,0],[w,0],[[0,shade[0]],[.38,shade[1]],[1,shade[2]]]);ctx.fill();
  sightGlass(ctx,w,h,fill,tilt,field);
  stroke(ctx,[[-w+2,-7],[-w+4,-4],[w-3,-5]],shade[0],1.1);
  oval(ctx,0,-h,w+1,3,"#3b3027");oval(ctx,0,-h+.6,w-.5,2.3,"#af8662");
  if(!cover){
    const amount=Math.min(1,Math.max(0,fill));
    if(amount>0){
      ctx.save();ctx.beginPath();ctx.ellipse(0,-h+.7,w*.87,2.2,0,0,2*Math.PI);ctx.clip();
      paintSurface(ctx,basinLine(-w,w,-h+1.7-amount*1.5,field,.62),-h+4,"#a87842","#d2aa6c");
      ctx.restore();
    }
    const level=-3-(h-4)*amount;
    stroke(ctx,[[-w-1,level],[-w+3,level-.2]],"#e0bd85",1.3);
  }else lid(ctx,0,-h);
  stroke(ctx,[[w-2,-h+2],[w+4,-h+3],[w+3,-h+8],[w-2,-h+8]],"#836f53",1.3);
  ctx.restore();
}
export function lid(ctx,x,y){
  oval(ctx,x,y,15,3.2,"#755039");oval(ctx,x-.6,y-.8,13.5,2.4,"#bd9877");
  stroke(ctx,[[x-3,y-1],[x-2,y-4],[x+2,y-4],[x+4,y-1]],"#413426",1.6);
}
export function spoon(ctx,x,y,loaded=false){
  stroke(ctx,[[x-3,y+2],[x+12,y-8]],"#463c30",3.2);
  stroke(ctx,[[x-2,y+.7],[x+12,y-8.5]],"#c1a27d",1.3);
  oval(ctx,x-4,y+2,6.5,3.3,"#9f8464");
  for(const dx of [-4,0,3])oval(ctx,x-4+dx,y+2,.7,.62,"#4d4236");
  if(loaded)oval(ctx,x-4,y+.8,3.55,1.7,"#dcbf87");
}
export function glow(ctx,x,y,power){
  const g=ctx.createRadialGradient(x,y,1,x,y,23);
  g.addColorStop(0,"rgba(255,165,67,"+power+")");g.addColorStop(1,"rgba(246,102,39,0)");
  ctx.fillStyle=g;ctx.fillRect(x-23,y-23,46,46);
}
