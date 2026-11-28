// The runner trails behind his feet. The high loop takes his shoulder
// when the overhead purchase is loaded; his palm steadies its returning side.
export function promptHand(room,p) {
  const s=room.breakwater;
  if(room.scene!==59||!s||s.route||Math.abs(s.sledge-p.x)>43||p.mode>2)return null;
  const slung=s.sling===2&&s.tension>.5;
  const x=slung?p.x+10:s.sledge+14;
  const y=slung?p.feetY-53:s.top-36;
  if(Math.abs(y-p.feetY+43)>38)return null;
  return {phase:"operate",mode:"pull",handWorldX:room.origin+x,handY:y,load:slung?.34:.64};
}
