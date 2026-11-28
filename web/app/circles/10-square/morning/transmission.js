import { jamb,openingSpan } from "./opening.js";
import { practical } from "../../../engine/wicks.js";

const leaf=jamb.height/3,stock=leaf-.85,lip=4.3;

// Each piece has an iron pivot through its middle and a visible thickness.
// A strip of the courtyard projects between consecutive paper edges. The
// back of the painted leaves returns diffuse daylight when it faces Mara.
export function streetLamps(angle){
  if(angle<=0)return [];
  const side=Math.cos(angle),sin=Math.sin(angle);
  const face=stock*Math.abs(side),edge=lip*sin;
  const inset=Math.max(0,(leaf-face-edge)/2);
  const shift=(side>=0?1:-1)*edge/2;
  const lights=[];
  for(let i=0;i<=3;i++){
    const y=jamb.top+i*leaf;
    const top=Math.max(jamb.top,y+shift-inset),bottom=Math.min(jamb.top+jamb.height,y+shift+inset);
    if(bottom-top<=1)continue;
    const mid=(top+bottom)/2,span=openingSpan(mid);
    if(!span)continue;
    const width=(span[1]-span[0])/2,height=(bottom-top)/2;
    lights.push({x:(span[0]+span[1])/2,y:mid,width,height,power:4.6*width*height/(jamb.width*jamb.height)});
  }
  if(side<0)lights.push({x:7,y:238,width:190,height:145,power:-.74*side});
  return lights;
}
export function admitDaylight(ctx,room){
  if(!room.recess)return;
  if(room.scene===62 && room.locations?.some(r=>r.scene===63 && r.recess))return;
  const s=room.morning;
  for(const light of streetLamps(s.angle))
    practical(ctx,s.seam+light.x,light.y,{...light,radius:365,tint:.055,heat:0});
}
