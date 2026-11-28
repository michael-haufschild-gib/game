import { limb,oval,path,stroke } from "../../../cast/company/drawing.js";
import { performer } from "../../../engine/performers.js";
import { costumePatch } from "./wardrobe.js";
function arm(ctx,a,b,c,sleeve,cuff){
  limb(ctx,a,b,4.4,3.4,sleeve);limb(ctx,b,c,3.5,2.3,sleeve);
  const x=c[0],y=c[1];
  stroke(ctx,[[x-2,y-2],[x+1.5,y+1.5]],cuff,3);
  oval(ctx,x+1,y,2,1.4,"#bb9578");
}
function head(ctx,man,x,y,nod){
  ctx.save();ctx.translate(x,y);ctx.rotate(nod);
  if(!costumePatch(ctx,man?1:0,[-7,-15,17,20])){
    const cap=man?"#71665d":"#85765f",hair=man?"#6f6259":"#403330";
    path(ctx,new Path2D("M-7 -10 Q-8 -17 0 -16 Q9 -15 8 -9 L7 -6 10 -3 7 -2 6 2 2 5 -2 4 -5 0Z"),"#aa8065",hair);
    path(ctx,new Path2D("M-8 -9 Q-6 -20 1 -17 Q7 -17 8 -10 Q0 -13 -4 -4 L-5 0 -8 -3Z"),cap,hair);
    stroke(ctx,[[4,-7],[7,-7]],"#47382f",.9);
  }
  ctx.restore();
}
function torso(ctx,man){
  if(costumePatch(ctx,man?3:2,[-14,-56,31,50]))return;
  const coat=man?"#635061":"#704f40";
  path(ctx,new Path2D("M-9 -50 Q-4 -55 4 -53 L10 -48 8 -31 14 -18 -11 -18 -8 -34Z"),coat,"#99836a");
  stroke(ctx,[[3,-51],[-2,-41],[3,-32],[7,-23]],man?"#a29178":"#bfab8a",1.1);
}
function trousers(ctx,man,k){
  const dye=man?"#453d44":"#553b35";
  limb(ctx,[-3,-24],[-6,-14],4,2.6,dye);limb(ctx,[-6,-14],[-7,0],2.9,2,dye);
  limb(ctx,[4,-25],[9+k,-15],4.1,2.7,dye);limb(ctx,[9+k,-15],[8+k,0],2.8,1.9,dye);
  for(const x of [-7,8+k])stroke(ctx,[[x-1,-2],[x,0],[x+5,.4]],"#372a27",3.3);
}
function figure(ctx,who,home,pose){
  const man=who==="lodger",dye=man?"#654e60":"#705341";
  performer(ctx,home[0],home[1],1,c=>{
    c.save();c.translate(...home);c.scale(pose.facing,1);trousers(c,man,pose.step);
    arm(c,[-3,-46],pose.farElbow,pose.far,dye,"#8e7761");torso(c,man);
    head(c,man,0,-55,pose.nod);
    arm(c,[4,-48],pose.elbow,pose.hand,dye,pose.cuff);c.restore();
  });
}
function lampcoat(time,shown){
  const thread=shown?Math.sin(time*1.2)*.8:Math.sin(time*3)*2.5;
  return {facing:1,step:0,nod:.10+thread*.022,elbow:[11,-47],hand:[22,-60+thread],
    farElbow:[3,-38],far:[18,-55],cuff:"#d4bc94"};
}
function offered(time,way){
  const breath=Math.sin(time*1.4);
  return {facing:1,step:1,nod:way===1?.16:-.13,elbow:[14,-45],hand:[18,-57+breath*.8],
    farElbow:[2,-37],far:[8,-37],cuff:way===1?"#78624c":"#c0ab8d"};
}
export function atSewingRest(ctx,r){
  const s=r.promptwalk,t=r.reducedMotion?0:r.time;
  const woman=lampcoat(t,s.cuff),man=offered(t,s.cuff);
  const slip=r.props.find(p=>p.kind===1902&&p.state===1);
  if(slip){
    for(const [pose,x] of [[woman,805],[man,908]]){
      const near=Math.max(0,1-Math.hypot(slip.x-x,slip.y-304)/47);
      pose.nod+=near*.18;pose.elbow[1]-=near*4;
      pose.hand[1]+=(slip.y-304)*.08*near;
    }
  }
  figure(ctx,"landlady",[783,363],woman);figure(ctx,"lodger",[890,363],man);
}
function smallGuest(ctx,at){
  const x=935,y=422,reach=at*7;
  oval(ctx,x,y-28,4.5,5.3,"#65574c");
  path(ctx,new Path2D("M932 398 q5 -4 8 1 l4 17 -13 0Z"),"#5a5047","#786b58");
  limb(ctx,[934,400],[929,399-reach],2.5,1.8,"#65584b");
  limb(ctx,[929,399-reach],[927,397-reach*1.6],1.7,1.1,"#796b58");
}
function stitching(ctx,x,y,shown){
  stroke(ctx,[[x-6,y-2],[x-2,y],[x+1,y-1]],shown?"#87715b":"#beaa8c",3.8);
  for(const offset of [-5,-3,-1])stroke(ctx,[[x+offset,y-2],[x+offset+1,y]],"#d0b391",.65);
}
export function inTheWindow(ctx,r){
  const s=r.promptwalk;
  if(!s.cuff)return;
  const t=r.reducedMotion?0:r.time;
  const attention=Math.max(0,Math.min(1,(r.actorX-812)/74));
  const pose=offered(t,s.cuff),lift=attention*(.85+.15*Math.sin(t*.83));
  if(s.cuff===1){smallGuest(ctx,lift);pose.elbow=[11,-51-10*lift];pose.hand=[18+lift*3,-56-lift*17];}
  else {pose.elbow=[13,-38];pose.hand=[13,-47-lift*12];}
  figure(ctx,"lodger",[898,424],pose);
  figure(ctx,"landlady",[858,424],lampcoat(t,true));
  stitching(ctx,898+pose.hand[0],424+pose.hand[1],s.cuff===1);
  if(s.cuff===2){
    const x=898+pose.hand[0],y=424+pose.hand[1];
    path(ctx,new Path2D(`M${x-3} ${y-5} l9 0 -1 8 -6 0 Z`),"#947053","#c7a477");
  }
}
