import { gesture, mix, path } from "./drawing.js";
import { drawPuppet } from "./puppet.js";
import { carried, worker } from "../ensemble/cast.js";
import { floorAt } from "../ensemble/floor.js";
import { page, pencil, shoes, spoon, stool } from "./stage-props.js";

const READ = [[0, 0], [1.4, 0], [3.8, 1], [4.9, 1], [5.1, 0.85], [5.6, 1], [7, 1], [8.7, 0], [13, 0]];
const SCRIBE = [[0, 0], [0.5, 0.1], [0.9, 0.6], [1.2, 0.43], [1.9, 1], [4, 1], [4.6, 0.56], [6.3, 0], [
  10,
  0,
]];
const BOARD = new Path2D("M-32 -2 28 -3 31 0 29 2 -31 2Z");

export function witnessBoards(ctx, s) {
  const x = 763;
  const y = floorAt(s.terrain,s.origin+x);
  ctx.save();
  ctx.translate(x, y);
  path(ctx, BOARD, "#58463c", "#917563");
  ctx.translate(3, -3.5);
  path(ctx, BOARD, "#514139", "#816957");
  ctx.restore();
}

export function copyists(ctx, s) {
  const p = worker(s,"girl",762,.83,-1);
  const mark = gesture(s.t + s.station * 0.93, SCRIBE);
  stool(ctx,728,floorAt(s.terrain,s.origin+728),.93,false);
  p.hand = [14 + 10 * mark, -39 + 4 * mark];
  p.far = [14, -31];
  p.lean += mark*1.5;
  p.head = mix(0.32, -0.19, s.settled) + mark * 0.06;
  drawPuppet(ctx, "girl", p);
  carried(ctx, p, pencil);
}

function streetReader(ctx, s) {
  const ada=worker(s,"ada",770,.9,-1);
  const turn = gesture(s.t, READ);
  ada.hand = [15 + turn * 5, -44 + turn * 4];
  ada.far = [7, -40];
  ada.head = 0.25 + 0.06 * turn;
  drawPuppet(ctx, "ada", ada);
  carried(ctx, ada, page);
}

export function lastKitchen(ctx, s) {
  if (s.kitchenExtinguished) return;
  if (s.station === 6 && s.settled > 0.98) {
    streetReader(ctx, s);
    return;
  }
  const mark=s.scene===56 && s.lastshirt?.fit===1 ? 872 : 751;
  const p=worker(s,"lucia",mark,.88);
  const seat=mark+30,y=floorAt(s.terrain,s.origin+seat);
  stool(ctx,seat,y,.84,false);
  shoes(ctx,seat-1,y-22,.8);
  ctx.save();
  ctx.globalAlpha *= 1 - s.settled;
  const reach = gesture(s.t, READ);
  p.hand = [mix(7, 28, reach), mix(-54, -32, reach)];
  p.far = [mix(1, 16, reach), mix(-30, -32, reach)];
  p.lean = 5 * reach;
  p.head = 0.19 * reach;
  drawPuppet(ctx, "lucia", p);
  carried(ctx, p, spoon);
  ctx.restore();
}
