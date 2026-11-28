import { oval, stroke } from "../../cast/company/drawing.js";

const CHAR="#51413c", EDGE="#d4bb91", PAPER="#c5ac85", METAL="#a79a73";
function shape(ctx,points,fill,edge) {
  ctx.beginPath();ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=.85;ctx.stroke();}
}
function fish(ctx,reverse) {
  ctx.save();ctx.scale(reverse?-1:1,1);
  ctx.beginPath();ctx.moveTo(-10,1);ctx.bezierCurveTo(-4,-6,3,-5,7,-1);
  ctx.lineTo(13,-5);ctx.lineTo(12,-1);ctx.lineTo(14,2);ctx.lineTo(9,5);ctx.lineTo(6,2);
  ctx.bezierCurveTo(0,6,-7,5,-10,1);ctx.strokeStyle="#665c4c";ctx.lineWidth=1;ctx.stroke();
  oval(ctx,-6,0,1.35,1.6,"#555454");
  stroke(ctx,[[-3,-2],[-1,.5],[-3,3]],"#7d705a",.8);ctx.restore();
}
export function ticket(ctx,reverse=false) {
  shape(ctx,[[-17,-8],[-6,-9],[10,-8],[16,-5],[13,-3],[16,0],[12,3],[15,5],[12,8],[-16,7]],PAPER,EDGE);
  fish(ctx,reverse);stroke(ctx,[[-14,5],[-4,5],[5,6]],"#9b825f",.65);
}
function slip(ctx,kind) {
  shape(ctx,[[-20,-11],[-10,-12],[19,-10],[20,10],[1,12],[-21,9]],"#ae9b7a","#d0b699");
  if(kind===906||kind===916)stroke(ctx,[[-16,-8],[15,-7],[16,6]],CHAR,.65);
  fish(ctx,kind===904||kind===916);
  if(kind===915)stroke(ctx,[[7,-8],[9,-5],[7,-2],[11,2],[9,5],[11,9]],"#675140",1.15);
  if(kind===903)for(let i=0;i<4;i++)stroke(ctx,[[-19,-6+i*4],[-17,-5+i*4]],"#81604e",1.15);
}
function grate(ctx,kind) {
  shape(ctx,[[-14,-10],[-8,-15],[14,-12],[19,7],[9,13],[-14,9]],"#584b3e",METAL);
  stroke(ctx,[[-11,7],[-11,-8],[10,-9]],"#ad986e",1.25);
  if(kind===901||kind===902){
    ctx.shadowColor="#edb56f";ctx.shadowBlur=9;stroke(ctx,[[-4,-8],[-2,7]],"#f3cd8f",3.2);ctx.shadowBlur=0;return;
  }
  stroke(ctx,[[-6,2],[-2,-2],[5,-2],[9,-5]],"#292a29",3.4);
  if(kind===912)stroke(ctx,[[4,-6],[5,3]],"#332d2a",2.4);
  oval(ctx,-9,-7,1.2,1.2,"#c7b88e");
}
function jaw(ctx,kind,record) {
  shape(ctx,[[-18,6],[-15,2],[12,1],[18,4],[16,9],[-18,10]],"#695c47",METAL);
  stroke(ctx,[[-12,5],[-13,-14],[-4,-18],[15,-15],[14,-8]],"#907c52",4);
  stroke(ctx,[[-12,-15],[-4,-17],[13,-14]],"#c4ad78",1.2);
  for(const x of [-4,9]) {
    if(kind===907&&x===9)ctx.fillRect(x-2,-7,3.8,5);
    else oval(ctx,x,-6.5,1.7,2.7,CHAR);
  }
  if(record&(kind===906?8:16))stroke(ctx,[[4,8],[8,8],[12,7]],"#eee0be",1.2);
}
function cup(ctx,kind) {
  shape(ctx,[[-23,4],[-22,-13],[19,-12],[23,2],[20,12],[-20,11]],"#76634a",METAL);
  oval(ctx,0,2,16,4.3,"#4e4338");
  if(kind===909){oval(ctx,-3,-6,2.6,2.8,EDGE);stroke(ctx,[[-4,-3],[-2,1],[5,1]],EDGE,1.5);}
  else for(const x of [-7,6])stroke(ctx,[[x-3,-2],[x-2,-6],[x+2,-6],[x+3,-2]],EDGE,1);
}
function hardware(ctx,kind) {
  if(kind===908){oval(ctx,0,0,7,6,"#74633e");oval(ctx,-.5,-1,5.8,5,"#ba9c61");return;}
  if(kind===911){stroke(ctx,[[-12,4],[-1,-1],[10,-2],[12,-7]],"#d0a961",3.5);return;}
  stroke(ctx,[[-14,-1],[-5,1],[7,0],[15,-4]],"#847260",6);
  stroke(ctx,[[-14,-3],[-6,-1],[5,-2],[13,-5]],"#c2aa85",1.6);
}
function writing(ctx,kind,state) {
  const long=kind===918||kind===919;
  shape(ctx,[[-21,-6],[-15,-9],[20,-7],[22,4],[12,8],[-21,6]],long?"#c9bba0":"#c1a786",EDGE);
  if(long||state===2){
    stroke(ctx,[[-16,2],[-12,-4],[-11,1],[-7,-2],[-10,3],[-6,1],[-3,2],[3,-1],[11,0],[15,-2]],CHAR,.9);
    if(kind===918||kind===914)oval(ctx,12,2,2.5,3,"#7c6358");
  }else stroke(ctx,[[-15,3],[15,2]],"#826d59",.85);
}
function clip(ctx,kind) {
  shape(ctx,[[-26,-11],[25,-12],[26,10],[-24,12]],kind===922?"#4d4546":"#887963",EDGE);
  if(kind===920)stroke(ctx,[[-12,0],[-5,4],[6,3],[13,-2]],EDGE,2);
  if(kind===921)stroke(ctx,[[-9,5],[-8,-3],[0,-8],[8,-3],[9,5]],EDGE,1.65);
  if(kind===922)for(let x=-9;x<13;x+=4)stroke(ctx,[[x,-7],[x-4,7]],"#99908c",.65);
  stroke(ctx,[[-19,7],[-15,3],[-3,3]],"#c1ad86",1.9);
}
const DRAW=new Map([
  [[903,904,915,916],slip],[[901,902,912,913],grate],[[906,907],jaw],[[909,910],cup],
  [[905,908,911],hardware],[[914,917,918,919],writing],[[920,921,922],clip],
].flatMap(([kinds,draw])=>kinds.map((k)=>[k,draw])));
export function exhibit(ctx,p,record) {
  ctx.save();ctx.translate(p.x,p.y);
  if(p.kind===900)ticket(ctx,Boolean(record&512));
  else if(p.kind===906||p.kind===907)jaw(ctx,p.kind,record);
  else DRAW.get(p.kind)?.(ctx,p.kind,p.state);
  ctx.restore();
}
