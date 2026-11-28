import { houseURL } from "../../../boot/paths.js";
import { limb,oval,stroke } from "../../../cast/company/drawing.js";
import { basinLine,paintSurface } from "../../../effects/water/vessel.js";
import { performer } from "../../../engine/performers.js";
import { imageStock } from "../../../scenery/plates/image-stock.js";
import { bowlEar,bowlMouth,potFrame } from "./porringer.js";
const originals=imageStock(async name=>{
  const image=new Image();image.src=houseURL("assets/gluttony/"+name+".webp");
  await image.decode();return image;
});
export function loadHatchBoy(){return originals.request("lower-hatch");}
function piece(c,slot,x,y,w,h){
  const sheet=originals.get("lower-hatch");
  if(!sheet){if(typeof Image!=="undefined")loadHatchBoy();return false;}
  const width=sheet.naturalWidth/3;
  c.drawImage(sheet,slot*width,0,width,sheet.naturalHeight,x,y,w,h);return true;
}
function leg(c,hip,toe,bend,light){
  const knee=[(hip[0]+toe[0])*.5-bend,(hip[1]+toe[1])*.5];
  limb(c,hip,knee,3.9,2.7,light?"#776e54":"#575442");
  limb(c,knee,toe,2.6,1.6,light?"#a39977":"#837b65");
  stroke(c,[[toe[0]+2,toe[1]],[toe[0]-4,toe[1]+.3]],"#3d342a",3);
}
function arm(c,start,end,front){
  const ex=(start[0]+end[0])*.5+4,ey=(start[1]+end[1])*.5+5;
  limb(c,start,[ex,ey],4,2.9,front?"#ada087":"#837964");
  limb(c,[ex,ey],end,2.7,1.8,front?"#bb9570":"#947153");
  stroke(c,[[ex-2,ey-.7],[ex+2,ey]],"#c7b595",1.3);
  oval(c,...end,2.6,1.6,front?"#c69c73":"#a07c58");
}
function head(c,p){
  c.save();c.translate(-.9,-51+p.bend);c.rotate(p.turn);
  if(!piece(c,0,-10,-21,21,23)){
    oval(c,0,-9,6.6,8.8,"#b69670");oval(c,-1,-14.7,6.4,4.4,"#6c5435");
    stroke(c,[[-4,-14],[-6,-11],[-7,-9]],"#88683b",2.4);
    stroke(c,[[-5,-10],[-6.4,-7.2],[-4,-6.5]],"#cfac7d",1.25);
    oval(c,-4.4,-10.1,1,.65,"#403d30");
  }
  c.restore();
}
function coat(c,p){
  if(piece(c,1,-11,-52+p.bend,21,28))return;
  c.fillStyle="#53634d";c.beginPath();c.moveTo(-7,-50+p.bend);c.lineTo(6,-51+p.bend);
  c.lineTo(8,-25+p.bend);c.lineTo(0,-27+p.bend);c.lineTo(-8,-25+p.bend);c.closePath();c.fill();
  for(const y of [-45,-39,-32])oval(c,1,y+p.bend,1.05,1,"#b49c70");
}
export function hatchBoy(c,p){
  if(p.departed)return;
  const local=q=>[(q[0]-p.x)/p.scale,(q[1]-p.feet)/p.scale];
  performer(c,p.x,p.feet,p.scale,ctx=>{
    ctx.save();ctx.translate(p.x,p.feet);ctx.scale(p.scale,p.scale);
    for(const n of [-1,1]){
      const swing=Math.sin(p.pace+n*Math.PI*.5)*p.knee;
      leg(ctx,[-1,-27+p.bend],[n*4+swing*7,-Math.max(0,swing)*3],n*3,n===1);
    }
    arm(ctx,[2,-47+p.bend],local(p.far),false);coat(ctx,p);head(ctx,p);
    arm(ctx,[-4,-46+p.bend],local(p.hand),true);ctx.restore();
  });
}
export function porcelain(c,p,field){
  const [x,y]=p.dish,w=p.width;
  c.save();c.translate(x,y);
  // The source bowl occupies the middle half of its atlas cell height.
  if(!piece(c,2,...potFrame.map(n=>n*w))){
    for(const n of [-1,1]){
      const ear=bowlEar([0,0],w,n);
      oval(c,...ear,w*.076,w*.051,"#987048");oval(c,...ear,w*.037,w*.024,"#4a3d2d");
    }
    c.fillStyle="#8d583a";c.beginPath();c.moveTo(-w*.38,-2);c.quadraticCurveTo(-w*.28,w*.35,w*.18,w*.27);
    c.quadraticCurveTo(w*.34,w*.18,w*.38,-2);c.closePath();c.fill();
    oval(c,0,-1,w*.38,w*.09,"#cbbaa0");oval(c,0,-.7,w*.33,w*.056,"#9e886b");
    stroke(c,[[w*.41,.6],[w*.43,w*.13],[w*.39,w*.21]],"#778d90",2.5);
  }
  if(p.fill>0) {
    const m=bowlMouth(w),rx=m.rx*Math.sqrt(p.fill);
    c.save();c.translate(m.x,m.y);c.beginPath();c.ellipse(0,0,m.rx,m.ry,0,0,2*Math.PI);c.clip();
    c.beginPath();c.ellipse(0,m.ry*(1-p.fill),rx,m.ry*(.45+.55*p.fill),0,0,2*Math.PI);c.clip();
    paintSurface(c,basinLine(-rx,rx,-m.ry*.65*p.fill,field,.48),m.ry,"#a77c46","#bc965d");
    c.restore();
  }
  c.restore();
}
