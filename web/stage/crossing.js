import { engraving, stroke } from "../rigging/material.js";
import { chain, flat, gauze, rail, wicket } from "./passages.js";
import { threshold } from "./thresholds.js";

const palette=[
  ["#69463c","#382c28","#947e5e"],["#71505b","#3f3440","#a9927b"],
  ["#69674d","#393b32","#a9a483"],["#786649","#3c362d","#b59d72"],
  ["#525b57","#2c3534","#9caa9e"],["#6e443d","#352a28","#b3946b"],
  ["#66534d","#392e2c","#ab998b"],["#68685c","#383732","#afa78e"],
  ["#666d6c","#353a3c","#bdc7ba"],
];
const shutters={chain,flat,gauze,rail,wicket};
export function crossings(){
  const amounts=new Map();
  let texture;
  return (ctx,room)=>{
    if(!room.started || room.isEpilogue)return;
    const pass=threshold(room);
    const desired=Number(room.passed);
    const old=amounts.get(room.scene) ?? desired;
    const open=room.reducedMotion?desired:old+(desired-old)*(-Math.expm1(-room.dt*3.4));
    amounts.set(room.scene,open);
    const [fabric,dark,edge]=palette[room.circle];
    texture??=engraving(ctx);
    ctx.save();ctx.translate(pass.x,pass.floor);
    shutters[pass.type](ctx,open,{texture,fabric,dark,edge,metal:"#736653"});
    ctx.restore();
    if(room.drama?.barrier){
      const focal=room.drama.marks[0];
      if(focal)stroke(ctx,[[focal.x-7,focal.y+8],[focal.x+6,focal.y+8]],edge,1);
    }
  };
}
