import { absoluteX } from "./ground.js";

function ease(value) {
  const n = Math.max(0, Math.min(1, value));
  return n * n * (3 - 2 * n);
}

function ladder(state) {
  const lip = state.locomotion.anchorX;
  return state.terrain?.find(span => span.kind === 3 && Math.abs(span.left - lip) < 1);
}

// One limb keeps a fixed painted rung while the other advances two rungs.
function rung(y, bottom, far) {
  const alternate = far ? .5 : 0;
  const step = (bottom - y) / 20 + alternate;
  const cycle = Math.floor(step);
  const move = ease((step - cycle - .52) / .48);
  return { height: bottom - 20 * (cycle - alternate + move), lift: Math.sin(move * Math.PI) };
}

export function climbFoot(state, far) {
  const rail = ladder(state);
  const lip = state.locomotion.anchorY;
  const feet = state.floorY;
  const x = (state.locomotion.anchorX - absoluteX(state)) * state.facing;
  const dz = feet - lip;
  const step = rail ? rung(feet - 4, Math.max(rail.y0, rail.y1) - 4, far)
    : { height: feet - 7 - (far ? 9 : 0), lift: .3 };
  const landing = ease(((far ? 27 : 15) - dz) / 14);
  const contact = Math.max(lip, step.height);
  const pitch=rail ? .13 : (far ? -.67 : -.41);
  const from=rail?-4-step.lift*5:-12.2*Math.cos(pitch);
  const landed=far?4:8;
  return {
    x:x+from+(landed-from)*landing,
    y: contact - feet - 4 + (lip - contact) * landing,
    pitch:pitch*(1-landing),planted:step.lift<.02 || landing>.99,
  };
}

export function climbBody(state) {
  const dz = Math.max(0, state.floorY - state.locomotion.anchorY);
  const transfer = ease((36 - dz) / 31);
  const suspended=Math.max(-39,Math.min(-9,49-dz));
  return { hip: [-9 + 10 * transfer, suspended+(-18-suspended)*transfer], lean: .36+1.03*transfer };
}

export function takeLip(motion, state, mode) {
  const climbing = motion.mode === 5 || motion.mode === 6;
  motion.mode = mode;
  const stepped = climbing && mode < 3 && Math.abs(state.floorY - state.locomotion.anchorY) < 7
    && Math.abs(absoluteX(state) - state.locomotion.anchorX) < 5;
  motion.rising = stepped ? 1 : Math.max(0, (motion.rising ?? 0) - (state.dt ?? 0) * 3.3);
  return stepped;
}

export function uncoil(body, motion) {
  const blend = ease(motion.rising ?? 0);
  body.hip[0] += (2 - body.hip[0]) * blend;
  body.hip[1] += (-18 - body.hip[1]) * blend;
  body.lean += (1.39 - body.lean) * blend;
}

function nextRung(state,body,far,hanging){
  const rail=ladder(state);
  if(!rail)return {height:state.locomotion.anchorY,lift:0};
  const bottom=Math.max(rail.y0,rail.y1)-4;
  const step=rung(state.floorY+body.shoulder[1]-15,bottom,far);
  if(!hanging)return step;
  return {height:bottom-10*Math.round((bottom-step.height)/10),lift:0};
}

export function climbingHand(state, body, far) {
  const lip=state.locomotion.anchorY,x=(state.locomotion.anchorX-absoluteX(state))*state.facing;
  const [shoulderX,shoulderY]=body.shoulder,hanging=state.locomotion.mode===5;
  if(hanging && !far)return [shoulderX+5,shoulderY+19];
  const step=nextRung(state,body,far,hanging);
  const transferring=far && state.action?.hands===1 && state.action.contacted;
  const release=far?0:ease((16-state.floorY+lip)/14);
  const palmX=x+(far?3.5:-3)+(transferring?2.5:-4*step.lift);
  const palmY=Math.max(lip,step.height)-state.floorY;
  return [palmX + (shoulderX + 3 - palmX) * release, palmY + (shoulderY + 25 - palmY) * release];
}

export function mantleHand(state,body,free,motion){
  if(!motion.rising)return free;
  const x=(state.locomotion.anchorX-absoluteX(state))*state.facing+3.5;
  const y=state.locomotion.anchorY-state.floorY;
  const sx=body.shoulder[0]-2.5,sy=body.shoulder[1]+1;
  const dx=x-sx,dy=y-sy;
  const span=Math.min(1,37.8/Math.max(.001,Math.hypot(dx,dy)));
  const px=sx+dx*span,py=sy+dy*span;
  const release=ease((.80-motion.rising)/.80);
  return [px+(free[0]-px)*release,py+(free[1]-py)*release];
}
