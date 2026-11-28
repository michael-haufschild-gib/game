import { oval,stroke } from "../../../cast/company/drawing.js";
import { polygon } from "../../../cast/upstage-company/hands.js";

function timber(c,points,w){
  stroke(c,points,"#372b23",w+1.8);
  stroke(c,points,"#866647",w);
  stroke(c,points.map(([x,y])=>[x,y-.65]),"#b29a70",.95);
}
export function gallery(c){
  // Bearers die into the rack behind the glass; no tread crosses the receipt.
  timber(c,[[450,319],[545,319]],4.1);
  timber(c,[[452,317],[466,305]],3.4);timber(c,[[541,317],[534,306]],3.4);
  timber(c,[[467,278],[492,278]],3.7);
  for(const x of [469,490])timber(c,[[x,280],[x+1,315]],2.6);
  timber(c,[[448,219],[568,219]],3.5);
  for(const [x,top,foot] of [[450,457,452],[564,557,541]]){
    stroke(c,[[top,187],[x,219],[foot,318]],"#867355",2.2);
    oval(c,x,219,2.2,2.2,"#b69566");oval(c,foot,318,2.2,2.2,"#ad916e");
  }
}
function wheel(c,x,y,r){
  oval(c,x,y,r,r,"#3c352d");oval(c,x,y,r-.8,r-.8,"#987c55");oval(c,x,y,1,1,"#3c352d");
}
export function tackle(c,f){
  const [x,bottom]=f.tip,[hand,y]=f.shuttle;
  const knot=bottom-4;
  stroke(c,[[hand+5.4,227],[hand+5.4,281]],"#867255",1.5);
  stroke(c,[[hand+2.2,y],[hand+6.4,y]],"#c0b49b",1.6);
  stroke(c,[[x,knot],[f.lead,f.pinY],[hand-3,f.pinY],[hand-3,y],[hand+3,y],[hand+3,f.pinY]],"#aa9773",1.1);
  const length=knot-f.pinY;
  if(knot>f.line && length>0){
    const cross=f.lead+(x-f.lead)*(f.line-f.pinY)/length;
    stroke(c,[[cross,f.line],[x,knot]],"#727e73",1.65);
  }
  stroke(c,[[x-4,bottom-.3],[x-2,bottom-4],[x+2.8,bottom-4],[x+5,bottom-.3]],
    bottom>f.line?"#96a092":"#c8b58d",1.8);
  wheel(c,f.lead,f.pinY,3);wheel(c,hand-3,f.pinY,2.5);wheel(c,hand,y,3.2);
  stroke(c,[[hand-4,y+1],[hand+4,y+1]],"#665041",2.1);
}
export function pattern(c,unlidded){
  polygon(c,[[466,270],[484,269],[490,272],[488,277],[468,277]],"#8d6142","#dab58a");
  polygon(c,[[469,272],[484,271],[487,273],[482,275],[471,275]],"#362e2b","#bca176");
  // The wooden shell opens about its two fixed knuckles on the left.
  c.save();c.translate(468,270);c.rotate(-unlidded*1.88);
  polygon(c,[[-1,-1],[16,-2],[21,1],[19,3],[0,2]],"#a78050","#d4b486");
  stroke(c,[[2,-1],[15,-1]],"#644b38",.85);c.restore();
}
export function cuff(c,[x,y],parked){
  c.save();c.translate(x,y);c.rotate(parked?-.12:.65);
  c.beginPath();c.ellipse(0,-.8,4.7,2.5,0,0,Math.PI*2);
  c.strokeStyle="#344859";c.lineWidth=2.3;c.stroke();
  stroke(c,[[-4,-2],[-1,-3],[2,-3]],"#9db6ba",1.05);
  stroke(c,[[2.5,.75],[3.3,-.6]],"#e5c59f",1.15);c.restore();
}
