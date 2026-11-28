import { hood } from "./outlines.js";
import { path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { theatreLamp } from "../../../scenery/fittings/footlight.js";
import { practical } from "../../../engine/wicks.js";
import { notch, rope, timber } from "../../../scenery/kit/workshop.js";
import { ferry, flowLines, wake } from "./river.js";
import { guideFit } from "../witness-lantern/fit.js";
import { glassLantern,shadowLinen,sights } from "../witness-lantern/glass.js";
import { receiverShelf } from "../witness-keeper/shelf.js";

const HOOD=new Path2D(hood.svg);
function lanternLight(c,x,y){
  practical(c,x,y,{radius:64,power:.31,tint:.95,heat:1});
  practical(c,x,y,{radius:275,power:1.21,tint:.79,heat:0,width:3,height:2,optics:"ferry-sights"});
}
function machinery(c,s,f,texture){
  const [split,sluice,handle,cord,,board]=s.props;
  const t=s.reducedMotion?0:s.time;
  flowLines(c,[380,363,174,36],.55+s.feederDepth*.49,t,"rgba(193,186,156,.49)");
  flowLines(c,[556,363,126,36],-.55+s.feederDepth*.49,t,"rgba(193,186,156,.49)");
  timber(c,[354,380],[459,380],5.7,texture);
  timber(c,[472,350],[472,414],5,texture);notch(c,400,385);
  rivet(c,split.x,split.y,3.3);rivet(c,sluice.x,sluice.y,3.7);
  const lamp={x:handle.x,y:385,visible:true,id:-9};
  placement(c,lamp,()=>theatreLamp(c,s,lamp,texture,1,lanternLight));
  glassLantern(c,s,f);placement(c,handle,()=>path(c,HOOD,"#805e47",rubbedEdge(s,handle)));
  timber(c,[board.x,314],[board.x,420],7,texture);
  for(let y=326;y<411;y+=8)stroke(c,[[board.x-2,y],[board.x+5,y]],"#bfb197",.9);
  notch(c,board.x-4,360);timber(c,[board.x,356],[634,353],3.8,texture);
  rivet(c,632,353,2.2);stroke(c,[[627,350],[628,355],[634,354],[637,349]],"#c7ac82",1.65);
  rope(c,[[cord.x-8,cord.y+8],[cord.x,cord.y],[cord.x+4,cord.y+2],[cord.x+3,cord.y+17]],2.1);
}
export function testimony(c,s,texture){
  const fit=guideFit(s),boat=s.props[6];
  shadowLinen(c,s,fit.f);machinery(c,s,fit,texture);
  wake(c,boat.x,boat.y+10,.65,s.reducedMotion?0:s.time);ferry(c,boat,texture,boat.angle);sights(c,fit.f);
  receiverShelf(c);
}
