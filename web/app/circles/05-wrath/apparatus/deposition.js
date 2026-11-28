import { bearing } from "../witness-lantern/fit.js";
import { mountedSheet } from "../witness-lantern/paper.js";
import { packetEdges } from "./packet-outline.js";
import { oval, stroke } from "../../../cast/company/drawing.js";

const DATUM=368.7;
const IN_BOX=0,BELT=1,PINNED=2,FILED=3,DRY=-1;
const RUBBING=423;

export function saveDeposition(wasm){
  if(!wasm.deposition_value)return undefined;
  return [0,1,2].map((id)=>wasm.deposition_value(id));
}

function admissible(record,findings){
  if(!Array.isArray(record)||record.length!==3||!record.every(Number.isFinite))return false;
  if(findings.has(34))return record[0]===FILED;
  if(!findings.has(31))return record[0]===IN_BOX;
  if(record[2]!==DRY&&!findings.has(32))return false;
  return record[0]===BELT||(record[0]===PINNED&&findings.has(32)&&findings.has(33));
}

export function restoreDeposition(wasm,saved,findings){
  if(!wasm.deposition_restore)return;
  const record=saved?.deposition;
  if(admissible(record,findings)&&wasm.deposition_restore(...record))return;
  if(findings.has(34)){wasm.deposition_restore(FILED,DATUM,DATUM);return;}
  if(!findings.has(31)){wasm.deposition_restore(IN_BOX,DRY,DRY);return;}
  const crossed=findings.has(32),recovered=crossed&&findings.has(33);
  wasm.deposition_restore(BELT,crossed?DATUM:DRY,recovered?DATUM:DRY);
}

export function isWornPaper(wasm,prop){
  return prop.kind===RUBBING&&wasm.deposition_value?.(0)===BELT;
}

function paper(ctx,x,y,width,height){
  const [start,...edges]=packetEdges(width,height);
  ctx.beginPath();ctx.moveTo(x+start[0],y+start[1]);
  for(const [dx,dy] of edges)ctx.lineTo(x+dx,y+dy);
  ctx.closePath();ctx.fillStyle="#baaa86";ctx.fill();ctx.strokeStyle="#dbc6a0";ctx.lineWidth=.78;ctx.stroke();
}

function wetMark(ctx,x,y,half){
  stroke(ctx,[[x-half,y+.4],[x-half*.45,y-1],[x+half*.11,y+.6],[x+half*.65,y-.6],[x+half,y]],"#876d58",1.35);
}

function imprint(ctx,x,y,half){
  for(let n=0;n<8;n++){
    const dx=x-half+n*half*.21;
    stroke(ctx,[[dx-1,y+.8],[dx,y-1.5],[dx+1.3,y+.3]],"#62574b",.78);
  }
  stroke(ctx,[[x+half*.62,y-1],[x+half*.74,y+2],[x+half,y-1.5]],"#685345",1.4);
}

function packet(ctx,x,y,record,open){
  const [,tide,mark]=record;
  ctx.save();ctx.translate(x,y);
  const [w,h]=open?[25,25]:[10.5,7.6];
  paper(ctx,0,0,w,h);
  if(open){
    if(tide!==DRY)wetMark(ctx,0,3,w-3);
    for(let n=0;n<8;n++){
      const x=-21+n*4.1;
      stroke(ctx,[[x,1],[x+1.1,3],[x+1.9,1.7]],"#a97768",.9);
    }
    stroke(ctx,[[11,0],[9,4],[8,6],[12,10]],"#aa6860",1.1);
    if(mark!==DRY)imprint(ctx,0,3+(mark-DATUM)*.91,w-3);
  }else{
    stroke(ctx,[[-9,-5],[-1,-1],[8,-5]],"#7c604b",1.2);
    if(tide!==DRY)wetMark(ctx,0,2+(tide-DATUM)*.055,w-2);
    if(mark!==DRY)stroke(ctx,[[5,4],[7,2],[8,4]],"#675a49",1.1);
    oval(ctx,.3,-1,2,1.7,"#a07050");
  }
  ctx.restore();
}

export function drawWornPaper(ctx,s){
  if(s.showMara===false||s.deposition?.[0]!==BELT)return;
  const held=s.action?.contacted&&s.props?.[s.action.propId]?.kind===RUBBING;
  if(held)return;
  packet(ctx,s.actorX+7*(s.facing??1),s.floorY-46,s.deposition,false);
}

export function drawDeposition(ctx,s){
  if(s.scene<32||s.scene>34||!s.deposition)return;
  const p=s.props.find((item)=>item.kind===RUBBING);
  if(!p?.visible)return;
  if(s.scene===34){
    if(p.state===1)packet(ctx,p.x,p.y,s.deposition,false);
    else if(s.deposition[0]===PINNED)mountedSheet(ctx,p,bearing(s),s);
    return;
  }
  if(p.state===1){
    const contacts=s.scene===32?[s.props[3],s.props[4]]:[s.props[9]];
    const pressing=contacts.some((q)=>q&&Math.hypot(q.x-p.x,q.y-p.y)<29);
    packet(ctx,p.x,p.y,s.deposition,pressing);
  }

}
