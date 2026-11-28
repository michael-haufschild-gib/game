import { engraving, fixedLayer, oval, placement, rubbedEdge } from "./material.js";
import { ballast, cradleLip, cradleSlings, rigFrame, tackle } from "./pulley.js";
import { basinWater, flumeBack, flumeRims, gateBoard, register } from "./flume.js";
import { hangingScrim, lightPath, projections, rail } from "./scrim.js";
import { aislePost, hingedSeat, theatreLamp } from "./footlight.js";
import { stairStation } from "./stairs.js";
import { carpenterStation } from "./carpenter.js";
import { gaugeStation } from "./gauge.js";
import { usherStation } from "./usher.js";
import { rowStation } from "./row.js";
import { lust } from "./lust/index.js";
import { gluttony } from "./gluttony/index.js";
import { greed } from "./greed/index.js";
import { wrath } from "./wrath/index.js";
import { drawDeposition } from "./wrath/deposition.js";
import { heresy } from "./heresy/index.js";
import { violence } from "./violence/index.js";
import { fraud } from "./fraud/index.js";
import { treachery } from "./treachery/index.js";
import { propPicture } from "../stage/prop-picture.js";

function drawCradle(ctx,state,basket,weight,texture) {
  const loaded=basket.state===2;
  const edge=state.heldId===weight.id ? "#efd0a1" : rubbedEdge(state,basket);
  placement(ctx,basket,() => cradleSlings(ctx));
  if (loaded) placement(ctx,weight,() => ballast(ctx,state,weight,texture));
  placement(ctx,basket,() => cradleLip(ctx,texture,edge));
  if (!loaded) placement(ctx,weight,() => ballast(ctx,state,weight,texture));
}

function bellStation(ctx,state,texture,scenery) {
  const [weight,basket,gate,book]=state.props;
  if (!book) return;
  ctx.drawImage(scenery,0,0);
  basinWater(ctx,state);
  tackle(ctx,basket,gate);
  placement(ctx,gate,() => gateBoard(ctx,texture));
  placement(ctx,book,() => register(ctx,state,book,texture));
  flumeRims(ctx);
  if (weight.y>375) oval(ctx,weight.x+4,421,22,2.8,"rgba(25,19,16,.55)");
  drawCradle(ctx,state,basket,weight,texture);
}

function seatStation(ctx,state,texture) {
  const [lamp,seat,screen,post]=state.props;
  if (!post) return;
  hangingScrim(ctx,screen,texture);
  rail(ctx);
  lightPath(ctx,lamp,screen);
  projections(ctx,state,screen,lamp,seat);
  placement(ctx,post,() => aislePost(ctx,texture));
  placement(ctx,seat,() => hingedSeat(ctx,state,seat,texture));
  placement(ctx,lamp,() => theatreLamp(ctx,state,lamp,texture));
}

const limbo=[bellStation,seatStation,stairStation,carpenterStation,gaugeStation,usherStation,rowStation];
const chapters=[limbo,lust,gluttony,greed,wrath,heresy,violence,fraud,treachery];

function firstFlume(){
  return fixedLayer((ctx) => {
    const texture=engraving(ctx);
    rigFrame(ctx,texture);
    flumeBack(ctx,texture);
  });
}

export async function createRigging() {
  let plate,materials=-1;
  let texture;
  return {
    draw(ctx,state) {
      if (!state.started) return;
      if(state.scene===0){
        const ready=Number(Boolean(propPicture("oak-beam")))+Number(Boolean(propPicture("wet-lining")));
        if(ready!==materials){plate=firstFlume();materials=ready;}
      }
      texture ??= engraving(ctx);
      ctx.save();
      const chapter=chapters[Math.floor(state.scene/7)];
      const machine=state.props.at(-1)?.kind>=900 ? {...state,props:state.props.filter(p=>p.kind<900)} : state;
      chapter?.[state.scene%7]?.(ctx,machine,texture,plate);
      drawDeposition(ctx,state);
      ctx.restore();
    }
  };
}
