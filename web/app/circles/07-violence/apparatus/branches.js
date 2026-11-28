import { rivet, stroke } from "../../../scenery/kit/material.js";
import { rope, timber } from "../../../scenery/kit/workshop.js";
import { handle, lamp, mortise, pig, warm } from "./iron.js";
import { lampOffset } from "../plaster-hands/registration.js";
import { bole,plaster,wireArm } from "../plaster-hands/arms.js";
import { hangingShadows } from "../plaster-hands/muslin.js";
import { castStock } from "../plaster-hands/stock.js";

function casts(ctx,tree,hands,texture,stock){
  bole(ctx,tree,texture,false);
  for(const h of hands)wireArm(ctx,tree,h,false);
  for(const h of hands)plaster(ctx,h,stock,false);
}

export function branches(ctx,state,texture){
  const [tree,weight,light,brake,a,b]=state.props;
  const hands=state.props.slice(6,9),stock=castStock();
  hangingShadows(ctx,tree,light,hands,stock,texture);
  stroke(ctx,[[646,302],[653,306],[654,324],[647,331]],"#89705a",2.4);
  rope(ctx,[[brake.x,brake.y],[brake.x,309],[662,301],[662,276]],1.55);
  handle(ctx,state,brake);warm(ctx,brake);
  timber(ctx,[285,397],[477,397],5.5,texture);
  ctx.save();ctx.translate(...lampOffset);lamp(ctx,state,light,texture);ctx.restore();
  for(const foot of [a,b])mortise(ctx,foot);
  casts(ctx,tree,hands,texture,stock);
  timber(ctx,[tree.x+15,351],[tree.x-72,351],4.8,texture);
  rope(ctx,[[weight.x,351],[weight.x,weight.y-4]],1.45);
  pig(ctx,state,weight,texture,.53);
  rivet(ctx,tree.x+2,351,2.7);
}
