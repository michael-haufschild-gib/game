import { columns,rows } from "./grid.js";

export const chapelFloats=4+columns*rows+20;
export function writeChapel(buffer,offset,rooms,sources,base){
  const bay=rooms.find(r=>r.scene===36 && r.chapelAir);
  if(!bay){buffer.fill(0,offset,offset+4);return;}
  const hood=sources.findIndex(s=>s.shape.shaft);
  const wall=sources.findIndex(s=>s.chapelWindow);
  buffer.set([bay.origin-base,Math.tan(bay.props[3].angle),hood+1,wall+1],offset);
  buffer.set(bay.chapelAir.field,offset+4);
  buffer.set(bay.chapelAir.transmission,offset+4+columns*rows);
  buffer[offset+chapelFloats-2]=bay.chapelOpening??0;
  buffer[offset+chapelFloats-1]=bay.chapelSpot??-1;
}
