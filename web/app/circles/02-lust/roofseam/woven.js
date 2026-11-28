import { propPicture } from "../../../scenery/plates/prop-picture.js";
let sheet,stamp="";

function bounds(profile,x){
  let top=Infinity,bottom=-Infinity,from=profile.at(-1);
  for(const to of profile){
    if((from[0]<=x)!==(to[0]<=x)){
      const y=from[1]+(to[1]-from[1])*(x-from[0])/(to[0]-from[0]);
      top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    from=to;
  }
  return [top,bottom];
}
function warpAt(profile,x,art){
  const [top,bottom]=bounds(profile,Math.max(-137.99,Math.min(70.99,x)));
  const across=(x+138)/209;
  return {x,top,bottom,u:art.width*(.21+.58*across),
    v:art.height*(.25+.55*Math.abs(across*2-1)),hem:art.height*.9};
}
// Each pair of triangles shares the same three texture coordinates along its
// crease. The old sail's diagonal woven bands therefore stay whole on a slope.
function sew(c,art,p,q,upper){
  const height=(p.bottom-p.top)/(p.hem-p.v),dx=q.u-p.u;
  const width=(q.x-p.x)/dx,peerY=upper?q.top:q.bottom,peerV=upper?q.v:q.hem;
  const shear=(peerY-p.top-height*(peerV-p.v))/dx;
  c.save();c.beginPath();
  if(upper)c.rect(p.x-.18,246,q.x-p.x+.36,133);
  else{c.moveTo(p.x,p.top);c.lineTo(p.x,p.bottom);c.lineTo(q.x,q.bottom);c.closePath();}
  c.clip();c.transform(width,shear,0,height,p.x-width*p.u,p.top-shear*p.u-height*p.v);
  c.drawImage(art,0,0);c.restore();
}
function weave(c,profile,art){
  c.clearRect(-140,246,216,133);c.save();c.beginPath();c.moveTo(...profile[0]);
  for(const p of profile.slice(1))c.lineTo(...p);
  c.closePath();c.clip();
  const columns=[...new Set([...profile.map(p=>p[0]),-33.5])].sort((a,b)=>a-b);
  let prev=warpAt(profile,columns[0],art);
  for(const x of columns.slice(1)){
    const next=warpAt(profile,x,art);
    sew(c,art,prev,next,true);sew(c,art,next,prev,false);prev=next;
  }
  c.restore();
}
export function wetWeave(c,profile){
  const art=propPicture("bridal-sail");
  if(!art)return;
  if(!sheet){
    const canvas=document.createElement("canvas");canvas.width=324;canvas.height=200;
    sheet=canvas.getContext("2d");sheet.scale(1.5,1.5);sheet.translate(140,-246);
  }
  const key=Math.round(profile[6][1]*2)+"/"+Math.round(profile[10][1]*2);
  if(key!==stamp){weave(sheet,profile,art);stamp=key;}
  c.save();c.globalCompositeOperation="luminosity";c.globalAlpha=.72;
  c.drawImage(sheet.canvas,-140,246,216,200/1.5);c.restore();
}
