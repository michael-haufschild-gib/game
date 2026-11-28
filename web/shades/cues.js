// A person watches something close to their seat. Amounts below are read
// from the same moving iron, water and paper that Mara can put her hands on.
const unit=x=>Math.max(0,Math.min(1,x));
const aim=(person,x)=>Math.sign(x-person.x)*person.facing;
const quiet={tilt:0,drop:0,reach:0};

function seat(room,s){
  const lit=unit(1-Math.abs(room.shadowX-room.targetX)/105),open=room.props[1].angle;
  const search=aim(s,room.shadowX);
  return {tilt:lit*4.8*search,drop:-lit*2.2+Math.abs(open)*1.15,reach:lit*.19*search};
}
function stairs(room,s){
  const [dry,wet]=room.sackCompression,load=Math.max(dry,wet);
  const close=Math.abs(s.x-room.props[dry>wet?0:1].x)<235;
  const latch=Number(room.props[5].state===2);
  const bear=(close?1:.39)*load;
  return {tilt:-4.6*bear+2.1*latch,drop:5.8*bear-1.7*latch,reach:-.22*bear+.12*latch};
}
function hinge(room,s){
  const prop=room.props[4],seam=room.progress,door=Math.abs(prop.angle);
  const weight=unit(Math.abs(room.seatShadowX)*1.4);
  return {tilt:aim(s,prop.x)*(2.5*seam+2.7*weight),drop:3.1*weight-1.9*door,reach:.22*seam+.16*door};
}
function boot(room,s){
  const boot=room.props[4];
  const bowed=unit((boot.y-345)/61),stir=unit(Math.abs(room.flow)*2.6);
  return {tilt:aim(s,boot.x)*(1.6+4.3*bowed),drop:4.8*bowed-stir*1.9,reach:.17*bowed-.18*stir};
}
function usher(room,s){
  const lit=unit((396-room.props[3].y)/84);
  const finger=unit(1-Math.hypot(room.shadowX-room.targetX,room.feederDepth-room.props[4].y)/100);
  const watch=aim(s,room.shadowX)*lit;
  return {tilt:4.8*watch,drop:(1-lit)*2.3-finger*1.6,reach:watch*(.16+.18*finger)};
}
function bench(room,s){
  const track=unit((room.props[0].x-302)/392),listen=unit((room.drama?.performed??0)/3);
  return {tilt:aim(s,room.props[0].x)*4.6*track,drop:2.9*(1-track)-1.6*listen,reach:-.17*track+.23*listen};
}
const score=[null,seat,stairs,hinge,boot,usher,bench];
export function watchWork(room,person){
  return score[room.scene]?.(room,person)??quiet;
}
