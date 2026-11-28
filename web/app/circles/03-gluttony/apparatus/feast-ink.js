import { inkPoint,linenPatterns } from "./linen-mesh.js";
import { paperTriangle } from "../../../engine/paper-triangle.js";
import { grain,linear,oval,path,stroke } from "../../../scenery/kit/material.js";
import { soakedPrint } from "./wet-ink.js";
import { propPicture } from "../../../scenery/plates/prop-picture.js";

const stocks=[],size=3;
function sketch(c,panel,texture){
  path(c,panel,linear(c,[-30,0],[35,42],[[0,"#766c56"],[.4,"#97866c"],[1,"#584e3d"]]),"#ab9a77");
  grain(c,panel,texture);c.save();c.clip(panel);
  for(let i=0;i<5;i++){
    const x=-60+i*28;
    oval(c,x,24,15,4,"#483e31");oval(c,x,22,13.5,3.4,"#aa9673");
    stroke(c,[[x-7,20],[x-4,14],[x+2,12],[x+8,19]],"#78634e",3.2);
  }
  c.restore();
}
function paper(index,texture){
  const art=propPicture("the-painted-supper"),pattern=linenPatterns[index];
  const [x,y,width,height]=pattern.local,previous=stocks[index];
  if(previous && previous.art===art)return previous;
  const print=document.createElement("canvas");print.width=width*size;print.height=height*size;
  const c=print.getContext("2d");c.scale(size,size);c.translate(-x,-y);
  const shape=new Path2D(pattern.cut.svg);
  if(art){
    c.save();c.clip(shape);c.drawImage(art,-82,-33,176,88);c.restore();
    c.strokeStyle="#89725c";c.lineWidth=.8;c.stroke(shape);
  }else sketch(c,shape,texture);
  const uv=Array.from({length:49},(_,n)=>[(n%7)*print.width/6,Math.floor(n/7)*print.height/6]);
  stocks[index]={art,print,uv};
  return stocks[index];
}
function triangles(c,stock,nodes,wet){
  const {uv}=stock,print=soakedPrint(stock,wet),at=Array.from({length:49},(_,n)=>[nodes[n*2],nodes[n*2+1]]);
  for(let row=0;row<6;row++)for(let col=0;col<6;col++){
    const a=row*7+col,b=a+1,d=a+7,e=d+1;
    paperTriangle(c,print,[uv[a],uv[b],uv[e]],[at[a],at[b],at[e]],.57);
    paperTriangle(c,print,[uv[a],uv[e],uv[d]],[at[a],at[e],at[d]],.57);
  }
}
export function paintFeast(c,s,texture){
  const seam=s.props[0];
  for(const [index,p] of linenPatterns.entries()){
    const stock=paper(index,texture);
    if(s.feastLinen){
      const {points,water}=s.feastLinen[index];triangles(c,stock,points,water);
    }
    else{
      const [x,y,width,height]=p.local;
      c.drawImage(stock.print,x+(index?seam.x:452),y+248,width,height);
    }
  }
}
export function crust(s){return inkPoint(s.feastLinen,0,-2,29)??[450,277];}
