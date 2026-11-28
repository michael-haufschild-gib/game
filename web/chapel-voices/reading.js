import { chapelSites,chapelTransfer } from "./room.js";

export const parts={
  voice:{site:"mouth",file:"chapel/reader",level:.52},
  vent:{site:"clevis",file:"chapel/clevis",level:.46},
  original:{site:"clasp",file:"foley/paper",level:.38},
  copy:{site:"slip",file:"chapel/slip",level:.31},
  hush:{site:"slip",file:"chapel/fingers",level:.32},
};
const words={
  voice:"In the niche she murmurs over the words “the gallery was clear.”",
  vent:"The chapel’s wooden slats scrape through their iron runner.",
  hush:"Two fingertips brush the slip and lift.",
  original:"Mara lifts the thick page. A smaller leaf settles across the nave.",
};

function phase(s){
  if(s.wardrobe?.rolled || s.passed || s.complete)return "closed";
  return s.props[4].state===2 && s.props[5].state===2?"seen":"reciting";
}

function louver(cues,vent,frame){
  if(frame.y===vent.last)return;
  vent.last=frame.y;
  if(Math.abs(frame.y-vent.y)<3.5 || frame.time<vent.next)return;
  vent.y=frame.y;
  vent.next=frame.time+.9;
  cues.push("vent");
}

function approached(previous,next,line){
  return previous.range>325 || Math.abs(next.x-line.at)>28 || previous.phase==="seen";
}
function onApproach(cues,previous,next,line){
  if(next.phase!=="reciting" || !line.attended)return;
  if(next.range>405 || previous.phase==="seen")line.offered=false;
  if(line.offered || next.range>325 || next.audibility<.22)return;
  if(approached(previous,next,line))line.armed=true;
  // The first outward movement takes up the worn line. In the still score
  // the physical approach carries the same reading without waiting for motion.
  if(!line.armed || !next.begins)return;
  line.armed=false;line.offered=true;cues.push("voice");
}

function captionFor(frame){
  if(frame.cues.includes("hush"))return "hush";
  if(frame.cues.includes("original"))return "original";
  if(frame.cues.includes("voice"))return "voice";
  return frame.cues.includes("vent")?"vent":null;
}

function hearChanges(previous,frame,vent,line){
  const cues=frame.cues;
  if(Math.abs(frame.x-line.at)>6 || frame.hand)line.attended=true;
  louver(cues,vent,frame);
  onApproach(cues,previous,frame,line);
  if(line.attended && previous.phase==="reciting" && frame.phase==="seen")cues.push("hush");
  if(!previous.complete && frame.complete)cues.push("original","copy");
  return captionFor(frame);
}

function readingFrame(s,prior){
  const sites=chapelSites(s),sound=chapelTransfer(sites,"mouth");
  const begins=s.reducedMotion || (prior?.stroke<.55 && sites.stroke>=.55);
  return {sites,cues:[],time:s.time,x:s.actorWorldX,phase:phase(s),range:sound.range,begins,
    audibility:sound.gain,y:s.props[0].y,complete:s.complete,hand:s.action && s.action.phase!=="approach"};
}

function audible(caption,frame){
  return caption && frame.time<caption.until && canCaption(caption.kind,frame)?caption.kind:null;
}

export function chapelReading(){
  let prior=null,vent=null,line=null,caption=null;
  function clear(){prior=null;vent=null;line=null;caption=null;}
  function advance(s){
    if(!s.started || s.scene!==36 || !s.props?.[7]){clear();return null;}
    const frame=readingFrame(s,prior),{sites,cues}=frame;
    if(!prior){
      vent={y:frame.y,last:frame.y,next:0};line={at:frame.x,offered:false};
    }else{
      const kind=hearChanges(prior,frame,vent,line);
      if(kind)caption={kind,until:frame.time+(kind==="voice"?3.3:4)};
    }
    if(frame.range>405)line.at=frame.x;
    prior={phase:frame.phase,complete:frame.complete,range:frame.range,stroke:sites.stroke};
    return {sites,cues,reciting:frame.phase==="reciting",caption:audible(caption,frame)};
  }
  return {advance,clear};
}

function canCaption(kind,frame){
  if(kind==="voice")return frame.phase==="reciting" && frame.audibility>=.19;
  return chapelTransfer(frame.sites,parts[kind].site).gain>=.17;
}

export function captionText(kind){return words[kind]??"";}

export function chapelPlacement(event){return event.area===36 && event.propKind===506;}
