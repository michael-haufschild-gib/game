import { linear,oval,path,rivet,stroke } from "../../../scenery/kit/material.js";
import { glassToStage } from "./drum-landmarks.js";
import { guideNames } from "./drum-guides.js";

// The glass swings from two ears on the drum's frame. It faces the
// papers, so the near and far strips exchange heights in the reflection.
const lip=new Path2D("M546 159 Q550 155 558 155 L732 145 Q738 145 738 151 L740 200 Q740 204 734 205 L554 218 Q549 218 548 213Z");
const silver=new Path2D("M553 162 L732 151 734 199 555 211Z");
export function lookingGlass(c,r,ink,drawPaper){
  stroke(c,[[562,286],[557,219],[552,190]],"#4a372d",5);
  stroke(c,[[561,284],[556,219],[551,189]],"#a47e58",1.25);
  stroke(c,[[569,273],[583,237],[724,202]],"#6c5139",3);
  path(c,lip,linear(c,[550,155],[557,218],[[0,"#ceaa7a"],[.16,"#625040"],[.87,"#79634c"],[1,"#cfaf7c"]]),"#42352b");
  path(c,silver,"#77766c","#d2bfa1");
  c.save();c.clip(silver);
  c.transform(...glassToStage);
  drawPaper(c,r,ink);
  c.restore();
  c.save();c.clip(silver);
  const frost=linear(c,[556,168],[729,194],[[0,"rgba(78,90,89,.23)"],[.46,"rgba(198,208,192,.07)"],[1,"rgba(68,81,81,.25)"]]);
  c.fillStyle=frost;c.fillRect(546,144,195,75);c.restore();
  for(const [px,py] of [[550,186],[736,176]]){
    oval(c,px,py,4.8,5,"#3a302b");rivet(c,px,py,3);
  }
  guideNames(c,true);
}
