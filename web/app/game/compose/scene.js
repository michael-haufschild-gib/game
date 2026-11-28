import { paintScullery } from "../../circles/03-gluttony/scullery/paint.js";
import { paintRecordingWalks } from "../../circles/02-lust/promptwalk/paint.js";
import { paintPromptBox } from "../../circles/06-heresy/peepshow/paint.js";
import { paintReliefSeat } from "../../circles/04-greed/reliefseat/paint.js";
import { paintHearing } from "../../circles/05-wrath/hearing/paint.js";
import { paintCurtainCall } from "../../circles/07-violence/curtaincall/paint.js";
import { paintBackCourt } from "../../circles/08-fraud/backcourt/paint.js";
import { paintDaylight } from "../../circles/09-treachery/daylight/paint.js";
import { drawPayTube } from "../../circles/04-greed/paytube/paint.js";
import { paintAshBoard } from "../../circles/07-violence/ashboard/paint.js";
import { paintAssayer } from "../../circles/04-greed/assayer/paint.js";
import { drawHungry } from "../../circles/03-gluttony/hungry/paint.js";
import { drawTwoDoors,drawDoorPost } from "../../circles/08-fraud/twodoors/paint.js";
import { drawChairCourt } from "../../circles/06-heresy/chairlight/paint.js";
import { clothInHand } from "../../circles/02-lust/apparatus/bridal-paper.js";
import { drawCityTongue } from "../../circles/05-wrath/jettyvoices/bell.js";
import { drawGunwale } from "../../circles/05-wrath/gunwale/paint.js";
import { drawTruckle } from "../../circles/07-violence/truckle/paint.js";
import { drawIceHands } from "../../circles/09-treachery/icehands/paint.js";
import { drawRoofSeam } from "../../circles/02-lust/roofseam/paint.js";
import { drawLastShirt } from "../../circles/06-heresy/lastshirt/paint.js";
import { lightKerb } from "../../circles/10-square/morning/footboard.js";
import { createCompany } from "../../cast/company/company.js";
import { createRigging } from "./rigging.js";
import { createFabric } from "../../effects/fabric/index.js";
import { drawBell } from "./bell.js";
import { bronze } from "./bronze.js";
import { ground } from "../../scenery/terrain/terrain.js";
import { paintInspectionBoard } from "./inspection-board.js";
import { crossings } from "../../scenery/terrain/crossing.js";
import { collectWicks, finishWicks } from "../../engine/wicks.js";
import { drawRide } from "../../scenery/terrain/rides.js";
import { paintReturns } from "../../circles/07-violence/ashwood/paint.js";
import { paintSupper } from "../../arcs/supper/paint.js";
import { paintWindwalk } from "../../circles/02-lust/windwalk/paint.js";
import { paintBreakwater } from "../../circles/09-treachery/breakwater/paint.js";
import { paintWicket } from "../../circles/08-fraud/wicket/paint.js";
import { paintUndercroft } from "../../circles/01-limbo/understudy/paint.js";
import { paintWoodland } from "../../circles/07-violence/woodland/paint.js";
import { performerPlane } from "../../engine/performers.js";
import { prepareCutout } from "../../engine/cutout-surface.js";
import { upstagePlane } from "../../scenery/upstage/plane.js";
import { recessedScenery } from "../../scenery/upstage/recess.js";
import { houseURL } from "../../boot/paths.js";
import { houseAir } from "../../effects/airborne/paint.js";
import { houseLamps } from "./performer-lights.js";
import { HearthSession } from "../../effects/hearth/session.js";
import { firelightSheet } from "../../effects/hearth/light-sheet.js";
import { Respiration } from "../../effects/breath/score.js";
import { Condensation } from "../../effects/breath/mist.js";
import { maskPair } from "../../scenery/upstage/masks.js";

async function imageAsset(name) {
  const image = new Image();
  image.src = houseURL("assets/props/"+name+".webp");
  await image.decode();
  return image;
}

function paintRoom(ctx, room, cast, base) {
  ctx.save();
  ctx.translate(room.origin - base, 0);
  ground(ctx, room);
  lightKerb(ctx,room);
  paintWoodland(ctx,room);
  cast.crossing(ctx, room);
  drawIceHands(ctx,room);
  if(!room.daylight?.inside)cast.rig.draw(ctx,room);
  paintInspectionBoard(ctx,room);
  paintReturns(ctx,room);
  paintSupper(ctx,room);
  paintScullery(ctx,room);
  paintRecordingWalks(ctx,room);
  paintPromptBox(ctx,room);
  paintReliefSeat(ctx,room);
  paintHearing(ctx,room);
  paintCurtainCall(ctx,room);
  paintBackCourt(ctx,room);
  paintDaylight(ctx,room);
  if(room.scene!==29)drawPayTube(ctx,room);
  paintAshBoard(ctx,room);
  paintAssayer(ctx,room);
  drawHungry(ctx,room);
  paintWindwalk(ctx,room);
  paintBreakwater(ctx,room);
  paintWicket(ctx,room);
  drawRide(ctx,room);
  if(room.scene===0)drawBell(ctx,cast.bell,room);
  drawCityTongue(ctx,room,cast.bell);
  cast.fabric.draw(ctx, room);
  drawRoofSeam(ctx,room);
  drawLastShirt(ctx,room);
  if(room.scene===29)drawPayTube(ctx,room);
  paintUndercroft(ctx,room);
  drawChairCourt(ctx,room);
  drawTwoDoors(ctx,room);
  drawGunwale(ctx,room);
  drawTruckle(ctx,room);
  cast.company.draw(ctx, room);
  cast.company.grip(ctx, room);
  clothInHand(ctx,room);
  drawDoorPost(ctx,room);
  ctx.restore();
}

export async function createStage(engine) {
  const [company, rig, bell, wasm, flies] = await Promise.all([
    createCompany(), createRigging(), imageAsset("bell"), engine, imageAsset("near-wings"),
  ]);
  const plane = document.createElement("canvas");
  plane.width = 960;
  plane.height = 540;
  const ctx = plane.getContext("2d");
  const performers=performerPlane(ctx);
  const upstage=upstagePlane(wasm),recess=recessedScenery();
  const air=houseAir(wasm);
  const hearths=new HearthSession(wasm),firelight=firelightSheet();
  const respiration=new Respiration(),mist=new Condensation();
  const cast = { company, rig, bell:bronze(bell), fabric:createFabric(wasm), crossing: crossings() };
  return {
    plane,flies,people:performers.image,upstage,recess,firelight,masks:maskPair(),
    paint(state, view) {
      hearths.prepare(state,view);
      firelight.paint(state,view);
      prepareCutout(ctx,view.pixelScale);
      state.respiration=respiration.sample(state,mist.clouds);
      const prompt=cast.company.prepare(state);
      state.carriedPractical=prompt;
      performers.begin(state.renderer==="WebGPU",houseLamps(state,prompt));
      recess.paint(state,view);
      state.hasRecess=recess.active;
      upstage.paint(state,view);
      state.hasUpstage=upstage.active;
      state.servicePanel=upstage.panel;
      cast.fabric.update(state,state.dt,state.reducedMotion);
      ctx.clearRect(0, 0, 960, 540);
      const base = view.center - 480;
      for (const room of state.locations ?? [{ ...state, origin: state.scene * 960 }]) {
        collectWicks(ctx,room,base);
        paintRoom(ctx, { ...state, ...room }, cast, base);
        if(room.scene===state.scene)state.practicals=room.practicals;
      }
      finishWicks(ctx);
      state.mist=mist.update(state,cast.company.livingMouth());
      air(ctx,state,view);
    },
  };
}
