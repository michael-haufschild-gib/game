import { millCompany } from "./mill.js";
import { createDistantCues,drawDistantCompany } from "./company/index.js";
import { paintedTimber,scenicWall,serviceWall } from "../daylight/scenery.js";
import { drawShades,gallery } from "../shades/tableaux.js";
import { drawProcession } from "../shades/procession.js";
import { stormCompany,stormFigures } from "../shades/storm.js";
import { styxFigures } from "../styx/figures.js";
import { whisperCompany } from "../shades/listening.js";
import { reciters } from "../shades/prompters.js";
import { fitFaces,fittingCycle } from "../shades/mask.js";
import { frozenPeople } from "../shades/frozen.js";
import { porters } from "../shades/porters.js";
import { turnLeaves } from "../morning/leaves.js";
import { workingOpening } from "../morning/opening.js";
import { bridalWindow } from "../shades/bridal-window.js";
import { breadWickets } from "../breadlinecast/wickets.js";
import { breadHands } from "../breadlinecast/supper.js";
import { curtainKeepers,keeperStock } from "../lamplight/keepers.js";
import { underSecondHelping } from "../rain-gallery/weather.js";
import { rainKitchen,rainKitchenBounds } from "../hungry/culvert.js";
import { layerBounds } from "./damage.js";
import { changedBounds } from "../engine/cutout-surface.js";

function layers(stage,cues,base) {
  const rooms=[];
  for(const local of stage.locations){
    local.boxKeepers=keeperStock(local.scene);
    const room={...stage,...local};
    room.distantCue=cues.observe(room);
    if(room.origin>base+960 || room.origin+960<base)continue;
    const wall=serviceWall(room);
    const people=gallery(room,base);
    const kitchen=rainKitchenBounds(room);
    const beyond=room.recess && [0,7,21,49].includes(room.scene);
    const animated=[room.distantCue,people.length,beyond,room.styx,kitchen,room.rainBank,workingOpening(room),[9,11,13,15,29,35,36,40,41,55,56,58].includes(room.scene)].some(Boolean);
    if(wall || animated)rooms.push({room,wall,people,kitchen,animated});
  }
  return rooms;
}

function drawLayer(ctx,layer,base,art,mill) {
  const {room,wall,people}=layer;
  ctx.save();ctx.translate(room.origin-base,0);
  if(wall)scenicWall(ctx,wall,art);
  drawProcession(ctx,room);
  stormFigures(ctx,room);
  styxFigures(ctx,room);
  whisperCompany(ctx,room);
  underSecondHelping(ctx,room);
  rainKitchen(ctx,room);
  reciters(ctx,room);
  fitFaces(ctx,room);
  frozenPeople(ctx,room);
  porters(ctx,room);
  turnLeaves(ctx,room);
  bridalWindow(ctx,room);
  breadWickets(ctx,room);
  curtainKeepers(ctx,room);
  drawShades(ctx,room,people);
  if(room.scene===29)mill(ctx,room);
  if(room.distantCue)drawDistantCompany(ctx,room);
  ctx.restore();
}

export function upstagePlane(wasm) {
  const image=document.createElement("canvas");
  image.width=960;image.height=540;
  const ctx=image.getContext("2d"),mill=millCompany(),cues=createDistantCues(),storm=stormCompany(wasm);
  const fitting=fittingCycle(),meal=breadHands();
  let staticKey="",active=false,revision=0,panel,written,damage;
  return {image,get active(){return active;},get revision(){return revision;},get panel(){return panel;},
    get damage(){return damage;},
    paint(stage,view) {
      const base=view.center-480,rooms=layers(stage,cues,base),section=rooms.find(layer=>layer.wall);
      for(const {room} of rooms){storm(room,stage);fitting(room,stage.dt);meal(room,stage.dt);}
      const art=section&&paintedTimber("service-wall");
      panel=undefined;
      if(section && art){
        const [x,y,w,h]=section.wall.box;
        panel=[section.room.origin-base+x,y,w,h];
      }
      const still=rooms.length===1 && section && !section.animated;
      const key=still ? [section.room.scene,base,Boolean(art)].join("/") : "";
      if(key && key===staticKey)return;
      if(!active && !rooms.length)return;
      const next=layerBounds(rooms,base);damage=changedBounds(written,next);
      if(written)ctx.clearRect(...written);
      written=next;
      active=rooms.length>0;staticKey=key;revision++;
      for(const layer of rooms)drawLayer(ctx,layer,base,art,mill);
    }};
}
