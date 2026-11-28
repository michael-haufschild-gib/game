import { castSheet } from "./paper.js";

// The low return of the cloth follows the cornice of the ruined arcade.
// Near masonry stays between an observer and the company on the bridge.
const torn=[
  [62,49],[78,39],[94,32],[131,27],[148,23],[172,24],[192,16],[215,17],[232,12],
  [256,17],[281,13],[304,24],[327,22],[342,29],[372,24],[397,30],[419,23],[433,30],
  [429,61],[435,69],[429,82],[433,111],[421,122],[422,149],[411,154],[416,179],
  [398,187],[391,203],[368,217],[349,216],[334,235],[315,236],[298,250],[268,260],
  [252,279],[227,286],[201,271],[184,267],[168,254],[143,247],[124,240],[113,241],
  [95,230],[97,214],[81,207],[72,211],[65,224],[45,230],[48,191],[52,153],[54,112],
];
const walkHeights=[.607,.584,.560,.537,.517,.497,.480,.473];
export function gulfBridge(u){
  const s=Math.min(6.999,Math.max(0,u*7)),i=Math.floor(s);
  return walkHeights[i]+(walkHeights[i+1]-walkHeights[i])*(s-i);
}
export function gulfMouth(room,left){
  if(room.scene!==0 || left>435 || left+960<45)return null;
  const art=castSheet("gulf-of-sighs");
  if(!art)return null;
  const drift=Math.max(-23,Math.min(23,(left+480-270)*.072));
  return {art,clip:torn,cutEdge:true,box:[44,10,393,279],picture:[-35+drift,-6,527,337]};
}
export function clipOpening(ctx,mouth){
  ctx.beginPath();ctx.moveTo(...mouth.clip[0]);
  for(const point of mouth.clip.slice(1))ctx.lineTo(...point);
  ctx.closePath();ctx.clip();
}
export function paintOpening(ctx,mouth) {
  ctx.save();clipOpening(ctx,mouth);
  ctx.drawImage(mouth.art,...mouth.picture);
  if(mouth.cutEdge){
    ctx.lineWidth=3.3;ctx.strokeStyle="rgba(39,25,21,.68)";ctx.lineJoin="round";ctx.stroke();
    // Expose the rag only on the returning side of a tear. Long unbroken
    // outlines would read like a frame floating on the wall.
    for(let i=2;i<mouth.clip.length;i++){
      const [x,y]=mouth.clip[i-1],[next,v]=mouth.clip[i];
      if(next<x || v<y)continue;
      ctx.beginPath();ctx.moveTo(x+.5,y+1);ctx.lineTo(next-.8,v+.6);
      ctx.lineWidth=.75;ctx.strokeStyle="rgba(187,151,109,.72)";ctx.stroke();
    }
  }
  ctx.restore();
}
