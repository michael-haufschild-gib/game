import { oval,path,stroke } from "../company/drawing.js";

const coat=new Path2D("M-1.5-8.1Q-.6-9.4 1.1-8.5L2-7.2 1.3-4.1 3.2 2.2 2.1 3.4-.4 2.7-3.1 3.1-1.7-.8-2-5.6Z");
const gown=new Path2D("M-1.4-8.2Q-.2-9.4 1.6-8.1L1-4.4 3.4 3.9Q.4 4.8-3.5 3.6L-1.3-3.5Z");
const pinned=new Path2D("M-.6-3.3 1.1-3.6 2.6 3Q1 4-.6 3.2Z");
const cap=new Path2D("M-1.4-.92Q-.98-2.64.71-2.1L1.32-1.52 .6-1.14-.25-.93-1.38-.32Z");
const cloth=["#453831","#564740","#493c3b","#58453b"];
function knee(hip,ankle,h){
  return [(hip[0]+ankle.x)*.5+ankle.rise*.47+(ankle.damaged?1.8:.3),ankle.y-h*.18-(ankle.damaged?.9:0)];
}
function leg(c,p,b,f){
  const k=p.height/20,kn=knee(b.hip,f,p.height),ink=f.back?"#473b35":"#342d2a";
  stroke(c,[b.hip,kn,[f.x,f.y-.7*k]],ink,1.72*k);
  if(f.damaged){
    stroke(c,[[kn[0]+.4,kn[1]+.45],[(kn[0]+f.x)*.5,(kn[1]+f.y)*.5]],"#9d8972",.91*k);
  }
  stroke(c,[[f.x-.35*k,f.y-.45*k],[f.x+.23*k,f.y-.15*k],[f.toe,f.tip-.2*k]],ink,.88*k);
}
export function legs(c,p,b){
  leg(c,p,b,p.far);leg(c,p,b,p.near);
}
function garment(c,p,b,family){
  const k=p.height/20,shear=(b.neck[0]-b.hip[0])/(b.neck[1]-b.hip[1]);
  c.save();c.translate(...b.hip);c.transform(k,0,shear*k,k,0,0);
  const apron=family==="daughter",dark=family==="father";
  const wear=apron || !family && p.id%3===1?gown:coat;
  path(c,wear,apron?"#565454":dark?"#483831":cloth[p.id%4]);
  if(family){
    stroke(c,[[-1.35,-7.7],[-1.7,-5.8],[-1.22,-3.7]],apron?"#b4a38c":"#9d7e61",.78);
    if(apron)path(c,pinned,"#9b8b77");
    else stroke(c,[[.7,-6.6],[.1,-4.1],[1.5,.7]],"#7c6654",.57);
  }
  c.restore();
}
function profile(c,p,b,look,who){
  const k=p.height/20,s=p.beat;
  c.save();c.translate(b.head[0],b.head[1]-.44*s);c.rotate(-s*.12);
  c.scale(k,k);
  const breadth=1+.16*(1-Math.abs(look));
  oval(c,0,-.05,1.57*breadth,2.05,who==="daughter"?"#b09b80":"#a58c72");
  path(c,cap,who==="daughter"?"#958571":"#615248");
  stroke(c,[[look*1.12,-.62],[look*1.95,.13],[look*1.18,.31]],"#ae9378",.68);
  if(who==="daughter")oval(c,-look*1.44,-.67,.96,1.05,"#67584d");
  if(who==="father")stroke(c,[[.89,.82],[.36,1.65],[-.49,1.5]],"#b5a18a",.61);
  c.restore();
}
export function torso(c,p,b,look,who){
  garment(c,p,b,who);profile(c,p,b,look,who);
}
function arm(c,points,ink,k){
  stroke(c,points,ink,k);
  stroke(c,[points[1],points[2]],"#aa937a",k*.55);
}
export function support(c,p){
  arm(c,p.arm,"#685146",1.85);
  arm(c,p.support,"#797166",2.05);
  const [x,y]=p.wrist;
  // His palm rests over her forearm. The lower bright curl is her thumb.
  oval(c,x+.06,y-.38,1.35,.76,"#c0a88b");
  stroke(c,[[x-.8,y+.22],[x-.2,y+.62],[x+.96,y+.3]],"#d0b99a",.65);
}
export function sideArm(c,p,b){
  const swing=(p.far.x-p.x)*.32;
  const end=[b.shoulder[0]+.6-swing,b.hip[1]-.4*p.beat];
  arm(c,[b.shoulder,[b.shoulder[0]-.12-swing*.3,end[1]-1.3],end],"#715e50",p.height*.055);
}
