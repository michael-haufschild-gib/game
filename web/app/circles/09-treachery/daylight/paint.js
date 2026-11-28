import { stroke } from "../../../scenery/kit/material.js";
import { drawLampLift } from "../../../scenery/practicals/prompt/hoist.js";
import { drying,hatch,tow } from "./fittings.js";
import { windowPane } from "./window.js";
function galleryTread(ctx,room){
  for(const bay of room.terrain??[]){
    const x=bay.left-room.origin,end=bay.right-room.origin;
    if(bay.kind!==0||x<240||end>800)continue;
    stroke(ctx,[[x,bay.y0+4],[end,bay.y1+4]],"#292624",7);
    stroke(ctx,[[x,bay.y0+1],[end,bay.y1+1]],"#ab9480",1.5);
    for(let at=x+6;at<end;at+=19){
      const y=bay.y0+(bay.y1-bay.y0)*(at-x)/(end-x);
      stroke(ctx,[[at,y+1],[at+1.7,y+5]],"#605247",1.2);
    }
  }
}
function apertures(ctx,room,s){
  const glass=room.props.find(p=>p.kind===2505);
  if(glass?.visible)windowPane(ctx,glass,room);
  if(room.scene===62)return;
  const p=room.props.find(item=>item.kind===2502);
  if(!p)return;
  if(s.exposure>.015){
    ctx.save();ctx.globalAlpha*=Math.min(.61,s.exposure);
    stroke(ctx,[[room.props[0].x,284],[543,384],[577,386]],"#f5c27f",2.3);
    ctx.restore();
  }
  drawLampLift(ctx,room.props[8],room.props[9]);tow(ctx,p,s.caught);drying(ctx,s,room.props.find(item=>item.kind===2504));
}
export function paintDaylight(ctx,room){
  const s=room.daylight;
  if(!s||!(room.scene===61||room.scene===62))return;
  if(s.inside){galleryTread(ctx,room);apertures(ctx,room,s);}
  for(const p of room.props){
    if(p.visible&&(p.kind===2500||p.kind===2501))hatch(ctx,p,s.inside);
  }
}
