import { oval, stroke } from "../../cast/company/drawing.js";
import { courtPair } from "../../cast/costume/shoes/costume.js";
import { linenPair,paintedShoe } from "../../cast/costume/shoes/paint.js";
import { wick } from "../../engine/wicks.js";
import { paintParrot,regiment } from "../../circles/07-violence/woodland/parrot.js";
import { turnipCap } from "../../cast/costume/wardrobe/art.js";

const INK = "#443732";
const EDGE = "#d0ae7c";
function polygon(ctx, pts, paint, rim = EDGE) {
  ctx.fillStyle = paint; ctx.beginPath(); ctx.moveTo(...pts[0]);
  for (const point of pts.slice(1)) ctx.lineTo(...point);
  ctx.closePath(); ctx.fill(); ctx.strokeStyle = rim; ctx.lineWidth = 0.85; ctx.stroke();
}
function leaf(ctx, k) {
  const wide = ["proof", "book", "board", "paper"].includes(k);
  const w = wide ? 13.4 : 8.3;
  polygon(ctx, [[-w,-3.8],[-w+2,-6.4],[w,-5.4],[w+1,5],[-w,5.6]], k === "board" ? "#78583e" : "#c2ab86");
  if (k === "book") stroke(ctx,[[-5,-6],[-5,4]], INK, 2.2);
  if (k === "ticket") stroke(ctx,[[-3,-5],[-3,-2],[-3,0],[-3,3]], "#7a4d3d",1.2);
  if (k === "proof" || k === "book" || k === "slip") {
    for (let j=0; j<3; j++) stroke(ctx,[[-w+3,-2+j*2],[w-4-j,-2.5+j*2]], "#786450",.75);
  }
}
function boots(ctx) {
  for (const [dx,dy] of [[-5,-2],[5,3]]) {
    ctx.save();ctx.translate(dx,dy);
    polygon(ctx,[[-9,-2],[-6,-7],[-2,-7],[-1,-3],[4,-1],[9,0],[8,2],[-8,3]],"#4a3935");
    stroke(ctx,[[-6,-4],[-2,-3]],"#aa987d",1.1);ctx.restore();
  }
}
function cloth(ctx,k) {
  const ribbon=k==="ribbon";
  const points=ribbon?[[-10,-1],[-5,-3],[1,0],[6,-4],[13,-3],[6,-1],[1,2],[-6,-1]] :
    [[-8,-5],[2,-6],[8,0],[15,5],[12,12],[1,11],[-3,4],[-9,3]];
  polygon(ctx,points,ribbon?"#a87163":"#b4a38a");
  if(k==="towel")for(let i=0;i<9;i++)stroke(ctx,[[1+i,6],[2+i,8]],"#76483a",.75);
  if(k==="blanket")stroke(ctx,[[-5,-3],[1,1],[12,9]],"#716354",1);
}
function music(ctx,k) {
  if (k==="reed") {
    polygon(ctx,[[-6,5],[-3,-7],[2,-4],[-1,7]],"#b39b6e");
    stroke(ctx,[[-4,4],[3,-10],[5,-9]],"#e6ca93",1.2);
  } else {
    oval(ctx,0,1,3.5,5,"#a87348");oval(ctx,1,-3,2.8,3,"#a87348");
    stroke(ctx,[[0,4],[2,-6],[6,-11]],INK,1.3);
    stroke(ctx,[[-6,5],[6,-6]],"#cdb68b",1);
  }
}
function hardware(ctx,k) {
  if(k==="lamp"){
    polygon(ctx,[[-4,2],[-3,-7],[3,-7],[5,2]],"#b18a51");
    oval(ctx,0,-5,1.8,4,"#f0deac");oval(ctx,0,3,7,1.5,INK);
  } else if(k==="horn"){
    polygon(ctx,[[-8,3],[-4,0],[7,-7],[10,1],[-4,3]],"#97744a");
  } else if(k==="iron"){
    polygon(ctx,[[-8,4],[-5,-5],[5,-6],[9,3],[8,7],[-8,7]],"#655d52");
    for(let i=0;i<3;i++)stroke(ctx,[[-4+3*i,-2],[-5+3*i,2]],"#c0aa82",.9);
  } else if(k==="coin"){
    oval(ctx,0,0,5.7,4.4,"#bd9a4e");oval(ctx,-1,-.5,3,2.2,"#7e623b");
  } else {
    stroke(ctx,[[-5,3],[8,-9]],"#bba183",1.6);
  }
}
function creature(ctx,k) {
  if(k==="spoon"){
    stroke(ctx,[[-8,5],[5,-5]],"#c1b498",1.7);oval(ctx,5,-5,3.8,2.7,"#c5b89d");
  } else {
    polygon(ctx,[[-9,-2],[10,-2],[7,3],[3,5],[-3,5],[-7,3]],"#c2b194");oval(ctx,0,-2,9,2,"#6d5842");
  }
}
const PAINTERS = new Map([
  [["shoes"],boots], [["towel","blanket","ribbon"],cloth], [["reed","fiddle"],music],
  [["spoon","bowl"],creature], [["lamp","horn","coin","iron","baton","pen","rule"],hardware],
  [["proof","book","board","paper","receipt","slip","ticket","card"],leaf]
].flatMap(([keys,draw])=>keys.map((key)=>[key,draw])));

export function drawObject(ctx, obj) {
  if(obj.kind==="court-pair"){courtPair(ctx,obj);return;}
  if(obj.kind==="work-shoe"){paintedShoe(ctx,obj);return;}
  if(obj.kind==="linen-pair"){linenPair(ctx,obj);return;}
  ctx.save(); ctx.translate(obj.x,obj.y);
  if(obj.kind==="hat"){
    turnipCap(ctx,0,-1,.24);ctx.restore();return;
  }
  if(obj.kind==="lamp")wick(ctx,0,-5,155,.85);
  if(obj.kind==="bird")paintParrot(ctx,obj.parrot??{wood:true});
  else (PAINTERS.get(obj.kind) ?? leaf)(ctx,obj.kind);
  if(obj.regiment)regiment(ctx);
  ctx.restore();
}
export function musicRow(ctx,x,y,faces) {
  ctx.save();ctx.translate(x,y);
  for(let row=0;row<3;row++) for(let j=0;j<6;j++){
    const q=j*6.5+row*2-22;const h=row*3.5;
    polygon(ctx,[[q,h],[q+2.2,h-6.8],[q+4.3,h]],"#a18a67","#c3a581");
    oval(ctx,q+2.4,h-7.2,1.6,1.7,"#bca47c");
    if(faces)stroke(ctx,[[q+2.4,h-7.5],[q+3,h-7.4]],INK,.65);
  }
  ctx.restore();
}
