// These motions start after the load arrives. The far hand does different
// work from the hand carrying the ticket, sheet, bowl or reed.
function pinch(p,w,t) {
  p.far=[p.hand[0]-5+2*Math.sin(t*3.8)*w,p.hand[1]+2*w];
  p.hand[1]-=4*w;p.head+=.16*w;
}
function drawRule(p,w,t){
  p.hand[0]+=7*Math.sin(t*1.3)*w;
  p.far=[12,-37+2*w];p.lean+=2*w;
}
function rope(p,w,t){
  const hand=Math.sin(t*2.1)*w;
  p.hand[0]+=6*hand;p.far[0]+=12*w-5*hand;
  p.far[1]+=4*hand-5*w;p.lean-=3*hand;
}
function page(p,w,t){
  p.far=[4+7*w,-48-w*3];p.hand[0]+=4*w*Math.sin(t*.9);
  p.head+=w*.13*Math.sin(t*.9);
}
function bowl(p,w){
  p.far=[p.hand[0]-14,p.hand[1]+1.5];
  p.lean-=2*w;
}
function lamp(p,w){
  p.far=[p.hand[0]+2*w,p.hand[1]-9*w];
  p.head-=.26*w;
}
function chalk(p,w,t){
  p.hand[0]+=5*w*Math.sin(t*1.7);
  p.far=[-1-4*w,-29+4*w];p.head+=.12*w;
}
function wring(p,w,t){
  const roll=w*Math.sin(t*2.5);
  p.far=[p.hand[0]-13,p.hand[1]+3*roll];
  p.hand[1]-=4*roll;
}
function baton(p,w,t){
  const down=w*Math.max(0,Math.sin(t*2.5));
  p.hand[0]-=7*down;p.hand[1]+=11*down;p.far=[-3+4*w,-36-5*w];
}
function load(p,w){
  p.far=[p.hand[0]-14,p.hand[1]+5*w];p.lean-=4*w;
}
function listen(p,w){
  p.far=[-1+6*w,-30-20*w];p.head-=.31*w;
}
function cover(p,w){
  p.far=[p.hand[0]-8,p.hand[1]-4*w];p.hand[0]-=3*w;
}
function invite(p,w){
  p.far=[3,-43+3*w];p.head+=.13*w;
}
const STROKES={fold:pinch,sew:pinch,weave:pinch,print:drawRule,row:rope,read:page,serve:bowl,
  taste:listen,trimLamp:lamp,survey:chalk,wring,conduct:baton,haul:load,board:load,
  listen,cover,welcome:invite,full:wring};
export function workStroke(p,job,t){
  STROKES[job]?.(p,p.work,t);
}
