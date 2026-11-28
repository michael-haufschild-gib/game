import { limb,oval,stroke } from "../../../cast/company/drawing.js";
import { performer } from "../../../engine/performers.js";
import { garment,hand,joint } from "./paper.js";
import { jointPaper } from "./limbs.js";
const colours={
  boy:{skin:"#bf9069",shade:"#986c55",coat:"#88543e",cuff:"#bcb097",leg:"#574b41"},
  worker:{skin:"#b08a72",shade:"#856955",coat:"#52635b",cuff:"#a9997e",leg:"#695b4c"},
};
function foot(c,p,i,end,wet){
  const [x,y]=end;
  if(!p.bare){
    const col=i===1?(wet?"#6b6960":"#ded6bc"):"#958a77";
    stroke(c,[[x-1,y-3],[x-1.2,y-.3],[x+4.5,y+.3]],col,3.2);
    stroke(c,[[x+.4,y+.9],[x+4.8,y+.6]],"#544d42",.7);return;
  }
  const shade=i?"#ae927d":"#8c7567";
  oval(c,x+1.2,y-1.1,4.4,1.8,shade);
  for(let digit=0;digit<4;digit++)oval(c,x+3.8+digit*.61,y-.45+digit*.12,.96-digit*.12,.72,shade);
  stroke(c,[[x-1,y-1.5],[x+1.1,y-1.4]],"#c1a791",.8);
}
function legs(c,p,i,palette,wet){
  const a=[i?2.7:-3,-28+p.dip*.72],heel=p.feet[i],knee=joint(a,heel,16,i? -1:1);
  jointPaper(c,a,knee,[4.2,3.1],[palette.leg,"rgba(63,46,38,.7)"]);
  const sock=p.bare?palette.skin:i===1?"#ddd3b6":"#958675";
  jointPaper(c,knee,[heel[0],heel[1]-.8],[2.9,1.65],[sock,"rgba(89,65,52,.55)"]);
  stroke(c,[[knee[0]-.4,knee[1]+1],[heel[0]-.55,heel[1]-3]],p.bare?"#997d6e":"#bcb39a",.62);
  if(wet&&i===1&&!p.bare){
    const band=[knee[0]*.34+heel[0]*.66,knee[1]*.34+heel[1]*.66];
    limb(c,band,heel,2.13,1.72,"#74726a");
    stroke(c,[[band[0]-1.7,band[1]],[band[0]-.1,band[1]+.55],[band[0]+1.4,band[1]-.15]],"#998e77",.74);
  }
  foot(c,p,i,heel,wet);
}
function arm(c,p,i,col) {
  const a=[(i?3.4:-4.4)+p.lean,-47+p.dip],h=p.hands[i],elbow=joint(a,h,17.3,i?-1:1);
  jointPaper(c,a,elbow,[i?3.6:3.1,2.5],[col.coat,"rgba(63,50,39,.56)",p.bare?"worker":"boy"]);
  jointPaper(c,elbow,h,[2.35,1.45],[i?col.skin:col.shade,"rgba(95,65,48,.55)"]);
  stroke(c,[[elbow[0]-1.5,elbow[1]-1],[elbow[0]+1.5,elbow[1]+1]],col.cuff,1.8);
  hand(c,h,Math.atan2(h[1]-elbow[1],h[0]-elbow[0]),i?col.skin:col.shade);
}
function costume(c,p,role,col){
  c.save();c.translate(p.lean,p.dip);c.rotate(p.tilt);
  if(!garment(c,role+"-coat",-9.4,-51.8,18.8,role==="boy"?26:33)){
    c.fillStyle=col.coat;c.fillRect(-7,-50,14,29);
  }
  c.translate(0,-50);c.rotate(p.head);
  // The woman on the original sheet faces left; both rig profiles face right locally.
  if(role==="worker")c.scale(-1,1);
  if(!garment(c,role+"-head",-8.3,-15.2,16.4,17.6))oval(c,0,-7.3,5.5,7.7,col.skin);
  c.restore();
}
export function player(c,p,role,origin,wet){
  const ink=colours[role],x=p.x-origin;
  performer(c,x,p.y,p.size*1.12,ctx=>{
    ctx.save();ctx.translate(x,p.y);ctx.scale(p.size*p.face,p.size);
    legs(ctx,p,0,ink,wet);legs(ctx,p,1,ink,wet);arm(ctx,p,0,ink);
    costume(ctx,p,role,ink);arm(ctx,p,1,ink);ctx.restore();
  });
}
