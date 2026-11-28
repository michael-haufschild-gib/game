import { castSheet,cut,foldFigure } from "./paper.js";
import { clipOpening } from "./gulf.js";
import { roadDeck } from "./gilt-road.js";
import { limb,oval,stroke } from "../company/drawing.js";

const male=[0,0,687,724],female=[699,0,740,724],disc=[1450,0,690,722];
const radius=41,rollUnit=1/Math.hypot(1,.14);
function drum(ctx,art,x,y,travel){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.19+travel/(radius*rollUnit));
  cut(ctx,art,2172,disc,[-radius,-radius,2*radius,2*radius]);ctx.restore();
}
function shoe(ctx,hips,heel,bend,front){
  const [x,y]=hips,[tx,ty]=heel;
  const dx=tx-x,dy=ty-y,span=Math.hypot(dx,dy);
  const reach=Math.sqrt(Math.max(0,13.2**2-span*span/4));
  const knee=[(x+tx)/2+bend*dy/span*reach,(y+ty)/2-bend*dx/span*reach];
  limb(ctx,hips,knee,3.5,2.4,front?"#665143":"#493c35");
  limb(ctx,knee,heel,2.6,1.8,front?"#93755a":"#675448");
  stroke(ctx,[[tx-bend,ty-2.1],[tx,ty-.8],[tx+bend*4.1,ty-.65]],"#3c322d",2.7);
}
function footprint(x,phase,travel){
  const stride=12,q=travel/stride+phase,part=q-Math.floor(q);
  if(part<.58)return [x+(.27-part)*stride,0];
  const u=(part-.58)/.42;
  return [x+(.27-part+u*u*(3-2*u))*stride,2.2*Math.sin(u*Math.PI)];
}
function porter(ctx,art,road,pose,drive){
  const {left,x,y,hip}=pose,dir=left?1:-1;
  const pulse=Math.sin(drive.time*(left?1.3:1.09))*.39,stop=drive.stop;
  const local=x+hip,level=roadDeck(road,local);
  for(const phase of [0,.5]){
    const [fx,up]=footprint(local+dir*(phase===0?-4:2),phase,drive.travel);
    shoe(ctx,[local,level-21+pulse],[fx,roadDeck(road,fx)-up],dir,phase===.5);
  }
  // Register the pressing palms to the rim at its two upper contact heights.
  // The man's left elbow comes down after the counter-rope takes the drum.
  const w=36,h=34,centre=x+(left?-.49:.48)*w;
  const rect=left?male:female;
  ctx.save();ctx.translate(centre,y+23);
  const bow=(left?1:-1)*(.9+.044*Math.abs(drive.speed));
  const lift=left&&stop?3.3:0;
  foldFigure(ctx,art,2172,rect,[w,h],[[0,-dir*lift,-.5+lift],[.23,0,0],[.46,0,0],
    [.71,bow*.5,pulse],[1,bow,hip*.04+pulse]]);
  ctx.restore();
}
export function porters(ctx,room){
  if(room.scene!==21||!room.recess||!room.roller)return;
  const art=castSheet("opposite-porters");if(!art)return;
  const road=room.recess.picture,[x0,,w]=road,{travel,speed}=room.roller;
  const x=x0+w*.51+travel,foot=roadDeck(road,x),y=foot-radius;
  const drive={travel,speed,time:room.reducedMotion?0:room.time??0,stop:room.complete};
  ctx.save();clipOpening(ctx,room.recess);
  oval(ctx,x+1,foot+.2,18,2.2,"rgba(35,24,17,.48)");
  drum(ctx,art,x,y,travel);
  porter(ctx,art,road,{left:true,x:x-radius+.7,y,hip:-27},drive);
  porter(ctx,art,road,{left:false,x:x+radius-.7,y,hip:22},drive);
  ctx.restore();
}
