import { ashCrown,feastEdges,gutterRim } from "./rig.js";
import { Edges } from "./edges.js";
import { basinLine } from "../water/vessel.js";
import { dryAt,dryInFrame } from "../../scenery/terrain/dry-passage.js";
import { frontElevation } from "../../scenery/terrain/terrain.js";
import { wetStage } from "../../scenery/plates/places.js";
import { meltwaterEdges } from "../../circles/09-treachery/apparatus/cradles.js";

function chain(edges,r,key,points,kind,data={}){
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[u,v]=points[i];
    const stem=r.scene+"/"+key+"/";
    edges.add(stem+i,[r.origin+x,y],[r.origin+u,v],kind,{...data,before:i>1?stem+(i-1):null,
      after:i+1<points.length?stem+(i+1):null});
  }
}
function water(edges,id,s,level,state){
  const n=Math.max(1,Math.ceil((s.right-s.left)/25));
  let x=s.left,y=level-frontElevation(state,x);
  for(let i=1;i<=n;i++){
    const nx=s.left+(s.right-s.left)*i/n,ny=level-frontElevation(state,nx);
    edges.add(id+"/"+i,[x,y],[nx,ny],"water");x=nx;y=ny;
  }
}
function standingWater(edges,id,s,level,state,wall){
  const bounds=[s.left,...wall.filter(x=>x>s.left && x<s.right),s.right];
  for(let i=1;i<bounds.length;i++){
    const left=bounds[i-1],right=bounds[i],tag=id+"/"+i;
    if(dryAt((left+right)/2)){
      const floor=x=>s.y0+(s.y1-s.y0)*(x-s.left)/(s.right-s.left);
      edges.add(tag,[left,floor(left)],[right,floor(right)],"stone");
    }else water(edges,tag,{left,right},level,state);
  }
}
function terrain(edges,r,state){
  const wall=dryInFrame(r.origin).filter(x=>x>=0).map(x=>x+r.origin);
  for(const [i,s] of (r.terrain??[]).entries()){
    if(s.kind===3)continue;
    const id=r.scene+"/ground/"+i,level=state.surfaceY??465;
    const flooded=s.kind===4 || (wetStage(r.scene)&&Math.min(s.y0,s.y1)>level);
    if(flooded)standingWater(edges,id,s,s.kind===4?s.waterline:level,state,wall);
    else {
      const lip=s.kind===5?7:0;
      edges.add(id,[s.left,s.y0-lip],[s.right,s.y1-lip],"stone");
    }
  }
}
function deck(edges,r){
  const d=r.ride;
  if(d?.type===4){
    for(const i of (r.scene===2?[0,2,4,6,8]:[0,4])){
      if(d.points?.[i+1])chain(edges,r,"boards"+i,d.points.slice(i,i+2),"wood");
    }
  }else if(d)edges.add(r.scene+"/deck",[d.left,d.y0],[d.right,d.y1],"wood");
  if((r.scene===10||r.scene===11) && r.windwalk && !edges.byId.has("wind wing")){
    edges.add("wind wing",[10*960+870,359],[r.origin+r.windwalk.tipX,r.windwalk.tipY],"wood");
  }
}
function kitchen(edges,r){
  const [seam,gutter,bowl]=r.props??[];
  if(!bowl)return;
  for(const [i,points] of feastEdges(seam,r.feastLinen).entries())chain(edges,r,"feast"+i,points,"cloth");
  const rim=gutterRim.map(([x,y])=>[gutter.x+x,gutter.y+y]);
  const exit={x:r.origin+gutter.x+67,y:gutter.y+6,vx:10+16*r.flow};
  chain(edges,r,"gutter",rim,"gutter",{exit});
  const field=r.basins?.[0],level=r.water??0;
  const half=field?.depth>.05?2+23*Math.min(1,level):0,x=r.origin+bowl.x;
  edges.add(r.scene+"/bowl-left",[x-26,bowl.y-4],[x-half,bowl.y+.5],"pot");
  edges.add(r.scene+"/bowl-right",[x+half,bowl.y+.5],[x+26,bowl.y-4],"pot");
  if(half>0){
    const top=basinLine(bowl.x-half,bowl.x+half,bowl.y-2.9-2*level,field,.52);
    chain(edges,r,"liquid",top,"vessel",{basin:field.key,wetLeft:x-half,wetWidth:2*half});
  }
}
function machinery(edges,r){
  if(r.scene===14)kitchen(edges,r);
  if(r.scene===59)meltwaterEdges(edges,r);
  if(r.scene===44 && r.props?.[5]){
    chain(edges,r,"canopy",ashCrown(r.props[5]),"canvas",{wash:r.flow});
  }
  if(r.fabric?.kind && r.fabric.cols>1)drapery(edges,r);
}
function drapery(edges,r){
  const {points,rows,cols}=r.fabric;
  const at=i=>[points[2*i],points[2*i+1]];
  const hem=(a,b)=>{
    const from=at(a),to=at(b);
    if(Math.abs(from[0]-to[0])<.8)return;
    chain(edges,r,"hem"+a+"-"+b,from[0]<to[0]?[from,to]:[to,from],"cloth");
  };
  for(let i=0;i<cols-1;i++){hem(i,i+1);hem((rows-1)*cols+i,(rows-1)*cols+i+1);}
  for(let j=0;j<rows-1;j++){hem(j*cols,(j+1)*cols);hem(j*cols+cols-1,(j+2)*cols-1);}
}
export function surfaces(state,rooms,previous){
  const edges=new Edges(previous);
  for(const r of rooms){terrain(edges,r,state);deck(edges,r);machinery(edges,r);}
  return edges;
}
