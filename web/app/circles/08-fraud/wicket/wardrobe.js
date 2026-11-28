import { dressResident } from "../../../cast/company/resident-paper.js";

let painted=false,loading,nextAttempt=0,clerkSheet=null;
export const dressedClerk=()=>clerkSheet;
function prepare(){
  if(painted || typeof Image==="undefined")return null;
  if(loading)return loading;
  if(performance.now()<nextAttempt)return null;
  loading=Promise.all([dressResident("girl"),dressResident("clerk")])
    .then(pieces=>{painted=pieces.every(Boolean);clerkSheet=pieces[1];})
    .finally(()=>{nextAttempt=performance.now()+1000;loading=null;});
  return loading;
}
const doorway=scene=>scene===50 || scene===55;
export function approachWicket(scene){
  if(doorway(scene)||doorway(scene-1)||doorway(scene+1))prepare();
}
export async function dressWicketFor(scene){
  if(!doorway(scene))return;
  const sewing=prepare();
  if(!sewing)return;
  // Keep the already working fallback and ordinary retries on a stalled
  // image. A readable scene is still available on this visit.
  let timer;
  const budget=new Promise(done=>{timer=setTimeout(done,450);});
  try {await Promise.race([sewing,budget]);} finally {clearTimeout(timer);}
}
