// The two kitchens are seen at different depths. The patched ear belongs to
// the same bowl. The roof drip changes his grip, never the contents.
import { inkPoint } from "./linen-mesh.js";
import { bowlEar } from "./porringer.js";
const clamp=n=>Math.max(0,Math.min(1,n));
const mix=(a,b,t)=>a+(b-a)*t;
export function rainHands(s){
  const leaving=s.complete?s.seatShadowX:s.passed?1:0;
  const run=clamp((leaving-.30)/.7),reach=clamp(s.gate*1.55);
  const x=471+124*run,feet=337.8+8.1*run;
  const flake=clamp((s.water-.12)/.45);
  const shy=clamp(s.flow*(1-Math.abs(s.shadowX-x)/63));
  const dish=[x+23+shy*4,317-2*shy+4*run];
  const bite=inkPoint(s.feastLinen,0,-2,29)??[450,277];
  const thumb=[mix(x-4,bite[0],reach),mix(309,bite[1],reach)];
  const hand=[mix(thumb[0],x-2,flake),mix(thumb[1],303+7*run,flake)];
  return {x,feet,scale:.80,face:-1,hand,far:bowlEar(dish,38,-1),
    dish,width:38,fill:0,turn:shy*.17-flake*.16,bend:1.3+3*reach,
    knee:run,pace:run*29,flake,departed:leaving>=1};
}
export function ladleHands(s){
  const dish=s.props[4],progress=s.targetX,fill=s.progress;
  const walk=clamp((progress-.28)/.50),delay=clamp((progress-.78)/.22);
  const tip=clamp((s.gate-.65)/.35),miss=tip*clamp(Math.abs(s.shadowX)/.24);
  const x=dish.x+10,feet=351;
  const centre=[dish.x,dish.y],ear=bowlEar(centre,53,1),rim=bowlEar(centre,53,-1);
  const set=[dish.x+30,dish.y+4];
  const pinch=clamp((delay-.09)/.54),withdraw=clamp((delay-.67)/.28);
  const resting=[mix(ear[0],set[0],pinch),mix(ear[1],set[1],pinch)-4*Math.sin(pinch*Math.PI)];
  const hand=[mix(resting[0],x+3,withdraw),mix(resting[1],dish.y-2,withdraw)];
  return {x,feet,scale:.89,face:-1,hand,far:rim,dish:centre,width:53,
    fill,turn:miss*.23-.06*tip-.12*delay,bend:2*tip+6*delay,
    knee:progress>.28&&progress<.78?1:0,pace:walk*19,delay,spoon:pinch,spoonRest:resting};
}
