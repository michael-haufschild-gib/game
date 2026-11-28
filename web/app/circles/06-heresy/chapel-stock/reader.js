import { cut } from "../../../cast/shades/paper.js";
import { rawToWorldY } from "../../../scenery/plates/registration.js";
import { costumePoint,recital } from "./recital.js";

const singer=[1101,0,625,724],leaf=[1770,10,402,647];
const across=[0,.59,1],down=[0,.39,.62,.74,1];
function triangle(c,art,score,corner,along,below){
  const a=costumePoint(...corner,score),b=costumePoint(...along,score),d=costumePoint(...below,score);
  const w=along[0]-corner[0],h=below[1]-corner[1],x=Math.min(along[0],corner[0]),y=Math.min(below[1],corner[1]);
  c.save();c.beginPath();
  const centre=[(a[0]+b[0]+d[0])/3,(a[1]+b[1]+d[1])/3];
  const expand=p=>p.map((v,i)=>v+.012*(v-centre[i]));
  c.moveTo(...expand(a));c.lineTo(...expand(b));c.lineTo(...expand(d));c.closePath();c.clip();
  c.transform((b[0]-a[0])/w,(b[1]-a[1])/w,(d[0]-a[0])/h,(d[1]-a[1])/h,...a);
  c.translate(-corner[0],-corner[1]);
  const sw=Math.abs(w),sh=Math.abs(h);
  cut(c,art,2172,[singer[0]+x*singer[2],y*singer[3],sw*singer[2],sh*singer[3]],[x,y,sw,sh]);
  c.restore();
}
function dressedReader(c,art,score){
  for(let j=1;j<down.length;j++){
    for(let i=1;i<across.length;i++){
      const x=across[i-1],y=down[j-1],r=across[i],b=down[j];
      triangle(c,art,score,[x,y],[r,y],[x,b]);
      triangle(c,art,score,[r,b],[x,b],[r,y]);
    }
  }
}
function slip(c,art,score){
  // The slip lies inside the left board. Its inner corner stays under the
  // printed index finger; the near end can turn in against the gutter.
  const [x,y]=costumePoint(.59,.757,score),[left,bottom]=costumePoint(.27,.973,score);
  const spread=Math.max(1.3,(x-left)*(1-score.turn));
  c.save();c.translate(x,y);c.transform(1,.09,-.09,1,0,0);
  cut(c,art,2172,leaf,[-spread,1,spread,Math.max(3,bottom-y-2)]);
  c.restore();
}
export function chapelReader(c,room,art){
  const score=recital(room),x=833;
  c.save();c.translate(x,rawToWorldY(36,x,312));
  dressedReader(c,art,score);slip(c,art,score);c.restore();
}
