import { crust,cup,lid,patch } from "./pieces.js";
import { worker } from "./workers.js";
import { weight } from "./weather.js";
const unit=x=>Math.min(1,Math.max(0,x));
function interpolate(stops,u){
  const n=stops.findIndex((s,i)=>i>0&&s[0]>=u);
  if(n<1)return stops.at(-1).slice(1);
  const a=stops[n-1],b=stops[n],q=(u-a[0])/(b[0]-a[0]);
  const f=q*q*(3-2*q);
  return a.slice(1).map((v,i)=>v+(b[i+1]-v)*f);
}
function chip(c,p,n){
  const [x,y]=p;
  patch(c,[[x-4*n,y-3],[x,y-4],[x+4*n,y-1],[x+2*n,y+4],[x-1*n,y+2],[x-4*n,y+3]],"#a47c4e","#cfb381");
}
export function shelter(s){
  const turn=Math.min(unit((s.sharing-.09)/.18),unit((.84-s.sharing)/.19));
  const drop=s.choice===0?turn:0;
  const hit=weight(s.sharing);
  return {x:98,y:278+45*drop+hit.depression,a:-.16+drop*.34+hit.roll,scale:1.03};
}
function liquid(u){
  return interpolate([[0,122,314],[.12,107,309],[.26,98,308],[.47,80,299],
    [.59,86,307],[.73,99,310],[.83,108,306],[.93,117,299],[1,119,315]],u);
}
function bread(u){
  const pull=interpolate([[0,80,318],[.27,93,311],[.48,99,310],[.59,97,310],[.76,88,312],[1,82,315]],u);
  const other=interpolate([[0,117,316],[.28,110,315],[.47,100,309],[.59,103,309],[.79,114,306],[1,117,312]],u);
  return [pull,other];
}
function pair(c,s,roof,hands){
  const u=s.sharing,near=hands[0],far=hands[1];
  const tuck=(s.choice===0?Math.sin(Math.PI*u)*6:0)+Math.abs(weight(u).depression)*.55;
  const t={x:76,y:352,facing:1,scale:1.0,crouch:12+tuck,lean:3,stance:3,head:.18+tuck*.025,
    far:[roof.x-9,roof.y-4-9*Math.sin(roof.a)],hand:near};
  const v={x:123,y:353,facing:-1,scale:1.02,crouch:13+tuck,lean:2,stance:2,head:.19+tuck*.027,
    far:[roof.x+11,roof.y-4+11*Math.sin(roof.a)],hand:far};
  worker(c,"vica",v);worker(c,"tessa",t);
  lid(c,roof.x,roof.y,roof.a,roof.scale);
}
export function share(c,s){
  const u=s.sharing,roof=shelter(s);
  if(s.choice===1){
    const at=liquid(u);
    const other=[100,310];
    const t=at[0]<104?at:other,v=at[0]>=98?at:[108,312];
    pair(c,s,roof,[t,v]);cup(c,...at,1-unit((u-.48)/.46));return;
  }
  const [t,v]=bread(u);pair(c,s,roof,[t,v]);
  if(u<.57){crust(c,t[0]+4,t[1],s.choice===2,s.choice===2);return;}
  chip(c,t,1.2);chip(c,v,.83);
}
