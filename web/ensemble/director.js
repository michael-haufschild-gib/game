import { floorAt, footing } from "./floor.js";
import { work } from "./jobs.js";
import { blocking } from "./movement.js";

function initial(scene,role){
  let hash=scene*31;
  for(const ch of role)hash=(hash*33+ch.charCodeAt(0))%997;
  return (hash%137)*.063;
}
export class Ensemble {
  constructor(){this.clock=0;this.stops=new Map();this.routes=new Map();this.responses=new Map();this.reduced=false;this.held=null;}
  tick(dt){if(!this.reduced)this.clock+=dt;}
  attend(key){
    if(key===this.held)return;
    this.move(this.held);this.held=key;this.stop(key);
  }
  thank(key){this.responses.set(key,this.clock);}
  stop(key) {
    if(!key)return;
    const stop=this.stops.get(key)??{lost:0,at:null};
    if(stop.at===null)stop.at=this.clock;
    this.stops.set(key,stop);
  }
  move(key){
    const stop=this.stops.get(key);
    if(stop?.at===null||!stop)return;
    stop.lost+=this.clock-stop.at;stop.at=null;stop.resumed=this.clock;
  }
  body(area,role,x,size,face){
    const job=work(area.scene,role);
    if(!job)return null;
    const key=area.scene+"/"+role;
    const id=key+"/"+x;
    let route=this.routes.get(id);
    if(!route){route=footing(area,x,face,job.notes[1]);this.routes.set(id,route);}
    const stop=this.stops.get(key);
    const t=(stop?.at??this.clock)-(stop?.lost??0)+initial(area.scene,role);
    const pose=blocking(area,{x,y:423,size,facing:face,stance:0},job,route,t);
    if(stop){
      const settle=stop.at===null?Math.max(0,1-(this.clock-stop.resumed)/.3):Math.min(1,(this.clock-stop.at)/.3);
      for(const heel of pose.soles){
        const x=pose.x+pose.facing*pose.size*heel[0];
        const planted=(floorAt(area.terrain,area.origin+x)-pose.y)/pose.size-1;
        heel[1]+=(planted-heel[1])*settle;
      }
      pose.head-=settle*.12;
    }
    const since=this.clock-(this.responses.get(key)??-100);
    const response=Math.max(0,1-since/2.6)*Math.min(1,since/.23);
    pose.head+=response*(role==="clerk"?-.39:.33);
    pose.far=[pose.far[0]+response*7,pose.far[1]-response*13];
    return pose;
  }
}
