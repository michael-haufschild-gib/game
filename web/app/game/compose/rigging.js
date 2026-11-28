import { engraving, fixedLayer, oval, placement, rubbedEdge } from "../../scenery/kit/material.js";
import { ballast, cradleLip, cradleSlings, rigFrame, tackle } from "../../scenery/fittings/pulley.js";
import { basinWater, flumeBack, flumeRims, gateBoard, register } from "../../scenery/fittings/flume.js";
import { hangingScrim, lightPath, projections, rail } from "../../scenery/fittings/scrim.js";
import { aislePost, hingedSeat, theatreLamp } from "../../scenery/fittings/footlight.js";
import { stairStation } from "../../circles/01-limbo/apparatus/stairs.js";
import { carpenterStation } from "../../circles/01-limbo/apparatus/carpenter.js";
import { gaugeStation } from "../../circles/01-limbo/apparatus/gauge.js";
import { usherStation } from "../../circles/01-limbo/apparatus/usher.js";
import { rowStation } from "../../circles/01-limbo/apparatus/row.js";
import { lust } from "../../circles/02-lust/apparatus/index.js";
import { gluttony } from "../../circles/03-gluttony/apparatus/index.js";
import { greed } from "../../circles/04-greed/apparatus/index.js";
import { wrath } from "../../circles/05-wrath/apparatus/index.js";
import { drawDeposition } from "../../circles/05-wrath/apparatus/deposition.js";
import { heresy } from "../../circles/06-heresy/apparatus/index.js";
import { violence } from "../../circles/07-violence/apparatus/index.js";
import { fraud } from "../../circles/08-fraud/apparatus/index.js";
import { treachery } from "../../circles/09-treachery/apparatus/index.js";
import { propPicture } from "../../scenery/plates/prop-picture.js";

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
