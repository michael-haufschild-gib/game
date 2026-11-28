import { stroke } from "../../../cast/company/drawing.js";
import { polygon } from "../../../cast/upstage-company/hands.js";
import { plies } from "./paper.js";
import { boyPose,stainedStocking,waitingBoy,workerPose,womanX } from "./poses.js";
import { player } from "./people.js";
import { ashWash,makeBoard } from "./wash.js";

function trestle(c){
  plies(c,[[655,367],[684,367],[716,385],[774,423]],3.4);
  for(const [x,y] of [[681,369],[716,386],[746,406]]){
    plies(c,[[x,y],[x-2,423]],3.1);
    stroke(c,[[x-4,y+1],[x+4,y+2]],"#c6ab87",1.4);
  }
  polygon(c,[[687,362],[714,361],[720,365],[688,367]],"#725740","#ae946e");
}
function portSteps(c){
  plies(c,[[746,423],[774,397]],3.2);plies(c,[[793,397],[815,374]],3.1);
  for(const [x,y] of [[752,415],[762,406],[800,388],[807,381]])
    stroke(c,[[x-1,y+1],[x+3,y-1]],"#c3a886",1.7);
}
function reliefTread(c){
  plies(c,[[19,423],[44,422],[89,423]],3.5);
  plies(c,[[15,425],[16,417],[26,416]],2.4);
}
const furnishing={42:trestle,43:portSteps,44:ashWash,45:reliefTread};
export function paintAshBoard(c,r){
  const s=r.ashboard;
  if(!r.started||!s)return;
  furnishing[r.scene]?.(c,r,s);
  const origin=r.scene*960;
  if(Math.floor(s.beamX/960)===r.scene)makeBoard(c,s,origin);
  if(Math.floor(s.x/960)===r.scene){
    const posture=s.phase===0?waitingBoy(s,r):boyPose(s);
    player(c,posture,"boy",origin,stainedStocking(s));
  }
  if(Math.floor(womanX(s)/960)===r.scene)player(c,workerPose(s,r.reducedMotion?0:r.time),"worker",origin,false);
}
