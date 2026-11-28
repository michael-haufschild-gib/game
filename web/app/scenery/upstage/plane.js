import { millCompany } from "./mill.js";
import { createDistantCues,drawDistantCompany } from "../../cast/upstage-company/index.js";
import { paintedTimber,scenicWall,serviceWall } from "../../circles/09-treachery/daylight/scenery.js";
import { drawShades,gallery } from "../../cast/shades/tableaux.js";
import { drawProcession } from "../../cast/shades/procession.js";
import { stormCompany,stormFigures } from "../../cast/shades/storm.js";
import { styxFigures } from "../../circles/05-wrath/styx/figures.js";
import { whisperCompany } from "../../cast/shades/listening.js";
import { reciters } from "../../cast/shades/prompters.js";
import { fitFaces,fittingCycle } from "../../cast/shades/mask.js";
import { frozenPeople } from "../../cast/shades/frozen.js";
import { porters } from "../../cast/shades/porters.js";
import { turnLeaves } from "../../circles/10-square/morning/leaves.js";
import { workingOpening } from "../../circles/10-square/morning/opening.js";
import { bridalWindow } from "../../cast/shades/bridal-window.js";
import { breadWickets } from "../../circles/03-gluttony/breadlinecast/wickets.js";
import { breadHands } from "../../circles/03-gluttony/breadlinecast/supper.js";
import { curtainKeepers,keeperStock } from "../practicals/keepers.js";
import { underSecondHelping } from "../../circles/03-gluttony/rain-gallery/weather.js";
import { rainKitchen,rainKitchenBounds } from "../../circles/03-gluttony/hungry/culvert.js";
import { layerBounds } from "./damage.js";
import { changedBounds } from "../../engine/cutout-surface.js";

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

function servicePanel(section,art,base) {
  if(!section || !art)return undefined;
  const [x,y,w,h]=section.wall.box;
  return [section.room.origin-base+x,y,w,h];
}

// A lone service wall with nothing moving in front of it needs painting only once.
function stillKey(rooms,section,base,art) {
  const still=rooms.length===1 && section && !section.animated;
  return still ? [section.room.scene,base,Boolean(art)].join("/") : "";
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
      panel=servicePanel(section,art,base);
      const key=stillKey(rooms,section,base,art);
      if(key && key===staticKey)return;
      if(!active && !rooms.length)return;
      const next=layerBounds(rooms,base);damage=changedBounds(written,next);
      if(written)ctx.clearRect(...written);
      written=next;
      active=rooms.length>0;staticKey=key;revision++;
      for(const layer of rooms)drawLayer(ctx,layer,base,art,mill);
    }};
}
