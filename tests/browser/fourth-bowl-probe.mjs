import { dressSleeves } from "../../web/company/working-sleeves.js";
import { rawToWorldY } from "../../web/stage/registration.js";
import { assay,count } from "./shades-probe.mjs";

const windowAt=(x,y,w,h)=>[x,Math.floor(rawToWorldY(15,x,y)),w,Math.ceil(h*rawToWorldY(15,x,y)/y)];
export async function lookThroughWickets(shots){
  await dressSleeves();
  return assay(15,shots,(waiting,empty,husk,salt,giving,given,still)=>({
    miller:count(waiting,empty,windowAt(302,207,73,66)),
    women:count(waiting,empty,windowAt(412,217,58,59)),
    examine:count(waiting,husk,windowAt(311,211,59,62),5),
    density:count(husk,salt,windowAt(318,216,52,56),5),
    changesHands:count(giving,given,windowAt(414,244,54,33),4),
    inBowl:count(waiting,given,windowAt(420,268,8,6),3),
    stayed:count(given,still,windowAt(412,218,57,60),3),
    stone:count(waiting,given,[560,124,80,56],3),
  }));
}
