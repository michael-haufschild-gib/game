import { dressSleeves } from "../../web/app/cast/company/working-sleeves.js";
import { rawToWorldY } from "../../web/app/scenery/plates/registration.js";
import { assay,count } from "./shades-probe.mjs";

// The photographs the ration portrait submits, named by what each one shows.
const order=["waiting","empty","husk","salt","giving","given","still"];
const windowAt=(x,y,w,h)=>[x,Math.floor(rawToWorldY(15,x,y)),w,Math.ceil(h*rawToWorldY(15,x,y)/y)];
function compare({waiting,empty,husk,salt,giving,given,still}){
  return {
    miller:count(waiting,empty,windowAt(302,207,73,66)),
    women:count(waiting,empty,windowAt(412,217,58,59)),
    examine:count(waiting,husk,windowAt(311,211,59,62),5),
    density:count(husk,salt,windowAt(318,216,52,56),5),
    changesHands:count(giving,given,windowAt(414,244,54,33),4),
    inBowl:count(waiting,given,windowAt(420,268,8,6),3),
    stayed:count(given,still,windowAt(412,218,57,60),3),
    stone:count(waiting,given,[560,124,80,56],3),
  };
}
export async function lookThroughWickets(named){
  await dressSleeves();
  return assay(15,order.map(name=>named[name]),
    (...frames)=>compare(Object.fromEntries(order.map((name,i)=>[name,frames[i]]))));
}
