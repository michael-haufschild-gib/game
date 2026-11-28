// Called inside the ordinary browser rehearsal with its native before/after
// scene snapshots. Samples the same photographs, transforms and masks.
import { loadShade } from "../../../cast/shades/paper.js";
import { chapelMarks } from "./geometry.js";
import { chapelTable } from "./table.js";
import { chapelDistance } from "./touch.js";
import { loadCut } from "./stock.js";
import { chapelReader } from "./reader.js";
import { rawToWorldY } from "../../../scenery/plates/registration.js";

function paper(){
  const canvas=document.createElement("canvas");canvas.width=960;canvas.height=540;
  return canvas.getContext("2d",{willReadFrequently:true});
}
function alpha(c,at){
  return c.getImageData(Math.round(at[0]),Math.round(at[1]),1,1).data[3];
}
function readerExposure(room,art,time){
  const c=paper(),y=rawToWorldY(36,833,312);
  chapelReader(c,{...room,time},art);
  return c.getImageData(785,Math.floor(y)-95,92,99).data;
}
function changed(a,b){
  let count=0;
  for(let i=0;i<a.length;i+=4){
    if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])+Math.abs(a[i+3]-b[i+3])>30)count++;
  }
  return count;
}
export async function photographedChapel(before,after){
  for(const name of ["stand","hood","pan","louver","door","tongue","card","book"])await loadCut(name);
  const c=paper(),book=after.props[5],m=chapelMarks(after);
  chapelTable(c,after);
  const fibre=alpha(c,[m.burn[0]-6,m.burn[1]]),hole=alpha(c,m.burn),paperSurface=alpha(c,m.receiver);
  const missesBurn=chapelDistance(book,after.props,...m.burn),touchesLeaf=chapelDistance(book,after.props,m.burn[0]-6,m.burn[1]);
  const art=await loadShade("buried-company"),waiting=readerExposure(before,art,.2),reading=readerExposure(after,art,.2);
  return {hole,fibre,paperSurface,missesBurn,touchesLeaf,
    obscuredReading:changed(waiting,readerExposure(before,art,3.41)),stoppedReading:changed(reading,readerExposure(after,art,3.41)),
    changeAtEvidence:changed(waiting,reading)};
}
