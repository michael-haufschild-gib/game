import { chapelFloats } from "../chapel-air/uniform.js";
// A stage cross-section shares its height and water surface with the Rust actor.
export const lightCount=16;
export const flameOffset=8+lightCount*4;
export const materialOffset=flameOffset+lightCount;
export const waterStart=materialOffset+4;
export const waterEnd = waterStart+128*24;
export const worldOrigin = waterEnd+128*4;
export const flyOffset = worldOrigin+4;
export const riverOffset=flyOffset+24;
export const panelOffset = riverOffset+4+128*24;
export const frostOffset = panelOffset+4;
export const bronzeOffset = frostOffset+8;
export const morningOffset = bronzeOffset+4;
export const ironOffset=morningOffset+4;
export const apertureOffset=ironOffset+44+lightCount;
export const hearthOffset=apertureOffset+4*lightCount;
export const rainOffset=hearthOffset+16;
export const mistOffset=rainOffset+4;
export const chapelOffset=mistOffset+4+12*4;
export const ferryOffset=chapelOffset+chapelFloats;
export const worldFloats=ferryOffset+20;

function cell(buffer,col,piece,worldX) {
  const t=(worldX-piece.left)/Math.max(.001,piece.right-piece.left);
  const base=waterEnd+col*4;
  buffer[base]=piece.y0+(piece.y1-piece.y0)*t;
  buffer[base+1]=piece.waterline ?? 0;
  buffer[base+2]=Math.min(worldX-piece.left,piece.right-worldX);
  buffer[base+3]=piece.kind;
}

export function projectTerrain(buffer,locations,left) {
  for(let col=0;col<128;col++) {
    const base=waterEnd+col*4;
    buffer[base]=423;
    buffer[base+1]=0;buffer[base+2]=100;buffer[base+3]=0;
  }
  for(const room of locations) for(const span of room.terrain ?? []) {
    if(span.kind===3 || span.kind===5)continue;
    const start=Math.max(0,Math.ceil((span.left-left)/7.5-.5));
    const end=Math.min(128,Math.ceil((span.right-left)/7.5-.5));
    for(let col=start;col<end;col++)cell(buffer,col,span,left+(col+.5)*7.5);
  }
}
