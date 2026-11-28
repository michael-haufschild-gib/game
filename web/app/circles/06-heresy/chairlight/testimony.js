export function chairTestimony(play,w){
  const f=w?.chair_read;
  if(!f||!play||f(0)<3)return play;
  if(play.scene===41)return speak(play,0,"He holds two fingers an oak strip’s width apart. “Half a step. I knew how much.”");
  if(play.scene===55&&f(0)===4)return speak(play,2,
    "Mara rests her thumb where the keeper rubbed it raw. The next witness will see the rail from the chair.");
  return play;
}
function speak(play,where,tail){
  return {...play,beats:play.beats.map((beat,i)=>i===where?beat.map(mark=>({...mark,line:mark.line+" "+tail})):beat)};
}
