import { ironMatte } from "../../circles/07-violence/apparatus/fire-matte.js";
import { sheetOutline } from "../../circles/07-violence/apparatus/fire-curtain.js";

const scenes=new WeakMap();

function shadow(source,sheet,frame){
  const [lx,ly]=source.lamp,t=source.castFraction,mag=1/(1-t);
  const m=new DOMMatrix().translate((sheet.x-t*lx)*mag,(sheet.y-t*ly)*mag)
    .scale(mag).rotate(sheet.tilt*180/Math.PI).scale(sheet.width/100,1);
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const [x,y] of sheetOutline){
    const u=m.a*x+m.c*y+m.e,v=m.b*x+m.d*y+m.f;
    left=Math.min(left,u);right=Math.max(right,u);top=Math.min(top,v);bottom=Math.max(bottom,v);
  }
  const [px,py,w,h]=frame.area,[sx,sy]=frame.scale;
  if(left*sx>=px+w||right*sx<=px||top*sy>=py+h||bottom*sy<=py)return null;
  const projected=new Path2D();
  projected.addPath(ironMatte(),m);
  const open=new Path2D();
  open.rect(px/sx-1,py/sy-1,w/sx+2,h/sy+2);open.addPath(projected);
  return {iron:projected,open};
}
function groups(frame){
  const found=[];
  for(const source of frame.lights){
    if(!source.castFraction||!source.curtains?.length)continue;
    const paths=source.curtains.map(sheet=>shadow(source,sheet,frame)).filter(Boolean);
    if(paths.length)found.push({source,paths});
  }
  return found;
}
function partition(c,frame,group,i,lights,draw){
  if(i===group.length){draw(lights);return;}
  const [x,y]=frame.area,[sx,sy]=frame.scale;
  const without=lights.filter(lamp=>lamp!==group[i].source);
  c.save();c.setTransform(sx,0,0,sy,-x,-y);
  for(const path of group[i].paths){
    c.save();c.clip(path.iron,"evenodd");
    partition(c,frame,group,i+1,without,draw);c.restore();
    c.clip(path.open,"evenodd");
  }
  partition(c,frame,group,i+1,lights,draw);c.restore();
}
// Galleries lie upstage of the iron. The three real holes admit those
// individual lamps; a downstage candle is present in every surviving mixture.
export function withIron(c,frame,draw){
  let group=scenes.get(frame);
  if(!group){group=groups(frame);scenes.set(frame,group);}
  partition(c,frame,group,0,frame.lights,draw);
}
