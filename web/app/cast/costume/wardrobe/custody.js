// The turnip stays with its holder even when another circle is revisited.
const count=(drama,scene)=>drama.book.get(scene)?.length??0;
const eased=t=>t*t*(3-2*t);
function movement(turn,to) {
  if(turn?.phase==="reach" && to==="mara")return eased(turn.progress);
  if(turn?.phase==="withdraw" && to==="silvio")return 1-eased(turn.progress);
  return 0;
}
function uncovered(drama,scene) {
  return (scene===9 && count(drama,9)===2) || (scene===41 && count(drama,41)>0);
}
function transition(drama,scene) {
  const turn=drama.exchange;
  if(turn?.scene!==scene || turn.phase==="approach")return undefined;
  const beats=count(drama,scene)-Number(turn.applied);
  const lifting=(scene===9 && beats===1) || (scene===41 && beats===0);
  if(lifting)return turn.applied?1:eased(turn.progress);
  if(scene===9 && beats===2)return turn.applied?1-eased(turn.progress):1;
  return undefined;
}
function spareHat(j,room,owner,offered) {
  const objs=room.drama.objects;
  if(owner==="mara" && room.showMara) {
    objs.push(offered?.owner==="mara"?offered:{kind:"hat",owner,x:room.actorX-3*room.facing,y:room.floorY-34});
  } else if(owner==="clerk" && room.scene===37) {
    const clerk=room.drama.players.find(p=>p.role==="clerk");
    if(!clerk)return;
    const t=j.drama.exchange,lower=t?.item==="hat" && t.phase==="withdraw"?eased(t.progress):1;
    objs.push({kind:"hat",owner,x:clerk.touchX+(80-clerk.touchX)*lower,y:clerk.reachY+(370-clerk.reachY)*lower});
  }
}
export function dressSilvio(j,room) {
  const drama=j.drama,owner=drama.memory.gifts.get("hat")??"silvio";
  const offered=room.drama.objects.find(o=>o.kind==="hat");
  if(offered)room.drama.objects=room.drama.objects.filter(o=>o.kind!=="hat");
  spareHat(j,room,owner,offered);
  const turn=drama.exchange,atCounter=turn?.scene===37 && turn.item==="hat" && turn.mark.role==="silvio";
  const issue=atCounter?movement(turn,turn.destination):0;
  const special=transition(drama,room.scene);
  const both=count(drama,55)>=3;
  room.wardrobe={owner,back:drama.memory.flags.has("hat-back"),rolled:both || count(drama,41)>0,
    rolledOther:both,confessing:room.scene===41 && count(drama,41)>0,
    offer:issue,held:special??Number(uncovered(drama,room.scene)),reaching:room.peepshow?.trial===2};
}
