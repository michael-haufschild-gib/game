function spoon(s) {
  if(s.drama?.episode!=="spoon" || s.drama.performed!==2)return null;
  return s.drama.objects.find(o=>o.kind==="spoon" && o.owner==="child");
}

const revealed=p=>p?.visible && p.state===2;
function marks(s) {
  const lamp=s.props?.[2],iron=s.props?.[4];
  return revealed(lamp) && revealed(iron)?iron:null;
}

function screen(s) {
  const lamp=s.props?.[1],cast=s.props?.[7];
  if(s.complete || !s.props?.[6]?.visible)return null;
  return revealed(lamp) && revealed(cast)?cast:null;
}

function shoes(s) {
  const stage=s.drama;
  if(!s.kitchenExtinguished || s.promptBearer==="mara" || stage?.episode!=="square")return null;
  if(stage.performed!==3 || stage.resting)return null;
  const pair=stage.objects.filter(o=>o.kind==="work-shoe" && o.owner==="sill");
  const left=pair.find(o=>o.side==="left"),right=pair.find(o=>o.side==="right");
  return left && right?{x:(left.x+right.x)/2,y:(left.y+right.y)/2}:null;
}

const SIGHTS=new Map([[16,spoon],[26,marks],[45,screen],[63,shoes]]);
const REACH=new Map([[16,85],[26,140],[45,150],[63,103]]);

export function sightLine(s) {
  const target=SIGHTS.get(s.scene)?.(s);
  if(!target)return false;
  const forward=(target.x-s.actorX)*s.facing;
  const height=s.floorY-65-target.y;
  return forward>=-4 && forward<=REACH.get(s.scene) && Math.abs(height)<74;
}

export function underIron(s,previousHeight) {
  // The motor's last return stroke crosses the same heights on its way up.
  // A paused model, a rewind in the operator's hand and a rising plate all
  // leave the spectator's free arm at her side.
  return s.feederDepth>=.42 && s.feederDepth<.76 && s.props[6]?.y>previousHeight+.001;
}
