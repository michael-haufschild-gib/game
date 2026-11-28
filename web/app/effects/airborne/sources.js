import { roomAir } from "../../scenery/atmosphere/room-air.js";
import { houseFixtures } from "../../lighting/architecture.js";
import { meltwaterSource } from "../../circles/09-treachery/apparatus/cradles.js";
import { heatPlume } from "../hearth/emission.js";

// The prevailing draught through each circle, carrying whatever is airborne.
const winds=[3,20,-6,4,10,-2,-11,-4,5,-2];
export function localWind(room,x){
  const circle=Math.floor(room.scene/7);
  if(room.windwalk && (room.scene===10 || room.scene===11)){
    const distance=Math.abs(x-10*960-960);
    const influence=Math.max(0,1-distance/740);
    return 20-influence*(20+(room.windwalk.air??18)*3.8);
  }
  return winds[circle];
}
function emitters(sources,r){
  return (id,kind,[x,y,width],rate,options={})=>{
    sources.push({id:r.scene+"/"+id,kind,x:r.origin+x,y,width,rate,...options});
  };
}
// The air a room declares, plus matter with a visible cause in its scenery.
function outdoors(list,r,left,right){
  const add=emitters(list,r),air=roomAir(r.scene);
  if(air)add("air",air.matter,[left,air.top,right-left],air.rate*(right-left)/550,{spread:air.spread});
  if(r.scene===14)add("seam","rain",[454.6,213,1.2],3.6,{vertical:true});
  if(r.scene===44)add("canopy ash","ash",[367,198,151],8,{spread:17});
  if(r.scene===10)add("line","lint",[846,235,12],3.5,{spread:8});
  if(r.scene===11)add("shutter","lint",[102,252,26],3.5,{spread:18});
}
function fire(list,r){
  const add=emitters(list,r);
  const wicks=(r.practicals??[]).map(([x,y,,power,tint,heat=tint])=>[x,y,power*heat]);
  const fires=[...houseFixtures(r).map(heatPlume),...wicks];
  for(const [i,[x,y,heat]] of fires.entries()){
    if(heat>0)add("flame"+i,"cinder",[x-1.2,y-3,2.4],Math.min(2.6,heat*1.6));
  }
}
export function updraft(p,fires){
  let lift=0;
  for(const f of fires){
    const rise=f.y-p.y;
    if(rise<0 || rise>125)continue;
    const width=6+rise*.19,offset=(p.x-f.x)/width;
    if(Math.abs(offset)<2)lift+=34*f.rate*(1-rise/130)*Math.exp(-offset*offset);
  }
  return Math.min(65,lift);
}
export function sourcesOf(rooms,view){
  const list=[];
  for(const r of rooms){
    const left=Math.max(0,view.x-r.origin-65),right=Math.min(960,view.x+view.w-r.origin+65);
    if(right<=left)continue;
    outdoors(list,r,left,right);fire(list,r);
    const jet=meltwaterSource(r);
    if(jet)list.push(jet);
  }
  return list.filter(s=>s.x+s.width>=view.x-65 && s.x<=view.x+view.w+65);
}
