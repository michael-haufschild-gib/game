import { stroke } from "../../cast/company/drawing.js";
import { drawObject } from "./objects.js";
import { wrist } from "../../cast/ensemble/movement.js";
import { ground } from "./stage.js";

const GIFTS = {
  bassoon: ["usher","reed"], fiddler: ["usher","fiddle"], trousers: ["child","ticket"],
  towel: ["child","towel"], address: ["carter","receipt"], paired: ["sill","board"], page: ["child","paper"],
};

export function returnDetail(ctx, stage) {
  const item = GIFTS[stage.extra];
  if (!item) return;
  const owner = stage.players.find((p) => p.role === item[0]);
  if (!owner) return;
  const at=owner.body?wrist(owner.body,true):{x:owner.x-6*owner.facing,y:owner.feetY-27};
  drawObject(ctx,{kind:item[1],...at});
}
export function holdPassage(ctx, room) {
  if (!room.drama.barrier) return;
  const a = ground(room.terrain,room.origin+914);
  const b = ground(room.terrain,room.origin+944);
  stroke(ctx,[[914,a],[914,a-31]],"#615345",4);
  stroke(ctx,[[944,b],[944,b-32]],"#615345",4);
  stroke(ctx,[[914,a-28],[926,(a+b)/2-15],[934,(a+b)/2-19],[944,b-30]],"#a28b67",2.2);
  stroke(ctx,[[915,a-29],[927,(a+b)/2-16],[934,(a+b)/2-20],[944,b-31]],"#4b423c",.7);
}
