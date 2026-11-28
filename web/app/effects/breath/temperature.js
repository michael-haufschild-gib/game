const unit=x=>Math.min(1,Math.max(0,x));
const west=56*960,east=63*960;

function wickRoom(room,x,y){
  let hot=0;
  for(const [lx,ly,,power,tint,heat=tint] of room.practicals??[]){
    if(heat<=0 || power<=0)continue;
    const rise=ly-y;
    if(rise < -7 || rise>106)continue;
    const dx=(x-lx)/(9+Math.max(0,rise)*.15);
    if(Math.abs(dx)<2.6)hot+=power*heat*Math.exp(-dx*dx-Math.abs(rise)/53);
  }
  return hot;
}

function warmGlass(room,x,y){
  if(room.scene!==56 || room.props?.[10]?.kind!==804)return 0;
  let warm=0;
  for(let i=6;i<=10;i++){
    const pane=room.props[i],dx=(x-pane.x)/36,dy=(y-pane.y)/48;
    if(Math.abs(dx)<2 && Math.abs(dy)<2)warm=Math.max(warm,(1-pane.angle)*Math.exp(-dx*dx-dy*dy));
  }
  return .44*warm;
}

export function coldAt(frame,x,y){
  const entrance=unit((x-west)/52),exit=unit((east-x)/27);
  if(entrance*exit<=0)return 0;
  const scene=Math.floor(x/960);
  const room=frame.locations?.find(r=>r.scene===scene)??frame;
  if(room.scene!==scene)return entrance*exit;
  const local=x-(room.origin??scene*960),drum=room.morning;
  const open=drum?(1-Math.cos(drum.angle))*.5:0;
  const outside=drum?open*unit(1-Math.abs(local-drum.seam)/124):0;
  // The kitchen in the ice is an aperture with zero heat. Only the registered
  // working wicks, partly thawed panes and open street temper this air.
  return entrance*exit*(1-outside)*unit(1-warmGlass(room,local,y)-wickRoom(room,local,y));
}
