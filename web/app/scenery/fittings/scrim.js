import { grain, linear, path, stroke } from "../kit/material.js";

const CLOTH = new Path2D("M-117-67Q-84-62 -68-66L-34-64 -11-66 36-63 69-66 101-64 120-67 117-11 120 29 117 60 113 67 110 63 108 69 87 65 43 69 8 64 -19 68 -51 65 -73 69 -97 64 -115 67 -119 58 -116 17Z");
const POST_IMAGE = new Path2D("M-10 30 -10 25 -5 23 -4-22 -7-24 -8-27 -4-31 -3-36 0-39 4-36 5-31 8-27 6-24 4-22 5 22 9 24 11 29Z");
const SEAT_IMAGE = new Path2D("M-9 13 -9-23 -6-29 0-31 6-27 8-22 8 10 16 10 17 17 -13 19 -16 15Z");
const BEAM = [[0,"rgba(255,207,119,.21)"], [.6,"rgba(246,190,108,.08)"], [1,"rgba(246,190,108,.015)"]];

export function hangingScrim(ctx,screen,texture) {
  ctx.save();
  ctx.translate(screen.x,screen.y);
  for (const x of [-109,-63,0,67,111]) {
    stroke(ctx,[[x,-65],[x-2,-107],[x-4,-screen.y]],"#453425",1.8);
    stroke(ctx,[[x,-67],[x-2,-107]],"#a2825b",.65);
  }
  path(ctx,CLOTH,linear(ctx,[-105,-34],[120,40],[[0,"#776851"],[.24,"#a79472"],[.53,"#ac9978"],[.81,"#948066"],[1,"#655441"]]),"#b39d76");
  grain(ctx,CLOTH,texture);
  ctx.clip(CLOTH);
  for (let i=0;i<15;i++) {
    const x=-116+i*17;
    const bend=Math.sin(i*13)*3;
    stroke(ctx,[[x,-64],[x+bend,-29],[x+bend*2,14],[x+bend,66]],"rgba(70,51,34,.19)",2);
    stroke(ctx,[[x+1,-64],[x+bend+1,-24],[x+bend*2+1,15]],"rgba(226,205,159,.17)",1.2);
  }
  stroke(ctx,[[-115,-59],[-64,-59],[-20,-60],[68,-59],[115,-61]],"#715c46",1.5);
  stroke(ctx,[[-118,56],[-69,59],[-13,56],[49,60],[116,54]],"#7b664e",1);
  ctx.restore();
}

export function rail(ctx) {
  stroke(ctx,[[278,418],[315,415],[494,413],[506,416]],"#302721",5);
  stroke(ctx,[[278,416],[313,413],[491,412],[505,414]],"#bb9670",1.7);
  stroke(ctx,[[278,422],[309,420],[507,420]],"#846647",2.1);
  for (const x of [282,318,371,429,490,502]) {
    stroke(ctx,[[x,416],[x+1,421]],"#695140",2.4);
  }
}

export function lightPath(ctx,lamp,screen) {
  const x=lamp.x+15, y=lamp.y-7;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x,y);
  ctx.lineTo(screen.x+113,screen.y-65);
  ctx.lineTo(screen.x+118,screen.y+61);
  ctx.closePath();
  ctx.fillStyle=linear(ctx,[x,y],[screen.x+118,screen.y],BEAM);
  ctx.fill();
  ctx.restore();
}

function cutout(ctx,x,y,shape,colour) {
  ctx.save();
  ctx.translate(x,y);
  path(ctx,shape,colour);
  ctx.restore();
}

function printedRail(ctx,target,base) {
  const ink="rgba(79,51,36,.64)";
  ctx.save();
  ctx.translate(target,base);
  ctx.strokeStyle=ink;
  ctx.lineWidth=1.8;
  ctx.stroke(POST_IMAGE);
  stroke(ctx,[[-90,30],[-46,29],[-12,29]],ink,1.2);
  stroke(ctx,[[11,29],[28,28],[38,30]],ink,1.1);
  for (const x of [-78,-54,-30]) {
    stroke(ctx,[[x,27],[x+1,19],[x+12,18],[x+13,26],[x+13,29]],ink,.9);
  }
  stroke(ctx,[[-10,-46],[0,-43],[11,-46]],ink,.8);
  ctx.restore();
}

function seatProjection(ctx,x,base,seat) {
  ctx.save();
  ctx.translate(x,base+10);
  ctx.rotate(seat.angle);
  path(ctx,SEAT_IMAGE,"rgba(49,36,29,.65)");
  ctx.restore();
}

export function projections(ctx,state,screen,lamp,seat) {
  const base=screen.y+11;
  const second=state.seatShadowX ?? lamp.x+(seat.x-lamp.x)/.72;
  ctx.save();
  ctx.translate(screen.x,screen.y);
  ctx.clip(CLOTH);
  ctx.translate(-screen.x,-screen.y);
  printedRail(ctx,state.targetX,base);
  cutout(ctx,state.shadowX,base,POST_IMAGE,"rgba(47,37,31,.79)");
  seatProjection(ctx,second,base,seat);
  ctx.restore();
}
