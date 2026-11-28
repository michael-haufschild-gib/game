import { ashCrown } from "../../../effects/airborne/rig.js";
import { grain, linear, oval, path, rivet, stroke } from "../../../scenery/kit/material.js";
import { ironWheel, rope, timber } from "../../../scenery/kit/workshop.js";
import { handle, warm } from "./iron.js";

const PIT=new Path2D("M587 389 594 385 623 385 630 391 622 407 595 407Z");

function canvasPanel(ctx,end,mass,texture){
  const shape=new Path2D();
  const [start,ridge,tip]=ashCrown(end);
  shape.moveTo(...start);shape.lineTo(...ridge);shape.lineTo(...tip);shape.lineTo(end.x-5,end.y+7);
  shape.quadraticCurveTo(478,291+mass*10,453,273);shape.lineTo(389,302);shape.closePath();
  path(ctx,shape,linear(ctx,[416,266],[477,312],[[0,"#aa9480"],[.5,"#826f61"],[1,"#634f46"]]),"#c4ac94");grain(ctx,shape,texture);
  for(let i=0;i<19;i++){
    const f=i/19,x=454+(end.x-454)*f,y=264+(end.y-264)*f;
    stroke(ctx,[[x,y],[x+5,y+1.8]],`rgba(213,199,178,${.15+mass*.65})`,1.4+mass*3);
  }
  stroke(ctx,[[388,299],[454,270],[end.x,end.y+5]],"#51433a",2);
}

function slurry(ctx,state,panel,lip,pit){
  const pitch=(state.props[0].y-350)/53;
  const fall=497+(lip.x-520)/82*121+21*pitch;
  stroke(ctx,[[panel.x,panel.y+2],[lip.x-7,lip.y+1],[lip.x+5,lip.y-1]],"#8f7c64",6.2);
  if(state.flow>.015){
    stroke(ctx,[[454,268],[panel.x,panel.y-1],[lip.x,lip.y-3],[fall,390]],`rgba(169,154,129,${.2+state.flow*.6})`,1.3+state.flow*2);
    oval(ctx,fall,392,3+state.flow*3,1.5,"#b7a489");
  }
  path(ctx,PIT,"#594438","#af9174");
  oval(ctx,pit.x,391,16.8,3.1,"#41372e");
  const silt=state.seatShadowX;
  oval(ctx,pit.x,392,1+silt*14,.5+silt*1.5,"#a9957b");
}

export function ash(ctx,state,texture){
  const [down,feeder,lip,bearing,pit,panel]=state.props;
  for(const x of [386,501])timber(ctx,[x,415],[x,287],6.4,texture);
  timber(ctx,[385,294],[454,266],5.2,texture);timber(ctx,[454,266],[panel.x,panel.y],5.2,texture);
  canvasPanel(ctx,panel,state.shadowX,texture);
  rope(ctx,[[down.x,down.y-5],[399,282],[450,265],[panel.x,panel.y]],1.6);
  handle(ctx,state,down);
  timber(ctx,[327,380],[413,380],6.2,texture);
  stroke(ctx,[[332,374],[343,344],[389,320],[450,265]],"#938672",3.4);
  handle(ctx,state,feeder);
  slurry(ctx,state,panel,lip,pit);
  timber(ctx,[512,356],[607,355],4.4,texture);handle(ctx,state,lip);
  timber(ctx,[bearing.x-9,416],[bearing.x,bearing.y],8,texture);
  ironWheel(ctx,bearing.x,bearing.y,state.complete?1:.18);
  const grit=state.targetX;
  for(let i=0;i<Math.ceil(grit*20);i++)oval(ctx,bearing.x-7+(i*7)%15,bearing.y-8+(i*3)%14,1.7,1.3,"#9c8e7e");
  rivet(ctx,bearing.x,bearing.y,3.2);warm(ctx,bearing);
}
