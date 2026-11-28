import { board } from "../apparatus/outlines.js";
import { grain,path,rivet,stroke } from "../../../scenery/kit/material.js";

const face=new Path2D(board.svg);
export function copyistsBoard(c,p,written,texture,edge="#c3a478"){
  c.save();c.translate(p.x,p.y);c.rotate(p.angle??0);
  path(c,face,written?"#a89477":"#9f896b",edge);
  if(texture)grain(c,face,texture);
  stroke(c,[[-21,3],[-8,4],[6,3],[21,4]],"#705b47",.8);
  if(written){
    for(const y of [-3,0])stroke(c,[[-16,y],[-14,y-1],[-12,y+.5],[-9,y-1],[-8,y+1],[-4,y],[0,y-1],[4,y],[9,y-.5],[13,y]],"#6a5644",.8);
  }
  rivet(c,-18,-3,1.1);c.restore();
}
