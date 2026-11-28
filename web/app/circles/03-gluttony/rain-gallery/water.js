import { fieldHeight } from "../../../engine/water-grid.js";
import { bankOrigin,insideArches } from "./survey.js";

const shore=[117,115.8,117,119.9,124,127.2,130,133.8,130.1];
const farQuay=[115,103,99,99.6,98,99.5,101,107,121];
function section(x,marks){
  const u=Math.max(0,Math.min(7.999,x*8/458)),i=Math.floor(u);
  return marks[i]+(marks[i+1]-marks[i])*(u-i);
}
function panel(c,room,state,pass){
  const art=room.rainScenery,[,,w,h]=room.rainBank,ux=art.width/w,uy=art.height/h;
  const row=state.riverField,origin=room.origin+bankOrigin[0]-state.riverOrigin;
  for(let x=0;x<w;x+=6){
    const far=section(x+3,farQuay),edge=section(x+3,shore),width=Math.min(6,w-x);
    for(let y=far;y<edge;y+=3){
      const height=Math.min(3,edge-y),depth=Math.max(0,Math.min(1,(y-100.4)/(edge-100.4)));
      const col=origin+x+width*.5,z=depth*149;
      const nx=(fieldHeight(row,col+4,z)-fieldHeight(row,col-4,z))*(11+depth*11)/8;
      const ny=(fieldHeight(row,col,z+3)-fieldHeight(row,col,z-3))*(11+depth*11)/6;
      if(pass==="mirror"){
        c.globalAlpha=.41-.18*depth;
        const reflected=far-(y+height-far)*1.23+ny;
        c.drawImage(art,(x+nx)*ux,reflected*uy,width*ux,height*1.23*uy,x,-y-height,width,height);
      }else{
        const rise=fieldHeight(row,col,z);
        c.drawImage(art,(x+nx*.25)*ux,(y+ny*.25+rise*.38)*uy,width*ux,height*uy,x,y,width,height);
      }
    }
  }
}
export function projectCourtWater(c,state,base){
  const room=state.locations?.find(r=>r.rainBank);
  if(!room?.rainScenery || !state.riverField)return;
  c.save();c.translate(room.origin-base,0);insideArches(c);c.translate(room.rainBank[0],room.rainBank[1]);
  panel(c,room,state,"bed");c.scale(1,-1);panel(c,room,state,"mirror");c.restore();
}
