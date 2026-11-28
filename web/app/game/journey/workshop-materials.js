import { sculleryLine,sculleryWords } from "../../circles/03-gluttony/scullery/voices.js";
import { promptwalkLine,promptwalkWords } from "../../circles/02-lust/promptwalk/words.js";
import { peepLine,peepWords } from "../../circles/06-heresy/peepshow/words.js";
import { seatLine,seatWords } from "../../circles/04-greed/reliefseat/voices.js";
import { hearingLine,hearingWords } from "../../circles/05-wrath/hearing/words.js";
import { curtainLine,curtainWords } from "../../circles/07-violence/curtaincall/voices.js";
import { courtLine,courtWords } from "../../circles/08-fraud/backcourt/words.js";
import { daylightLine,daylightWords } from "../../circles/09-treachery/daylight/words.js";
import { payObservation,payWords } from "../../circles/04-greed/paytube/words.js";
import { ashboardLine,ashboardWords } from "../../circles/07-violence/ashboard/voices.js";
import { hungryLine,hungryWords } from "../../circles/03-gluttony/hungry/words.js";
import { doorLine,doorWords } from "../../circles/08-fraud/twodoors/words.js";
import { chairLine,chairWords } from "../../circles/06-heresy/chairlight/words.js";
import { roofLine,roofWords } from "../../circles/02-lust/roofseam/words.js";
import { gunwaleLine,gunwaleWords } from "../../circles/05-wrath/gunwale/words.js";
import { truckleLine,truckleWords } from "../../circles/07-violence/truckle/words.js";
import { sleeveLine,sleeveWords } from "../../circles/09-treachery/icehands/words.js";
import { shirtLine,shirtWords } from "../../circles/06-heresy/lastshirt/words.js";
import { ashLine,ashWords } from "../../circles/07-violence/ashwood/voices.js";
import { iceLine,iceWords } from "../../circles/09-treachery/breakwater/voices.js";
import { chorusWords } from "../../arcs/chorus/lines.js";
import { familyWords } from "../../arcs/andri/evidence.js";
import { supperLine,supperWords } from "../../arcs/supper/voices.js";
import { wicketLine,wicketWords } from "../../circles/08-fraud/wicket/voices.js";
import { woodlandLine,woodlandWords } from "../../circles/07-violence/woodland/voices.js";
import { understudyLine,understudyWords } from "../../circles/01-limbo/understudy/words.js";
import { windLine,windWords } from "../../circles/02-lust/windwalk/words.js";

const words={9:familyWords,10:chorusWords,11:ashWords,12:supperWords,13:iceWords,14:wicketWords,15:woodlandWords,
  16:windWords,17:understudyWords,18:sculleryWords,19:promptwalkWords,20:peepWords,21:seatWords,22:hearingWords,23:curtainWords,
  24:courtWords,25:daylightWords,26:ashboardWords,27:payWords,28:hungryWords,30:chairWords,32:doorWords,35:shirtWords,36:roofWords,38:gunwaleWords,40:truckleWords,41:sleeveWords};
const notes={
  11:(w,kind,site)=>ashLine(site,w,kind),
  12:(w,kind,site,j,placed)=>supperLine(w,kind,placed),
  13:(w,kind,site,j)=>iceLine(w,kind,j),
  14:wicketLine,15:woodlandLine,17:understudyLine,18:sculleryLine,19:promptwalkLine,20:peepLine,21:seatLine,22:hearingLine,23:curtainLine,
  16:(w,kind,site,j,placed)=>windLine(w,kind,placed),
  24:courtLine,25:daylightLine,26:ashboardLine,27:payObservation,28:hungryLine,30:chairLine,32:doorLine,35:shirtLine,36:roofLine,
  38:gunwaleLine,40:truckleLine,41:sleeveLine,
};
export function workshopWords(kind) {return words[Math.floor(kind/100)]?.(kind);}
export function workshopNote(w,kind,scene,journey,placed=false) {
  return notes[Math.floor(kind/100)]?.(w,kind,scene,journey,placed);
}
