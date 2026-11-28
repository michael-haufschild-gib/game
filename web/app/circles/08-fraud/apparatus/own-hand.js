import { proofBoardShape, scrapFaces } from "./outlines.js";
import { grain, lampGlow, oval, path, placement, rivet, rubbedEdge, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";
import { lamp,warm } from "../../07-violence/apparatus/iron.js";
import { bar, desk, pin, sheet, strokes, textLine, witnesses } from "./pressroom.js";

const SCRAPS=scrapFaces.map(outline=>new Path2D(outline.svg));
const BORDER=[[21,7],[15,10],[12,8],[4,14],[-1,10],[-7,13],[-13,9],[-20,11]];
const BOARD=new Path2D(proofBoardShape.svg);

function scrap(ctx,state,p,texture){
  placement(ctx,p,()=>{
    path(ctx,SCRAPS[p.id],p.id===1?"#b3a48c":"#c4b297",rubbedEdge(state,p));grain(ctx,SCRAPS[p.id],texture);
    if(p.id===0)textLine(ctx,"MARA",0,2,6,true);
    if(p.id===1){strokes(ctx,-1,-6,.76);oval(ctx,10,1,4,3.5,"#975e51");}
    if(p.id===2){strokes(ctx,0,-6,.78);stroke(ctx,[[-19,4],[-2,2],[19,1]],"#8b7e6a",1);}
  });
}

function proofBoard(ctx,state,p,texture,n){
  placement(ctx,p,()=>{
    path(ctx,BOARD,"#a38e6e",rubbedEdge(state,p));grain(ctx,BOARD,texture);
    if(n===0)strokes(ctx,0,-4,.56);
    else {
      ctx.globalAlpha=.1+.89*state.targetX;
      witnesses(ctx,0,0,.64);
      stroke(ctx,[[-12,-4],[-6,-3],[1,-4],[9,-4]],"#d1be9a",.7);
    }
  });
}

function typedDesk(ctx,texture,tear){
  sheet(ctx,{x:tear.x,y:tear.y+24},texture,1.05);
  ctx.save();ctx.translate(tear.x,tear.y);stroke(ctx,BORDER,"#766a59",1.15);ctx.restore();
  rivet(ctx,tear.x-20,tear.y+9,1.7);
  rope(ctx,[[tear.x-20,tear.y+9],[tear.x-25,tear.y+23],[tear.x-7,tear.y+35]],.8);
}

export function ownHand(ctx,state,texture){
  const [a,b,c,light,fold,pencil,board,blank,record,tear,r1,r2]=state.props;
  desk(ctx,332,698,398,texture);
  timber(ctx,[335,346],[495,346],4.9,texture);
  typedDesk(ctx,texture,tear);for(const s of [a,b,c])scrap(ctx,state,s,texture);
  const side=state.seatShadowX;
  if(c.state===2&&side>.45){
    const at={x:c.x-5,y:c.y+4};sheet(ctx,at,texture,.80);witnesses(ctx,at.x,at.y,.53);
  }
  timber(ctx,[485,377],[559,377],3.6,texture);bar(ctx,fold);
  stroke(ctx,[[pencil.x-10,pencil.y+5],[pencil.x+8,pencil.y-6]],"#615649",4);
  stroke(ctx,[[pencil.x-8,pencil.y+3],[pencil.x+7,pencil.y-7]],rubbedEdge(state,pencil),1.3);
  for(const r of [r1,r2])pin(ctx,r);
  proofBoard(ctx,state,board,texture,0);proofBoard(ctx,state,blank,texture,1);
  if(state.progress>0)strokes(ctx,565,357,.58);
  if(state.progress===1)witnesses(ctx,566,362,.49);
  lamp(ctx,state,light,texture,.65);
  lampGlow(ctx,tear.x,tear.y,26,state.shadowX*.24);warm(ctx,record);
}
