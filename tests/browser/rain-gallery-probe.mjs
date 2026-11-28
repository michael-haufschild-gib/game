import { RainCourt } from "../../web/app/circles/03-gluttony/rain-gallery/attendance.js";
import { underSecondHelping } from "../../web/app/circles/03-gluttony/rain-gallery/weather.js";
import { bankAt,rainWindows } from "../../web/app/circles/03-gluttony/rain-gallery/survey.js";
import { loadShade } from "../../web/app/cast/shades/paper.js";
import { decodePlate,platePath } from "../../web/app/scenery/plates/places.js";
import { getDevice } from "../../web/app/engine/gpu/device.js";
import { canvasRenderer } from "../../web/app/game/compose/canvas-stage.js";
import { recessedScenery } from "../../web/app/scenery/upstage/recess.js";
import { difference,rig,sheet,waterState } from "./stage-probe.mjs";

const origin=14*960,center=origin+480,view={w:960,h:540,center,y:0};
const elevations=[
  // Four empty sky samples, and the three piers between them.
  [339,111],[452,105],[559,106],[651,106],[399,118],[507,118],[609,118],
];
function pixels(canvas){return canvas.getContext("2d").getImageData(0,0,960,540).data;}
// The recess canvas feeds a GPU texture, so the probe reads it back through
// its own CPU-side copy instead of making the scenery canvas readable.
function scenery(image,readback){
  const c=readback.getContext("2d");
  c.clearRect(0,0,960,540);c.drawImage(image,0,0);
  return pixels(readback);
}
function changes(a,b,x,y,radius){
  let count=0;
  for(let j=Math.floor(y-radius);j<=Math.ceil(y+radius);j++){
    for(let i=Math.floor(x-radius);i<=Math.ceil(x+radius);i++){
      const k=(j*960+i)*4;
      if(Math.abs(a[k+3]-b[k+3])>22||Math.abs(a[k]-b[k])+Math.abs(a[k+1]-b[k+1])>30)count++;
    }
  }
  return count;
}

function parts(w,room,seam,leave,seconds,rain){
  w.raincourt_reset(seam,leave);
  const court=new RainCourt(w);
  court.open(seam,leave);
  for(let i=0;i<Math.round(60*seconds);i++)w.raincourt_tick(1/60,seam,leave);
  const canvas=sheet({willReadFrequently:true}),company=court.picture(room);
  underSecondHelping(canvas.getContext("2d"),{...room,rainCompany:company,reducedMotion:!rain});
  const {joints}=company,[x,y]=room.rainBank;
  const joint=n=>[x+joints[n*2],y+joints[n*2+1]];
  return {p:pixels(canvas),head:joint(2),ear:joint(7),knuckles:joint(4),feet:joint(10),bonnet:joint(9)};
}

function inspectPeople(w,room){
  const low=parts(w,room,0,0,0,false),up=parts(w,room,1,0,0,false),late=parts(w,room,1,1,0,false);
  const storm=parts(w,room,1,0,.31,true),next=parts(w,room,1,0,.81,true);
  const outside=[[399,125],[507,113],[609,125],[455,178]];
  return {
    head:changes(low.p,up.p,...up.head,6),lift:low.head[1]-up.head[1],
    palm:changes(up.p,late.p,...late.knuckles,4),under:late.ear[1]-late.knuckles[1],
    release:late.bonnet[1]-up.bonnet[1],boot:Math.hypot(late.feet[0]-up.feet[0],late.feet[1]-up.feet[1]),
    rain:rainWindows.map(({box:[x,y,width,height]})=>changes(storm.p,next.p,x+width*.5,y+height*.42,20)),
    masonry:outside.reduce((n,[x,y])=>n+changes(storm.p,next.p,x,y,4),0),
  };
}

function hitWater(w){
  for(const [x,z] of [[443,61],[458,97],[470,112]])w.river_press(origin+x,z,36);
  for(let i=0;i<12;i++)w.river_tick(1/60);
}
async function recordReach(w,paint){
  w.river_reset();w.river_follow(center);w.surface_reset();w.surface_follow(center);
  const still=await paint();
  w.surface_disturb_at(origin+453,67,38);
  for(let i=0;i<12;i++)w.surface_tick(1/60);
  const near=await paint();
  hitWater(w);const rear=await paint();
  return {separate:difference(still,near,429,135,475,147),
    bend:difference(near,rear,429,135,475,147),chairs:difference(near,rear,428,167,476,177),
    pier:difference(near,rear,396,100,405,152),boots:difference(near,rear,428,479,480,511)};
}
async function projections(w,state,wall,recess){
  const cast=sheet(),canvas=sheet({willReadFrequently:true}),dev=await getDevice();
  const stage=await rig(dev,{wall,cast,recess:recess.image});
  const fallback=canvasRenderer(canvas,wall,{plane:cast,flies:cast,upstage:{active:false},recess});
  const setup={index:14,plates:[wall,wall]};
  try{
    const gpu=await recordReach(w,()=>stage.paint(state,center));
    const canvasWater=await recordReach(w,()=>{
      fallback.draw(view,state,setup);return pixels(canvas);
    });
    return [gpu,canvasWater];
  }finally{fallback.close();stage.close();dev.destroy();}
}

export async function surveyedRain(){
  for(const key of ["the-mud-beyond-the-tables","the-caller-and-his-neighbour"]){
    if(!await loadShade(key))throw Error("Could not unfold "+key);
  }
  const {w,field}=await waterState();
  const room={scene:14,origin,props:[{}],complete:false,passed:false,gate:0};
  const recess=recessedScenery(),readback=sheet({willReadFrequently:true});
  recess.paint({locations:[room]},view);
  const p=scenery(recess.image,readback),open=elevations.map(([x,y])=>p[(960*y+x)*4+3]);
  const people=inspectPeople(w,room),wall=await decodePlate(platePath(14));
  w.surface_follow(center);w.river_follow(center);
  const count=w.surface_count(),memory=w.memory.buffer;
  const state={...room,locations:[room],time:0,water:0,reducedMotion:true,hasRecess:true,
    surface:new Float32Array(memory,w.surface_profile(),count),surfaceField:field,surfaceOrigin:w.surface_origin(),
    riverField:new Float32Array(memory,w.river_field(),field.length),riverOrigin:w.river_origin()};
  const water=await projections(w,state,wall,recess),shift=93;
  const [x]=bankAt(origin+shift,room),[before]=room.rainBank;
  recess.paint(state,{...view,center:center+shift});
  const slide=scenery(recess.image,readback);
  const window=slide[(960*105+452-shift)*4+3],pier=slide[(960*118+399-shift)*4+3];
  return {open,people,water,travel:x-before,window,pier};
}
