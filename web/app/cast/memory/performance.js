import { sightLine,underIron } from "./evidence.js";
import { witnessScore } from "./score.js";

function planted(s,motion) {
  const feet=s.locomotion;
  if(!feet || feet.mode!==0 || Math.abs(feet.vx)>1 || Math.abs(feet.vy)>1)return false;
  if(feet.brace>.1 || motion.rising>.01 || motion.swing || motion.sitting>.01)return false;
  return !motion.pivot && motion.moving<.12;
}

function occupied(s) {
  return s.action || s.held || s.readingSole>0 || s.drama?.resting;
}

function frameSeconds(s,beat) {
  if(Number.isFinite(s.time) && beat.frame===s.time)return 0;
  beat.frame=s.time;
  return Math.min(s.dt??0,.1);
}

function descent(s,beat) {
  if(s.scene!==45)return true;
  const ready=underIron(s,beat.height);
  beat.height=s.props[6].y;
  return ready;
}

function perform(s,beat,ready,elapsed) {
  beat.age+=elapsed;
  if(!beat.playing && (beat.age<.16 || !ready))return null;
  beat.playing=true;
  beat.elapsed+=elapsed;
  const pose=witnessScore(s.scene,beat.elapsed,s.reducedMotion);
  if(pose.finished){beat.spent=true;return null;}
  return pose;
}

function poseAt(s,motion,peering) {
  if(!s.started || !sightLine(s)) {motion.witness=null;return null;}
  if(motion.witness?.scene!==s.scene)
    motion.witness={scene:s.scene,age:0,elapsed:0,playing:false,spent:false};
  const beat=motion.witness,ready=descent(s,beat),elapsed=frameSeconds(s,beat);
  if(beat.spent)return null;
  if(peering>.01 || occupied(s) || !planted(s,motion)) {
    beat.spent=beat.playing;
    beat.age=0;
    return null;
  }
  return perform(s,beat,ready,elapsed);
}

export function witnessPose(s,motion,body) {
  const pose=poseAt(s,motion,body.peering);
  if(!pose)return;
  const w=pose.weight;
  body.hip[0]+=pose.hip[0]*w;
  body.hip[1]+=pose.hip[1]*w;
  body.lean+=pose.lean*w;
  body.shoulder=[body.hip[0]+31*Math.sin(body.lean),body.hip[1]-31*Math.cos(body.lean)];
  body.witnessLook=pose.look*w;
  body.witness=pose;
}

export function witnessHand(body,far,free) {
  const pose=body.witness;
  if(!pose)return free;
  const offset=far?pose.far:pose.near;
  if(!offset)return free;
  return free.map((value,i)=>value+(body.shoulder[i]+offset[i]-value)*pose.weight);
}
