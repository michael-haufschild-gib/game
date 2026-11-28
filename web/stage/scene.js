import { paintScullery } from "../scullery/paint.js";
import { paintRecordingWalks } from "../promptwalk/paint.js";
import { paintPromptBox } from "../peepshow/paint.js";
import { paintReliefSeat } from "../reliefseat/paint.js";
import { paintHearing } from "../hearing/paint.js";
import { paintCurtainCall } from "../curtaincall/paint.js";
import { paintBackCourt } from "../backcourt/paint.js";
import { paintDaylight } from "../daylight/paint.js";
import { drawPayTube } from "../paytube/paint.js";
import { paintAshBoard } from "../ashboard/paint.js";
import { paintAssayer } from "../assayer/paint.js";
import { drawHungry } from "../hungry/paint.js";
import { drawTwoDoors,drawDoorPost } from "../twodoors/paint.js";
import { drawChairCourt } from "../chairlight/paint.js";
import { clothInHand } from "../rigging/lust/bridal-paper.js";
import { drawCityTongue } from "../jettyvoices/bell.js";
import { drawGunwale } from "../gunwale/paint.js";
import { drawTruckle } from "../truckle/paint.js";
import { drawIceHands } from "../icehands/paint.js";
import { drawRoofSeam } from "../roofseam/paint.js";
import { drawLastShirt } from "../lastshirt/paint.js";
import { lightKerb } from "../morning/footboard.js";
import { createCompany } from "../company/company.js";
import { createRigging } from "../rigging/rigging.js";
import { createFabric } from "../fabric/index.js";
import { drawBell } from "./bell.js";
import { bronze } from "./bronze.js";
import { ground } from "./terrain.js";
import { paintInspectionBoard } from "./inspection-board.js";
import { crossings } from "./crossing.js";
import { collectWicks, finishWicks } from "../engine/wicks.js";
import { drawRide } from "./rides.js";
import { paintReturns } from "../ashwood/paint.js";
import { paintSupper } from "../supper/paint.js";
import { paintWindwalk } from "../windwalk/paint.js";
import { paintBreakwater } from "../breakwater/paint.js";
import { paintWicket } from "../wicket/paint.js";
import { paintUndercroft } from "../understudy/paint.js";
import { paintWoodland } from "../woodland/paint.js";
import { performerPlane } from "../engine/performers.js";
import { prepareCutout } from "../engine/cutout-surface.js";
import { upstagePlane } from "../upstage/plane.js";
import { recessedScenery } from "../upstage/recess.js";
import { houseURL } from "../paths.js";
import { houseAir } from "../airborne/paint.js";
import { houseLamps } from "./performer-lights.js";
import { HearthSession } from "../hearth/session.js";
import { firelightSheet } from "../hearth/light-sheet.js";
import { Respiration } from "../breath/score.js";
import { Condensation } from "../breath/mist.js";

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
    plane,flies,people:performers.image,upstage,recess,firelight,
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
