import { oval,stroke } from "./materials.js";
import { edge,rollerFit,stockPiece } from "./kneading-stock.js";

const edgeY=366,limit=n=>Math.min(1,Math.max(0,n));
const at=fraction=>158+87*fraction;
function flouredSpan(s,p){
  const pressure=s.press??0,position=s.pin??limit((p.x-158)/87);
  const left=at(s.pressLeft??Math.min(position,1-pressure)),right=at(s.pressRight??position);
  return {pressure,left,right};
}
export function flouredBoard(s,p){
  const original=s.originalShape??s.shape;
  const working=p.state===1;
  const opened=original>0 && s.shape!==original && !s.kettle && (working || s.shape===0);
  return {milk:s.milk,shape:s.shape,original,...flouredSpan(s,p),pin:p.x,
    working,opened,empty:Boolean(s.kettle || (original>0 && !opened))};
}
export function batchOnBoard(room){
  if(room.scene!==15 || !room.supper || !room.supperParcel)return false;
  const roller=room.props.find(p=>p.kind===1202);
  return roller && flouredBoard(room.supper,roller).opened;
}
function residue(c,b){
  if(b.pressure<.012)return;
  const x=b.left,w=Math.max(2,b.right-x);
  c.save();c.globalAlpha=.45+Math.min(.39,b.pressure*.5);
  const smear=c.createLinearGradient(0,357,0,368);
  smear.addColorStop(0,"rgba(235,218,175,0)");smear.addColorStop(.46,"#ead9b9");
  smear.addColorStop(.55,"#b4a48a");smear.addColorStop(1,"rgba(128,105,77,.2)");
  c.fillStyle=smear;c.fillRect(x,357.8,w,9.3);
  const key=b.original===2?"ear":"fat",mid=x+w*.53;
  const box=key==="ear"?[mid-15,359.6,31,5.3]:[mid-7,359.1,15,6.2];
  if(b.original){edge(c,key,box);c.fillStyle="#988970";c.fill();c.strokeStyle="#ddd0ad";c.lineWidth=1.15;c.stroke();}
  const n=Math.ceil(w/6.4);
  for(let i=0;i<n;i++){
    const px=x+(i+.5)*w/n;
    stroke(c,[[px,359.4],[px+1,360.6],[px+.1,361.8]],"#a4957a",.54);
  }
  c.restore();
}
function shell(c,b){
  const amount=limit(b.pressure/.4),x=at(.17)+amount*6;
  const height=12.5-amount*6.5;
  // Three parts of one heel separate along a real cut, exposing the board.
  const piece=[x-20,edgeY-height,42+amount*8,height];
  for(let i=0;i<3;i++){
    c.save();c.translate((i-1)*amount*3,i===1?-.5*amount:0);
    c.beginPath();const x0=piece[0]+i*piece[2]/3,w=piece[2]/3;
    c.moveTo(x0,edgeY-height);c.lineTo(x0+w,edgeY-height);
    c.lineTo(x0+w-1.7,edgeY-5);c.lineTo(x0+w,edgeY+1);
    c.lineTo(x0,edgeY+1);c.lineTo(x0-1.7,edgeY-5);c.closePath();c.clip();
    stockPiece(c,"crust",piece);c.restore();
  }
  for(let i=0;i<amount*7;i++)oval(c,x+22+i*1.7,363+(i%3),.8+i%2,.62,"#816047");
  const trail=Math.ceil((b.right-b.left)/5);
  for(let i=0;i<trail;i++){
    const px=b.left+(i+.5)*(b.right-b.left)/trail,py=363+i%3;
    stroke(c,[[px-1.8,py+.8],[px,py-1.5],[px+1.9,py+.1]],"#b89971",1.6);
  }
}
function sodden(c,b){
  const x=b.pressure?(b.left+b.right)*.5:164,w=29+24*b.milk+10*b.pressure;
  oval(c,x,364.8,w,3.5,"rgba(112,87,58,.52)");
  stockPiece(c,"crust",[x-w*.69,360.1,w*1.38,6.1]);
  stroke(c,[[x-w,364],[x-9,366],[x+9,365.8],[x+w-1,363.7]],"#c8bc9b",1.8);
  const lip=Math.min(247,x+w-1);
  stroke(c,[[lip-5,365],[lip,367],[lip-.4,371+4*b.pressure]],"#c7b998",1.3);
}
function gathered(c,b){
  const x=b.pressure?(b.left+b.right)*.5:165;
  const style=b.shape===2?"ear":"fat",span=style==="ear"?32:20;
  const ratio=b.working?Math.min(1,b.pressure/.37):0;
  if(b.pressure>.015){
    const end=b.working?b.pin:b.right;
    const left=Math.min(end,x),len=Math.max(3,Math.abs(end-x));
    oval(c,left+len*.5,364.1,len*.5+2,2.3,"#baa483");
    stroke(c,[[left,363.4],[left+len*.45,364],[left+len,362.4]],"#d3bf98",1.1);
  }
  if(!b.shape)stockPiece(c,"crust",[x-19,356.6+ratio*3,38+8*ratio,10-ratio*3]);
  else stockPiece(c,style,[x-span*.58,edgeY-(style==="ear"?7:9),span,style==="ear"?7:9]);
}
export function kneading(c,p,s){
  const b=flouredBoard(s,p);
  stockPiece(c,"board",[108,352.7,151,20.1]);residue(c,b);
  if(!b.empty){
    if(b.milk<.46)shell(c,b);
    else if(b.milk>.73)sodden(c,b);
    else gathered(c,b);
  }
}
export function pin(c,p){
  oval(c,p.x,p.y+4.4,17,.8,"rgba(69,50,32,.34)");
  const box=rollerFit(p.x,p.y);
  stockPiece(c,"pin",box);
  const angle=(p.x-158)/4.45,streak=Math.sin(angle);
  if(Math.cos(angle)<0)return;
  c.save();edge(c,"pin",box);c.clip();
  stroke(c,[[p.x-8,p.y+streak*3.8],[p.x-5,p.y+streak*4.1],[p.x-4,p.y+streak*4.2]],
    "rgba(226,212,178,.72)",.8);
  c.restore();
}
