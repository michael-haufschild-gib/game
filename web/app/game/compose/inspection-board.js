import { stroke } from "../../cast/company/drawing.js";
import { propPicture } from "../../scenery/plates/prop-picture.js";

function trestle(ctx,x,y,side) {
  stroke(ctx,[[x,y+4],[x+side*2,y+43]],"#372e26",4.8);
  stroke(ctx,[[x+1,y+5],[x+side*2+1,y+39]],"#73614a",1);
  stroke(ctx,[[x,y+21],[x+side*15,y+5]],"#574838",2.7);
}

export function paintInspectionBoard(ctx,room) {
  if(room.scene!==0 || !room.started)return;
  const deck=room.terrain?.find(span=>span.kind===0 && span.left<=453 && span.right>=724);
  if(!deck)return;
  const x=433,end=deck.right-3,y=deck.y0;
  for(const [post,side] of [[448,1],[577,-1],[720,-1]])trestle(ctx,post,y,side);
  const art=propPicture("inspection-board");
  if(art)ctx.drawImage(art,x,y-.4,end-x,8.8);
  else{
    stroke(ctx,[[x,y+4],[end,y+4]],"#584533",7.4);
    stroke(ctx,[[x,y+.4],[end,y+.4]],"#b39770",1);
  }
}
