import { burialShoe, burialLid } from "./outlines.js";
import { grain, linear, oval, path, placement, rivet, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { beam, leaf, peg, slate, tail } from "./archive.js";
import { receivingCloth,rimLamp,shutterDrive } from "./rim-lamp.js";
import { underMarble } from "./lid.js";

const SHOE=new Path2D(burialShoe.svg);
const LID=new Path2D(burialLid.svg);

function carving(ctx,contrast,shadow) {
  ctx.save();ctx.scale(1,.54);
  oval(ctx,-33,-8,12,8,"#5c5050");
  stroke(ctx,[[-24,-12],[-10,-15],[35,-12],[52,-14],[66,-13]],"#72645e",3.3);
  stroke(ctx,[[-26,-5],[-12,-1],[7,-4],[33,-2],[57,-8]],"#393234",3.2);
  ctx.restore();
  for(let i=0;i<4;i++){
    const x=-6+i*7,y=-5-(i%2);
    stroke(ctx,[[x,y],[x+3,y-1]],"#b29988",1.1);
    stroke(ctx,[[x+3,y],[x+shadow*.36,y-1]],`rgba(21,17,21,${contrast*.93})`,1.8);
  }
}

export function burial(ctx,s,t) {
  const [aperture,lamp,cloth,rocker,chock,lid,lip,shoe]=s.props;
  if(!shoe)return;
  timber(ctx,[280,330],[464,331],7,t);
  slate(ctx,[419,355,188,49],t); slate(ctx,[413,405,206,14],t);
  timber(ctx,[579,366],[rocker.x,rocker.y],8,t);
  underMarble(ctx,s);
  beam(ctx,[lamp.x-1,lamp.y-1],[lip.x,lip.y],s.feederDepth*.72,2+5*s.feederDepth);
  placement(ctx,lid,()=>{
    ctx.rotate(lid.angle);
    path(ctx,LID,linear(ctx,[-65,-14],[68,7],[[0,"#8d7b70"],[.28,"#60565b"],[.62,"#8d7f75"],[1,"#4f4546"]]),"#c3aa95");
    grain(ctx,LID,t);carving(ctx,s.targetX,s.shadowX);
  });
  peg(ctx,lip);peg(ctx,shoe);leaf(ctx,s,cloth,t,false);
  receivingCloth(ctx,lamp,lip,cloth,s.feederDepth);
  placement(ctx,chock,()=>{path(ctx,SHOE,"#ac7753","#d8a581");grain(ctx,SHOE,t);});
  rivet(ctx,rocker.x,rocker.y,6);shutterDrive(ctx,aperture,lamp);
  rimLamp(ctx,s,lamp,lip,t);
  stroke(ctx,[[281,254],[373,255]],"#7c6456",3);
  slate(ctx,[aperture.x-6,aperture.y-12,13,23],t);
  tail(ctx,s,aperture);
}
