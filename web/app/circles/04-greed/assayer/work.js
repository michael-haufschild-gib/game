import { mix, smooth } from "../../../cast/company/drawing.js";

const pinY=222,parkY=327;
const lines=[
  {lead:455,shuttle:484,corner:16},
  {lead:561,shuttle:525,corner:-16},
];
const between=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];

function lineAt(vessel,field,x){
  const row=field?.height;
  const still=vessel.y-(field?.rise??0);
  if(!row?.length)return still;
  const t=Math.max(0,Math.min(1,(x-vessel.x+38)/78))*(row.length-1);
  const i=Math.floor(t);
  return still-mix(row[i],row[Math.min(i+1,row.length-1)],t-i);
}

function sounding(material,glass,field,index){
  const {lead,shuttle,corner}=lines[index];
  const a=material.angle,c=Math.cos(a),s=Math.sin(a);
  const x=material.x+corner*c+12*s,y=material.y+corner*s-12*c;
  const seated=glass.state===2;
  // The underside of the fork bears on the pig; the knot is four units above.
  const tip=seated?[x,y]:[lead,parkY];
  const length=Math.hypot(tip[0]-lead,tip[1]-4-pinY);
  const handY=277-(length-(parkY-4-pinY))/2;
  return {tip,lead,pinY,shuttle:[shuttle,handY],seated,line:lineAt(glass,field,tip[0])};
}

export function assayWork(room){
  if(room.scene!==22 || !room.started || room.props?.[5]?.kind!==308)return null;
  const [brass,iron,,slip,left,right]=room.props;
  const light=sounding(brass,left,room.basins?.[0],0);
  const heavy=sounding(iron,right,room.basins?.[1],1);
  const open=smooth(room.progress);
  // Only the retained local receipt can retire the covered training pattern.
  const witnessed=Boolean(room.complete && slip.state===2);
  const peg=[476,277],placing=between(light.shuttle,peg,open);
  const leftHand=witnessed?[487,266]:placing;
  const load=Math.max(0,Math.min(1,(277-heavy.shuttle[1])/28));
  return {light,heavy,open,witnessed,peg,cuff:witnessed?peg:leftHand,
    leftHand,rightHand:heavy.shuttle,dip:3.6*load,lean:3.3*load,load};
}
