import { canvasRenderer } from "../../web/app/game/compose/canvas-stage.js";
import { dryAt } from "../../web/app/scenery/terrain/dry-passage.js";
import { wetStage } from "../../web/app/scenery/plates/places.js";
import { sheet } from "./stage-probe.mjs";

export const photo=c=>c.getContext("2d").getImageData(0,0,960,540).data;

export function canvasView(media){
  const screen=sheet({willReadFrequently:true}),flies=sheet(),blank={active:false};
  const stage=canvasRenderer(screen,media.wall,{plane:media.cast,flies,upstage:blank});
  return s=>{
    const setting={index:s.scene,plates:[media.wall,media.wall]};
    stage.draw({w:960,h:540,y:0,center:s.cameraX},s,setting);
    return photo(screen);
  };
}

// Declares the whole view a dry passage, so no water is drawn.
export function coverWater(values,block){values.set([-1,961],block.offset("origin")+2);}

// Salt left on a coat can change the image in the water opposite it. A wall
// beside the water must still read exactly the same in both costume takes.
export function wetColumns(s){
  const rooms=s.locations??[s],spans=rooms.flatMap(r=>r.terrain).filter(span=>span.kind===4);
  return Array.from({length:960},(_,column)=>{
    const x=s.cameraX-480+column+.5,wet=wetStage(Math.floor(x/960));
    const band={canal:Infinity,level:Infinity,bed:-Infinity};
    if(dryAt(x))return band;
    const cell=Math.max(0,Math.min(127,Math.floor((x-s.surfaceOrigin)/7.5)));
    const rise=x<s.surfaceOrigin || x>s.surfaceOrigin+960?0:s.surface[cell];
    if(wet)band.canal=465-s.water*2-rise-1;
    // The WebGPU terrain texture represents a 7.5 unit cell by its centre,
    // and a fragment reads the cell under its own pixel centre.
    const centre=s.cameraX-480+(Math.floor((column+.5)/7.5)+.5)*7.5;
    const pool=spans.find(p=>[x,centre].some(t=>t>=p.left && t<p.right));
    if(pool){band.level=pool.waterline-rise-1;band.bed=Math.max(pool.y0,pool.y1)+1;}
    return band;
  });
}
