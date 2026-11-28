import { castSheet,cut,foldFigure } from "./paper.js";
import { rawToWorldY } from "../../scenery/plates/registration.js";
import { iceReflection } from "../../circles/09-treachery/icehands/shift.js";

const sheet=2172;
const grey=[538,4,511,713],blue=[6,2,511,716];
const straight=[1061,244,572,253],bent=[1642,250,519,248];
const coldBox=[393,189,221,137],fractureBox=[646,242,145,105];

// Left, middle and right read the actual rime remaining in those panes.
// The later lake opens instead by differential load at the moving rope eye.
export function iceState(room){
  if(room.scene===56 && room.props?.length>=11){
    const props=room.props;
    return {box:coldBox,cold:[props[7].angle,props[8].angle,props[9].angle],tilt:props[5].angle*.29};
  }
  if(room.scene===58 && room.props?.length>=8){
    const tilt=room.props[4].angle,open=Math.min(1,Math.max(0,room.progress));
    return {box:fractureBox,cold:[.82,.86-.67*open,.89-.35*open],tilt};
  }
  return null;
}
export function frozenLens(buffer,locations,offset,base){
  for(const room of locations){
    const ice=iceState(room);
    if(!ice)continue;
    const [x,y,w,h]=ice.box,left=room.origin+x-base;
    if(left>=960 || left+w<=0)continue;
    buffer.set([left,y,w,h,...ice.cold,ice.tilt],offset);return;
  }
  buffer.fill(0,offset,offset+8);
}
function shoulder(ctx,art,rect,placement,breath,turn){
  const [x,y,w,h]=placement;
  ctx.save();ctx.translate(x,y);
  foldFigure(ctx,art,sheet,rect,[w,h],[[0,turn,breath],[.20,turn*.7,breath*.56],
    [.46,turn*.21,breath*.15],[.70,0,0],[1,0,0]]);ctx.restore();
}
function fingertips(ctx,art,position,curl,size){
  const [x,y]=position;
  ctx.save();ctx.translate(x,y);ctx.scale(size,size);ctx.rotate(-.13);
  // Bend the middle and end joints successively. Each strip starts at the
  // last one's distal end, so the fingers keep the same two silhouettes.
  for(const [start,end,flex] of [[0,.69,0],[.69,.836,.37],[.836,1,.58]]){
    ctx.rotate(flex*curl);
    const length=(end-start)*59;
    const band=[straight[0]+start*straight[2],straight[1],(end-start)*straight[2],straight[3]];
    cut(ctx,art,sheet,band,[0,-13,length+.06,26]);ctx.translate(length,0);
  }
  ctx.restore();
}
function clasp(ctx,r,art,ice){
  const cold=ice.cold[1],t=r.reducedMotion?0:r.time??0;
  const breath=Math.sin(t*1.19),curl=(1-cold)*.63+.21+.14*Math.sin(t*.83);
  ctx.save();ctx.beginPath();ctx.moveTo(411,181);ctx.lineTo(594,181);ctx.lineTo(594,291);
  ctx.lineTo(560,293);ctx.lineTo(533,303);ctx.lineTo(516,301);ctx.lineTo(482,313);
  ctx.lineTo(463,310);ctx.lineTo(411,317);ctx.closePath();ctx.clip();
  shoulder(ctx,art,grey,[528,310,61,87],breath*.32,1.1+1.7*curl);
  if(iceReflection(r)==="grey"){ctx.restore();return;}
  shoulder(ctx,art,blue,[473,306,64,91],-breath*.46,-.4-.7*(1-cold));
  fingertips(ctx,art,[471,271],curl,.92);
  ctx.restore();
}
function oppositeShore(ctx,r,art,ice){
  const x=741,lip=rawToWorldY(58,x,354),tilt=ice.tilt;
  ctx.save();ctx.beginPath();ctx.moveTo(704,237);ctx.lineTo(777,237);ctx.lineTo(777,lip-7);
  ctx.lineTo(755,lip-3);ctx.lineTo(735,lip+1);ctx.lineTo(705,lip-5);ctx.closePath();ctx.clip();
  shoulder(ctx,art,grey,[x,lip+14,46,57],-.14,tilt*10+1.2);
  ctx.translate(x-30,lip-14);ctx.rotate(-.13+tilt*.57);
  cut(ctx,art,sheet,bent,[0,-7,33,15]);ctx.restore();
}
export function frozenPeople(ctx,room){
  if(iceReflection(room)==="empty")return;
  const ice=iceState(room);if(!ice)return;
  const art=castSheet("frozen-clasp");if(!art)return;
  if(room.scene===56)clasp(ctx,room,art,ice);
  else oppositeShore(ctx,room,art,ice);
}
