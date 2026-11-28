import { limb,oval,stroke } from "../../../cast/company/drawing.js";
import { joint } from "../../../cast/company/gait.js";
import { workingSleeve } from "../../../cast/company/working-sleeves.js";
import { workingShoes } from "../../../cast/company/working-shoes.js";
import { sleeve } from "../../../cast/ensemble/sleeve.js";
import { image,mix,piece,wood } from "./pieces.js";

const dyes=[
  {name:"rocco",linen:"carter",coat:"#525d64",stocking:"#736b60",skin:"#ae896e"},
  {name:"agnese",linen:"ada",coat:"#987440",stocking:"#716055",skin:"#b5947a"},
];

function arm(c,p,to,dye,front){
  const shoulder=[p.top[0]+(front?3:-4)*p.face,p.top[1]+5];
  const elbow=joint(shoulder,to,17,15,front?-p.face:p.face);
  if(workingSleeve(c,dye.linen,shoulder,elbow,to,front))return;
  sleeve(c,image(dye.name+"-coat"),shoulder,elbow,[4.1,3.1],dye.coat);
  limb(c,elbow,to,3.1,1.6,dye.skin);oval(c,...to,2.5,1.4,dye.skin);
}

function shoe(c,p,sole,dye,rigid){
  const mirror=point=>[point[0]*p.face,point[1]];
  const hip=mirror([p.hip[0]+(rigid?1.5:-2),p.hip[1]]);
  const foot=mirror(sole),ankle=[foot[0],foot[1]-3.8];
  const knee=rigid?[mix(hip[0],ankle[0],.47)+2,mix(hip[1],ankle[1],.47)]:joint(hip,ankle,19,18,1);
  c.save();c.scale(p.face,1);
  if(!workingShoes(c,dye.linen,{hip,knee,ankle,sole:foot,pitch:0})){
    limb(c,hip,knee,4.6,3.1,dye.stocking);limb(c,knee,ankle,3,1.7,dye.stocking);
    stroke(c,[[foot[0]-1,foot[1]-2],[foot[0]+1,foot[1]-1.6],[foot[0]+6,foot[1]-1.2]],"#40352d",2.4);
  }
  c.restore();
  return mirror(knee);
}

function splint(c,p,knee){
  const toe=p.stiff,dx=toe[0]-knee[0],dy=toe[1]-knee[1];
  c.save();c.translate(...knee);c.rotate(-Math.atan2(dx,dy));
  const h=Math.max(9,Math.hypot(dx,dy)-2);
  if(!piece(c,"splint",-3.4,-2,7.2,h+2)){
    wood(c,[-2,1],[-3,h],2.2,"#a78459");wood(c,[2,1],[2,h-2],1.9,"#b59867");
    for(const y of [3,h*.54,h-3])stroke(c,[[-4,y],[4,y+1]],"#cac1a6",1.6);
  }
  c.restore();wood(c,p.far,p.cane,2,"#aa8966");
  stroke(c,[[p.cane[0]-1,p.cane[1]-.6],[p.cane[0]+.7,p.cane[1]-.8]],"#473e38",2.2);
}

function coat(c,p,dye){
  const angle=Math.atan2(p.top[0]-p.hip[0],p.hip[1]-p.top[1]);
  c.save();c.translate(...p.top);c.rotate(angle);
  if(!piece(c,dye.name+"-coat",-12,-1,25,p.name?46:34)){
    c.fillStyle=dye.coat;c.beginPath();c.moveTo(-8,0);c.lineTo(8,0);
    c.lineTo(12,32);c.lineTo(-11,33);c.closePath();c.fill();
  }
  c.rotate(p.turn);
  if(!piece(c,dye.name+"-head",-11,-21,23,24))oval(c,p.face*1.5,-9,7.2,10,dye.skin);
  c.restore();
}

export function worker(c,p){
  const d=dyes[p.name];
  shoe(c,p,p.good,d,false);
  const knee=shoe(c,p,p.stiff,d,!p.name);
  if(!p.name)splint(c,p,knee);
  arm(c,p,p.far,d,false);coat(c,p,d);arm(c,p,p.near,d,true);
}
