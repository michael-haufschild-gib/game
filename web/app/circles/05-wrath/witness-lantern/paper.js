import { cut } from "./cuts.js";
import { datum,paperWindow,sheetEdge } from "./fit.js";
import { beamMask,crowdOnSheet,outline } from "./glass.js";
import { oval,stroke } from "../../../cast/company/drawing.js";

const ninth=[[5,-8],[8,-7],[10,-6],[13,-3],[12,-1],[17,2],[19,6],[22,8],[24,12]];
function fibre(c){
  outline(c,sheetEdge);
  const shade=c.createLinearGradient(-29,-18,51,22);
  shade.addColorStop(0,"#b5a286");shade.addColorStop(.34,"#d3bfa0");
  shade.addColorStop(.37,"#bdae96");shade.addColorStop(.79,"#cab99d");shade.addColorStop(1,"#b8a281");
  c.fillStyle=shade;c.fill();c.lineWidth=.9;c.strokeStyle="#cfb99c";c.stroke();c.clip();
  for(let x=-27;x<53;x+=3.7)stroke(c,[[x,-21],[x-.7,25]],"rgba(85,63,46,.13)",.4);
  stroke(c,[[-27,19],[-6,19],[10,21],[33,18],[51,19]],"#ad987b",.65);
}
function stitches(c,offset,ink){
  c.save();c.translate(0,offset);
  for(let i=0;i<8;i++){
    const x=-23+i*3.6;
    stroke(c,[[x,-5.8],[x+.8,-3.4],[x+1.7,-4.6]],ink,1.2);
  }
  stroke(c,ninth,ink,1.6);c.restore();
}
function clasp(c,mark){
  cut(c,"clasp",[-23,-12,69,40]);
  // The original thread rises on the compressed blue cuff. The soot print
  // from the cord can land above or below it, with both ends still legible.
  stitches(c,0,"#e5cf9f");
  if(mark!==-1)stitches(c,(mark-datum)*1.26,"#884b40");
}
function tide(c,record){
  if(record[1]===-1)return;
  const dy=Math.max(-12,Math.min(13,(record[1]-datum)*.32));
  stroke(c,[[-27,3+dy],[-18,1+dy],[-10,2+dy],[1,1+dy],[7,2+dy]],"#7c7767",1);
}
function cutSlats(c,f,x,y){
  // Each receiving column has to see the wick through BOTH real slits.
  // Separate convex half-planes also handle a fully crossed pair of rims.
  for(const window of f.windows){
    const a=paperWindow({...f,windows:[window]},x-30),b=paperWindow({...f,windows:[window]},x+55);
    outline(c,[[-30,a[0]-y],[55,b[0]-y],[55,b[1]-y],[-30,a[1]-y]]);c.clip();
  }
}
function litLeaf(c,site,f,record){
  const {x,y}=site;c.save();
  c.translate(-x,-y);beamMask(c,f,x-30,x+55);c.translate(x,y);
  cutSlats(c,f,x,y);
  c.fillStyle="rgba(255,221,158,.51)";c.fillRect(-30,-23,85,50);
  clasp(c,record[2]);c.restore();
}
export function mountedSheet(c,site,f,s){
  c.save();c.translate(site.x,site.y);fibre(c);
  tide(c,s.deposition);crowdOnSheet(c,s,f,site);litLeaf(c,site,f,s.deposition);
  stroke(c,[[-26,-18],[-9,-17],[3,-18],[4,-14]],"#8b7961",1);
  oval(c,-.5,-1,2.6,2,"#705e49");oval(c,-1,-1.5,1.15,.8,"#d4b282");
  c.restore();
}
export function publicHem(c,p,record){
  c.save();c.translate(p.x,p.y);c.scale(1.18,1.04);c.translate(-12,0);
  fibre(c);tide(c,record);clasp(c,record[2]);c.restore();
}
