import { rawToWorldY } from "../../scenery/plates/registration.js";
import { castSheet,foldFigure } from "./paper.js";
import { clipOpening } from "./gulf.js";

// Survey of the blue paint just beyond the ragged silk and below its fringe.
// Coordinates of the practical and both scarlet curtains are left exposed.
const lip=[
  [140,374],[157,354],[197,335],[210,306],[227,285],[241,277],[247,262],[281,255],
  [304,249],[322,256],[348,244],[360,227],[397,227],[423,223],[449,226],[474,217],
  [500,211],[525,215],[557,218],[583,226],[616,238],[637,242],[625,259],[617,282],
  [656,282],[690,286],[720,288],[755,299],[771,302],[771,416],[147,416],
].map(([x,y])=>[x,rawToWorldY(7,x,y)]);
const sourceWidth=2172,sourceHeight=724;
const hairlines=[
  {box:[0,53,697,651],tip:[683,163],edge:[[0,0],[695,0],[695,204],[645,274],[500,375],[490,724],[0,724]]},
  {box:[600,24,596,680],tip:[705,163],edge:[[695,0],[1198,0],[1198,286],[1174,368],[1152,498],[1142,724],[500,724],[554,425],[651,274],[695,204]]},
  {box:[1175,38,523,605],tip:[1280,160],edge:[[1198,0],[1711,0],[1707,211],[1600,272],[1550,351],[1533,499],[1558,674],[1145,674],[1152,498],[1174,368],[1198,286]]},
  {box:[1540,10,632,707],tip:[2058,234],edge:[[1711,0],[2172,0],[2172,724],[1548,724],[1533,499],[1550,351],[1600,272],[1707,211]]},
];
const cast=new WeakMap();
function cutout(art,{box,tip,edge}){
  const [x,y,w,h]=box,scale=art.width/sourceWidth;
  const image=document.createElement("canvas");image.width=Math.ceil(w*scale);image.height=Math.ceil(h*scale);
  const ctx=image.getContext("2d");ctx.setTransform(scale,0,0,scale,-x*scale,-y*scale);
  ctx.beginPath();ctx.moveTo(...edge[0]);for(const point of edge.slice(1))ctx.lineTo(...point);ctx.closePath();ctx.clip();
  ctx.drawImage(art,0,0,sourceWidth,sourceHeight);
  return {image,hand:[(tip[0]-x)/w,(tip[1]-y)/h],shape:w/h};
}
export function sweptPaper(art,i){
  if(!cast.has(art))cast.set(art,new Map());
  const pieces=cast.get(art);
  if(!pieces.has(i))pieces.set(i,cutout(art,hairlines[i]));
  return pieces.get(i);
}
export function stormMouth(room,left){
  if(room.scene!==7 || left>775 || left+960<140)return null;
  const art=castSheet("whirlwind");if(!art)return null;
  const drift=Math.max(-28,Math.min(28,(left+480-466)*.11));
  return {art,clip:lip,box:[138,196,636,203],picture:[111+drift,139,704,305]};
}
export function stormCompany(wasm){
  let opened=false;
  return (room,stage)=>{
    if(room.scene!==7)return;
    const joined=Number(room.seatShadowX===4);
    if(!opened){wasm.squall_reset(joined);opened=true;}
    if(!stage.reducedMotion)wasm.squall_step(stage.dt,room.feederDepth,joined);
    if(stage.reducedMotion)wasm.squall_reset(joined);
    room.storm=[0,1].map(i=>[0,1,2,3].map(field=>wasm.squall_pose(i,field)));
  };
}
function suspended(ctx,figure,pose,mouth,height){
  const [dx,dy,angle,hem]=pose,[l,t,w,h]=mouth.picture;
  const {image,shape,hand}=figure,span=height*shape;
  ctx.save();ctx.translate(l+w*.484+dx,t+h*.51+dy);ctx.rotate(angle);
  ctx.translate((.5-hand[0])*span,(1-hand[1])*height);
  const ribs=[[0,0,0],[.34,0,0],[.48,hem*.04,0],[.64,hem*.11,Math.abs(hem)*-.03],
    [.84,hem*.23,Math.abs(hem)*-.07],[1,hem*.30,Math.abs(hem)*-.09]];
  foldFigure(ctx,image,image.width,[0,0,image.width,image.height],[span,height],ribs);
  ctx.restore();
}
export function stormFigures(ctx,room){
  if(room.scene!==7 || !room.recess || !room.storm)return;
  const art=castSheet("storm-people");if(!art)return;
  ctx.save();clipOpening(ctx,room.recess);
  suspended(ctx,sweptPaper(art,1),room.storm[1],room.recess,53);
  suspended(ctx,sweptPaper(art,0),room.storm[0],room.recess,56);
  ctx.restore();
}
