// Keep the hands that can answer this exchange in view after Mara turns.
// The approach still follows her when she starts outside the conversation.
export function meetingFrame(j,turn,players) {
  const origin=turn.scene*960,reach=j.trail.width*.39;
  const near=players.filter(p=>Math.abs(origin+p.x-turn.x)<reach);
  const occupied=[turn.x,turn.stance,...near.flatMap(p=>[origin+p.x,origin+p.touchX])];
  return [Math.min(...occupied)-12,Math.max(...occupied)+12];
}

export function followMeeting(trail,turn,dt) {
  if(!turn.frame)return;
  const reach=trail.width*.435;
  const left=Math.min(turn.frame[0],trail.x),right=Math.max(turn.frame[1],trail.x);
  if(right-left>=2*reach)return;
  const target=trail.insideCamera(Math.min(left+reach,Math.max(right-reach,trail.camera)));
  trail.browsing=true;
  trail.camera+=(target-trail.camera)*(-Math.expm1(-dt*7));
}
