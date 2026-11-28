import { sculleryLine,sculleryWords } from "../scullery/voices.js";
import { promptwalkLine,promptwalkWords } from "../promptwalk/words.js";
import { peepLine,peepWords } from "../peepshow/words.js";
import { seatLine,seatWords } from "../reliefseat/voices.js";
import { hearingLine,hearingWords } from "../hearing/words.js";
import { curtainLine,curtainWords } from "../curtaincall/voices.js";
import { courtLine,courtWords } from "../backcourt/words.js";
import { daylightLine,daylightWords } from "../daylight/words.js";
import { payObservation,payWords } from "../paytube/words.js";
import { ashboardLine,ashboardWords } from "../ashboard/voices.js";
import { hungryLine,hungryWords } from "../hungry/words.js";
import { doorLine,doorWords } from "../twodoors/words.js";
import { chairLine,chairWords } from "../chairlight/words.js";
import { roofLine,roofWords } from "../roofseam/words.js";
import { gunwaleLine,gunwaleWords } from "../gunwale/words.js";
import { truckleLine,truckleWords } from "../truckle/words.js";
import { sleeveLine,sleeveWords } from "../icehands/words.js";
import { shirtLine,shirtWords } from "../lastshirt/words.js";
import { ashLine,ashWords } from "../ashwood/voices.js";
import { iceLine,iceWords } from "../breakwater/voices.js";
import { chorusWords } from "../chorus/lines.js";
import { familyWords } from "../drama/andri/evidence.js";
import { supperLine,supperWords } from "../supper/voices.js";
import { wicketLine,wicketWords } from "../wicket/voices.js";
import { woodlandLine,woodlandWords } from "../woodland/voices.js";
import { understudyLine,understudyWords } from "../understudy/words.js";
import { windLine,windWords } from "../windwalk/words.js";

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
