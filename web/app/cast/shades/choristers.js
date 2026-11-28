import { envelope,foldFigure } from "./paper.js";
import { watchWork } from "./cues.js";

// Source contours on the engraved gallery sheet. Each free wrist or piece of
// linen turns around a real joint. A hat clasped against a belly stays there.
const parts={
  ear:  [[52,8,295,486],[247,145],[[238,113],[232,162],[267,186],[300,183],[300,22],[254,30],[246,92]]],
  collar:[[459,7,206,486]],
  brace:[[821,2,263,502],[224,263],[[211,248],[249,252],[260,287],[252,364],[211,365],[201,302]]],
  rag:  [[1180,7,315,484],[279,27],[[269,19],[284,8],[305,18],[319,63],[311,187],[268,187],[266,47]]],
  shield:[[24,510,327,510],[65,210],[[56,194],[75,216],[53,258],[20,291],[0,292],[0,245]]],
  hat:  [[465,511,246,508]],
  knee: [[765,522,351,492],[245,140],[[227,120],[247,86],[280,63],[283,18],[316,0],[354,0],[352,79],[295,142],[250,158]]],
  palm: [[1207,510,295,509],[178,196],[[158,179],[233,150],[296,137],[297,178],[211,211],[169,217]]],
};
const cache=new WeakMap();
function paper(width,height){
  const image=document.createElement("canvas");image.width=width;image.height=height;
  return image.getContext("2d");
}
function trace(ctx,points){
  ctx.beginPath();ctx.moveTo(...points[0]);
  for(const xy of points.slice(1))ctx.lineTo(...xy);
  ctx.closePath();
}
function separate(art,role){
  const [box,pivot,contour]=parts[role],u=art.width/1536;
  const [x,y,w,h]=box,body=paper(w,h);
  body.drawImage(art,x*u,y*u,w*u,h*u,0,0,w,h);
  if(!contour)return {image:body.canvas};
  const loose=paper(w,h);
  trace(loose,contour);loose.clip();loose.drawImage(body.canvas,0,0);
  trace(body,contour);body.globalCompositeOperation="destination-out";body.fill();
  return {image:body.canvas,loose:loose.canvas,pivot};
}
function player(art,role){
  if(!cache.has(art))cache.set(art,new Map());
  const all=cache.get(art);
  if(!all.has(role))all.set(role,separate(art,role));
  return all.get(role);
}
const swell=[[0,0],[2,.12],[4.8,.95],[6.3,1],[10.9,0],[17,0]];
const startle=[[0,0],[.43,1],[1.34,.92],[2.63,0]];
const turns={ear:-.22,brace:.15,rag:.23,shield:-.17,knee:-.20,palm:-.27};
export function chorusPose(room,person){
  const {role,delay}=person,work=watchWork(room,person);
  const t=room.reducedMotion?0:room.time??0;
  const bell=envelope((room.houseCall?.afterStrike??-4)-delay*.13,startle);
  const slow=room.reducedMotion ? .18 : envelope((t+delay*4.13)%(17+delay*.6),swell);
  const weight=room.lowerRowNamed?slow*.33:slow;
  const head=2.6*weight+4.1*bell+work.tilt,breath=.75*weight-.85*bell;
  const angle=(turns[role]??0)*(weight+.65*bell)+work.reach;
  return {angle,ribs:[[0,head,breath*-2.2+work.drop],[.23,head*.81,breath*-1.3+work.drop*.86],
    [.41,head*.23,breath+work.drop*.54],[.69,-weight*.9,breath*.6],[.90,0,breath*.17],[1,0,0]]};
}
function jointOffset(ribs,v) {
  const i=ribs.findIndex(r=>r[0]>=v),a=ribs[Math.max(0,i-1)],b=ribs[i];
  const t=(v-a[0])/Math.max(.0001,b[0]-a[0]);
  return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
}
export function chorister(ctx,art,person,room){
  if(!art)return;
  const p=player(art,person.role),body=p.image,{width:w,height:h}=body;
  const pose=chorusPose(room,person),scale=person.height/h;
  const size=[w*scale,person.height];
  foldFigure(ctx,body,w,[0,0,w,h],size,pose.ribs);
  if(!p.loose)return;
  const [u,v]=p.pivot,[bend,breath]=jointOffset(pose.ribs,v/h);
  ctx.save();ctx.translate((u-w/2)*scale+bend,(v-h)*scale+breath);
  ctx.rotate(pose.angle);ctx.drawImage(p.loose,-u*scale,-v*scale,...size);ctx.restore();
}
