import { lightCount } from "../../../engine/stage/world.js";
import { curtainPanel } from "./outlines.js";

// These are real openings in the moving sheet. The long sight slot is where
// Mara once looked through the iron before she locked the brake.
export const ports=[[-19,-77,9.5,2.8],[23,-77,3.3,3.1],[-6,-38,3.7,2.0]];
const stations=new Map([[46,[8,129]],[47,[10,59]],[48,[12,77]]]);
export const sheetOutline=curtainPanel.points;
export const ironDepth=-22, galleryDepth=-108;

export function hangingIron(room){
  const spec=stations.get(room.scene);
  if(!spec)return null;
  const [id,width]=spec,hem=room.props?.[id];
  if(!hem?.visible)return null;
  const tilt=room.scene===46?Math.max(-.15,Math.min(.15,(room.shadowX-room.targetX)*.12)):0;
  return {x:hem.x,y:hem.y,width,tilt};
}

export function ironInView(rooms,base){
  const sheets=[];
  for(const room of rooms){
    const s=hangingIron(room);
    if(s)sheets.push({...s,x:s.x+(room.origin??room.scene*960)-base});
  }
  return sheets;
}

export function writeIron(buffer,offset,sheets,sources){
  buffer.fill(0,offset,offset+16);
  if(!sheets.length)return;
  buffer.fill(0,offset+44,offset+44+lightCount);
  for(const [i,s] of sheets.slice(0,2).entries()){
    const c=Math.cos(s.tilt),v=Math.sin(s.tilt);
    buffer.set([s.x,s.y,100/s.width,1,c,v,0,0],offset+i*8);
  }
  for(const [i,v] of sheetOutline.entries())buffer.set(v,offset+16+2*i);
  for(const [i,v] of ports.entries())buffer.set(v,offset+32+4*i);
  for(const [i,source] of sources.entries())buffer[offset+44+i]=source.castFraction??0;
}
