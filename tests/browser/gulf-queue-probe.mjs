import { assay,count } from "./shades-probe.mjs";
import { gulfMouth } from "../../web/app/cast/shades/gulf.js";
import { queueWalk } from "../../web/app/cast/shades/gulf-queue-walk.js";
import { supportPair } from "../../web/app/cast/shades/gulf-queue-family.js";
import { drawProcession,familyOnBridge } from "../../web/app/cast/shades/procession.js";

function bracket([x,y],half,height){return [Math.floor(x-half),Math.floor(y-height),2*half,2*height];}
function paperHands(mouth,age,opened){
  const [father,daughter]=queueWalk({lowerRowNamed:opened},mouth.picture,age).slice(6,8);
  const body=supportPair([father,daughter],opened),pad=document.createElement("canvas");
  pad.width=128;pad.height=96;
  const c=pad.getContext("2d",{willReadFrequently:true});
  c.setTransform(3,0,0,3,64-3*body.wrist[0],48-3*body.wrist[1]);
  familyOnBridge(c,father,daughter,opened);
  const rgba=c.getImageData(0,0,128,96).data,opacity=[];
  for(const arm of [body.arm,body.support])for(const [i,to] of arm.slice(1).entries()){
    const from=arm[i];
    for(const t of [.16,.44,.72,.94]){
      const at=c.getTransform().transformPoint({x:from[0]+(to[0]-from[0])*t,y:from[1]+(to[1]-from[1])*t});
      opacity.push(rgba[4*(Math.floor(at.y)*128+Math.floor(at.x))+3]);
    }
  }
  return Math.min(...opacity);
}
function cropped(mouth){
  const paper=document.createElement("canvas");paper.width=450;paper.height=220;
  const c=paper.getContext("2d"),room={scene:0,recess:mouth,lowerRowNamed:true};
  drawProcession(c,{...room,time:0});c.clearRect(0,0,450,220);drawProcession(c,{...room,time:29});
  const rgba=c.getImageData(0,0,450,220).data,path=new Path2D();
  path.moveTo(...mouth.clip[0]);for(const p of mouth.clip.slice(1))path.lineTo(...p);path.closePath();
  let inside=0,outside=0;
  for(let y=120;y<208;y++)for(let x=44;x<439;x++){
    if(rgba[4*(450*y+x)+3]<180)continue;
    if(c.isPointInPath(path,x+.5,y+.5))inside++;else outside++;
  }
  return {inside,outside};
}
// The frames arrive in the order gulfQueuePortrait photographs them: the first
// queue walking, waiting and emptied, then the named row released, walking on,
// cleared and emptied.
function compare(frames){
  const [walking,wait,empty,release,walkingOn,cleared,clearedEmpty]=frames;
  const mouth=gulfMouth({scene:0},0),actors=queueWalk({},mouth.picture,15),pair=actors.slice(6,8);
  const joined=supportPair(pair,false),wrist=bracket(joined.wrist,2,2);
  const boxes=[bracket(joined.a.head,3,3),bracket(joined.b.head,3,3),wrist,
    ...pair.flatMap(p=>[p.near,p.far].map(f=>bracket([f.x,f.y-1],3,2)))];
  const frame=bracket([joined.wrist[0],pair[0].y-11],17,15);
  return {parts:boxes.map(box=>count(wait,empty,box,7)),joins:[paperHands(mouth,15,false),paperHands(mouth,4.1,true)],
    mask:cropped(mouth),stopped:count(wait,walking,frame,9),
    gone:count(cleared,clearedEmpty,frame,7),admitted:count(release,walkingOn,frame,9)};
}
export function queuePhoto(shots){
  return assay(0,shots,(...frames)=>compare(frames));
}
