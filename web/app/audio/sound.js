import { placedSound } from "../scenery/terrain/contacts.js";
import { footfall } from "./foley.js";
import { mixer } from "./mixer.js";
import { audioFailure, orchestra } from "./orchestra.js";
import { houseFixtures } from "../lighting/architecture.js";
import { shutterSound } from "../scenery/practicals/shutter-sound.js";
import { hearCoals } from "../effects/hearth/sound.js";
import { captionText,chapelPlacement,chapelReading } from "../circles/06-heresy/chapel-voices/reading.js";
import { bellPosition } from "../game/compose/bell.js";
import { foldedPaperSound } from "../circles/08-fraud/forged-ink/sound.js";
import { kneadingSound } from "../arcs/supper/pin-sound.js";

function ambient(state,air,effect) {
  if(state.scene!==air.area) {air.area=state.scene;air.next=state.time+6.8+state.scene%5;}
  if(state.time<air.next)return;
  if(state.circle===1)effect("material/wind",.26,state.origin+houseFixtures(state)[0].lamp[0]);
  const bed=hearCoals(state.locations??[state],state.actorWorldX);
  if(bed)effect("material/hearth",bed.gain,bed.x);
  air.next=state.time+15+8*(.5+.5*Math.sin(state.time*.18+state.scene*2.7));
}

const mechanical={breakwater:["flex","failure","glass"],wicket:["stamp","rest"],woodland:["feathers","murmur"],
  scullery:["bowls","linen"],promptwalk:["hinge","knock","nib","stroke"],peepshow:["goblet"],reliefseat:["loaded-oak"],
  hearing:["warp","boarding","chair"],curtaincall:["jamb"],backcourt:["counterproof"],daylight:["proof"],paperorchestra:["tread"],
  paytube:["wood","copper"],ashboard:["sole","knuckle"],shades:["sigh"],hungry:["lid"],twodoors:["seam","straw"],morning:["drum"],roofseam:["cloth"],gunwale:["creel"],truckle:["rim"]};
function physicalSound(event,effect) {
  if(mechanical[event.type]?.includes(event.voice)){
    const gain=.22+.65*Math.sqrt(Math.max(0,Math.min(1,event.strength)));
    effect(event.type+"/"+event.voice,gain,event.worldX);
  }
  const mountedLeaf=event.area===51 && event.propKind===710;
  if(event.type==="place" && !mountedLeaf && !chapelPlacement(event))effect(...placedSound(event));
  if(event.type==="bell")effect("bronze",.72,bellPosition.x);
  if(event.type==="water") {
    const clip=event.waterSource==="hand" || event.waterSource==="load"?"foley/water":"material/valve";
    const impulse=Math.max(0,Math.min(1,(event.strength ?? 11)/30));
    effect(clip,.25+.43*Math.sqrt(impulse),event.worldX);
  }
}

// Pan a contact by its distance from the camera and soften the far side of the stage.
function placed(gain,source,cameraX) {
  const distance=(source-cameraX)/460;
  return {gain:gain/(1+.24*distance*distance),pan:Math.max(-.84,Math.min(.84,distance))};
}

function scoreAndStage(){
  const motion={distance:0,x:NaN,y:NaN,mode:0};
  const air={area:-1,next:0};
  const shutters=shutterSound(),sheet=foldedPaperSound(),pin=kneadingSound();
  let primed=-1;
  return (state,last,bus,theatre,effect)=>{
    bus.room(state.circle);
    bus.voices.update(state.acoustics,state.actorWorldX,state.floorY);
    bus.jetty.update(state.jettySong,state.actorWorldX,state.floorY);
    bus.pipes.update(state);
    bus.rain.update(state);
    bus.ambience.update(state);
    if(state.scene!==primed && [7,10,12,36,54,63].includes(state.scene)){
      for(const voice of ["wood","alto","tenor"])bus.prime("chorus/"+voice).catch(audioFailure);
      primed=state.scene;
    }
    theatre.update(state);footfall(state,motion,effect);ambient(state,air,effect);
    shutters(state,effect);
    sheet(state,last,effect);pin(state,last,effect);
    if(state.scene!==36 && state.complete && last?.complete===false && state.scene===last.scene)effect("material/paper",.42);
  };
}

export function soundDesign(muted, changed) {
  let bus,theatre,state,serial=0;
  const mix=scoreAndStage();
  const reading=chapelReading();
  const active=()=>Boolean(bus) && !muted && !document.hidden;
  function contact() {
    if(muted || document.hidden || !globalThis.AudioContext)return;
    if(!bus){bus=mixer();theatre=orchestra(bus);}
    bus.resume().catch(audioFailure);
  }
  function effect(name,gain,source=state?.actorWorldX ?? 480) {
    if(!active())return;
    const at=placed(gain,source,state?.cameraX ?? 480),rate=.95+.045*Math.sin(++serial*5.26);
    bus.strike(name,at.gain,at.pan,rate).catch(audioFailure);
  }
  function hush(){theatre?.hush();bus?.suspend().catch(audioFailure);}
  function silence(){reading.clear();hush();}
  return {
    contact,
    effect(event) {
      if(event.type==="resonance"){if(active())bus.pipes.hear(event).catch(audioFailure);}
      else if(event.type==="bread-listener")effect("bread-listener/"+event.role+(event.served?"-after":"-before"),.51,event.worldX);
      else physicalSound(event,effect);
    },
    update(next) {
      const last=state;state=next;
      const heard=reading.advance(state),on=active();
      if(on){bus.chapel.update(heard);mix(state,last,bus,theatre,effect);}
      const waiting=heard?.caption==="voice" && on && !bus.chapel.voiced();
      state.chapelCaption=captionText(waiting?null:heard?.caption);
    },
    toggle() {
      muted=!muted;
      if(muted)hush();else{contact();theatre?.resume();}
      changed(muted);
    },
    visibility() {
      if(document.hidden)silence();
      else if(bus && !muted){contact();theatre.resume();}
    },
    silence,
    close(){theatre?.hush();bus?.close().catch(audioFailure);}
  };
}
