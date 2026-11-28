import { cut } from "../../../cast/shades/paper.js";
import { workingSleeve } from "../../../cast/company/working-sleeves.js";
import { joint } from "../../../cast/company/gait.js";

const drawings=[
  [[10,3,351,381],[4,384,370,638],"carter",-.7],
  [[409,2,342,380],[375,400,374,620],"ada",1.4],
  [[770,3,372,390],[751,402,395,618],"usher",-1.2],
];
export const food={
  pewter:[1162,77,366,156],tin:[1170,261,343,137],loaf:[1127,491,367,449],crumb:[1438,673,93,77],
};
export function stillLife(ctx,sheet,key,x,y,width){
  const rect=food[key],h=width*rect[3]/rect[2];
  cut(ctx,sheet,1536,rect,[x-width/2,y-h,width,h]);
}
function arm(ctx,dye,shoulder,wrist,near){
  const elbow=joint(shoulder,wrist,12.4,13,near?1:-1);
  workingSleeve(ctx,dye,shoulder,elbow,wrist,near);
}
export function lipSleeve(ctx,role,p){
  const {x,y,size,hand}=p;
  ctx.save();ctx.translate(x,y);ctx.scale(size,size);
  arm(ctx,drawings[role][2],[3,-28],[(hand[0]-x)/size,(hand[1]-y)/size],true);
  ctx.restore();
}
export function faceAt(ctx,art,role,p){
  const [head,coat,dye,neckX]=drawings[role];
  ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.size,p.size);
  const wrist=([x,y])=>[(x-p.x)/p.size,(y-p.y)/p.size];
  arm(ctx,dye,[-5,-28],wrist(p.far),false);
  ctx.save();ctx.rotate(p.lean);
  cut(ctx,art,1536,coat,[-10,-33,21.4,39]);
  ctx.translate(neckX,-30);ctx.rotate(p.head);
  const width=16.8,height=width*head[3]/head[2];
  cut(ctx,art,1536,head,[-width*.50,-height+1.2,width,height]);
  ctx.restore();
  arm(ctx,dye,[3,-28],wrist(p.hand),true);
  ctx.restore();
}
