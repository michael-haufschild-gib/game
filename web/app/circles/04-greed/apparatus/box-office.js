import { boxOfficeGlass } from "./outlines.js";
import { linear, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { timber } from "../../../scenery/kit/workshop.js";
import { board, dish } from "../../03-gluttony/apparatus/kitchen.js";
import { alloy, graduations, receipt } from "./foundry.js";

const glass=new Path2D(boxOfficeGlass.svg);
export function boxOffice(ctx,s,texture){
  const [mirror,lip,pivot,token,slip]=s.props;
  board(ctx,322,681,418,texture);
  timber(ctx,[377,297],[526,324],8,texture);
  timber(ctx,[526,324],[649,403],6,texture);
  timber(ctx,[526,324],[363,402],6,texture);
  timber(ctx,[548,337],[551,414],8,texture);
  timber(ctx,[395,297],[396,417],7,texture);
  dish(ctx,s,{...slip,x:363,y:403},texture);
  dish(ctx,s,{...slip,x:649,y:403},texture);
  graduations(ctx,470,282,10,0,5);
  stroke(ctx,[[477,273],[477,lip.y],[495,lip.y]],rubbedEdge(s,lip),4);
  timber(ctx,[502,358],[603,360],5,texture);
  graduations(ctx,520,372,10,7,0);
  rivet(ctx,pivot.x,pivot.y,5.5);
  placement(ctx,mirror,()=>{
    ctx.rotate(-.19);
    alloy(ctx,glass,texture,rubbedEdge(s,mirror),true);
    ctx.scale(.85,.78);
    path(ctx,glass,linear(ctx,[-12,-6],[18,8],[[0,"#5f6760"],[.39,"#78847d"],[.44,"#c1c1a3"],[.58,"#596159"],[1,"#333c37"]]));
    if(mirror.state===2)stroke(ctx,[[-18,3],[-3,-4],[18,2]],"#d6c69c",1.55);
  });
  placement(ctx,token,()=>{
    ctx.rotate(token.angle);
    oval(ctx,0,0,7.8,7.2,"#4c422d");oval(ctx,-.6,-1,6.6,6.3,"#c1a16a");
    stroke(ctx,[[-1,-4],[-3,0],[1,2],[3,-2]],"#78623c",1.9);
  });
  receipt(ctx,s,slip,texture,slip.interactive || slip.state===2);
}
