import assert from "node:assert/strict";
import { freshJourney, Gestures, physicalWalk } from "./gestures-fixture.mjs";
import { escortAcross } from "../../circles/09-treachery/breakwater/rehearsal.mjs";
import { REPERTORY } from "../drama/repertory.js";
import { examineFamily, reviseAccount } from "../../arcs/andri/rehearsal.mjs";
import { investigate } from "../../arcs/chorus/gesture-fixture.mjs";
import { leaveTheCut, workTheCut } from "../../circles/07-violence/ashwood/rehearsal.mjs";
import { workSupper } from "../../arcs/supper/rehearsal.mjs";
import { workWicket } from "../../circles/08-fraud/wicket/rehearsal.mjs";
import { passScullery } from "../../circles/03-gluttony/scullery/rehearsal.mjs";
import { workRecordingWalk } from "../../circles/02-lust/promptwalk/rehearsal.mjs";
import { workPromptBox } from "../../circles/06-heresy/peepshow/rehearsal.mjs";
import { passReliefSeat } from "../../circles/04-greed/reliefseat/rehearsal.mjs";
import { workHearing } from "../../circles/05-wrath/hearing/rehearsal.mjs";
import { seatBoth,putOnDesk } from "../../circles/07-violence/boardends/rehearsal.mjs";
import { passCurtainCall } from "../../circles/07-violence/curtaincall/rehearsal.mjs";
import { passBackCourt } from "../../circles/08-fraud/backcourt/rehearsal.mjs";
import { repayWick } from "../../circles/04-greed/paytube/rehearsal.mjs";
import { addressStreet } from "../../circles/08-fraud/twodoors/rehearsal.mjs";
import { workWitnessChair } from "../../circles/06-heresy/chairlight/rehearsal.mjs";
import { passUndercroft } from "../../circles/01-limbo/understudy/rehearsal.mjs";

const WIDTH = 960;
const RETURNS = new Map([[6,2],[13,9],[27,23],[34,16],[41,37],[55,52]]);

function touchMark(play,mark) {
  const origin=play.snapshot().origin;
  play.down(origin+mark.x,mark.y,9);
  play.up(origin+mark.x,mark.y);
  for(let i=0;i<15_000 && play.drama.exchange;i++) play.tick(1/60);
  const fields=Array.from({length:11},(_,i)=>play.wasm.guide_get(i));
  assert.equal(play.drama.exchange,null,"Exchange "+mark.id+" with guide "+JSON.stringify(fields)+" and Mara at "+play.trail.x);
}
function perform(play,scene) {
  const episode=REPERTORY.get(scene);
  if(!episode)return;
  if(scene===48){seatBoth(play);return;}
  for(let i=0;i<episode.beats.length&&!play.drama.finished(scene);i++){
    const marks=play.snapshot().drama.marks.filter(mark=>!mark.quiet);
    assert.ok(marks.length,"No reachable object offered by "+episode.id);
    touchMark(play,marks[(scene+i)%marks.length]);
  }
  assert.ok(play.drama.finished(scene),"The hands left an incomplete exchange at "+episode.id);
}
function returnToWitness(play,scene,back) {
  physicalWalk(play,back*WIDTH+229);
  const mark=play.snapshot().drama.marks.find((m)=>m.encore);
  assert.ok(mark,"The returning witness is unavailable in scene "+back);
  touchMark(play,mark);
  physicalWalk(play,scene*WIDTH+688);
}

export class Campaign {
  constructor(play) {
    this.play=play;
    this.previous=0;
  }
  async pass(scene) {
    const play=this.play;
    assert.ok(play.findings.has(scene),"Unfinished apparatus in "+scene);
    perform(play,scene);
    if(scene===38)workWitnessChair(play);
    if(scene===54 || scene===60)addressStreet(play,scene);
    workRecordingWalk(play,scene);
    workHearing(play,scene);
    if(scene===40)workPromptBox(play);
    if(scene===46)leaveTheCut(play);
    if(scene===59)escortAcross(play);
    if(RETURNS.has(scene)) returnToWitness(play,scene,RETURNS.get(scene));
    if((scene+1)%7!==0)return;
    const saved=play.save();
    this.play=await freshJourney(saved);
    assert.ok(Math.abs(this.play.trail.x-saved.actorWorldX)<1,"Reload moved Mara at a chapter seam");
  }
  async enter(scene) {
    assert.equal(scene,this.previous+1,"The physical route must remain contiguous");
    await this.pass(this.previous);
    if(scene===4)passUndercroft(this.play);
    if(scene===20)passScullery(this.play);
    if(scene===25)passReliefSeat(this.play);
    if(scene===47)passCurtainCall(this.play);
    if(scene===53)passBackCourt(this.play);
    if(scene===26)repayWick(this.play);
    physicalWalk(this.play,scene*WIDTH+250);
    if(scene===55)putOnDesk(this.play);
    examineFamily(this.play,scene);
    investigate(this.play,scene);
    workTheCut(this.play,scene);
    workSupper(this.play,scene);
    workWicket(this.play,scene);
    if (scene===51) reviseAccount(new Gestures(this.play,scene));
    if(!REPERTORY.get(scene)?.edge) perform(this.play,scene);
    this.previous=scene;
    return new Gestures(this.play,scene);
  }
  async open() {
    const play=this.play;
    play.start();
    perform(play,0);
    const bells=new Gestures(play,0);
    bells.dock(0,1);
    bells.wait(5);
    bells.proof(3);
    const seat=await this.enter(1);
    seat.move(0,409,364);
    seat.wait(2);
    seat.proof(1);
  }
}
